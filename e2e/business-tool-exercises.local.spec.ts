// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { BUSINESS_TOOL_EXERCISES } from '../src/data/businessToolExercises'

const scenarios = Object.entries(BUSINESS_TOOL_EXERCISES).flatMap(([toolId, exercises]) =>
  exercises.map((exercise, index) => ({ toolId, exercise, index }))
)

for (const { toolId, exercise, index } of scenarios) {
  for (const width of [1280, 390]) {
    test(`${toolId} scenario ${index + 1} teaches its decision at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(() => {
        localStorage.setItem(
          'pqc-disclaimer-storage',
          JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
        )
        localStorage.setItem(
          'pqc-version-storage',
          JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
        )
        localStorage.setItem('pqc-tour-completed', 'true')
      })
      await page.goto(`/business/tools/${toolId}`)

      // The scenarios are the tool's Check yourself card: one question at a time ("Question 2 of 3").
      const card = page.getByRole('region', { name: 'Check yourself' })
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(card).toBeVisible()
      // Earlier questions are answered first: Next question opens once a question has an answer.
      for (let earlier = 0; earlier < index; earlier++) {
        await card.getByRole('radio').first().check()
        await card.getByRole('button', { name: 'Next question', exact: true }).click()
      }
      await expect(card).toContainText(`Question ${index + 1} of`)

      const scenario = card.getByRole('radiogroup', { name: exercise.prompt })
      const options = scenario.getByRole('radio')
      const correct = scenario.getByRole('radio', {
        name: exercise.options[exercise.answer],
        exact: true,
      })
      const wrong = exercise.options.findIndex((_, i) => i !== exercise.answer)
      const incorrect = scenario.getByRole('radio', { name: exercise.options[wrong], exact: true })
      const feedback = card.getByRole('status')

      await expect(scenario).toBeVisible()
      await expect(options).toHaveCount(exercise.options.length)
      await expect(feedback).toHaveCount(0)
      await incorrect.focus()
      await incorrect.press('Space')
      await expect(feedback).toContainText('Not quite')
      await correct.focus()
      await correct.press('Space')
      await expect(feedback).toContainText('Correct.')
      await expect(feedback).toContainText(exercise.why)
      await expect(correct).toBeChecked()
      await expect(incorrect).not.toBeChecked()
    })
  }
}

test('the browser task covers every registered Business Tool and its decisions', () => {
  expect(new Set(scenarios.map(({ toolId }) => toolId)).size).toBe(37)
  expect(scenarios.length).toBe(41)
})

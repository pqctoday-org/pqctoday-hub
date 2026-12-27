// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Learn module tabs and the quiz setup in the UX grammar (release 4.229.0, handoff 6.2 and 6.3):
 * the six tabs in one fixed order with an address each, Tools & Products at `?tab=tools-products`,
 * the Visual figure and its picture dialog, the workshop's step controls, and the quiz setup as
 * one question at a time with one Start.
 */
import { test, expect, type Page } from '@playwright/test'
import { injectAxe, getViolations } from 'axe-playwright'

test.beforeEach(async ({ page }) => {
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
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({ state: { selectedPersona: 'architect' }, version: 10 })
    )
  })
})

const ORDER = ['Visual', 'Learn', 'Q&A', 'Workshop', 'Exercises', 'References', 'Tools & Products']

async function noSeriousViolations(page: Page) {
  await injectAxe(page)
  const violations = await getViolations(page, undefined, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual(
    []
  )
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme, desktop`, () => {
    test.use({ viewport: { width: 1440, height: 900 } })
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => {
        localStorage.setItem(
          'theme-storage-v1',
          JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
        )
      }, theme)
    })

    test('a module shows its tabs in the fixed order, one H1, and passes axe', async ({ page }) => {
      await page.goto('/learn/crypto-dev-apis')
      const tablist = page.getByRole('tablist', { name: 'Module sections' })
      await expect(tablist).toBeVisible({ timeout: 30_000 })
      const names = (await tablist.getByRole('tab').allTextContents()).map((t) => t.trim())
      expect(names.length).toBeLessThanOrEqual(7)
      expect(names.filter((n) => ORDER.includes(n))).toEqual(ORDER.filter((n) => names.includes(n)))
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await noSeriousViolations(page)
    })

    test('Tools & Products has its own address, 25 rows at a time, and old links still work', async ({
      page,
    }) => {
      await page.goto('/learn/crypto-dev-apis?tab=tools')
      const tools = page.getByRole('tab', { name: 'Tools & Products' })
      await expect(tools).toHaveAttribute('aria-selected', 'true', { timeout: 30_000 })
      await expect(page).toHaveURL(/tab=tools-products/)
      await expect(page.getByRole('button', { name: 'Show 25 more' })).toBeVisible()
      await noSeriousViolations(page)
    })

    test('the Visual tab is one figure with its parts, and the picture dialog returns focus', async ({
      page,
    }) => {
      await page.goto('/learn/tls-basics?tab=visual')
      await expect(page.getByRole('heading', { name: 'In simple terms' })).toBeVisible({
        timeout: 30_000,
      })
      const open = page.getByRole('button', { name: 'Open infographic full size' })
      await open.focus()
      await open.press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Infographic full view' })
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await expect(open).toBeFocused()
      await noSeriousViolations(page)
    })

    test('Back returns to the tab before, and a step address lands on its step', async ({
      page,
    }) => {
      await page.goto('/learn/api-security-jwt')
      await page.getByRole('tab', { name: 'Workshop' }).click()
      await expect(page).toHaveURL(/tab=workshop/)
      await page.goBack()
      await expect(page.getByRole('tab', { name: 'Visual' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await page.goto('/learn/api-security-jwt?tab=workshop&step=2')
      await expect(page.getByText(/^Step 3 of \d+$/)).toBeVisible({ timeout: 30_000 })
      await expect(page.getByRole('button', { name: 'Skip step' })).toBeVisible()
      await noSeriousViolations(page)
    })

    test('the quiz setup asks one question at a time and has one Start', async ({ page }) => {
      await page.goto('/learn/quiz')
      await expect(page.getByRole('heading', { level: 1, name: 'PQC Knowledge Quiz' })).toBeVisible(
        { timeout: 30_000 }
      )
      // The quiz names its question source and when it was updated in the notice line (page
      // mockup, 4.229) in place of the old "Data source: …" line.
      await expect(
        page.getByText(/^About this content: questions from \S.* · updated \S.*\.$/)
      ).toBeVisible()
      await expect(page.getByRole('button', { name: /Start Quiz/i })).toHaveCount(0)
      while ((await page.getByRole('button', { name: 'Start', exact: true }).count()) === 0) {
        await noSeriousViolations(page)
        await page.getByRole('button', { name: 'Continue' }).click()
      }
      await expect(page.getByRole('button', { name: 'Start', exact: true })).toHaveCount(1)
      // The Topics step fits one screen: the setup panel (question, choices and buttons) is no
      // taller than the window. The topic cards sit in their own Topics grid under the panel
      // (decision 88), and the panel's "Choose topics" brings that grid into view.
      const fit = await page.evaluate(() => {
        const panel = document.querySelector('[data-wizard-panel]')
        return {
          panel: Math.round(panel?.getBoundingClientRect().height ?? 0),
          view: window.innerHeight,
        }
      })
      expect(fit.panel).toBeGreaterThan(0)
      expect(fit.panel).toBeLessThanOrEqual(fit.view)
      const topics = page.getByRole('region', { name: 'Topics', exact: true })
      expect(await topics.getByRole('button', { name: /^Add topic: / }).count()).toBeGreaterThan(20)
      await page.getByRole('button', { name: 'Choose topics ›' }).click()
      await expect(topics).toBeInViewport()
      await page.getByRole('button', { name: 'Start', exact: true }).click()
      await expect(page.getByLabel('Check yourself')).toHaveCount(1)
      await noSeriousViolations(page)
    })

    test('the Exercises tab asks the lesson questions one at a time: choose, then Check answer', async ({
      page,
    }) => {
      await page.goto('/learn/tls-basics?tab=exercises')
      const check = page.getByLabel('Check yourself')
      await expect(check).toHaveCount(1, { timeout: 30_000 })
      await expect(check.getByText(/^Question 1 of \d+$/)).toBeVisible()
      await expect(check.getByRole('status')).toHaveCount(0)
      await check.getByRole('radio').first().check()
      await expect(check.getByRole('status')).toHaveCount(0)
      await check.getByRole('button', { name: 'Check answer' }).click()
      await expect(check.getByRole('status')).toContainText(/Correct\.|Not quite\./)
      await noSeriousViolations(page)
    })
  })
}

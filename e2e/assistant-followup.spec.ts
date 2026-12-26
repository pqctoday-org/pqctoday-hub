// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import {
  WIDE,
  answerOf,
  ask,
  openDrawer,
  seedHub,
  trackForeignRequests,
} from './fixtures/assistantDrawer'

/**
 * Multi-turn follow-up carryover in the Assistant drawer: elliptical follow-ups display the
 * "Following up on" context pill, preserve the root subject across chained turns, reset when
 * "Ask standalone" is clicked, and reset automatically on standalone questions.
 */
const ROOT_QUESTION = 'What are the EU PQC deadlines?'
/** The pill names the subject carried forward: the root question without its closing punctuation, on every chained turn. */
const PILL = 'Following up on: What are the EU PQC deadlines'
const FOLLOW_UP_BANKS = 'and for banks?'
const FOLLOW_UP_HEALTHCARE = 'what about healthcare?'
const STANDALONE_QUESTION = 'What is ML-KEM?'

test.describe('Assistant drawer, multi-turn follow-ups', () => {
  test.use({ viewport: WIDE })

  test.beforeEach(async ({ page }) => {
    await seedHub(page)
    await page.goto('/learn')
  })

  test('elliptical follow-ups show the "Following up on" pill and preserve rootSubject across 3 turns', async ({
    page,
    baseURL,
  }) => {
    const foreign = trackForeignRequests(page, baseURL!)
    const drawer = await openDrawer(page)

    const turn1 = await ask(page, drawer, ROOT_QUESTION)
    await expect(turn1.getByText(/Following up on:/)).toHaveCount(0)

    const turn2 = await ask(page, drawer, FOLLOW_UP_BANKS)
    await expect(turn2.getByText(PILL, { exact: true })).toBeVisible()
    await expect(
      turn2.getByRole('button', {
        name: `Ask standalone without prior context: ${FOLLOW_UP_BANKS}`,
      })
    ).toBeVisible()

    const turn3 = await ask(page, drawer, FOLLOW_UP_HEALTHCARE)
    await expect(turn3.getByText(PILL, { exact: true })).toBeVisible()
    await expect(turn3.getByText(/and for banks/i)).toHaveCount(0)
    expect(foreign, 'multi-turn follow-ups run deterministically with no foreign requests').toEqual(
      []
    )
  })

  test('"Ask standalone" re-asks the follow-up without prior context', async ({ page }) => {
    const drawer = await openDrawer(page)

    await ask(page, drawer, ROOT_QUESTION)
    const carried = await ask(page, drawer, FOLLOW_UP_BANKS)
    await expect(carried.getByText(PILL, { exact: true })).toBeVisible()

    const resetBtn = carried.getByRole('button', {
      name: `Ask standalone without prior context: ${FOLLOW_UP_BANKS}`,
    })
    await resetBtn.click()

    const standalone = answerOf(drawer, FOLLOW_UP_BANKS)
    await expect(standalone).toBeVisible({ timeout: 30_000 })
    await expect(standalone.getByText('Looking in the Hub records.')).toHaveCount(0, {
      timeout: 30_000,
    })
    await expect(standalone.getByText(/Following up on:/)).toHaveCount(0)
    await expect(
      standalone.getByRole('button', { name: /Ask standalone without prior context:/ })
    ).toHaveCount(0)
  })

  test('a standalone question resets carryover automatically', async ({ page }) => {
    const drawer = await openDrawer(page)

    await ask(page, drawer, ROOT_QUESTION)
    const carried = await ask(page, drawer, FOLLOW_UP_BANKS)
    await expect(carried.getByText(PILL, { exact: true })).toBeVisible()

    const standalone = await ask(page, drawer, STANDALONE_QUESTION)
    await expect(standalone.getByText(/Following up on:/)).toHaveCount(0)
    await expect(
      standalone.getByRole('button', { name: /Ask standalone without prior context:/ })
    ).toHaveCount(0)
  })
})

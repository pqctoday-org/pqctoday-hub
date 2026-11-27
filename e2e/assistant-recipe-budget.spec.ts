// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { PHONE, ask, drawerOf, isPhone, openDrawer, seedHub } from './fixtures/assistantDrawer'

/**
 * The header budget of the Assistant card (UX handoff 8.1 and 8.2): with the recipe headers switched on, the open card fits the
 * drawer without scrolling at 1,440 x 900, at 390 x 844 and, with the sheet open, at 768 and 1,023 px wide, and the header is at most `--assistant-header-max` tall (120 px on a
 * wide drawer, 106 px on the phone). One question for each of the 19 intents the engine reads. A question whose recipe cannot be
 * filled keeps the 4.228.0 header, which is checked for fit in the same way.
 */

const QUESTIONS: [intent: string, question: string][] = [
  ['name', 'ML-KEM'],
  ['broad', 'Tell me something'],
  ['concept', 'What is ML-KEM?'],
  ['fact', 'When was FIPS 203 published?'],
  ['list', 'Which algorithms are in FIPS 204?'],
  ['compare', 'ML-KEM-768 vs HQC-128'],
  ['currency', 'Is FIPS 205 still current?'],
  ['dates', 'What are the deadlines for banks in the EU?'],
  ['rules', 'What does DORA require for cryptography?'],
  ['risk', 'What is the HNDL threat to TLS?'],
  ['learning', 'Where do I learn PQC PKI?'],
  ['technical_tool', 'How do I test ML-DSA in OpenSSL?'],
  ['business_tool', 'Which tool estimates the cost of PQC migration?'],
  ['planning', 'How should a bank start its PQC migration?'],
  ['products', 'Which HSMs support ML-DSA?'],
  ['source_document', 'Where is NIST SP 800-208?'],
  ['people', 'Who leads NIST PQC?'],
  ['site', 'What changed in the Assistant?'],
  ['not_fact', 'Will ML-KEM be broken by 2030?'],
]

/**
 * The intents whose recipe is filled by the sample question. The others (a status, dates and a plan the records do not state)
 * keep the 4.228.0 header, which is checked for fit all the same.
 */
const MUST_DRAW = new Set([
  'name',
  'broad',
  'concept',
  'fact',
  'list',
  'compare',
  'rules',
  'risk',
  'learning',
  'technical_tool',
  'business_tool',
  'products',
  'source_document',
  'people',
  'site',
  'not_fact',
])

const LIST = 'assistant-list'

for (const [name, viewport, budget] of [
  ['1,440 x 900', { width: 1440, height: 900 }, 120],
  ['390 x 844', PHONE, 106],
  // Tablet widths with the sheet open (handoff 8.2, impact R9): the sheet's budget is the phone's.
  ['768 x 1024', { width: 768, height: 1024 }, 106],
  ['1,023 x 768', { width: 1023, height: 768 }, 106],
] as const) {
  test.describe(`Recipe headers fit the card, ${name}`, () => {
    test.use({ viewport, serviceWorkers: 'block' })

    for (const [intent, question] of QUESTIONS) {
      test(`${intent}: "${question}"`, async ({ page }) => {
        await seedHub(page)
        await page.addInitScript(() => localStorage.setItem('pqc-feature-assistant-recipes', '1'))
        await page.goto('/learn')
        const drawer = await openDrawer(page)
        const answer = await ask(page, drawer, question)
        await expect(answer.getByRole('tabpanel')).toBeVisible()

        // The header, when its recipe could be filled, is within the measured budget.
        const header = answer.locator('[data-recipe]')
        const drawn = await header.count()
        expect(drawn).toBeLessThanOrEqual(1)
        if (MUST_DRAW.has(intent)) expect(drawn, `a recipe header for ${intent}`).toBe(1)
        if (drawn) {
          const box = (await header.boundingBox())!
          expect(box.height, `header of "${question}"`).toBeLessThanOrEqual(budget)
        }

        // The whole card is inside the list's visible area: nothing to scroll to reach it.
        const list = (await drawer.getByTestId(LIST).boundingBox())!
        const card = (await answer.boundingBox())!
        expect(card.y).toBeGreaterThanOrEqual(list.y - 1)
        expect(card.y + card.height, `card of "${question}"`).toBeLessThanOrEqual(
          list.y + list.height + 1
        )
        expect(isPhone(page)).toBe(viewport.width < 1024)
        await expect(drawerOf(page)).toBeVisible()
      })
    }
  })
}

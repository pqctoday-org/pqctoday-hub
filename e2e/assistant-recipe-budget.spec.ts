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
        // The card fits its resource to the room left once its parts have arrived, so it is measured until it has settled.
        await expect(async () => {
          const list = (await drawer.getByTestId(LIST).boundingBox())!
          const card = (await answer.boundingBox())!
          expect(card.y).toBeGreaterThanOrEqual(list.y - 1)
          expect(card.y + card.height, `card of "${question}"`).toBeLessThanOrEqual(
            list.y + list.height + 1
          )
        }).toPass({ timeout: 5_000 })
        expect(isPhone(page)).toBe(viewport.width < 1024)
        await expect(drawerOf(page)).toBeVisible()
      })
    }
  })
}

/**
 * The Workbench budget (handoff 8.2): on a Workbench route with the Assistant open, the drawer docks below the tool, the page does not scroll
 * sideways, and the tool's controls can be reached above the dock. The "Side" button moves it beside the tool at its automatic width (380 px
 * below 1,440 px, 440 px from there); the tool's content then ends where the drawer begins, and the tool's controls (its Run-type button and
 * the first controls of its setup) sit inside the part of the screen the drawer leaves.
 */
const WORKBENCH_ROUTES = [
  '/playground/hsm',
  '/playground/interactive',
  '/playground/cacp',
  '/playground/tpm-playground',
  '/openssl',
]

const CONTROLS = 'button:visible, [role="tab"]:visible, input:visible, select:visible'
const RUN = /^(run|execute|start|generate|send|connect|initiali[sz]e)\b/i

for (const [width, height, drawer] of [
  [1280, 800, 380],
  [1440, 900, 440],
] as const) {
  test.describe(`Workbench with the Assistant open, ${width} x ${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })

    for (const route of WORKBENCH_ROUTES) {
      test(`${route}: docked below the tool, controls reachable above the dock`, async ({
        page,
      }) => {
        await seedHub(page)
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({
          timeout: 30_000,
        })
        const panel = await openDrawer(page)
        await expect(panel).toBeVisible()
        await expect(panel).toHaveAttribute('data-assistant-dock', 'bottom')
        await expect(panel.getByRole('button', { name: 'Dock Assistant to side' })).toBeVisible()
        // Wait for the bottom dock's Framer Motion spring slide-up (y: '100%' -> 0) to settle
        await expect
          .poll(
            async () => {
              const box = await panel.boundingBox()
              return box ? Math.round(box.y + box.height) : Infinity
            },
            { message: 'the dock ends at the bottom of the screen' }
          )
          .toBeLessThanOrEqual(height + 1)
        const d = (await panel.boundingBox())!
        expect(d.height, 'the tool keeps more than half of the screen above the dock').toBeLessThan(
          height / 2
        )
        const sideways = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        expect(sideways, 'no sideways scroll').toBeLessThanOrEqual(1)

        // The page leaves room under the tool for the dock: its first controls, and its Run-type button when it has one,
        // end above the dock once scrolled to.
        const controls = page.locator('#main-content').locator(CONTROLS)
        await expect(controls.first()).toBeVisible({ timeout: 30_000 })
        const n = Math.min(await controls.count(), 12)
        expect(n, 'the tool has controls').toBeGreaterThan(0)
        const run = page.locator('#main-content').getByRole('button', { name: RUN }).first()
        const reachable = [...Array.from({ length: n }, (_, i) => controls.nth(i))]
        if (await run.count()) reachable.push(run)
        for (const [i, control] of reachable.entries()) {
          await control.scrollIntoViewIfNeeded()
          const box = await control.boundingBox()
          if (!box || box.width === 0) continue
          expect(box.y + box.height, `control ${i} ends above the dock`).toBeLessThanOrEqual(
            d.y + 1
          )
        }
      })

      test(`${route}: drawer ${drawer} px beside the tool, controls in view`, async ({ page }) => {
        await seedHub(page)
        await page.goto(route)
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({
          timeout: 30_000,
        })
        const panel = await openDrawer(page)
        await panel.getByRole('button', { name: 'Dock Assistant to side' }).click()
        await expect(panel).toHaveAttribute('data-assistant-dock', 'side')
        // the width settles after the drawer's own short slide
        await expect
          .poll(async () => Math.round((await panel.boundingBox())!.width), {
            message: `drawer width on ${route}`,
          })
          .toBe(drawer)
        const d = (await panel.boundingBox())!

        // the page makes room for the drawer once it has moved to the side
        await expect
          .poll(
            async () => {
              const main = (await page.locator('#main-content').boundingBox())!
              return Math.round(main.x + main.width)
            },
            { message: 'the tool ends where the drawer begins' }
          )
          .toBeLessThanOrEqual(Math.round(d.x) + 1)
        const sideways = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        expect(sideways, 'no sideways scroll').toBeLessThanOrEqual(1)

        // The first controls of the tool, and its Run-type button when it has one, are inside what the drawer leaves.
        const controls = page.locator('#main-content').locator(CONTROLS)
        await expect(controls.first()).toBeVisible({ timeout: 30_000 })
        const n = Math.min(await controls.count(), 12)
        expect(n, 'the tool has controls').toBeGreaterThan(0)
        // A control inside a strip that scrolls sideways (the tab row) is reached by scrolling it, so the strip must fit instead.
        for (let i = 0; i < n; i++) {
          const spot = await controls.nth(i).evaluate((el) => {
            let host: Element | null = el
            for (let p = el.parentElement; p; p = p.parentElement) {
              const cs = getComputedStyle(p)
              if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth) host = p
            }
            const r = (host ?? el).getBoundingClientRect()
            return { left: r.left, right: r.right, width: r.width }
          })
          if (spot.width === 0) continue
          expect(spot.right, `control ${i} ends left of the drawer`).toBeLessThanOrEqual(d.x + 1)
          expect(spot.left, `control ${i} starts inside the screen`).toBeGreaterThanOrEqual(-1)
        }
        const run = page.locator('#main-content').getByRole('button', { name: RUN }).first()
        if (await run.count()) {
          const box = (await run.boundingBox())!
          expect(box.x + box.width, 'Run ends left of the drawer').toBeLessThanOrEqual(d.x + 1)
        }
      })
    }
  })
}

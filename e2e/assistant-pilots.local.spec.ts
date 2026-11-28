// SPDX-License-Identifier: AGPL-3.0-only
import { appendFileSync } from 'node:fs'
import { test, expect } from './fixtures/blockAnalytics'
import { PHONE, ask, drawerOf, isPhone, openDrawer, seedHub } from './fixtures/assistantDrawer'

/**
 * The four pilots of the UX grammar (handoff 8.4), measured on the build the server runs, so the same file gives the
 * "before" (the main branch) and the "after" (the integration branch). It asserts nothing about the pages; it writes one JSON
 * line per case to the file named by `PILOT_OUT`:
 *
 *   PILOT_OUT=/path/before.jsonl PLAYWRIGHT_DEV_PORT=4804 npx playwright test --project=local e2e/assistant-pilots.local.spec.ts
 *
 * Per pilot lesson, in both themes, on a wide screen (1,440 x 900) and a phone (390 x 844): the page title size, how many
 * related records the lesson lists and how many clicks it takes to see them all, the clicks to open a related record and
 * come back, how many "Not mapped" cues the page shows, and, from the Assistant, the clicks to step through its resources
 * (the stepper) with the card's height. Per Workbench width (1,280 and 1,440) with the drawer open: the drawer's width and
 * whether the tool's main control is inside the part of the screen the drawer leaves.
 */

const PILOTS: [name: string, path: string][] = [
  ['5G Security', '/learn/5g-security'],
  ['Hybrid Cryptography', '/learn/hybrid-crypto'],
  ['Quantum Threats', '/learn/quantum-threats'],
  ['Executive Quantum Impact', '/learn/exec-quantum-impact'],
]
const OUT = process.env.PILOT_OUT

/** Waits until the number of matches has stayed the same for 1.5 s: the knowledge groups of a lesson load after the page. */
async function settled(count: () => Promise<number>): Promise<number> {
  let last = -1
  let steady = 0
  for (let i = 0; i < 60 && steady < 3; i++) {
    const n = await count()
    steady = n === last ? steady + 1 : 0
    last = n
    await new Promise((r) => setTimeout(r, 500))
  }
  return last
}

const record = (row: Record<string, unknown>) => {
  if (OUT) appendFileSync(OUT, JSON.stringify(row) + '\n')
}

for (const theme of ['light', 'dark'] as const) {
  for (const [vpName, viewport] of [
    ['desktop 1440x900', { width: 1440, height: 900 }],
    ['phone 390x844', PHONE],
  ] as const) {
    test.describe(`Pilot lessons, ${theme}, ${vpName}`, () => {
      test.use({ viewport, serviceWorkers: 'block' })

      for (const [name, path] of PILOTS) {
        test(name, async ({ page }) => {
          await seedHub(page, { theme })
          await page.goto(path)
          const h1 = page.getByRole('heading', { level: 1 }).first()
          await expect(h1).toBeVisible({ timeout: 30_000 })
          const m: Record<string, unknown> = { pilot: name, path, theme, viewport: vpName }
          m.titleFontPx = await h1.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
          m.notMappedCues = await page.getByText('Not mapped', { exact: false }).count()

          // The lesson's related records: the "Related resources" box, groups closed until opened.
          const box = page.getByTestId('lesson-resources')
          await box.scrollIntoViewIfNeeded().catch(() => undefined)
          await settled(() => box.locator('a, button[aria-expanded]').count())
          m.relatedBoxShown = (await box.count()) > 0
          if (m.relatedBoxShown) {
            m.relatedLinksAtFirstView = await box.locator('a').count()
            m.relatedBoxHeightClosed = Math.round((await box.boundingBox())?.height ?? 0)
            const closed = box.locator('button[aria-expanded="false"]')
            const toOpen = await closed.count()
            let clicks = 0
            for (let i = 0; i < toOpen; i++) {
              // each click opens one group; the list of closed buttons shrinks as they open
              const b = box.locator('button[aria-expanded="false"]').first()
              if (!(await b.count())) break
              await b.click()
              clicks++
            }
            m.clicksToListEveryRelatedRecord = clicks
            m.relatedLinksAll = await box.locator('a').count()
            m.relatedBoxHeightOpen = Math.round((await box.boundingBox())?.height ?? 0)

            // Open the first related lesson and come back.
            const first = box.locator('a[href^="/learn/"]').first()
            if (await first.count()) {
              const href = await first.getAttribute('href')
              await first.click()
              await page.waitForURL((u) => u.pathname !== path, { timeout: 15_000 })
              m.relatedOpenedUrl = new URL(page.url()).pathname
              m.relatedOpenedExpected = href
              await page.goBack()
              await page.waitForURL((u) => u.pathname === path, { timeout: 15_000 })
              m.clicksToOpenRelatedAndBack = 2
              m.backReturnedToLesson = new URL(page.url()).pathname === path
            }
          }

          // The Assistant's stepper for the lesson's own name.
          await expect(h1).toBeVisible()
          const drawer = await openDrawer(page)
          const answer = await ask(page, drawer, `What is the lesson “${name}” about?`)
          const tabs = answer.getByRole('tab')
          const labels = await tabs.evaluateAll((els) =>
            els.map((e) => e.getAttribute('aria-label') ?? '')
          )
          const counts = labels
            .filter((l) => !l.startsWith('Top 5'))
            .map((l) => Number(/(\d+) resources?$/.exec(l)?.[1] ?? 0))
          const total = counts.reduce((a, b) => a + b, 0)
          m.assistantResources = total
          m.assistantTabs = labels.length
          m.assistantNextClicksToSeeAll = Math.max(total - 1, 0)
          const list = (await drawer.getByTestId('assistant-list').boundingBox())!
          const card = (await answer.boundingBox())!
          m.assistantCardHeight = Math.round(card.height)
          m.assistantCardFits =
            card.y >= list.y - 1 && card.y + card.height <= list.y + list.height + 1
          await expect(drawerOf(page)).toBeVisible()
          m.sheet = isPhone(page)
          record(m)
        })
      }
    })
  }
}

// The Workbench budget (C5): a tool page with the drawer open.
for (const [width, height] of [
  [1280, 800],
  [1440, 900],
] as const) {
  test.describe(`Workbench with the drawer open, ${width}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    test(`/playground/hsm at ${width} px`, async ({ page }) => {
      await seedHub(page)
      await page.goto('/playground/hsm')
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 30_000 })
      const drawer = await openDrawer(page)
      const d = (await drawer.boundingBox())!
      const main = (await page.locator('#main-content').boundingBox())!
      const controls = page.locator('#main-content').getByRole('button').first()
      const c = (await controls.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }
      record({
        workbench: '/playground/hsm',
        viewportWidth: width,
        drawerWidth: Math.round(d.width),
        contentLeft: Math.round(main.x),
        contentWidth: Math.round(main.width),
        contentRight: Math.round(main.x + main.width),
        drawerLeft: Math.round(d.x),
        contentOverlapsDrawerPx: Math.max(0, Math.round(main.x + main.width - d.x)),
        firstControlRight: Math.round(c.x + c.width),
        firstControlInView: c.width > 0 && c.x + c.width <= d.x && c.y + c.height <= height,
      })
    })
  })
}

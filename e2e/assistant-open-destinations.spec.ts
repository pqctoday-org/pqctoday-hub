// SPDX-License-Identifier: AGPL-3.0-only
import { type Page } from '@playwright/test'
import { test, expect } from './fixtures/blockAnalytics'
import {
  PHONE,
  WIDE,
  ask,
  answerOf,
  drawerOf,
  isPhone,
  openDrawer,
  returnControl,
  reveal,
  seedHub,
} from './fixtures/assistantDrawer'

/** Set E2E_SHOT_DIR to also save screenshots of the opened screens. */
const SHOTS = process.env.E2E_SHOT_DIR

/**
 * A row of an answer that opens a record on another page: the record opens in the page's record viewer
 * (the one right-hand panel, a bottom sheet on a phone), which must be fully visible and usable (never
 * under the Assistant drawer), the way back must be reachable with a real pointer, and returning shows
 * the answer again. Real pointer clicks throughout.
 */

/** The opened record: the shared record viewer, named after its record. */
const recordViewer = (page: Page) => page.getByRole('complementary', { name: /^Record: / }).last()

const KINDS: readonly {
  kind: string
  question: string
  open: string | RegExp
  url: RegExp
  /** A plain page with no record viewer at either width (a lesson): only the way back is checked. */
  plainPage?: boolean
}[] = [
  {
    kind: 'Library',
    question: 'FIPS 203',
    open: /^Library document/,
    url: /\/library\?ref=/,
  },
  {
    kind: 'Library reference row',
    question: 'When is the CNSA 2.0 deadline?',
    open: 'Open reference: CNSA 2.0 Frequently Asked Questions',
    url: /\/library\?ref=/,
  },
  {
    kind: 'Lesson',
    question: 'When is the CNSA 2.0 deadline?',
    open: 'Go to module: Government & Defense PQC',
    url: /\/learn\/government-defense-pqc/,
    plainPage: true,
  },
  {
    kind: 'Compliance',
    question: 'When is the CNSA 2.0 deadline?',
    open: 'Go to page: CNSA 2.0',
    url: /\/compliance\?framework=CNSA-2/,
  },
  {
    kind: 'Threats',
    question: 'harvest now decrypt later threat',
    // AUS-GOV-001's description no longer uses the harvest-now-decrypt-later wording (approved
    // field correction, 4.239), so the answer stopped offering it. FIN-003 names the HNDL risk itself.
    open: /^Go to page: FIN-003/,
    url: /\/threats\?id=FIN-003/,
  },
  {
    kind: 'Leaders',
    question: 'who leads PQC standards',
    open: /^Go to page: Steve Stevens/,
    url: /\/leaders\?leader=/,
  },
]

/**
 * Where the opened record is topmost: its own centre and its right edge, where the docked drawer sits. The drawer steps
 * behind a record viewer that opens while it shows one animation frame after the viewer appears (it watches the page),
 * so the points are read until they are all the record's, not once the instant it shows.
 */
async function expectRecordOnTop(page: Page) {
  const probe = () =>
    page.evaluate(() => {
      const viewers = [...document.querySelectorAll<HTMLElement>('[data-record-viewer]')]
      const viewer = viewers[viewers.length - 1]
      if (!viewer) return { found: false, hits: [] as boolean[] }
      const box = viewer.getBoundingClientRect()
      const points: [number, number][] = [
        [box.left + box.width / 2, box.top + box.height / 2],
        [Math.min(box.right, window.innerWidth) - 40, box.top + box.height / 2],
        [Math.min(box.right, window.innerWidth) - 40, box.top + 120],
      ]
      return {
        found: true,
        hits: points.map(([x, y]) => {
          const hit = document.elementFromPoint(x, y)
          return Boolean(hit) && !hit!.closest('[data-assistant-layout]')
        }),
      }
    })
  await expect
    .poll(probe, {
      message: 'nothing of the Assistant drawer covers the opened record',
      timeout: 5_000,
    })
    .toEqual({ found: true, hits: [true, true, true] })
}

for (const [name, viewport] of [
  ['wide screen', WIDE],
  ['390 px phone', PHONE],
] as const) {
  test.describe(`Opening a record from an answer, on a ${name}`, () => {
    test.use({ viewport, serviceWorkers: 'block' })

    test.beforeEach(async ({ page }) => {
      await seedHub(page)
    })

    for (const { kind, question, open, url, plainPage } of KINDS) {
      test(`${kind}: the opened record is fully visible and usable, and the way back restores the answer`, async ({
        page,
      }) => {
        test.setTimeout(60_000)
        await page.goto('/learn')
        const drawer = await openDrawer(page)
        const answer = await ask(page, drawer, question)
        // Step through the card until the resource's action is on screen, as a learner does.
        const action = await reveal(
          answer,
          typeof open === 'string'
            ? answer.getByRole('button', { name: open, exact: true })
            : answer.getByRole('button', { name: open }).first()
        )
        await action.click()
        await expect(page).toHaveURL(url)

        if (plainPage) {
          // A lesson: no record viewer. The way back is offered on the page, on a phone too.
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({
            timeout: 30_000,
          })
          const back = returnControl(page)
          await expect(back).toBeVisible()
          if (isPhone(page)) await expect(drawerOf(page)).toHaveCount(0)
          await back.click()
          await expect(page).toHaveURL(/\/learn$/)
          if (!isPhone(page)) await expect(answerOf(drawerOf(page), question)).toBeVisible()
          return
        }

        const record = recordViewer(page)
        await expect(record).toBeVisible({ timeout: 30_000 })
        if (SHOTS)
          await page.screenshot({
            path: `${SHOTS}/after-open-${kind.toLowerCase().replace(/ /g, '-')}-${viewport.width}.png`,
          })
        await expectRecordOnTop(page)

        // The way back is reachable with a real pointer, and stays out of the record's way.
        const back = returnControl(page)
        await expect(back).toHaveCount(1)
        await expect(back).toBeVisible()
        expect(
          await back.evaluate((el) => {
            const r = el.getBoundingClientRect()
            return el.contains(
              document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
            )
          }),
          'nothing covers the way back'
        ).toBe(true)
        if (isPhone(page)) {
          await expect(drawerOf(page)).toHaveCount(0)
        } else {
          // Beside the page, the drawer is still mounted, behind the record.
          await expect(drawerOf(page)).toBeAttached()
        }

        // The record is usable: a real pointer click on its own Close control closes it.
        const close = record.getByRole('button', { name: /^close/i }).first()
        if ((await close.count()) > 0 && (await close.isVisible())) {
          const box = (await close.boundingBox())!
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
          await expect(record).toHaveCount(0)
          if (!isPhone(page)) {
            // With the record closed, the drawer is in front again and its answer is still there.
            await expect(drawerOf(page)).toBeVisible()
            await expect(drawerOf(page)).toHaveClass(/z-panel(?!-)/)
            await expect(answerOf(drawerOf(page), question)).toBeVisible()
          }
        } else {
          const box = (await back.boundingBox())!
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
          await expect(page).toHaveURL(/\/learn/)
          if (!isPhone(page)) {
            await expect(answerOf(drawerOf(page), question)).toBeVisible()
          }
        }
      })
    }

    test('Library: "Back to your answer" returns to the answer with the drawer in front', async ({
      page,
    }) => {
      await page.goto('/learn')
      const drawer = await openDrawer(page)
      const answer = await ask(page, drawer, 'FIPS 203')
      await (
        await reveal(answer, answer.getByRole('button', { name: /^Library document/ }))
      ).click()
      await expect(page).toHaveURL(/\/library\?ref=/)
      await expect(recordViewer(page)).toBeVisible({ timeout: 30_000 })
      const back = returnControl(page)
      await expect(back).toBeVisible()
      const box = (await back.boundingBox())!
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await expect(page).toHaveURL(/\/learn/)
      await expect(returnControl(page)).toHaveCount(0)
      if (!isPhone(page)) {
        await expect(answerOf(drawerOf(page), 'FIPS 203')).toBeVisible()
        await expect(drawerOf(page)).toHaveClass(/z-panel(?!-)/)
      }
    })
  })
}

// SPDX-License-Identifier: AGPL-3.0-only
import { getViolations, injectAxe } from 'axe-playwright'
import type { Locator, Page } from '@playwright/test'
import { test, expect } from './fixtures/blockAnalytics'
import {
  PHONE,
  WIDE,
  ask,
  answerOf,
  drawerOf,
  isPhone,
  barToggleOf,
  dismissMoreMenu,
  openDrawer,
  moreOf,
  openMoreMenu,
  openerOf,
  pressBarToggle,
  seedHub,
} from './fixtures/assistantDrawer'

/**
 * Glossary, Guide, Sources and FAQ open in the same side drawer as the Assistant and Bookmarks: beside
 * the page on a wide screen, as a full-screen sheet on a phone, one view at a time. On a wide screen
 * the top bar's control is pressed while its view is open and pressing it again closes it. Real pointer
 * clicks throughout.
 */

/** Set E2E_SHOT_DIR to also save screenshots of each view. */
const SHOTS = process.env.E2E_SHOT_DIR

const VIEWS = [
  { button: 'Glossary', title: 'Glossary', phoneEntry: /^Glossary/ },
  { button: 'Guide', title: 'Page guide', phoneEntry: null },
  { button: 'Sources', title: 'Authoritative sources', phoneEntry: /^Sources/ },
  { button: 'FAQ', title: 'FAQ', phoneEntry: /^FAQ/ },
] as const

type View = (typeof VIEWS)[number]

const regionOf = (page: Page, title: string): Locator =>
  page.getByRole('dialog', { name: title, exact: true })

/** Opens a view the way a learner does at this width. */
async function openView(page: Page, view: View): Promise<Locator> {
  if (!isPhone(page)) {
    await pressBarToggle(page, view.button)
  } else if (view.phoneEntry) {
    await openerOf(page).click()
    await page
      .getByTestId('mobile-page-actions-sheet')
      .getByRole('button', { name: view.phoneEntry })
      .click()
  } else {
    await page.getByRole('button', { name: 'Guide', exact: true }).click()
  }
  const region = regionOf(page, view.title)
  await expect(region).toBeVisible({ timeout: 15_000 })
  return region
}

/**
 * The one row of topic chips that scrolls sideways by design instead of wrapping (FAQ, owner decision 108): the
 * filter group of a `FilterRow` with `scroll`.
 */
const CHIP_STRIP = '[data-page-part="E"] > [role="group"][aria-label="Filter"]'

/**
 * True when nothing in the drawer reaches past its right edge or scrolls sideways. The one exception is a chip strip
 * that scrolls by design: the strip itself must fit the drawer, and scrolled to its end it must show its last chip
 * whole, so no chip is out of reach.
 */
const noSideScroll = (region: Locator) =>
  region.evaluate((el, strip) => {
    const edge = el.getBoundingClientRect().right + 1
    const strips = Array.from(el.querySelectorAll<HTMLElement>(strip))
    const reachable = strips.every((s) => {
      const last = s.lastElementChild as HTMLElement | null
      if (!last) return true
      const before = s.scrollLeft
      s.scrollLeft = s.scrollWidth
      const fits = last.getBoundingClientRect().right <= s.getBoundingClientRect().right + 1
      s.scrollLeft = before
      return fits
    })
    return (
      reachable &&
      Array.from(el.querySelectorAll<HTMLElement>('*')).every((b) => {
        const box = b.getBoundingClientRect()
        if (box.width <= 1 || box.height <= 1) return true // clipped helpers such as screen-reader text
        if (strips.some((s) => s !== b && s.contains(b))) return true // a chip inside the strip, reached by scrolling it
        const scrolls =
          b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).overflowX !== 'visible'
        return box.right <= edge && (!scrolls || strips.includes(b))
      })
    )
  }, CHIP_STRIP)

/** Follows an in-app link of the left rail; when an open drawer compacts the rail to icons, opens its group button first. */
async function followRailLink(page: Page, href: string, group: RegExp) {
  const rail = page.getByRole('complementary', { name: 'Site navigation rail' })
  const link = rail.locator(`a[href="${href}"]`)
  if (!(await link.isVisible())) await rail.getByRole('button', { name: group }).click()
  await link.click()
}

for (const [name, viewport] of [
  ['wide screen', WIDE],
  ['390 px phone', PHONE],
] as const) {
  test.describe(`Drawer views on a ${name}`, () => {
    test.use({ viewport, serviceWorkers: 'block' })

    test.beforeEach(async ({ page }) => {
      await seedHub(page)
    })

    for (const view of VIEWS) {
      test(`${view.button}: opens in the drawer, fits it, and closes again`, async ({ page }) => {
        test.setTimeout(60_000)
        await page.goto('/library')
        const region = await openView(page, view)
        await region.evaluate(() => new Promise((r) => setTimeout(r, 400)))
        expect(await noSideScroll(region), 'nothing scrolls sideways in the drawer').toBe(true)

        if (!isPhone(page)) {
          // Guide, Sources, Glossary and FAQ are rows of the More menu; the row is pressed while its view is open.
          await openMoreMenu(page)
          const button = barToggleOf(page, view.button)
          await expect(button).toHaveAttribute('aria-pressed', 'true')
          await dismissMoreMenu(page)
          // Beside the page, not over it.
          const [main, drawer] = await Promise.all([
            page.locator('#main-content').boundingBox(),
            region.boundingBox(),
          ])
          expect(main!.x + main!.width).toBeLessThanOrEqual(drawer!.x + 1)
          // Pressing it again closes it, and the row is not pressed.
          await pressBarToggle(page, view.button)
          await expect(regionOf(page, view.title)).toHaveCount(0)
          await openMoreMenu(page)
          await expect(barToggleOf(page, view.button)).toHaveAttribute('aria-pressed', 'false')
        } else {
          await region.getByRole('button', { name: 'Close', exact: true }).click()
          await expect(regionOf(page, view.title)).toHaveCount(0)
        }
      })

      test(`${view.button}: axe finds no serious problem in the drawer`, async ({ page }) => {
        test.setTimeout(60_000)
        await page.goto('/library')
        const region = await openView(page, view)
        await page.waitForTimeout(500)
        await injectAxe(page)
        const element = await region.elementHandle()
        const violations = await getViolations(page, element!, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
        })
        expect(
          violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
          JSON.stringify(violations.map((v) => v.id))
        ).toEqual([])
      })
    }

    test('Escape closes the drawer and focus returns to the view button', async ({ page }) => {
      test.skip(isPhone(page), 'the phone sheet closes with its Close control')
      await page.goto('/library')
      await page.getByRole('heading', { level: 1 }).first().waitFor()
      await openMoreMenu(page)
      await barToggleOf(page, 'Glossary').click()
      await expect(regionOf(page, 'Glossary')).toBeVisible({ timeout: 15_000 })
      await page.keyboard.press('Escape')
      await expect(regionOf(page, 'Glossary')).toHaveCount(0)
      // Glossary is a row of the More menu, which closed on the choice: its button stands for it.
      await expect(moreOf(page)).toBeFocused()
    })

    test('the Assistant keeps its answer when the drawer shows the Glossary and comes back', async ({
      page,
    }) => {
      test.skip(isPhone(page), 'switching between views is by the top bar on a wide screen')
      await page.goto('/library')
      const drawer = await openDrawer(page)
      await ask(page, drawer, 'What is ML-KEM?')
      const bar = page.getByRole('banner')
      await pressBarToggle(page, 'Glossary')
      await expect(regionOf(page, 'Glossary')).toBeVisible()
      await expect(bar.getByRole('button', { name: 'Assistant', exact: true })).toHaveAttribute(
        'aria-pressed',
        'false'
      )
      await bar.getByRole('button', { name: 'Assistant', exact: true }).click()
      await expect(answerOf(drawerOf(page), 'What is ML-KEM?')).toBeVisible()
    })

    test('Guide and Sources follow the route, and a route without them closes the view', async ({
      page,
    }) => {
      test.skip(isPhone(page), 'the route links are in the wide top bar and rail')
      await page.goto('/library')
      await openView(page, VIEWS[2])
      const sources = regionOf(page, 'Authoritative sources')
      await expect(sources.getByText('Sources referenced for Library data')).toBeVisible()
      await followRailLink(page, '/migrate', /^Open Workflow/)
      await expect(page).toHaveURL(/\/migrate/)
      await expect(sources.getByText('Sources referenced for Migrate data')).toBeVisible()

      await pressBarToggle(page, 'Guide')
      const guide = regionOf(page, 'Page guide')
      await expect(guide).toBeVisible()
      const migrateGuide = await guide.innerText()
      await followRailLink(page, '/library', /^Open Reference/)
      await expect(page).toHaveURL(/\/library/)
      await expect.poll(() => guide.innerText()).not.toBe(migrateGuide)

      // A page with neither closes a drawer left on them.
      await page.locator('a[href="/terms"]:visible').first().click()
      await expect(page).toHaveURL(/\/terms/)
      await expect(regionOf(page, 'Page guide')).toHaveCount(0)
      await openMoreMenu(page)
      await expect(barToggleOf(page, 'Sources')).toHaveCount(0)
      await expect(barToggleOf(page, 'Guide')).toHaveCount(0)
    })
  })
}

test.describe('Screens of the four views', () => {
  test.skip(!SHOTS, 'set E2E_SHOT_DIR to save them')
  for (const [name, viewport] of [
    ['wide', WIDE],
    ['phone', PHONE],
  ] as const) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${name}, ${theme}`, async ({ page }) => {
        test.setTimeout(90_000)
        await page.setViewportSize(viewport)
        await seedHub(page, { theme })
        await page.goto('/library')
        for (const view of VIEWS) {
          const region = await openView(page, view)
          await page.waitForTimeout(700)
          await page.screenshot({
            path: `${SHOTS}/drawer-${view.button.toLowerCase()}-${name}-${theme}.png`,
          })
          await region.getByRole('button', { name: 'Close', exact: true }).click()
          await expect(regionOf(page, view.title)).toHaveCount(0)
        }
      })
    }
  }
})

/* The top bar's own controls stay in view, with any drawer view open or closed. */
const TOGGLE_NAMES = ['Assistant', 'Bookmarks', 'Glossary', 'Guide', 'Sources', 'FAQ'] as const

/** Whether the top bar fits its box: nothing to scroll to, and every visible button inside the bar and the window. */
const barFits = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>('header[role="banner"]')
    if (!bar) return { found: false } as const
    const box = bar.getBoundingClientRect()
    const outside = Array.from(bar.querySelectorAll<HTMLElement>('button, a'))
      .filter((el) => el.getBoundingClientRect().width > 0)
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return (
          r.left < box.left - 1 ||
          r.right > box.right + 1 ||
          r.right > window.innerWidth + 1 ||
          r.top < box.top - 1 ||
          r.bottom > box.bottom + 1
        )
      })
      .map((el) => el.getAttribute('aria-label') ?? el.textContent ?? '')
    return {
      found: true,
      noScroll: bar.scrollWidth <= bar.clientWidth + 1,
      outside,
    } as const
  })

for (const size of [
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
]) {
  test.describe(`Top bar toggles at ${size.width} px`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })

    test.beforeEach(async ({ page }) => {
      await seedHub(page)
    })

    for (const name of TOGGLE_NAMES) {
      test(`with ${name} open, the top bar fits without scrolling, ${name} is pressed, one press closes it`, async ({
        page,
      }) => {
        test.setTimeout(60_000)
        await page.goto('/library')
        // Wait for the page itself: its own actions (Info, Export, Endorse, Flag, Cite) join the More menu.
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({
          timeout: 30_000,
        })
        await expect(page.getByText(/^[\d,]+ records$/)).toBeVisible({ timeout: 30_000 })
        await pressBarToggle(page, name)
        await page.waitForTimeout(500)
        const fit = await barFits(page)
        expect(fit.found).toBe(true)
        if (fit.found) {
          expect(fit.noScroll, 'the bar has nothing to scroll to').toBe(true)
          expect(fit.outside).toEqual([])
        }
        // Every drawer control is there to press: its own button, or its row in the More menu.
        await openMoreMenu(page)
        for (const other of TOGGLE_NAMES) {
          const control = barToggleOf(page, other)
          await expect(control).toBeVisible()
          const box = (await control.boundingBox())!
          expect(box.width).toBeGreaterThanOrEqual(24)
          expect(box.x + box.width).toBeLessThanOrEqual(size.width + 1)
        }
        await expect(barToggleOf(page, name)).toHaveAttribute('aria-pressed', 'true')
        if (SHOTS && name === 'Glossary' && size.width === 1280) {
          await page.screenshot({ path: `${SHOTS}/topbar-glossary-open-1280-light.png` })
        }
        if (SHOTS && name === 'Assistant' && size.width === 1024) {
          await page.screenshot({ path: `${SHOTS}/topbar-assistant-open-1024-light.png` })
        }
        // One press on the pressed control closes the view.
        await dismissMoreMenu(page)
        await pressBarToggle(page, name)
        await openMoreMenu(page)
        await expect(barToggleOf(page, name)).toHaveAttribute('aria-pressed', 'false')
      })
    }
  })
}

test.describe('Top bar toggles with room to spare', () => {
  test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

  test('at 1440 px with no drawer open, the labels are shown', async ({ page }) => {
    await seedHub(page)
    await page.goto('/library')
    await expect(page.getByText(/^[\d,]+ records$/)).toBeVisible({ timeout: 30_000 })
    for (const name of ['Assistant', 'Bookmarks']) {
      await expect(barToggleOf(page, name)).toHaveText(name)
    }
    await openMoreMenu(page)
    for (const name of ['Glossary', 'Guide', 'Sources', 'FAQ']) {
      await expect(barToggleOf(page, name)).toHaveText(name)
    }
    await dismissMoreMenu(page)
    const fit = await barFits(page)
    expect(fit.found && fit.noScroll).toBe(true)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/topbar-closed-1440-light.png` })
  })

  test('dark theme, Glossary open at 1280 px', async ({ page }) => {
    test.skip(!SHOTS, 'set E2E_SHOT_DIR to save it')
    await page.setViewportSize({ width: 1280, height: 800 })
    await seedHub(page, { theme: 'dark' })
    await page.goto('/library')
    await expect(page.getByText(/^[\d,]+ records$/)).toBeVisible({ timeout: 30_000 })
    await pressBarToggle(page, 'Glossary')
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${SHOTS}/topbar-glossary-open-1280-dark.png` })
  })
})

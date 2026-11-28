// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The phone shell (below 1,024 px) shows the same page composition as a wide screen for Threats,
 * Compliance, Timeline, Library, Algorithms, Patents, Community, Migrate, Command Center, Assess and
 * Report: one H1 in the Page title style (20 px, Fredoka), no horizontal spill, at most six tabs, a
 * record that opens as a bottom sheet capped at min(40dvh, 340px) and sitting above the bottom bar,
 * and axe clean in both themes. The mobile shell is ON here: this is the real phone.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'
import { seedHub, PHONE } from './fixtures/assistantDrawer'

test.use({ reducedMotion: 'reduce' })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
}

const PAGES = [
  { name: 'Threats', path: '/threats' },
  { name: 'Compliance', path: '/compliance' },
  { name: 'Timeline', path: '/timeline' },
  { name: 'Library', path: '/library' },
  { name: 'Algorithms', path: '/algorithms' },
  { name: 'Patents', path: '/patents' },
  { name: 'Community', path: '/leaders' },
  { name: 'Migrate', path: '/migrate' },
  { name: 'Command Center', path: '/business' },
  { name: 'Assess', path: '/assess' },
  { name: 'Report', path: '/report' },
]

for (const theme of ['light', 'dark'] as const) {
  for (const p of PAGES) {
    test(`${p.name} on a phone (${theme}): one 20 px page title, no spill, at most six tabs, axe clean`, async ({
      page,
    }) => {
      test.setTimeout(120_000)
      await page.setViewportSize(PHONE)
      await seedHub(page, { theme })
      await page.goto(p.path)
      await expect(page.locator('h1').first()).toBeAttached({ timeout: 30_000 })
      // While the app's code loads, a "PQC Today / Initializing application modules…"
      // screen shows its own H1; it is replaced by the page's H1 a moment later. Wait for
      // it to go so the checks below read the page's own title, not a node that React is
      // about to remove (a removed node reports an empty computed style).
      await expect(page.getByRole('status', { name: 'Loading application' })).toHaveCount(0, {
        timeout: 30_000,
      })
      // Then each route paints a page-shaped loading skeleton (with its own page-title H1
      // and aria-busy blocks) until its code and data arrive, and swaps in the real page.
      // Check the real page, not the skeleton.
      await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 })
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await page.waitForLoadState('networkidle').catch(() => {})

      // Read in one step in the page, so the H1 measured is the one on screen right now.
      const title = await page.evaluate(() => {
        const h1s = document.querySelectorAll('h1')
        const cs = getComputedStyle(h1s[0])
        return {
          count: h1s.length,
          size: cs.fontSize,
          family: cs.fontFamily,
          weight: cs.fontWeight,
        }
      })
      expect(title.count).toBe(1)
      expect(title.size).toBe('20px')
      expect(title.family).toMatch(/Fredoka/)
      expect(Number(title.weight)).toBeGreaterThanOrEqual(700)

      // No element sticks out past the screen unless it sits inside its own sideways scroller.
      const spill = await page.evaluate(() => {
        const width = window.innerWidth
        const inScroller = (el: Element) => {
          for (let a = el.parentElement; a; a = a.parentElement) {
            const o = getComputedStyle(a).overflowX
            if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth) return true
          }
          return false
        }
        return Array.from(document.querySelectorAll('main *'))
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width > 0 && r.height > 0 && r.right > width + 1 && !inScroller(el)
          })
          .map((el) => `${el.tagName}.${String(el.className).slice(0, 40)}`)
          .slice(0, 5)
      })
      expect(spill).toEqual([])

      const tabs = await page
        .locator('main [role="tablist"]')
        .first()
        .locator('[role="tab"]')
        .count()
      expect(tabs).toBeLessThanOrEqual(6)

      await injectAxe(page)
      await checkA11y(page, undefined, A11Y)
    })
  }
}

const SHEET_PAGES = [
  { name: 'Library', path: '/library', row: '[data-record-tag]', tag: /^LIB:/ },
  // Patents opens on Insights (charts, no record rows); its records are listed on the
  // Explore tab, whose address is ?tab=explore. Explore keeps the wide-screen table in the
  // page but hidden below 768 px, and shows the phone list instead, so the row is the
  // first VISIBLE record.
  { name: 'Patents', path: '/patents?tab=explore', row: '[data-record-tag]:visible', tag: /^PAT:/ },
  { name: 'Community', path: '/leaders', row: '[data-record-tag]', tag: /^LDR:/ },
]

for (const p of SHEET_PAGES) {
  test(`${p.name} on a phone: a row opens a bottom sheet of at most min(40dvh, 340px), above the bottom bar`, async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await page.setViewportSize(PHONE)
    await seedHub(page)
    await page.goto(p.path)
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
    const row = page.locator(p.row).first()
    await expect(row).toHaveAttribute('data-record-tag', p.tag, { timeout: 30_000 })
    await row.scrollIntoViewIfNeeded()
    await row.click()
    await expect(page).toHaveURL(/[?&]open=/)
    const sheet = page.getByRole('complementary', { name: /^Record:/ })
    await expect(sheet).toBeVisible()
    const box = await sheet.boundingBox()
    const bar = await page.locator('[data-mobile-bottom-bar]').boundingBox()
    expect(box).not.toBeNull()
    expect(bar).not.toBeNull()
    expect(box!.height).toBeLessThanOrEqual(Math.min(0.4 * PHONE.height, 340) + 1)
    expect(box!.y + box!.height).toBeLessThanOrEqual(bar!.y + 1)
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
  })
}

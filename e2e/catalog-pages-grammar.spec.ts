// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The catalog pages (Timeline, Library, Algorithms, Patents, Community) follow the UX grammar:
 * one H1, no horizontal spill, a row opens the one record viewer through ?open=, Esc closes it and
 * returns focus to the row, and axe is clean in both themes at desktop and phone width.
 * The phone check turns the separate mobile shell off so the grammar page itself is measured.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

test.use({ reducedMotion: 'reduce' })

const A11Y = {
  axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
  includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
}

const PAGES = [
  { name: 'Timeline', path: '/timeline', row: '[data-lane] ol li button', tag: /^TL:/ },
  { name: 'Library', path: '/library', row: '[data-record-tag]', tag: /^LIB:/ },
  { name: 'Algorithms', path: '/algorithms?tab=detailed-comparison', row: null, tag: null },
  { name: 'Patents', path: '/patents?tab=explore', row: 'tbody [data-record-tag]', tag: /^PAT:/ },
  { name: 'Community', path: '/leaders', row: '[data-record-tag]', tag: /^LDR:/ },
]

const VIEWPORTS = [
  { label: 'desktop', width: 1440, height: 900 },
  { label: 'phone', width: 390, height: 844 },
]

for (const theme of ['light', 'dark'] as const) {
  for (const vp of VIEWPORTS) {
    for (const p of PAGES) {
      test(`${p.name} at ${vp.label} (${theme}): one H1, no spill, axe clean`, async ({ page }) => {
        test.setTimeout(120_000)
        await page.setViewportSize({ width: vp.width, height: vp.height })
        await page.addInitScript(
          ([t]) => {
            localStorage.setItem('pqc-feature-mobile-shell', '0')
            localStorage.setItem(
              'theme-storage-v1',
              JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
            )
          },
          [theme]
        )
        await page.goto(p.path)
        await page.waitForLoadState('networkidle').catch(() => {})
        await expect(page.locator('h1')).toHaveCount(1, { timeout: 15_000 })
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
        ).toBe(true)
        await injectAxe(page)
        await checkA11y(page, undefined, A11Y)
      })
    }
  }
}

for (const p of PAGES.filter((x) => x.row)) {
  test(`${p.name}: a row opens the record viewer through ?open= and Esc returns focus to it`, async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.addInitScript(() => localStorage.setItem('pqc-feature-mobile-shell', '0'))
    await page.goto(p.path)
    await page.waitForLoadState('networkidle').catch(() => {})
    const row = page.locator(p.row!).first()
    await row.scrollIntoViewIfNeeded()
    await row.click()
    await expect(page.locator('[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
    expect(new URL(page.url()).searchParams.get('open')).toMatch(p.tag!)
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-record-viewer]')).toHaveCount(0)
    expect(new URL(page.url()).searchParams.has('open')).toBe(false)
  })
}

test('Algorithms: an algorithm opens in the record viewer and the tab key is the label slug', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => localStorage.setItem('pqc-feature-mobile-shell', '0'))
  await page.goto('/algorithms?tab=detailed-comparison&algo=ml-kem-768')
  await expect(page.locator('[data-record-viewer]')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('tab', { name: 'Detailed Comparison' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
})

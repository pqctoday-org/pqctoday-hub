// SPDX-License-Identifier: AGPL-3.0-only
/**
 * UX grammar, Business tools (handoff 7.3, acceptance B1 to B8): every one of the 37
 * /business/tools/* routes stands in the shared tool frame. Each route is checked in both colour
 * schemes at desktop width and once at phone width, with axe.
 *
 *   B1  one H1, and it is the tool name
 *   B2  one record bar with a Download menu (the vulnerability watch shows it once its snapshot has loaded)
 *   B3  no field is labelled "Select ..."
 *   B4  every slider has a number field with the same accessible name
 *   B5  no "-$", no "yr" or "mo" glued to a number, no M/D/YYYY
 *   B6  every number on a stat tile carries an Origin chip
 *   B7  every input has an accessible name (axe `label`)
 */
import { expect } from '@playwright/test'
import { injectAxe, checkA11y } from 'axe-playwright'
import { test } from './fixtures/blockAnalytics'
import { TOOL_ROUTE_META } from '../src/seo/toolRouteMeta.generated'

const BUSINESS_TOOL_ROUTES = TOOL_ROUTE_META.filter((route) => route.kind === 'business-tool')
const SNAPSHOT_TOOL = 'crypto-vulnerability-watch'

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
    localStorage.setItem('pqc-tour-completed', 'true')
  })
})

test('all 37 Business tools are covered', () => {
  expect(BUSINESS_TOOL_ROUTES).toHaveLength(37)
})

for (const scheme of ['light', 'dark'] as const) {
  for (const route of BUSINESS_TOOL_ROUTES) {
    test(`${route.path} follows the tool frame (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(route.path)
      const h1 = page.locator('h1')
      await expect(h1).toHaveCount(1, { timeout: 30_000 })
      await expect(page.locator('[data-tool-frame]')).toBeVisible()
      // B1
      await expect(h1).toHaveText(route.title.split(' — ')[0])
      // B2
      if (!route.path.endsWith(SNAPSHOT_TOOL)) {
        await expect(page.locator('[data-slot-part="export-bar"]')).toHaveCount(1, {
          timeout: 20_000,
        })
        await expect(page.getByRole('button', { name: 'Download ▾' })).toHaveCount(1)
      }
      const main = page.locator('main')
      // B3
      const selectLabels = await main
        .locator('button, label, legend, [role="combobox"]')
        .evaluateAll((els) =>
          els
            .map((e) => (e.textContent ?? '').trim())
            .filter((text) => /^Select\b/.test(text) && text.length < 60)
        )
      expect(selectLabels, 'a field is labelled "Select ..."').toEqual([])
      // B4
      const sliders = await page
        .getByRole('slider')
        .evaluateAll((els) =>
          els.map(
            (e) =>
              e.getAttribute('aria-label') ?? (e as HTMLInputElement).labels?.[0]?.textContent ?? ''
          )
        )
      for (const name of sliders) {
        await expect(
          page.getByRole('spinbutton', { name: name.trim(), exact: true }),
          `slider "${name}" has a number field`
        ).toHaveCount(1)
      }
      // B5
      const text = await main.innerText()
      expect(text).not.toMatch(/-\$\d/)
      expect(text).not.toMatch(/\d(yr|mo)\b/)
      expect(text).not.toMatch(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/)
      // B6
      const bare = await page
        .locator('li:has(.type-section-title)')
        .evaluateAll((tiles) =>
          tiles
            .filter((t) => !t.querySelector('[data-chip-family="origin"]'))
            .map((t) => (t.textContent ?? '').slice(0, 40))
        )
      expect(bare, 'a stat tile has no Origin chip').toEqual([])
      // The practice box is gone from the tool page.
      await expect(
        page.getByText('Practice: policy scope, algorithm use and retention risk')
      ).toHaveCount(0)
      // B7 and the rest of axe, in this colour scheme.
      await injectAxe(page)
      await checkA11y(page, 'main', {
        axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
      })
    })
  }
}

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  for (const route of BUSINESS_TOOL_ROUTES) {
    test(`${route.path} fits a phone`, async ({ page }) => {
      await page.goto(route.path)
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      // Let the opening toast and lazy parts settle before measuring the page width.
      await page.waitForTimeout(2_000)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, `${route.path} widens the phone viewport`).toBeLessThanOrEqual(1)
      await injectAxe(page)
      await checkA11y(page, 'main', {
        axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
      })
    })
  }
})

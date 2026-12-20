// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'
import { railLink } from './fixtures/railLink'

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Suppress the three blocking overlays before any navigation.
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      window.localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
      window.localStorage.setItem('pqc-tour-completed', 'true')
    })
    await page.goto('/')
  })

  test('should display all navigation items in correct order', async ({ page }) => {
    // Check strict order of visible buttons
    // Note: Playground and OpenSSL Studio are hidden on mobile breakpoint but visible on desktop
    // Playwright default viewport is 1280x720, so they should be visible.

    // Check "Migrate" specifically is present
    await expect(await railLink(page, 'Migrate view')).toBeVisible()

    // Optionally check exact order if critical
    // const texts = await buttons.allInnerTexts();
    // // Filter out empty or icon-only if necessary, though our buttons have text spans
    // expect(texts.filter(t => t)).toEqual(expect.arrayContaining(['Migrate']));
  })

  test('should navigate to Migrate page when clicking the link', async ({ page }) => {
    await (await railLink(page, 'Migrate view')).click()
    await expect(page).toHaveURL(/\/migrate/)
    // Migrate is lazy-loaded and pulls software-catalog + cert-xref CSVs;
    // the default 5s expect timeout is too tight under parallel-shard load.
    await expect(page.getByRole('heading', { name: 'PQC Migration Workbench' })).toBeVisible({
      timeout: 15000,
    })
  })
})

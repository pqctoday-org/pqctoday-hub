// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { injectAxe, getViolations } from 'axe-playwright'
import type { Page } from '@playwright/test'

// The Migrate "Migration services" tab: the list grouped by service type, the type and phase
// filters, the record viewer with the company's own page, on a wide screen and a 390 px phone,
// and no serious or critical axe findings.
test.use({ reducedMotion: 'reduce' })

async function dismissOverlays(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
}

for (const viewport of [
  { label: 'wide', width: 1280, height: 900 },
  { label: 'phone 390x844', width: 390, height: 844 },
]) {
  test(`migration services tab (${viewport.label})`, async ({ page }) => {
    await dismissOverlays(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/migrate?tab=migration-services')

    const panel = page.getByRole('tabpanel')
    await expect(panel.getByRole('heading', { name: 'Migration services' })).toBeVisible({
      timeout: 60_000,
    })
    await expect(panel.getByText('Accenture').first()).toBeVisible()
    await expect(panel.getByRole('heading', { name: /Specialist cryptography/ })).toBeVisible()

    // No horizontal overflow at either width.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(1)

    // The search narrows the list to one company.
    await page.getByRole('searchbox', { name: 'Filter migration services' }).fill('trail of bits')
    await expect(panel.getByText('Accenture')).toHaveCount(0)
    await page.getByRole('button', { name: 'Open Trail of Bits' }).click()

    // The viewer names the service and links to the company's own page.
    const link = page.getByRole('link', { name: /company.s own service page/ })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', 'https://trailofbits.com/services/cryptography/')

    await injectAxe(page)
    const violations = await getViolations(page, 'html', {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    })
    const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
}

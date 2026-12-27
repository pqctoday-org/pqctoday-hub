// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Dedicated 390px Mobile Interactive Workshop E2E Sweep for LM-079 through LM-090.
 *
 * Verifies on a 390x844 phone viewport for all 12 newest/split Learn modules:
 *   1. Clean render with visible heading and zero horizontal overflow (<= 1px).
 *   2. Workshop tab/view is reachable by tap/click, opens interactive controls, and stays overflow-free.
 *   3. Passes WCAG 2.1 AA serious/critical axe checks on the active workshop view.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

const MODULES_LM079_TO_LM090 = [
  'cert-quantum-impact',
  'cloud-pqc',
  'pqc-implementation-security',
  'energy-utilities-pqc',
  'custody-threats-controls',
  'custody-lifecycle-ops',
  'custody-pqc-migration',
  'custody-governance',
  'ai-crypto-attacks',
  'pqc-algorithms',
  'web-crypto-pqc',
  'ssh-pqc',
] as const

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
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
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: { selectedPersona: 'architect', hasAcknowledgedExecutiveGrcSplit: true },
        version: 11,
      })
    )
  })
})

for (const slug of MODULES_LM079_TO_LM090) {
  test(`/learn/${slug} interactive workshop works cleanly at 390x844 without horizontal overflow`, async ({
    page,
  }) => {
    await page.goto(`/learn/${slug}?tab=workshop`)
    await expect(page.getByText(/Initializing application/i)).toHaveCount(0, { timeout: 30_000 })
    await expect(page.locator('#main-content, main').first()).toBeVisible({ timeout: 20_000 })
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 20_000 })

    // If the URL query did not auto-switch to Workshop, click the Workshop tab explicitly
    const workshopTab = page
      .getByRole('tab', { name: /Workshop/i })
      .or(page.getByRole('button', { name: /^Workshop$/i }))
      .first()
    if ((await workshopTab.count()) > 0 && (await workshopTab.isVisible())) {
      const selected = await workshopTab.getAttribute('aria-selected')
      if (selected !== 'true') {
        await workshopTab.click()
        await page.waitForTimeout(300)
      }
    }

    // Verify interactive controls exist in the workshop view and viewport stays overflow-free
    const interactiveCount = await page.locator('main button, main input, main select').count()
    expect(interactiveCount, `/learn/${slug}: workshop has interactive controls`).toBeGreaterThan(0)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow, `/learn/${slug}: horizontal overflow at 390x844`).toBeLessThanOrEqual(1)

    await injectAxe(page)
    await checkA11y(page, 'main', {
      axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
      includedImpacts: ['critical', 'serious'],
    })
  })
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A plain /algorithms opens the Transition Guide for every role (owner decision 21). The links of
 * a role that has its own tab carry `?tab=`: validation for the certification engineer, the
 * detailed comparison for the researcher. Checked in the left menu and on the page itself; the
 * phone's Reference menu, Explore and the persona tours are covered by unit tests.
 */
import { test, expect, type Page } from '@playwright/test'

test.setTimeout(90_000)

async function seed(page: Page, persona: string) {
  await page.addInitScript((selectedPersona) => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona,
          hasSeenPersonaPicker: true,
          hasAcknowledgedExecutiveGrcSplit: true,
          selectedRegion: 'global',
          viewAccess: 'unlocked',
          curiousGuideDismissed: true,
        },
        version: 11,
      })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
  }, persona)
}

const ROLE_LINKS = [
  ['researcher', '/algorithms?tab=detailed-comparison', 'Detailed Comparison'],
  ['cert-engineer', '/algorithms?tab=validation', 'Validation'],
  ['developer', '/algorithms', 'Transition Guide'],
] as const

for (const [persona, href, tabName] of ROLE_LINKS) {
  test(`${persona}: the menu link is ${href}, and it opens ${tabName}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await seed(page, persona)
    await page.goto('/library')
    const link = page.getByRole('link', { name: 'Algorithms view' })
    if (!(await link.isVisible())) {
      await page.getByRole('button', { name: /(show|hide) reference/i }).click()
    }
    await expect(link).toHaveAttribute('href', href)
    await link.click()
    await expect(page.getByRole('tab', { name: tabName })).toHaveAttribute('aria-selected', 'true')
  })

  test(`${persona}: a plain /algorithms opens the Transition Guide`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await seed(page, persona)
    await page.goto('/algorithms')
    await expect(page.getByRole('tab', { name: 'Transition Guide' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
}

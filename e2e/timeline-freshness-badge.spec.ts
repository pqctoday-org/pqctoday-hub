// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'

/**
 * Timeline evidence badge date chip. Until 2026-09-24 the badge coloured each
 * event Current/Stale/Critical from its PUBLICATION date (a 2022 roadmap read
 * red "Critical" for being old). It now shows `Published <date>` as a neutral
 * chip (timeline remediation r2 T-B3); this spec pins that on /timeline.
 * File name kept: it is listed in playwright.config.ts's smoke set.
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
})

// The freshness badge renders inside the DocumentTable, which is only mounted
// when a specific country is selected in the Gantt. Deep-link via ?country= to
// pin the country up-front; "United States" is reliably present in the dataset.

test('timeline events show their year on a phase lane, not a freshness state', async ({ page }) => {
  // Since 4.229 the phase lanes are the Phases view of the dated chart (owner decisions 7 and 16:
  // eight lanes), kept in the address as ?view=phases.
  await page.goto('/timeline?country=United%20States&view=phases')
  await page.waitForLoadState('networkidle')

  const chart = page.getByRole('region', { name: 'Phases' })
  await expect(chart.getByRole('radio', { name: 'Phases' })).toHaveAttribute('aria-checked', 'true')
  const lanes = chart.locator('[data-dated-chart] [data-dated-row]')
  await expect(lanes.first()).toBeVisible({ timeout: 10_000 })
  expect(await lanes.count()).toBeLessThanOrEqual(8)
  // Each event sits on its phase lane at its year, named with that year as a date, never as a
  // freshness state.
  const dated = chart.locator('[data-dated-chart] [data-mark]')
  await expect(dated.first()).toBeVisible()
  await expect(dated.first()).toHaveAccessibleName(/, \d{4}$/)
  // The retired publication-age pill must not come back.
  await expect(page.locator('[data-testid="timeline-freshness-badge"]')).toHaveCount(0)
})

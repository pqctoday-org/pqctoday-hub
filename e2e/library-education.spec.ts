// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test, type Page } from '@playwright/test'

async function seedRole(page: Page, role: 'ops' | 'curious'): Promise<void> {
  await page.addInitScript((selectedPersona: string) => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona,
          hasAcknowledgedExecutiveGrcSplit: true,
          selectedRegion: 'global',
          experienceLevel: 'expert',
          viewAccess: 'unlocked',
          hasSeenPersonaPicker: true,
          suppressSuggestion: true,
          niceTier: 'awareness',
          niceTierOverridden: false,
          curiousGuideDismissed: true,
        },
        version: 7,
      })
    )
  }, role)
}

test.describe.configure({ mode: 'serial' })

test.describe('Library educational navigation contracts', () => {
  test('phone role scope is explicit and can be widened to the full catalog', async ({ page }) => {
    await seedRole(page, 'curious')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/library')

    // The phone shows the same page as a wide screen: a pill names the role scope and one
    // button widens it to the full catalog.
    const rolePill = page.getByRole('button', { name: 'Narrowed to your role' })
    await expect(rolePill).toBeVisible({ timeout: 30_000 })
    const showAll = page.getByRole('button', { name: 'Show all documents' })
    await expect(showAll).toBeVisible()
    await showAll.click()

    await expect(page).toHaveURL(/prefs=off/)
    await expect(rolePill).toHaveCount(0)
    await expect(showAll).toHaveCount(0)
  })
})

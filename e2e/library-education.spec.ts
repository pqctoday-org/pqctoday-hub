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

    // The phone shows the same page as a wide screen. Its lens (with the Role pill) sits in the
    // Filters sheet, so the role scope is also one of the filters in force on the first screen
    // (owner decision 47: role narrowing is always visible and can be cleared); clearing it widens
    // the list to the full catalog.
    const inForce = page.getByRole('group', { name: 'Active filters' })
    const rolePill = inForce.getByRole('button', { name: 'Role: Curious Explorer' })
    await expect(rolePill).toBeVisible({ timeout: 30_000 })
    await expect(rolePill).toHaveAttribute('aria-pressed', 'true')
    const footer = page
      .getByRole('region', { name: 'Documents' })
      .getByText(/^Showing [\d,]+–[\d,]+ of [\d,]+/)
    const listed = async () =>
      Number(((await footer.textContent()) ?? '').match(/of ([\d,]+)/)?.[1].replace(/,/g, ''))
    const narrowed = await listed()
    await rolePill.click()

    await expect(page).toHaveURL(/prefs=off/)
    await expect(rolePill).toHaveCount(0)
    await expect.poll(listed, { timeout: 20_000 }).toBeGreaterThan(narrowed)
  })
})

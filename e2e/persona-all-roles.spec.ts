// SPDX-License-Identifier: AGPL-3.0-only
/** "All roles" on the Command Center means no role: nothing breaks, now or after a reload. */
import { test, expect } from './fixtures/blockAnalytics'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

test('choosing All roles, then loading another page, shows no error screen', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: { selectedPersona: 'architect', hasSeenPersonaPicker: true },
        version: 11,
      })
    )
  })
  const errorScreen = page.getByText(/Something went wrong/i)
  await page.goto('/business')
  await page.getByRole('button', { name: 'Role', exact: true }).click()
  await page.getByRole('option', { name: 'All roles' }).click()
  await expect(page.getByRole('button', { name: 'Role', exact: true })).toHaveAttribute(
    'data-selected-id',
    ''
  )
  await expect(errorScreen).toHaveCount(0)

  await page.goto('/learn')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(errorScreen).toHaveCount(0)
})

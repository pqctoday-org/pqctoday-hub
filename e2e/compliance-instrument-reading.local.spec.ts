// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

test.beforeEach(async ({ page }) => {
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

for (const width of [1280, 390]) {
  test(`Federal compliance sources state their dates and scope at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/compliance?tab=requirements&country=France&ind=Finance%20%26%20Insurance')
    const search = page.getByRole('searchbox', { name: 'Search instruments' })
    await search.fill('OMB-M-26-15')
    await expect(page.getByText('No instruments match this search and scope.')).toBeVisible()
    // The scope is a facet: in the left column on a computer, in the Filters sheet on a phone.
    if (width === 390) await page.getByRole('button', { name: 'Filters', exact: true }).click()
    await page
      .getByRole('button', { name: /^Include instruments outside my current scope/ })
      .click()
    if (width === 390) await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Open OMB M-26-15', exact: true }).press('Enter')
    // The open record is in the address as ?framework=.
    await expect(page).toHaveURL(/framework=OMB-M-26-15/)
    // The record viewer takes focus when the record opens.
    await expect(
      page.getByRole('complementary', { name: 'Record: OMB M-26-15', exact: true })
    ).toBeFocused()
    const omb = page.getByRole('complementary', { name: 'Record: OMB M-26-15', exact: true })
    await expect(omb.getByRole('heading', { name: 'OMB M-26-15', exact: true })).toBeVisible()
    await expect(omb.getByRole('link', { name: 'Source ›', exact: true })).toHaveAttribute(
      'href',
      'https://www.whitehouse.gov/wp-content/uploads/2026/06/M-26-15-Execution-of-the-Migration-to-Post-Quantum-Cryptography.pdf'
    )
    // The record shows the reading guide checked against the instrument: scope and dates.
    await expect(omb.getByText(/National Security Systems are excluded/)).toBeVisible()
    await expect(omb.getByText(/within 120 days of June 24, 2026/)).toBeVisible()

    await search.fill('EO-14412')
    await page.getByRole('button', { name: 'Open EO 14412', exact: true }).press('Enter')
    // The record viewer takes focus when the record opens.
    await expect(
      page.getByRole('complementary', { name: 'Record: EO 14412', exact: true })
    ).toBeFocused()
    const eo = page.getByRole('complementary', { name: 'Record: EO 14412', exact: true })
    await expect(eo.getByRole('heading', { name: 'EO 14412', exact: true })).toBeVisible()
    await expect(eo.getByRole('link', { name: 'Source ›', exact: true })).toHaveAttribute(
      'href',
      'https://www.whitehouse.gov/presidential-actions/2026/06/securing-the-nation-against-advanced-cryptographic-attacks/'
    )
    await expect(
      eo.getByText(/December 31, 2030 for key establishment and December 31, 2031/)
    ).toBeVisible()
    // The record's address survives a reload.
    await page.reload()
    await expect(page.getByRole('heading', { name: 'EO 14412', exact: true })).toBeVisible()
    // A link to an instrument's practices outside the reader's scope says it is open for reference.
    await page.goto(
      '/compliance?tab=requirements&country=France&ind=Finance%20%26%20Insurance&reqfw=EO-14412'
    )
    await expect(page.getByTestId('deeplink-notice-widened')).toContainText(
      'it is open for reference'
    )
    await expect(
      page.getByText(/December 31, 2030 for key establishment and December 31, 2031/)
    ).toBeVisible()
  })
}

// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { chooseSiteOption } from './helpers/siteDropdown'

const usSource =
  'https://www.whitehouse.gov/presidential-actions/2026/06/securing-the-nation-against-advanced-cryptographic-attacks/'
const ukSource = 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines'

for (const width of [1280, 390]) {
  test(`timeline distinguishes two sourced milestones at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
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
    await page.goto('/timeline?country=Canada&milestoneA=unavailable')
    // 4.229: the comparison is the closed section "Compare published milestones" (#compare); a
    // link that names a milestone opens it.
    const comparison = page.locator('[data-closed-section="compare"]')
    await expect(
      comparison.getByRole('button', { name: /^Compare published milestones/ })
    ).toHaveAttribute('aria-expanded', 'true')
    const first = comparison.getByRole('button', { name: 'First milestone' })
    const second = comparison.getByRole('button', { name: 'Second milestone' })
    await expect(comparison.getByRole('status')).toContainText('This milestone is unavailable')
    const optionId = async (trigger: typeof first, name: RegExp) => {
      await trigger.click()
      const id = await page
        .locator('[role="listbox"]:visible')
        .last()
        .getByRole('option', { name })
        .getAttribute('data-option-id')
      await trigger.press('Escape')
      return id
    }
    const uk = await optionId(first, /NCSC.*Complete migration to PQC/)
    const us = await optionId(second, /Federal Agencies.*Key-Establishment Migration Deadline/)
    // Back-to-back choices: the second must not put the first back (4.229 regression).
    await chooseSiteOption(first, uk!)
    await chooseSiteOption(second, us!)
    await expect.poll(() => new URL(page.url()).searchParams.get('milestoneB')).toBe(us)
    expect(new URL(page.url()).searchParams.get('milestoneA')).toBe(uk)
    await expect(first).toHaveAttribute('data-selected-id', uk!)
    await expect(comparison.getByRole('status')).toHaveCount(0)
    const ukDetails = comparison.getByRole('article', { name: 'First milestone details' })
    const usDetails = comparison.getByRole('article', { name: 'Second milestone details' })
    const verifyEvidence = async () => {
      await expect(ukDetails.getByText('2035', { exact: true })).toBeVisible()
      await expect(ukDetails.getByTestId('binding-force')).toHaveText('Recommendation')
      await expect(ukDetails.getByRole('link', { name: 'Open primary source' })).toHaveAttribute(
        'href',
        ukSource
      )
      await expect(usDetails.getByText('2030', { exact: true })).toBeVisible()
      await expect(usDetails.getByTestId('binding-force')).toHaveText('Binding')
      await expect(usDetails).toContainText('excluding National Security Systems')
      await expect(usDetails.getByRole('link', { name: 'Open primary source' })).toHaveAttribute(
        'href',
        usSource
      )
    }
    await verifyEvidence()
    expect(new URL(page.url()).searchParams.get('country')).toBe('Canada')
    await page.reload()
    await verifyEvidence()

    const source = await ukDetails
      .getByRole('link', { name: 'Open timeline record' })
      .getAttribute('href')
    expect(new URL(source!, page.url()).searchParams.get('event')).toBe(
      'united-kingdom-ncsc-full-pqc-compliance'
    )
    await comparison.getByRole('button', { name: 'Clear comparison' }).press('Space')
    await expect(first).toBeFocused()
    await expect(first).toHaveAttribute('data-selected-id', '')
    await expect(second).toHaveAttribute('data-selected-id', '')
    expect(new URL(page.url()).searchParams.get('country')).toBe('Canada')
    expect(new URL(page.url()).searchParams.has('milestoneA')).toBe(false)
    expect(new URL(page.url()).searchParams.has('milestoneB')).toBe(false)
  })
}

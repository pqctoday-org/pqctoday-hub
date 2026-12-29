// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { closeSetup, openSetup } from './helpers/toolSetup'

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
  test(`Finance threat evidence leads to the relevant signature check at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/threats?industry=finance-banking&mode=cards&type=all&q=FIN-001')
    // The record is a standards and adoption milestone, so the list has to show every record type.
    // The threat is a record row at every width: the whole-row button opens its record.
    const record = page.getByRole('listitem').filter({ hasText: 'FIN-001 · Finance & Banking' })
    await expect(record).toHaveCount(1)
    await record
      .getByRole('button', {
        name: 'Open Payment system migration to post-quantum cryptography',
        exact: true,
      })
      .press('Enter')
    const exercise = page.getByRole('region', {
      name: 'Payment signature evidence and practice',
    })
    await expect(exercise.getByText(/acceptance test environment/)).toBeVisible()
    const source = page
      .getByRole('link', { name: /Bank for International Settlements Project Leap Phase 2/ })
      .first()
    await expect(source).toHaveAttribute(
      'href',
      'https://www.bis.org/publications/project-leap-phase-2-quantum-proofing-payment-systems'
    )
    await exercise
      .getByRole('link', { name: 'Practice verifying both signature components' })
      .press('Enter')
    await expect(page).toHaveURL(/\/playground\/hybrid-sigs/)
    await expect(page.getByText(/softhsmv3 WASM ready.*CKM_ML_DSA/i)).toBeVisible()
    await page.getByRole('button', { name: 'Generate key pair', exact: true }).press('Enter')
    const sign = page.getByRole('button', { name: 'Sign', exact: true })
    await expect(sign).toBeEnabled()
    await sign.press('Enter')
    const verify = page.getByRole('button', { name: 'Verify', exact: true })
    const result = page.getByRole('region', { name: 'Verification results' })
    await expect(verify).toBeEnabled()
    await verify.press('Enter')
    await expect(result.getByText('Both components valid', { exact: true })).toBeVisible()
    // On a phone the tamper choice is a setting in the Setup sheet.
    await openSetup(page)
    await page.getByRole('radio', { name: 'Change only the ML-DSA component' }).check()
    await closeSetup(page)
    await verify.press('Enter')
    await expect(result.getByText('ML-DSA component check did not pass')).toBeVisible()
    await page.goBack()
    await expect(exercise).toBeVisible()
    await expect(page).toHaveURL(/q=FIN-001/)
  })
}

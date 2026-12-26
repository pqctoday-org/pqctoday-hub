// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { openSection } from './fixtures/learnSection'

// `section` opens a closed section (only the first one is open on arrival); `step` picks the part of
// a tall section (its Subsections strip) that holds the exercise, and `stepsIn` names that section.
for (const [moduleId, section, step, stepsIn] of [
  [
    'hsm-pqc',
    'PKCS#11 v3.2 PQC Mechanisms',
    'PQC Mechanisms (v3.2)',
    'PKCS#11 v3.2 PQC Mechanisms',
  ],
  ['kms-pqc', '', '', ''],
  ['secure-boot-pqc', 'Firmware PQC Migration', '', ''],
]) {
  test(`${moduleId}: measure the RSA encoding and recover from an undersized buffer`, async ({
    page,
  }) => {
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
    })
    await page.goto(`/learn/${moduleId}?tab=learn`)
    if (section) await openSection(page, section)
    if (step) {
      const strip = page.getByRole('list', { name: 'Subsections' })
      // The section's heading, "Section NN <title>", is the one control named after it; its lead text's step reads
      // "Introduction" and is announced as "Introduction to <section>".
      const own = stepsIn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      await expect(
        page.getByRole('button', { name: new RegExp(`^Section\\s*\\d+\\s*${own}`) })
      ).toHaveCount(1)
      await expect(page.getByRole('button', { name: stepsIn, exact: true })).toHaveCount(0)
      await expect(
        strip.getByRole('button', { name: `Introduction to ${stepsIn}`, exact: true })
      ).toBeVisible()
      await strip.getByRole('button', { name: step, exact: true }).click()
    }
    await page.getByText('Measure a public key buffer', { exact: true }).click()
    await page.getByRole('button', { name: 'Generate and measure RSA-2048' }).click()
    await expect(page.getByText('Measured modulus: 256 B.')).toBeVisible()
    await expect(page.getByText('Measured DER SPKI: 294 B.')).toBeVisible()
    await expect(page.getByText(/needs 38 more B/)).toBeVisible()
    const capacity = page.getByRole('spinbutton', { name: 'Buffer capacity (bytes)' })
    await capacity.fill('0')
    await expect(page.getByText('Enter a positive whole number of bytes.')).toBeVisible()
    await capacity.fill('294')
    await expect(page.getByText(/fits with 0 B to spare/)).toBeVisible()
    await capacity.fill('300')
    await expect(page.getByText(/fits with 6 B to spare/)).toBeVisible()
  })
}

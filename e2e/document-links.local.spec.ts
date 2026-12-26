// SPDX-License-Identifier: AGPL-3.0-only
// Document links that open the document behind a record (4.239):
// - a /timeline record lists the Library document it names, and the link opens it;
// - a Library document that builds on a document moved to the Quantum list opens it there;
// - the chart pop-ups in the Compliance Strategy lesson and the Simulation show the same links.
import { expect, test } from './fixtures/blockAnalytics'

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

test('a /timeline record links to the Library document it names', async ({ page }) => {
  await page.goto('/timeline?event=canada-ised-pqc-best-practices-published')
  const links = page.getByTestId('timeline-document-links')
  await expect(links).toBeVisible({ timeout: 30_000 })
  const link = links.getByRole('link', { name: 'CA-CFDIR-Quantum-Readiness-2023' })
  await expect(link).toHaveAttribute('href', '/library?ref=CA-CFDIR-Quantum-Readiness-2023')
  await link.click()
  await expect(page).toHaveURL(/\/library\?.*CA-CFDIR-Quantum-Readiness-2023/)
  await expect(page.getByText(/Page not found/i)).toHaveCount(0)
})

for (const ref of ['RFC-9258', 'NIST-SP-800-108-R1', 'NIST-SP-800-56C-R2']) {
  test(`${ref} builds on ETSI GS QKD 014, which opens on the Quantum page`, async ({ page }) => {
    await page.goto(`/library?ref=${encodeURIComponent(ref)}`)
    const buildsOn = page.getByRole('region', { name: 'Builds on' })
    await expect(buildsOn).toBeVisible({ timeout: 30_000 })
    await buildsOn.getByRole('button', { name: 'ETSI-GS-QKD-014' }).click()
    await expect(page).toHaveURL(/\/quantum/)
    await expect(page.getByText(/Page not found/i)).toHaveCount(0)
  })
}

test('SG-MAS-Quantum-Advisory-2024 builds on Singapore NQSN+, which opens on the Quantum page', async ({
  page,
}) => {
  await page.goto('/library?ref=SG-MAS-Quantum-Advisory-2024')
  const buildsOn = page.getByRole('region', { name: 'Builds on' })
  await expect(buildsOn).toBeVisible({ timeout: 30_000 })
  await buildsOn.getByRole('button', { name: 'Singapore-NQSN-Plus' }).click()
  await expect(page).toHaveURL(/\/quantum/)
  await expect(page.getByText(/Page not found/i)).toHaveCount(0)
})

test('a Compliance Strategy lesson chart bar links to the Library document it names', async ({
  page,
}) => {
  await page.goto('/learn/compliance-strategy?tab=workshop&step=0')
  await page.getByRole('checkbox', { name: /^United States \d+ frameworks/ }).check()
  await page.getByRole('button', { name: /Step 3: Compliance Timeline/ }).click()
  await page
    .getByRole('button', { name: /: Quantum-Vulnerable Public-Key Algorithms Deprecated$/ })
    .first()
    .click()
  const links = page.getByTestId('timeline-document-links')
  await expect(links).toBeVisible({ timeout: 30_000 })
  await links.getByRole('link', { name: 'NIST IR 8547' }).click()
  await expect(page).toHaveURL(/\/library\?.*NIST(%20|\+| )IR(%20|\+| )8547/)
  await expect(page.getByText(/Page not found/i)).toHaveCount(0)
})

test('a Simulation timeline step chart bar names its Library document, kept for after the run', async ({
  page,
}) => {
  test.setTimeout(120_000)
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
      'pqc-simulation',
      // Easy opens a level's tasks in any order; on the other levels the strategic decision on
      // Decide comes first.
      JSON.stringify({ state: { tourSeen: true, difficulty: 'easy' }, version: 12 })
    )
    localStorage.setItem(
      'pqc-assessment-form',
      JSON.stringify({
        state: {
          currentStep: 13,
          assessmentMode: 'comprehensive',
          industry: 'finance',
          country: 'United States',
          currentCrypto: ['RSA-2048'],
          currentCryptoCategories: [],
          cryptoUnknown: false,
          dataSensitivity: ['high'],
          sensitivityUnknown: false,
          complianceRequirements: ['pci-dss'],
          complianceUnknown: false,
          migrationStatus: 'planning',
          migrationUnknown: false,
          cryptoUseCases: [],
          useCasesUnknown: false,
          dataRetention: [],
          retentionUnknown: false,
          credentialLifetime: [],
          credentialLifetimeUnknown: false,
          systemCount: '51-200',
          teamSize: '11-50',
          scaleUnknown: false,
          cryptoAgility: 'hardcoded',
          agilityUnknown: false,
          infrastructure: [],
          infrastructureUnknown: false,
          infrastructureSubCategories: {},
          vendorDependency: 'heavy-vendor',
          vendorUnknown: false,
          timelinePressure: 'within-2-3y',
          timelineUnknown: false,
          importComplianceSelection: true,
          importProductSelection: true,
          assessmentStatus: 'complete',
          lastWizardUpdate: '2026-01-01T00:00:00.000Z',
        },
        version: 0,
      })
    )
  })
  await page.goto('/report', { waitUntil: 'domcontentloaded', timeout: 45_000 })
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pqc-assessment-result')), {
      timeout: 30_000,
    })
    .toBeTruthy()
  await page.goto('/simulation', { waitUntil: 'domcontentloaded', timeout: 45_000 })
  await expect(page.getByRole('button', { name: /End Quarter/i })).toBeVisible({ timeout: 45_000 })
  await page
    .getByRole('tab', { name: /^Progress$/i })
    .first()
    .click()
  await page
    .getByRole('button', { name: /see the live timeline/i })
    .filter({ hasText: /open here/i })
    .click()
  await expect(page).toHaveURL(/\/simulation/)
  await page
    .getByRole('button', { name: /: Quantum-Vulnerable Public-Key Algorithms Deprecated/ })
    .first()
    .click()
  const links = page.getByTestId('timeline-document-links')
  await expect(links).toBeVisible({ timeout: 30_000 })
  // The link names the right document. Inside a run the Simulation keeps the player in the
  // run: an in-app link says so and opens after the run (SimulationView, the embed's click
  // guard), so the page stays on /simulation.
  const link = links.getByRole('link', { name: 'NIST IR 8547' })
  await expect(link).toHaveAttribute('href', '/library?ref=NIST%20IR%208547')
  await link.click()
  await expect(page.getByText(/This link opens after the run/)).toBeVisible()
  await expect(page).toHaveURL(/\/simulation/)
})

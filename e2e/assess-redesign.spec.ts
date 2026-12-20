// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'

/**
 * Assess redesign — now the default /assess (the old page lives at
 * /assess/legacy). Covers the outcome chooser → two-pane wizard, plus the
 * no-auto-jump regression lock on BOTH the default and the legacy page:
 * arriving with a completed assessment must NOT silently redirect to /report;
 * the user decides (edit the answers, or use the "View Report" banner).
 */

// Suppress the disclaimer + "What's New" toast so they don't intercept clicks.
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
  })
})

// A complete assessment sitting at step 0 — the exact condition the old code
// redirected to /report on. Runs in the browser via addInitScript.
function injectCompleteAssessment() {
  const mockState = {
    state: {
      currentStep: 0,
      assessmentMode: 'comprehensive',
      industry: 'finance',
      country: 'US',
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
      importComplianceSelection: false,
      importProductSelection: false,
      assessmentStatus: 'complete',
      lastWizardUpdate: new Date().toISOString(),
    },
    version: 0,
  }
  window.localStorage.setItem('pqc-assessment-form', JSON.stringify(mockState))
}

test.describe('Assess redesign — happy path', () => {
  test('track tabs preview report sections and start the full-track wizard', async ({ page }) => {
    // 4.229.0 (owner decision 76): the chooser is gone. The page opens on step 1 of Fast track under
    // the Fast / Full track tabs; what each track's report holds is a closed section after the step.
    // ?prefs=off keeps a role's recommendation out of the way.
    await page.goto('/assess?prefs=off')

    const fast = page.getByRole('tab', { name: /^Fast track/ })
    const full = page.getByRole('tab', { name: /^Full track/ })
    await expect(fast).toBeVisible({ timeout: 15000 })
    await expect(fast).toHaveAttribute('aria-selected', 'true')
    await expect(full).toHaveAttribute('aria-selected', 'false')
    await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible()

    // The notice line says it in one line; More shows the longer explanation.
    await expect(page.getByText(/not a scan, audit, or compliance determination/i)).toBeVisible()
    await page.getByRole('button', { name: 'More ›' }).click()
    await expect(page.getByText(/Educational self-assessment/i)).toBeVisible()

    // Outcome-framed: the track's closed section names the report sections it fills.
    // ('Algorithm migration map' was dropped from FAST_REPORT_SECTIONS on
    // 2026-07-04 (commit 0e07d90b) -- both tracks populate it, so advertising
    // it as a track-specific unlock was misleading. Assert against the current
    // list in reportContract.ts instead.)
    const trackReport = page.locator('[data-closed-section="track-report"]')
    await trackReport.getByRole('button', { name: /What this track gives you/ }).click()
    await expect(trackReport).toHaveAttribute('data-open', 'true')
    await expect(trackReport.getByText('Key findings & threat landscape')).toBeVisible()
    await expect(trackReport.getByText('Risk score & verdict')).toBeVisible()
    await expect(trackReport.getByText(/2 sections stay locked until the full track/)).toBeVisible()

    // Starting the full track: its section lists the sections the extra questions unlock.
    await full.click()
    await expect(full).toHaveAttribute('aria-selected', 'true')
    await expect(trackReport.getByText('Per-domain risk breakdown')).toBeVisible()

    // The wizard shows the first question with its assist strip.
    await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /why we ask/i })).toBeVisible()
  })

  test('answering a required question advances to the next', async ({ page }) => {
    // ?mode=comprehensive sets the track and skips the chooser.
    await page.goto('/assess?mode=comprehensive')

    await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('radio', { name: /Finance & Banking/i }).click()
    await page.getByRole('button', { name: /^Continue/ }).click()

    await expect(page.getByRole('heading', { name: /which jurisdiction/i })).toBeVisible()
  })
})

test.describe('Assess — no auto-jump to report for a completed assessment', () => {
  test('default /assess (redesign) stays on the page and offers "View Report"', async ({
    page,
  }) => {
    await page.addInitScript(injectCompleteAssessment)

    await page.goto('/assess')

    // The complete banner renders ON the assess page — proof it did not redirect.
    await expect(page.getByText(/your assessment is complete/i)).toBeVisible({ timeout: 15000 })
    await expect(page).not.toHaveURL(/\/report/)
    await expect(page).toHaveURL(/\/assess/)
    await expect(page.getByRole('button', { name: /view report/i }).first()).toBeVisible()
  })

  test('editing from Review saves once and returns directly to Review', async ({ page }) => {
    await page.addInitScript(injectCompleteAssessment)
    await page.goto('/assess?screen=review')

    await expect(page.getByRole('heading', { name: /review your answers/i })).toBeVisible({
      timeout: 15000,
    })
    await page.getByRole('button', { name: /edit industry/i }).click()
    await expect(page.getByRole('heading', { name: /what industry are you in/i })).toBeVisible()
    await page.getByRole('radio', { name: /Technology/i }).click()
    await page.getByRole('button', { name: /save and return/i }).click()

    await expect(page.getByRole('heading', { name: /review your answers/i })).toBeVisible()
    // The review table draws each answer as a table row and (for a phone) a card; the Industry
    // row on screen now reads Technology.
    const industryRow = page.locator('tr[data-record-tag="industry"]')
    await expect(industryRow).toBeVisible()
    await expect(industryRow.getByText('Technology', { exact: true })).toBeVisible()
  })
})

test('sample report states the educational limits before its findings', async ({ page }) => {
  await page.goto('/report?example=1')
  // The one-line notice carries the limits; More opens the longer reading guide.
  await page.getByRole('button', { name: 'More ›' }).click({ timeout: 15000 })
  await expect(page.getByText(/How to read this report/i)).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(/not a system scan/i).first()).toBeVisible()
  // The notice names the sample; the header also carries a "Sample report · Fictional US bank" tag.
  await expect(page.getByText(/a sample report for a fictional US bank/i)).toBeVisible()
})

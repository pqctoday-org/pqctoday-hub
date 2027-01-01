// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

test.setTimeout(60000)

// Suppress WhatsNew toast that intercepts clicks
const SUPPRESS_WHATS_NEW = {
  key: 'pqc-version-storage',
  value: JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 }),
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((kv) => localStorage.setItem(kv.key, kv.value), SUPPRESS_WHATS_NEW)
})

/** Open the phone's "What are you replacing?" section (closed by default) on the Transition Guide. */
async function openWizard(page: Page) {
  const section = page.getByRole('button', { name: /^What are you replacing\?/ })
  await expect(section).toBeVisible({ timeout: 30000 })
  if ((await section.getAttribute('aria-expanded')) !== 'true') await section.click()
  await expect(section).toHaveAttribute('aria-expanded', 'true')
}

test.describe('Algorithms UX — Phase 1+2+3', () => {
  test('Transition tab — a row opens the record viewer, which carries the live check', async ({
    page,
  }) => {
    await page.goto('/algorithms?tab=transition')
    await page.waitForLoadState('domcontentloaded')

    // Wait for transition table rows to load
    await page.waitForSelector('tbody tr[data-record-tag]', { timeout: 30000 })
    await page.locator('tbody tr[data-record-tag]').first().click()

    // The row's actions (Ask, Learn, Implementations, the live check) live in the viewer.
    const viewer = page.locator('[data-record-viewer]')
    await expect(viewer).toBeVisible({ timeout: 15000 })
    await expect(viewer.getByRole('button', { name: /^Run |Check|Test/i }).first()).toBeVisible({
      timeout: 15000,
    })
  })

  test('Protocol Support tab — matrix cells render with tooltip text', async ({ page }) => {
    await page.goto('/algorithms?tab=support')
    await page.waitForLoadState('domcontentloaded')

    // The matrix is one table; DimensionBadge renders as a <span title="..."> inside table cells.
    const badgeSpans = page.locator('td span[title]')
    await badgeSpans.first().waitFor({ timeout: 20000 })
    const titleVal = await badgeSpans.first().getAttribute('title')
    expect(titleVal).toBeTruthy()
    expect((titleVal ?? '').length).toBeGreaterThan(0)
  })

  test('Detailed tab — comparison guidance and measured hardware case study are present', async ({
    page,
  }) => {
    await page.goto('/algorithms?tab=detailed')
    await page.waitForLoadState('domcontentloaded')
    // The guidance is the table's About note; the case study is a named closed section.
    await page.getByRole('button', { name: 'About All algorithms' }).click({ timeout: 30000 })
    await expect(page.getByText('How to compare responsibly.')).toBeVisible()
    const caseStudy = page.getByRole('button', {
      name: /^Measured hardware case study: signing throughput/,
    })
    await expect(caseStudy).toBeVisible()
    await caseStudy.click()
    await expect(caseStudy).toHaveAttribute('aria-expanded', 'true')
    const mode = page.getByRole('radiogroup', { name: 'Detailed comparison view mode' })
    await expect(mode.getByRole('radio', { name: 'Browse all' })).toBeChecked()
    await expect(mode.getByRole('radio', { name: 'Compare side-by-side' })).toBeVisible()
  })

  test('Validation tab — Known-answer checks opens and states its evidence boundary', async ({
    page,
  }) => {
    await page.goto('/algorithms?tab=validation')
    await page.waitForLoadState('domcontentloaded')
    const katHeader = page.getByRole('button', { name: /^Known-answer checks/i })
    await expect(katHeader).toBeVisible({ timeout: 30000 })
    await expect(katHeader).toHaveAttribute('aria-expanded', 'false')
    await katHeader.click()
    await expect(katHeader).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Known-answer and functional tests')).toBeVisible({
      timeout: 15000,
    })
    await page.getByText('Why KATs matter').click()
    await expect(page.getByText(/neither happens here/)).toBeVisible()
  })

  test('AlgorithmEntryStrip — the five ways in show on a fresh session and stay away once one is used', async ({
    page,
  }) => {
    // Clear persona so we get the 5-intent picker (not persona-specific CTA).
    // NOTE: do NOT clear `algorithms-entry-strip-dismissed` here — addInitScript
    // re-runs on every navigation below, so wiping the flag would defeat the
    // very persistence this test asserts. A fresh context already has empty
    // sessionStorage, so the section shows on first load without clearing it.
    await page.addInitScript(() => {
      localStorage.removeItem('pqc-learning-persona')
    })
    await page.goto('/algorithms')
    await page.waitForLoadState('domcontentloaded')

    // A reader with no role gets the closed section "What are you trying to do?", open, with its
    // five ways in, each going to its tab.
    const section = page.getByRole('button', { name: /^What are you trying to do\?/ })
    await expect(section).toBeVisible({ timeout: 15000 })
    await expect(section).toHaveAttribute('aria-expanded', 'true')
    for (const intent of [
      'Plan a migration path',
      'Understand PQC protocols',
      'Run a live test',
      'Compare algorithm properties',
      'Explore industry use cases',
    ]) {
      await expect(page.getByRole('button', { name: intent, exact: true })).toBeVisible()
    }

    // Using one goes to its tab and puts the section away.
    await page.getByRole('button', { name: 'Compare algorithm properties', exact: true }).click()
    await expect(page.getByRole('tab', { name: 'Detailed Comparison' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    await expect(section).toHaveCount(0)

    // A plain /algorithms later in the session keeps it away (sessionStorage).
    await page.goto('/algorithms')
    await expect(page.locator('tbody tr[data-record-tag]').first()).toBeVisible({ timeout: 30000 })
    await expect(page.getByRole('button', { name: /^What are you trying to do\?/ })).toHaveCount(0)
  })

  test('Mobile wizard — shows step 1 on narrow viewport for transition tab', async ({ page }) => {
    // A fresh session at mobile width shows the "Who's asking?" persona
    // picker before any requested page — MainLayout's isMobileFirstRun gate.
    // Seed a persona so the test reaches the wizard itself, same pattern as
    // sim-mobile.spec.ts's seedUnlockedAssessment.
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-learning-persona',
        JSON.stringify({ state: { selectedPersona: 'architect' }, version: 10 })
      )
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/algorithms?tab=transition')
    await page.waitForLoadState('domcontentloaded')

    // The guided pick is a closed section on a phone (the list stays the main block).
    await openWizard(page)
    // Wizard step 1 question, with its key-establishment and signature choices
    const wizard = page.locator('#what-are-you-replacing-panel')
    await expect(wizard.getByText('What are you replacing?', { exact: true })).toBeVisible()
    await expect(wizard.getByText('KEM', { exact: true })).toBeVisible()
    await expect(wizard.getByText('Signature', { exact: true })).toBeVisible()

    // "Show full table" escape hatch
    await expect(page.getByText('Show full table →')).toBeVisible()
  })

  test('Mobile wizard — Show full table / Back to wizard toggle', async ({ page }) => {
    // Same mobile first-run persona gate as the test above.
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-learning-persona',
        JSON.stringify({ state: { selectedPersona: 'architect' }, version: 10 })
      )
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/algorithms?tab=transition')
    await page.waitForLoadState('domcontentloaded')

    await openWizard(page)

    // Dismiss the disclaimer so it doesn't intercept clicks at bottom of page
    const disclaimerClose = page.locator('button[aria-label="Close disclaimer"]')
    if (await disclaimerClose.isVisible({ timeout: 3000 }).catch(() => false)) {
      await disclaimerClose.click()
      await page.waitForTimeout(300)
    }

    // "Show full table" takes the reader to the full list with its sort control.
    const list = page.locator('[data-workshop-target="section-algorithm-transition-table"]')
    const listTop = () => list.evaluate((el) => el.getBoundingClientRect().top)
    // The wizard sits after the list, so the list starts above the screen while the wizard is open.
    expect(await listTop()).toBeLessThan(-100)
    await page.getByText('Show full table →').click()
    await expect.poll(listTop, { timeout: 5000 }).toBeGreaterThanOrEqual(-1)
    expect(await listTop()).toBeLessThan(200)
    await expect(list.getByRole('button', { name: /^Sort:/ })).toBeVisible()
    await expect(list.getByRole('button', { name: /^Open RSA 2048-bit/ })).toBeVisible()

    // The wizard is still there to go back to.
    const section = page.getByRole('button', { name: /^What are you replacing\?/ })
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveAttribute('aria-expanded', 'true')
    await expect(
      page.locator('#what-are-you-replacing-panel').getByText('What are you replacing?', {
        exact: true,
      })
    ).toBeVisible()
  })
})

for (const width of [1280, 390]) {
  test(`recover from a filtered reference link and inspect the ML-KEM source at ${width}px`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-learning-persona',
        JSON.stringify({
          state: {
            selectedPersona: 'architect',
            hasSeenPersonaPicker: true,
            hasAcknowledgedExecutiveGrcSplit: true,
          },
          version: 11,
        })
      )
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.setViewportSize({ width, height: 844 })
    await page.goto(
      '/algorithms?mobileUx=1&tab=detailed&quickview=nist-picks&cnsa=1&gap=1&q=no-such-mechanism'
    )
    await expect(page.getByText(/No algorithms match these filters/)).toBeVisible()
    const search = page.getByRole('searchbox', { name: 'Search algorithms' })
    await expect(search).toHaveValue('no-such-mechanism')
    // The empty list's own reset (the Active filters row carries the same action).
    const reset = page
      .getByRole('region', { name: /^All algorithms/ })
      .getByRole('button', { name: 'Clear filters', exact: true })
    await reset.focus()
    await page.keyboard.press('Enter')
    await expect(search).toBeFocused()
    await expect(search).toHaveValue('')
    await expect(page).toHaveURL(/tab=detailed/)
    const params = new URL(page.url()).searchParams
    // No filters come with this role, so the address is clean.
    for (const key of [
      'quickview',
      'q',
      'cnsa',
      'gap',
      'region',
      'status',
      'level',
      'fn',
      'family',
    ]) {
      expect(params.has(key)).toBe(false)
    }

    await page.reload()
    await expect(search).toHaveValue('')
    // The "Final NIST standards" door in At a glance (the same quick view as the facet column's).
    await page
      .getByRole('region', { name: 'At a glance' })
      .getByRole('button', { name: /Final NIST standards/ })
      .click()
    await expect(page).toHaveURL(/quickview=final-nist-standards/)
    await search.fill('ML-KEM-768')
    // A row (a card on a phone) opens the record viewer.
    await (
      width <= 480
        ? page.getByRole('button', { name: 'Open ML-KEM-768', exact: true })
        : page.getByRole('row', { name: /ML-KEM-768/ })
    ).click()
    const detail = page.getByRole('complementary', { name: 'Record: ML-KEM-768' })
    await expect(detail).toContainText('FIPS 203')
  })
}

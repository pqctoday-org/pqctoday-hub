// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'

/**
 * Persona-overwhelm audit acceptance — /threats page.
 *
 * Role is not applicability. A role with no chosen sector must see the neutral
 * catalogue and an explicit scope prompt; it must not inherit an imagined
 * industry. This pins the post-audit behavior for two different roles.
 */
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

test('executive persona does not imply an industry on /threats', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'executive',
          hasAcknowledgedExecutiveGrcSplit: true,
          selectedRegion: 'global',
          // selectedIndustry intentionally null + selectedIndustries empty so
          // the persona-default kicks in.
          selectedIndustry: null,
          selectedIndustries: [],
          experienceLevel: 'expert',
          viewAccess: { allowed: [] },
        },
        version: 0,
      })
    )
  })

  await page.goto('/threats')

  await expect(page.getByRole('heading', { level: 1, name: 'Threats' })).toBeVisible({
    timeout: 15000,
  })
  // Your Exposure is a closed section after the list (owner decision 53); its row counts what is
  // in scope (every threat scenario, since no sector is implied) and opens to the scope prompt.
  const exposure = page.locator('[data-closed-section="your-exposure"]')
  const inScope = exposure.getByText(/^\d+ in scope$/)
  await expect(inScope).toBeVisible()
  const count = Number((await inScope.innerText()).split(' ')[0])
  const all = (await page.locator('[data-count]').first().innerText()).split(' ')[0]
  expect(count).toBeGreaterThan(0)
  expect(count).toBe(Number(all))
  await exposure.getByRole('button', { name: /^Your Exposure/ }).click()
  await expect(page.getByRole('group', { name: /Complete your scope/i })).toContainText(
    /Still unknown: sector/i
  )
  await expect(page.getByRole('status').filter({ hasText: /matched to your role/i })).toHaveCount(0)
})

test('researcher persona (no industry picked) does not narrow /threats', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'researcher',
          selectedRegion: 'global',
          selectedIndustry: null,
          selectedIndustries: [],
          experienceLevel: 'expert',
          viewAccess: { allowed: [] },
        },
        version: 0,
      })
    )
  })

  await page.goto('/threats')

  // Wait for the page to mount.
  const pageHeader = page.getByRole('heading', { level: 1, name: 'Threats' })
  await expect(pageHeader).toBeVisible({ timeout: 15000 })

  // Researcher has no default industries → no banner.
  const banner = page.getByRole('status').filter({ hasText: /matched to your role/i })
  await expect(banner).toHaveCount(0)
})

test('phone Threats runner stays within the viewport and exposes progressive search', async ({
  page,
}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/threats')

    // The phone's one filter row: the Filters sheet button and the search (grammar rule 114);
    // the list says how many it shows, and shows them all.
    await expect(page.getByRole('searchbox', { name: 'Search threats' })).toBeVisible({
      timeout: 15000,
    })
    await expect(
      page.locator('[data-filter-part]').getByRole('button', { name: /Filters/ })
    ).toBeVisible()
    await expect(page.getByTestId('threat-list-status')).toHaveText(
      /^Showing (\d+) of \1 threat scenarios$/
    )
    await expect(page.getByRole('button', { name: 'Show 25 more' })).toHaveCount(0)

    const overflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }))
    expect(overflow.scrollWidth, `${width}px phone page`).toBeLessThanOrEqual(overflow.clientWidth)
  }
})

test('tablet-width Threats shell stays within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 })
  await page.goto('/threats')

  // The responsive breakpoint intentionally uses the compact shell at 768px.
  await expect(page.getByRole('searchbox', { name: 'Search threats' })).toBeVisible({
    timeout: 15000,
  })
  const overflow = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }))
  expect(overflow.scrollWidth, '768px tablet page').toBeLessThanOrEqual(overflow.clientWidth)
})

test('desktop Threats cards and the record viewer do not spill at supported widths', async ({
  page,
}) => {
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/threats')
    await expect(page.getByRole('heading', { level: 1, name: 'Threats' })).toBeVisible({
      timeout: 15000,
    })
    // The Rows / Table view switch (owner decision 51) beside the list heading: Rows is the
    // card-like rich-row view that replaced the old card grid.
    await page.getByRole('radio', { name: 'Rows', exact: true }).click()
    await expect(page.getByRole('radio', { name: 'Rows', exact: true })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    await expect(page.locator('#threat-catalog [data-page-part="F"]').first()).toBeVisible()

    const cardOverflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }))
    expect(cardOverflow.scrollWidth, `${width}px card view`).toBeLessThanOrEqual(
      cardOverflow.clientWidth
    )

    // A row opens the record viewer.
    await page.locator('#threat-catalog [data-page-part="F"]').first().click()
    const viewer = page.locator('aside[data-record-viewer]')
    await expect(viewer.getByRole('button', { name: 'Close' })).toBeVisible()
    const dossierOverflow = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }))
    expect(dossierOverflow.scrollWidth, `${width}px dossier`).toBeLessThanOrEqual(
      dossierOverflow.clientWidth
    )
    await viewer.getByRole('button', { name: 'Close' }).click()
  }
})

test('desktop Threats controls complete the core journey from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/threats')
  await expect(page.getByRole('heading', { level: 1, name: 'Threats' })).toBeVisible({
    timeout: 15000,
  })

  // The Rows / Table switch is one segmented group (owner decision 42).
  const rows = page.getByRole('radio', { name: 'Rows', exact: true })
  await rows.focus()
  await page.keyboard.press('Enter')
  await expect(rows).toHaveAttribute('aria-checked', 'true')

  // A row is one control: Enter opens the record viewer.
  const opener = page.locator('#threat-catalog [data-page-part="F"]').first()
  await opener.focus()
  await page.keyboard.press('Enter')
  const viewer = page.locator('aside[data-record-viewer]')
  await expect(viewer).toBeVisible()

  const responseTab = viewer.getByRole('tab', { name: /Incident Response/i })
  await responseTab.focus()
  await page.keyboard.press('Enter')
  await expect(responseTab).toHaveAttribute('aria-selected', 'true')

  // Esc closes the viewer.
  await viewer.focus()
  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)

  const table = page.getByRole('radio', { name: 'Table', exact: true })
  await table.focus()
  await page.keyboard.press('Enter')
  await expect(table).toHaveAttribute('aria-checked', 'true')

  // A severity tile filters the table and says it is pressed.
  const critical = page
    .getByRole('region', { name: 'At a glance' })
    .getByRole('button', { name: /Critical/ })
  await critical.focus()
  await page.keyboard.press('Enter')
  await expect(critical).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => new URL(page.url()).searchParams.get('severity')).toBe('critical')
})

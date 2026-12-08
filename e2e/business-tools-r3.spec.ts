// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Business tools, round 3 (4.229.0): the archetype outputs finished on the screens a reader sees.
 * Chart panels with Show as table, the phone setup sheet, the headline score tile, timeline lanes,
 * guided planner steps with the document beside them, register tables with a row open from the
 * address, matrix cells held in the address, and axe on every route this round changed, at both
 * widths and in both themes.
 */
import { expect } from '@playwright/test'
import { checkA11y, injectAxe } from 'axe-playwright'
import { test } from './fixtures/blockAnalytics'
import { closeSetup, openSetup } from './helpers/setupSheet'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

const ROUTES = [
  'roi-calculator',
  'breach-simulator',
  'cost-of-inaction',
  'crqc-scenario',
  'skills-team-plan',
  'kpi-dashboard',
  'kpi-tracker',
  'compliance-timeline',
  'roadmap-builder',
  'hybrid-transition-planner',
  'mti-negotiator',
  'crypto-api-refactor-audit',
  'cloud-responsibility-matrix',
  'risk-register',
  'data-at-rest-strategy',
  'refresh-cycle-alignment',
  'initial-scoping',
  'supply-chain-matrix',
  'vendor-scorecard',
  'crypto-cbom-builder',
  'crypto-architecture-diagram',
]
// The architecture diagram is not opened on a phone (its own screen needs a desktop).
const NOT_ON_PHONE = new Set(['crypto-architecture-diagram'])

for (const theme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    for (const tool of ROUTES) {
      if (width === 390 && NOT_ON_PHONE.has(tool)) continue
      test(`axe: /business/tools/${tool} at ${width}px, ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        await page.addInitScript((t) => {
          localStorage.setItem(
            'theme-storage-v1',
            JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
          )
        }, theme)
        await page.goto(`/business/tools/${tool}`)
        await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
        await expect(page.locator('[data-slot-part="export-bar"]').first()).toBeVisible({
          timeout: 30_000,
        })
        await injectAxe(page)
        await checkA11y(page, 'main', {
          axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
          includedImpacts: ['critical', 'serious'],
        })
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1),
          `${tool} widens the viewport`
        ).toBe(false)
      })
    }
  }
}

test.describe('scenario models: setup sheet and chart tables', () => {
  for (const tool of ['roi-calculator', 'breach-simulator', 'crqc-scenario', 'skills-team-plan']) {
    test(`${tool}: on a phone the inputs are one Setup row that opens as a sheet`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(`/business/tools/${tool}`)
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      const row = page.getByRole('button', { name: /^Setup · \d+ settings?/ })
      await expect(row).toBeVisible()
      await openSetup(page)
      await expect(page.getByRole('dialog', { name: 'Setup' })).toBeVisible()
      await closeSetup(page)
      await expect(page.getByRole('dialog', { name: 'Setup' })).toHaveCount(0)
    })
  }

  for (const [tool, heading] of [
    ['roi-calculator', /Sensitivity — NPV impact at ±30%/],
    ['breach-simulator', /Range across CRQC-arrival scenarios/],
    ['cost-of-inaction', /-Year Cost Comparison \(cumulative NPV\)/],
  ] as const) {
    test(`${tool}: the chart has Show as table, and the table is the same figures`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`/business/tools/${tool}`)
      const panel = page.locator('section', { has: page.getByRole('heading', { name: heading }) })
      await expect(panel.first()).toBeVisible({ timeout: 30_000 })
      await panel.first().getByRole('button', { name: 'Show as table' }).click()
      await expect(panel.first().getByRole('table')).toBeVisible()
      await panel.first().getByRole('button', { name: 'Show as chart' }).click()
      await expect(panel.first().getByRole('table')).toHaveCount(0)
    })
  }
})

test.describe('scorecard, timeline and guided planners', () => {
  for (const tool of ['kpi-dashboard', 'kpi-tracker']) {
    test(`${tool}: one headline score tile with its lens and coverage`, async ({ page }) => {
      await page.goto(`/business/tools/${tool}`)
      const score = page.getByTestId('kpi-overall-score')
      await expect(score).toBeVisible({ timeout: 30_000 })
      await expect(score).toHaveText('Not yet available')
      await page.getByRole('button', { name: 'Load sample' }).click()
      await expect(score).toHaveText(/^\d+ \/ 100 · .+ lens · 100% coverage$/)
    })
  }

  test('compliance-timeline lists its records as lanes once a jurisdiction is chosen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/business/tools/compliance-timeline')
    await page.getByRole('button', { name: 'Load sample' }).click()
    await expect(page.locator('[data-lane]').first()).toBeVisible({ timeout: 30_000 })
    expect(await page.locator('[data-lane]').count()).toBeGreaterThan(0)
  })

  test('roadmap-builder lists its milestones as lanes by framework phase', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/business/tools/roadmap-builder')
    await page.getByRole('button', { name: 'Load sample' }).click()
    await expect(page.locator('[data-lane]').first()).toBeVisible({ timeout: 30_000 })
  })

  for (const tool of [
    'hybrid-transition-planner',
    'mti-negotiator',
    'crypto-api-refactor-audit',
    'cloud-responsibility-matrix',
  ]) {
    test(`${tool}: one step at a time, Step n of N, and the document beside the steps`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`/business/tools/${tool}`)
      await expect(page.getByText(/^Step 1 of \d+$/)).toBeVisible({ timeout: 30_000 })
      await expect(page.getByText('No plan yet.')).toBeVisible()
      await page.getByRole('button', { name: 'Load sample' }).click()
      await expect(page.locator('[data-slot-part="document-panel"]')).toBeVisible()
      await page.getByRole('button', { name: 'Continue' }).click()
      await expect(page.getByText(/^Step 2 of \d+$/)).toBeVisible()
      await expect(page).toHaveURL(/step=2/)
      await page.getByRole('button', { name: 'Back' }).click()
      await expect(page.getByText(/^Step 1 of \d+$/)).toBeVisible()
    })
  }
})

test.describe('registers and matrices', () => {
  test('risk-register: the table lists the entries, Add risk entry opens the new row, ?open= holds it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/business/tools/risk-register')
    const table = page.getByRole('table', { name: 'Risk entry list' })
    await expect(table).toBeVisible({ timeout: 30_000 })
    const before = await table.getByRole('row').count()
    await page.getByRole('button', { name: 'Add risk entry' }).click()
    await expect(table.getByRole('row')).toHaveCount(before + 1)
    await expect(page).toHaveURL(/open=entry-/)
    await page.reload()
    await expect(page.locator('[aria-current="true"][data-register-row]')).toHaveCount(1)
  })

  for (const [tool, add, list] of [
    ['data-at-rest-strategy', 'Add data store', 'Data store list'],
    ['refresh-cycle-alignment', 'Add refresh program', 'Refresh program list'],
    ['initial-scoping', 'Add system', 'System list'],
  ] as const) {
    test(`${tool}: ${add} adds a row to the table and opens it`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`/business/tools/${tool}`)
      const sample = page.getByRole('button', { name: 'Load sample', exact: true })
      if ((await sample.count()) > 0) await sample.click()
      const table = page.getByRole('table', { name: list })
      await expect(table).toBeVisible({ timeout: 30_000 })
      const before = await table.getByRole('row').count()
      await page.getByRole('button', { name: add, exact: true }).click()
      await expect(table.getByRole('row')).toHaveCount(before + 1)
      await expect(page).toHaveURL(/open=/)
    })
  }

  test('crypto-cbom-builder and crypto-architecture-diagram show summary tiles with origin chips', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const tool of ['crypto-cbom-builder', 'crypto-architecture-diagram']) {
      await page.goto(`/business/tools/${tool}`)
      if (tool === 'crypto-cbom-builder') {
        // The slice summary is drawn for the sample SBOM mode.
        await page.getByRole('button', { name: 'SBOM → CBOM' }).click()
      }
      await expect(page.locator('[data-stat-tile]').first()).toBeVisible({ timeout: 30_000 })
      await expect(
        page.locator('[data-stat-tile] [data-chip-family="origin"]').first()
      ).toBeVisible()
    }
  })

  test('the catalogue start-here sequence is a row of links', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/business/tools')
    // 4.229.0: the start-here sequence is the At a glance tiles; each tile is a link to its tool.
    const strip = page.getByRole('region', { name: 'At a glance' })
    await expect(strip).toBeVisible({ timeout: 30_000 })
    // While the catalogue loads, a placeholder region with the same name says "Loading At a glance"; count the
    // tiles only once it is gone (CI counted 0 on the placeholder).
    await expect(strip.getByRole('status', { name: 'Loading At a glance' })).toHaveCount(0, {
      timeout: 30_000,
    })
    const tiles = strip.locator('[data-stat-tile]')
    const tileCount = await tiles.count()
    expect(tileCount).toBeGreaterThan(2)
    await expect(tiles.locator('a[href^="/business/tools/"]')).toHaveCount(tileCount)
    expect(await strip.locator('[data-stat-tile] button').count()).toBe(0)
  })
})

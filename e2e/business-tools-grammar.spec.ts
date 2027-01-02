// SPDX-License-Identifier: AGPL-3.0-only
/**
 * UX grammar, Business tools (handoff 7.3, acceptance B1 to B8): every one of the 37
 * /business/tools/* routes stands in the shared tool frame. Each route is checked in both colour
 * schemes at desktop width and once at phone width, with axe.
 *
 *   B1  one H1, and it is the tool name
 *   B2  one record bar with a Download menu (the vulnerability watch shows it once its snapshot has loaded)
 *   B3  no field is labelled "Select ..."
 *   B4  every slider has a number field with the same accessible name
 *   B5  no "-$", no "yr" or "mo" glued to a number, no M/D/YYYY
 *   B6  every number on a stat tile carries an Origin chip
 *   B7  every input has an accessible name (axe `label`)
 *   B8  the worked-example numbers of the two KPI tools equal the live calculation for the sample
 *
 * It also pins the archetype behaviour of round 2: the start actions of the frame (Load sample and
 * Seed from my assessment), the evidence chip on every checklist item, the address keys of each
 * archetype (?mode, ?step, ?group, ?cell, ?lens, ?view, ?open), the pinned Save and the setup
 * sheet on a phone.
 */
import { expect } from '@playwright/test'
import { injectAxe, checkA11y } from 'axe-playwright'
import { test } from './fixtures/blockAnalytics'
import { openSetup } from './helpers/setupSheet'
import { TOOL_ROUTE_META } from '../src/seo/toolRouteMeta.generated'

const BUSINESS_TOOL_ROUTES = TOOL_ROUTE_META.filter((route) => route.kind === 'business-tool')
const SNAPSHOT_TOOL = 'crypto-vulnerability-watch'

/**
 * Tools whose inputs the reader's assessment does not fill: they offer no "Seed from my assessment"
 * (their starting rows are the Hub sample, or the reader's own Migrate selection). Every other tool
 * offers it, disabled with a Needs data cue until an assessment is complete.
 */
const NO_ASSESSMENT_INPUT = new Set([
  'raci-builder',
  'vendor-scorecard',
  'supply-chain-matrix',
  'deployment-playbook',
  'management-tools-audit',
  'crypto-vulnerability-watch',
  'program-charter',
  'infra-modernization-planner',
  'refresh-cycle-alignment',
  'accelerated-execution-profile',
  'data-at-rest-strategy',
  'hybrid-transition-planner',
  'mti-negotiator',
  'crypto-api-refactor-audit',
  'cloud-responsibility-matrix',
])

/** Tools that show an evidence chip on every checklist item. */
const CHECKLIST_ITEM_TOOLS = [
  'audit-checklist',
  'deployment-playbook',
  'infra-modernization-planner',
  'migration-verification',
]

/** Tools built on the shared form: the Edit and Preview lens is ?mode=. */
const MODE_TOOLS = [
  'board-pitch',
  'policy-generator',
  'contract-clause',
  'stakeholder-comms',
  'hybrid-transition-planner',
  'mti-negotiator',
  'crypto-api-refactor-audit',
  'cloud-responsibility-matrix',
  'audit-checklist',
]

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

test('all 37 Business tools are covered', () => {
  expect(BUSINESS_TOOL_ROUTES).toHaveLength(37)
})

for (const slug of ['board-pitch', 'policy-generator', 'contract-clause', 'stakeholder-comms']) {
  test(`${slug}: an empty document accepts input, loads a sample, and reopens empty after clearing`, async ({
    page,
  }) => {
    await page.goto(`/business/tools/${slug}`)
    const blank = page.locator('[data-slot-part="empty-document"]')
    await expect(blank).toContainText('The document is empty.')
    const edit = page
      .locator('main textarea:not([disabled]), main input[type=text]:not([disabled])')
      .first()
    await edit.fill('Document owner for this review')
    await expect(blank).toHaveCount(0)
    await page.getByRole('button', { name: 'Load sample', exact: true }).click()
    await page.getByRole('button', { name: 'Start blank', exact: true }).click()
    await expect(blank.getByRole('button', { name: 'Load sample' })).toBeVisible()
    await page.getByRole('button', { name: 'Save', exact: true }).first().click()
    await expect(
      page
        .getByText(/Saved to Command Center/)
        .filter({ visible: true })
        .first()
    ).toBeVisible()
    await page.reload()
    await expect(blank).toContainText('The document is empty.')
  })
}

const modelStarts = [
  { slug: 'roi-calculator', value: '317', type: 'roi-model', field: 'productsToMigrate' },
  {
    slug: 'breach-simulator',
    value: 'Healthcare',
    type: 'breach-scenario',
    field: 'selectedIndustry',
  },
  { slug: 'cost-of-inaction', value: '7', type: 'cost-of-inaction', field: 'delayYears' },
  { slug: 'cost-model-explorer', value: '790', type: 'cost-model-comparison', field: 'systems' },
  { slug: 'skills-team-plan', value: '778', type: 'skills-team-plan', field: 'estateInstances' },
  {
    slug: 'infra-modernization-planner',
    value: '13',
    type: 'infra-modernization-plan',
    field: 'rootCaYears',
  },
]
for (const model of modelStarts) {
  test(`${model.slug}: a blank model computes and saves the value entered by the reader`, async ({
    page,
  }) => {
    await page.goto(`/business/tools/${model.slug}`)
    await page.getByRole('button', { name: 'Start blank', exact: true }).first().click()
    const exports = page.locator('[data-slot-part="export-bar"]')
    await expect(exports.first().getByRole('button', { name: 'Save', exact: true })).toBeDisabled()
    const input =
      model.slug === 'skills-team-plan'
        ? page.getByRole('spinbutton', { name: 'Estate-size estimate', exact: true })
        : model.slug === 'breach-simulator'
          ? page.getByRole('button', { name: 'Industry', exact: true })
          : model.slug === 'cost-of-inaction'
            ? page.getByRole('spinbutton', { name: 'Migration delay', exact: true })
            : model.slug === 'cost-model-explorer'
              ? page.getByRole('spinbutton', { name: 'Systems in scope', exact: true })
              : model.slug === 'infra-modernization-planner'
                ? page.getByRole('spinbutton', { name: 'Root CA lifetime (years)' })
                : page.locator('form [name="initialValue"]')
    if (model.slug === 'breach-simulator') {
      await input.click()
      await page.getByRole('option', { name: model.value, exact: true }).click()
    } else {
      await expect(input).toHaveValue('')
      await input.fill(model.value)
    }
    if (model.slug === 'roi-calculator') {
      await page
        .getByRole('spinbutton', { name: 'Annual opex (% of capex)', exact: true })
        .fill('0')
      await page.getByRole('spinbutton', { name: 'Capex per product', exact: true }).fill('80000')
      await page
        .getByRole('spinbutton', { name: 'Applicable frameworks (scenario count)', exact: true })
        .fill('1')
      await page
        .getByRole('spinbutton', {
          name: 'Penalty per incident (illustrative amount)',
          exact: true,
        })
        .fill('500000')
      await page.getByRole('spinbutton', { name: 'Planning horizon', exact: true }).fill('7')
      await page.getByRole('spinbutton', { name: 'Discount rate (WACC)', exact: true }).fill('12')
    }
    if (model.slug === 'cost-model-explorer') {
      await page
        .getByRole('spinbutton', { name: 'Complexity / legacy factor', exact: true })
        .fill('1.8')
      await page.getByRole('spinbutton', { name: 'Planning horizon', exact: true }).fill('8')
    }
    await page
      .getByRole('button', { name: /Use (?:this input|these inputs|these lifetimes)/ })
      .click()
    await exports.first().getByRole('button', { name: 'Save', exact: true }).click()
    const savedValue = () =>
      page.evaluate(({ type, field }) => {
        const state = JSON.parse(localStorage.getItem('pki-module-storage') ?? '{}').state
        const document = state?.artifacts?.executiveDocuments?.find(
          (row: { type: string }) => row.type === type
        )
        return String(document?.inputs?.[field])
      }, model)
    await expect.poll(savedValue).toBe(model.value)
    await page.getByRole('button', { name: 'Start blank', exact: true }).first().click()
    await expect(exports.first().getByRole('button', { name: 'Save', exact: true })).toBeDisabled()
    await page.reload()
    await expect(exports.first()).toBeVisible()
    await expect.poll(savedValue).toBe(model.value)
  })
}

for (const scheme of ['light', 'dark'] as const) {
  for (const route of BUSINESS_TOOL_ROUTES) {
    test(`${route.path} follows the tool frame (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(route.path)
      await expect(page.locator('[data-tool-frame]')).toBeVisible({ timeout: 30_000 })
      const h1 = page.locator('h1')
      await expect(h1).toHaveCount(1)
      // B1
      await expect(h1).toHaveText(route.title.split(' — ')[0])
      // B2
      if (!route.path.endsWith(SNAPSHOT_TOOL)) {
        await expect(page.locator('[data-slot-part="export-bar"]')).toHaveCount(1, {
          timeout: 20_000,
        })
        await expect(page.getByRole('button', { name: 'Download ▾' })).toHaveCount(1)
      }
      // Start actions: every tool that a completed assessment can fill offers the seed action, and with
      // no assessment it is disabled and says why.
      const seed = page.getByRole('button', { name: 'Seed from my assessment', exact: true })
      if (NO_ASSESSMENT_INPUT.has(route.path.split('/').pop() ?? '')) {
        await expect(seed).toHaveCount(0)
      } else {
        await expect(seed).toBeDisabled()
        await expect(page.locator('[data-seed-needs-data]')).toHaveCount(1)
      }
      const main = page.locator('main')
      // B3
      const selectLabels = await main
        .locator('button, label, legend, [role="combobox"]')
        .evaluateAll((els) =>
          els
            .map((e) => (e.textContent ?? '').trim())
            .filter((text) => /^Select\b/.test(text) && text.length < 60)
        )
      expect(selectLabels, 'a field is labelled "Select ..."').toEqual([])
      // B4
      const sliders = await page
        .getByRole('slider')
        .evaluateAll((els) =>
          els.map(
            (e) =>
              e.getAttribute('aria-label') ?? (e as HTMLInputElement).labels?.[0]?.textContent ?? ''
          )
        )
      for (const name of sliders) {
        await expect(
          page.getByRole('spinbutton', { name: name.trim(), exact: true }),
          `slider "${name}" has a number field`
        ).toHaveCount(1)
      }
      // B5
      const text = await main.innerText()
      expect(text).not.toMatch(/-\$\d/)
      expect(text).not.toMatch(/\d(yr|mo)\b/)
      expect(text).not.toMatch(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/)
      // B6
      const bare = await page
        .locator('li:has(.type-section-title)')
        .evaluateAll((tiles) =>
          tiles
            .filter((t) => !t.querySelector('[data-chip-family="origin"]'))
            .map((t) => (t.textContent ?? '').slice(0, 40))
        )
      expect(bare, 'a stat tile has no Origin chip').toEqual([])
      const bareTiles = await page
        .locator('[data-stat-tile]')
        .evaluateAll((tiles) =>
          tiles
            .filter((t) => !t.querySelector('[data-chip-family="origin"]'))
            .map((t) => (t.textContent ?? '').slice(0, 40))
        )
      expect(bareTiles, 'a numeric tile has no Origin chip').toEqual([])
      // The management-tools audit marks each of its categories with an evidence chip.
      if (route.path.endsWith('management-tools-audit')) {
        expect(await main.locator('[data-chip-family="evidence"]').count()).toBeGreaterThanOrEqual(
          7
        )
      }
      // Checklist items carry an evidence chip.
      if (CHECKLIST_ITEM_TOOLS.includes(route.path.split('/').pop() ?? '')) {
        const items = await main.locator('input[type="checkbox"]').count()
        const chips = await main.locator('[data-chip-family="evidence"]').count()
        expect(items).toBeGreaterThan(0)
        expect(chips, 'a checklist item has no evidence chip').toBeGreaterThanOrEqual(items)
      }
      // The practice box is gone from the tool page.
      await expect(
        page.getByText('Practice: policy scope, algorithm use and retention risk')
      ).toHaveCount(0)
      // B7 and the rest of axe, in this colour scheme.
      await injectAxe(page)
      await checkA11y(page, 'main', {
        axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
      })
    })
  }
}

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  for (const route of BUSINESS_TOOL_ROUTES) {
    test(`${route.path} fits a phone`, async ({ page }) => {
      await page.goto(route.path)
      await expect(page.locator('[data-tool-frame]')).toBeVisible({ timeout: 30_000 })
      await expect(page.locator('h1')).toHaveCount(1)
      // Let the opening toast and lazy parts settle before measuring the page width.
      await page.waitForTimeout(2_000)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, `${route.path} widens the phone viewport`).toBeLessThanOrEqual(1)
      // The record bar's Save is pinned full width at the foot of the screen.
      const pinned = page.locator('[data-pinned-save]')
      if ((await pinned.count()) > 0) {
        const box = await pinned.first().boundingBox()
        expect(box, `${route.path} pinned Save has a box`).not.toBeNull()
        expect(box!.width).toBeGreaterThanOrEqual(380)
        expect(box!.y + box!.height).toBeGreaterThanOrEqual(844 - 120)
      }
      await injectAxe(page)
      await checkA11y(page, 'main', {
        axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
      })
    })
  }
})

const GUIDED_PLANNER_TOOLS = new Set([
  'hybrid-transition-planner',
  'mti-negotiator',
  'crypto-api-refactor-audit',
  'cloud-responsibility-matrix',
])

test.describe('archetype address keys', () => {
  for (const tool of MODE_TOOLS) {
    test(`${tool}: ?mode=preview shows the preview lens and Edit returns`, async ({ page }) => {
      await page.goto(`/business/tools/${tool}?mode=preview`)
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await expect(page.getByRole('radio', { name: 'Preview', exact: true })).toBeChecked()
      await page.getByRole('radio', { name: 'Edit', exact: true }).click()
      await expect(page).not.toHaveURL(/mode=/)
      if (GUIDED_PLANNER_TOOLS.has(tool)) {
        // Blank guided planners hide the Edit/Preview lens until a choice or sample starts the plan.
        await expect(page.getByText('No plan yet.')).toBeVisible()
        await page.getByRole('button', { name: 'Load sample' }).click()
      }
      await expect(page.getByRole('radio', { name: 'Edit', exact: true })).toBeChecked()
    })
  }

  for (const tool of [
    'hybrid-transition-planner',
    'mti-negotiator',
    'crypto-api-refactor-audit',
    'cloud-responsibility-matrix',
  ]) {
    test(`${tool}: ?step=2 opens the second step and Back returns to the first`, async ({
      page,
    }) => {
      await page.goto(`/business/tools/${tool}?step=2`)
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      const steps = page.locator('ol[data-block="12"] li')
      await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step')
      await page.getByRole('button', { name: 'Back', exact: true }).click()
      await expect(page).not.toHaveURL(/step=/)
      await expect(steps.nth(0)).toHaveAttribute('aria-current', 'step')
    })
  }

  test('audit-checklist: ?group= opens that group, one at a time', async ({ page }) => {
    await page.goto('/business/tools/audit-checklist?group=policy-governance')
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
    const open = page.locator('main :is(h2, h3, h4) > button[aria-expanded="true"][aria-controls]')
    await expect(open).toHaveCount(1)
    await expect(open).toContainText('Policy & Governance')
  })

  test('raci-builder: choosing a cell puts it in the address and the detail row restores on reload', async ({
    page,
  }) => {
    await page.goto('/business/tools/raci-builder')
    await page.getByRole('button', { name: /Crypto Inventory — CISO:/ }).click()
    await expect(page).toHaveURL(/cell=crypto-inventory\.ciso/)
    await page.reload()
    await expect(page.locator('[data-cell-detail]')).toContainText('Crypto Inventory — CISO')
  })

  test('compliance-timeline: the country filter is a facet pill kept in ?lens=', async ({
    page,
  }) => {
    await page.goto('/business/tools/compliance-timeline')
    await page.getByRole('button', { name: 'Load sample', exact: true }).click()
    await expect(page).toHaveURL(/lens=us%2Ceu|lens=us,eu/)
    await page.reload()
    await expect(page.getByRole('button', { name: 'United States', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  test('kpi tools: ?view=architect shows the architect lens', async ({ page }) => {
    await page.goto('/business/tools/kpi-dashboard?view=architect')
    await expect(page.getByText('Weighted scorecard — architect lens.')).toBeVisible({
      timeout: 30_000,
    })
  })

  test('vendor-scorecard: ?open= expands that dimension', async ({ page }) => {
    await page.goto('/business/tools/vendor-scorecard?open=pqc-roadmap')
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
    await expect(page.locator('main button[aria-expanded="true"]').first()).toBeVisible()
  })
})

test('B8: the KPI worked examples quote what the tool computes for the sample', async ({
  page,
}) => {
  // The dashboard quotes its Executive-lens score: the tool shows the same number after the sample loads.
  await page.goto('/business/tools/kpi-dashboard')
  await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
  await page.getByRole('button', { name: /About this tool/ }).click()
  const example = page.locator('p', { hasText: /^Worked example:/ })
  await expect(example).toContainText('/100 under the Executive lens')
  const quoted = /Overall Score appears \((\d+)\/100 under the Executive lens\)/.exec(
    await example.innerText()
  )
  expect(quoted, 'the example names its score').not.toBeNull()
  await page.getByRole('button', { name: 'Load sample' }).click()
  // The headline is one stat tile: "<score> / 100 · <lens> · <coverage>".
  await expect(page.getByTestId('kpi-overall-score')).toHaveText(
    new RegExp(`^${quoted?.[1]} / 100 · Executive lens`)
  )

  // Both KPI examples have every figure filled in from the live data: no token is left as written.
  for (const tool of ['kpi-dashboard', 'kpi-tracker']) {
    await page.goto(`/business/tools/${tool}`)
    await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
    await page.getByRole('button', { name: /About this tool/ }).click()
    const text = await page.locator('p', { hasText: /^Worked example:/ }).innerText()
    expect(text, `${tool}: an example token is left unfilled`).not.toMatch(/\{\{|\}\}/)
    expect(text, `${tool}: the coverage figure is filled`).toMatch(/\d+% scored-value coverage/)
  }
})

test.describe('phone setup sheet', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  for (const tool of ['cost-model-explorer', 'cost-of-inaction']) {
    test(`${tool}: the inputs are one setup row that opens as a sheet`, async ({ page }) => {
      await page.goto(`/business/tools/${tool}`)
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 30_000 })
      await expect(page.getByRole('button', { name: /^Setup · \d+ settings/ })).toBeVisible()
      await expect(page.getByRole('slider').first()).toHaveCount(0)
      await openSetup(page)
      await expect(page.getByRole('dialog', { name: 'Setup' })).toBeVisible()
      await expect(page.getByRole('slider').first()).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog', { name: 'Setup' })).toHaveCount(0)
    })
  }
})

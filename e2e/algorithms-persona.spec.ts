// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

test.setTimeout(60000)

// Suppress WhatsNew toast that intercepts clicks
const SUPPRESS_WHATS_NEW = {
  key: 'pqc-version-storage',
  value: JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 }),
}

/** Seed the persona-store before navigation so AlgorithmsView's useState
 *  initializers see the persona-derived defaults from the first paint. */
async function seedPersona(page: Page, persona: string, opts: { tabsVisited?: string[] } = {}) {
  const value = JSON.stringify({
    state: {
      selectedPersona: persona,
      // Fixture is a settled, already-onboarded persona, not a fresh
      // Executive/GRC split moment — see usePersonaStore.ts's v11 migration.
      hasAcknowledgedExecutiveGrcSplit: true,
      hasSeenPersonaPicker: true,
      selectedRegion: 'global',
      selectedIndustry: null,
      selectedIndustries: [],
      suppressSuggestion: true,
      experienceLevel: null,
      // Curious starts in preview unless explicitly unlocked; tests that
      // need the comparison tables seed 'unlocked'.
      viewAccess: 'unlocked',
      niceTier: 'awareness',
      niceTierOverridden: false,
      curiousGuideDismissed: true,
      algorithmsTabsVisited: opts.tabsVisited ?? ['transition'],
    },
    version: 8,
  })
  await page.addInitScript((kv) => localStorage.setItem(kv.key, kv.value), {
    key: 'pqc-learning-persona',
    value,
  })
}

/** The page header's "For you, <role>: what this means" line, opened to show the role's note. */
async function openForYou(page: Page, roleLabel: string) {
  // The route's loading screen draws the same header (and empty tiles); wait for the page itself,
  // whose transition rows come with the records, so the line opened is the page's own.
  await expect(page.locator('tbody tr[data-record-tag]').first()).toBeVisible({ timeout: 15000 })
  const summary = page.locator('[data-for-you] button[aria-expanded]')
  await expect(summary).toContainText(`For you, ${roleLabel}`, { timeout: 15000 })
  await summary.click()
  await expect(page.getByTestId('persona-page-note')).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((kv) => localStorage.setItem(kv.key, kv.value), SUPPRESS_WHATS_NEW)
})

test.describe('Algorithms — persona-aware defaults (plan §P0.2 / P1.2)', () => {
  test('executive lands on the Transition tab with its FIPS-picks persona hint', async ({
    page,
  }) => {
    // Executive's default tab was moved 'detailed' → 'transition' in
    // personaConfig.ts (commit 15f7f95c, Business persona Phase 3).
    await seedPersona(page, 'executive')
    await page.goto('/algorithms')
    await page.waitForLoadState('domcontentloaded')

    // Custom tabs.tsx renders <button data-workshop-target="tab-<value>"> with
    // aria-selected="true|false". Match the stable workshop-target attr.
    await expect(page.locator('[data-workshop-target="tab-transition"]')).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 15000 }
    )

    // Persona hint specific to executive is present: the page header's "For you" line names the
    // role and opens its note.
    await openForYou(page, 'Executive / Business Leader')
    await expect(page.locator('[data-for-you]').getByText(/published NIST standards/)).toBeVisible()
  })

  test('ops lands on Transition with the published-standard preset', async ({ page }) => {
    await seedPersona(page, 'ops')
    await page.goto('/algorithms')
    await page.waitForLoadState('domcontentloaded')

    // Transition Guide tab is active.
    await expect(page.locator('[data-workshop-target="tab-transition"]')).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 15000 }
    )

    // The published-standard preset is the ops role default, shown as a removable pill.
    await expect(
      page
        .getByRole('group', { name: 'Active filters' })
        .getByRole('button', { name: 'Role default: Published standard' })
    ).toBeVisible({ timeout: 10000 })

    // Persona hint specific to ops is present, behind the header's "For you" line.
    await openForYou(page, 'IT Ops / DevOps')
    await expect(page.getByTestId('persona-page-note')).toContainText(
      /specification maturity from reviewed deployment evidence/
    )
  })

  // Owner decision 63: one filter row and the facet column for every role, nothing hidden behind a
  // role-specific disclosure. A role narrows the list through the Role lens (decision 47), shown as
  // a removable "Role default" pill, never by hiding the filters.
  test('developer sees every filter group inline in the facet column, with no role narrowing', async ({
    page,
  }) => {
    await seedPersona(page, 'developer')
    await page.goto('/algorithms')
    await page.waitForLoadState('domcontentloaded')
    // Route-mounted sentinel (same one the persona-landing tests above use,
    // 15 s): without it the toHaveCount(0) below passes trivially on the
    // still-empty lazy route and the 10 s facet wait then absorbs the whole
    // cold load — which it outran under 4 workers on a loaded machine
    // (2026-09-21: passed at 5.9 s in one full run, failed at 11.5 s + 17 s
    // retry in the next).
    await expect(page.locator('[data-workshop-target="tab-transition"]')).toBeVisible({
      timeout: 15000,
    })

    const facets = page.getByRole('complementary', { name: 'Filter the algorithms' })
    await expect(facets).toBeVisible({ timeout: 10000 })
    for (const group of ['Family', 'Function', 'Security level', 'Status']) {
      await expect(facets.getByRole('button', { name: group, exact: true })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
    }
    await expect(facets.getByRole('button', { name: /^Lattice \d+$/ })).toBeVisible()
    // The developer's defaults narrow nothing: no filter is in force.
    await expect(page.getByRole('group', { name: 'Active filters' })).toHaveCount(0)
  })

  test('binary personas see the same facet column, with the NIST quick views and their role default as a removable pill', async ({
    page,
  }) => {
    await seedPersona(page, 'executive')
    await page.goto('/algorithms')
    await page.waitForLoadState('domcontentloaded')
    // Route-mounted sentinel — see the developer test above.
    await expect(page.locator('[data-workshop-target="tab-transition"]')).toBeVisible({
      timeout: 15000,
    })

    // The filter groups are inline, as for the developer — not behind a disclosure.
    const facets = page.getByRole('complementary', { name: 'Filter the algorithms' })
    await expect(facets.getByRole('button', { name: 'Family', exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
      { timeout: 10000 }
    )
    // The quick-view presets sit in the facet column, neither one on by default.
    const nistPicks = facets.getByRole('button', { name: /^NIST picks \d+$/ })
    const finalNist = facets.getByRole('button', { name: /^Final NIST standards \d+$/ })
    await expect(nistPicks).toHaveAttribute('aria-pressed', 'false')
    await expect(finalNist).toHaveAttribute('aria-pressed', 'false')
    // The executive's published-standard default is in force, and one click shows everything.
    const roleDefault = page
      .getByRole('group', { name: 'Active filters' })
      .getByRole('button', { name: 'Role default: Published standard' })
    await expect(roleDefault).toBeVisible()
    await expect(facets.getByRole('button', { name: /^Published standard \d+$/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await roleDefault.click()
    await expect(page.getByRole('group', { name: 'Active filters' })).toHaveCount(0)
    await expect(facets.getByRole('button', { name: /^Published standard \d+$/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  test('Protocol Support heatmap palette shrinks for binary personas (data-stage-tier)', async ({
    page,
  }) => {
    await seedPersona(page, 'executive')
    await page.goto('/algorithms?tab=support')
    await page.waitForLoadState('domcontentloaded')

    // Heatmap is the default Protocol Support view; cells expose data-stage-tier.
    const tieredCells = page.locator('[data-stage-tier]')
    await tieredCells.first().waitFor({ timeout: 20000 })

    // Pull every distinct tier value rendered on the page.
    const tiers = await tieredCells.evaluateAll((nodes) => {
      const values = new Set<string>()
      for (const n of nodes) {
        const v = n.getAttribute('data-stage-tier')
        if (v !== null) values.add(v)
      }
      return Array.from(values).sort()
    })

    // The Simple palette emits at most three tiers {0, 4, 7}: none or N/A,
    // draft or experimental, RFC.
    expect(tiers.length).toBeLessThanOrEqual(3)
    for (const t of tiers) {
      expect(['0', '4', '7']).toContain(t)
    }
  })

  test('researcher keeps the full graduated palette (data-stage-tier set spans 0..7)', async ({
    page,
  }) => {
    await seedPersona(page, 'researcher')
    await page.goto('/algorithms?tab=support')
    await page.waitForLoadState('domcontentloaded')

    const tieredCells = page.locator('[data-stage-tier]')
    await tieredCells.first().waitFor({ timeout: 20000 })

    const tiers = await tieredCells.evaluateAll((nodes) => {
      const values = new Set<string>()
      for (const n of nodes) {
        const v = n.getAttribute('data-stage-tier')
        if (v !== null) values.add(v)
      }
      return Array.from(values).sort()
    })

    // Researcher palette should emit at least 3 distinct tiers given the
    // mix of RFC, draft, and earlier-stage cells across the matrix.
    expect(tiers.length).toBeGreaterThanOrEqual(3)
  })

  test('URL deep-link overrides persona default (developer + ?tab=detailed)', async ({ page }) => {
    await seedPersona(page, 'developer')
    await page.goto('/algorithms?tab=detailed')
    await page.waitForLoadState('domcontentloaded')

    await expect(page.locator('[data-workshop-target="tab-detailed"]')).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 15000 }
    )
  })
})

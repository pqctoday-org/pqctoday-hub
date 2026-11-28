// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

/**
 * Learn hub — My Path (persona journey) view, which 4.229 calls "Your path".
 *
 * The /learn page was redesigned (commit 2add4c82) into an explicit "My Path" vs
 * "Browse all" mode switch. My Path is the curated persona journey (the old
 * "path view"); its depth is controlled by an Essentials⇄Full "Path depth"
 * toggle (the redesign's replacement for the old "Show me everything" escape).
 * Every persona now defaults to My Path — the old "researcher/null stay on the
 * stack catalog" behavior is gone — and the researcher taxonomy filter moved
 * into Browse's Advanced tray. Two concepts from the old spec were dropped by
 * the redesign and are re-pointed here: the "Show me everything (advanced)"
 * escape (now: switch to Browse) and the per-card "Try in playground" affordance
 * (removed from My Path).
 */

type PersonaId = 'executive' | 'developer' | 'architect' | 'researcher' | 'ops' | 'curious'

const seedPersona = async (page: Page, persona: PersonaId | null) => {
  await page.addInitScript(
    ([p]) => {
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      localStorage.setItem('pqc-tour-completed', 'true')
      if (p !== null) {
        localStorage.setItem(
          'pqc-learning-persona',
          JSON.stringify({
            state: {
              selectedPersona: p,
              hasAcknowledgedExecutiveGrcSplit: true,
              selectedRegion: 'global',
              experienceLevel: p === 'curious' ? 'curious' : null,
              viewAccess: 'preview',
              hasSeenPersonaPicker: true,
              suppressSuggestion: true,
              niceTier: 'awareness',
              niceTierOverridden: false,
              curiousGuideDismissed: true,
            },
            version: 7,
          })
        )
      }
      localStorage.setItem(
        'pqc-learn-storage',
        JSON.stringify({
          state: { showEverything: false, phaseExpansion: {}, researcherSortOverride: null },
          version: 1,
        })
      )
    },
    [persona]
  )
}

/** Your path renders a persona's curated journey with an Essentials / Full track "Path depth"
 * switch (a radio group) — the reliable "a curated path rendered" signal. Since 4.229 the Learn
 * page has five tabs (Your path, Role map, All modules, My work, Updates); ?mode=mypath opens
 * Your path. */
const pathDepthToggle = (page: Page) => page.getByRole('radiogroup', { name: /Path depth/i })

const expectTabSelected = (page: Page, name: string) =>
  expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true', {
    timeout: 25000,
  })

test.describe('Learn — My Path (persona journey) view', () => {
  for (const persona of ['executive', 'developer', 'architect', 'ops'] as const) {
    test(`${persona} lands on My Path with a curated journey`, async ({ page }) => {
      await seedPersona(page, persona)
      await page.goto('/learn?mode=mypath')

      // The Path-depth switch only renders when a curated persona journey is
      // shown — proving Your path (not the All modules catalog) is the landing view.
      // The lazy chunk can take a few seconds cold.
      await expect(pathDepthToggle(page)).toBeVisible({ timeout: 25000 })

      // The tab bar exposes both Your path (active) and the All modules escape.
      await expectTabSelected(page, 'Your path')
      await expect(page.getByRole('tab', { name: 'All modules', exact: true })).toBeVisible()

      // Each depth names its own duration: "Essentials 6h 30m", "Full track 12h".
      await expect(pathDepthToggle(page).getByRole('radio', { name: /^Essentials/ })).toHaveText(
        /^Essentials \d+(h|m)/
      )
      await expect(pathDepthToggle(page).getByRole('radio', { name: /^Full track/ })).toHaveText(
        /^Full track \d+(h|m)/
      )
      // The five stages list the modules of the path.
      await expect(page.getByTestId('your-path')).toBeVisible()
      await expect(page.locator('[data-record-tag]').first()).toBeVisible()
    })
  }

  test('curious lands on My Path (not the unfiltered catalog)', async ({ page }) => {
    await seedPersona(page, 'curious')
    await page.goto('/learn?mode=mypath')

    // Same curated-journey affordance as the other personas — proves curious is
    // NOT dumped into the full catalog.
    await expect(pathDepthToggle(page)).toBeVisible({ timeout: 25000 })
    await expectTabSelected(page, 'Your path')
  })

  test('the Browse escape reveals the full catalog', async ({ page }) => {
    // Replaces the old curious "Show me everything" escape (removed in the
    // redesign): the notice's "Open catalog" is the explicit way to leave the
    // curated path and see the whole catalog (All modules).
    await seedPersona(page, 'curious')
    await page.goto('/learn?mode=mypath')
    await expect(pathDepthToggle(page)).toBeVisible({ timeout: 25000 })

    await page.getByRole('button', { name: /^Open catalog/ }).click()

    // Catalog is now shown: its search filter appears and the curated Path-depth
    // switch is gone.
    await expectTabSelected(page, 'All modules')
    await expect(page.getByRole('searchbox', { name: /Search modules/i })).toBeVisible({
      timeout: 8000,
    })
    await expect(pathDepthToggle(page)).toHaveCount(0)
  })

  test('researcher also lands on My Path (the redesign unified the default)', async ({ page }) => {
    // The old behavior — researcher forced onto the stack catalog — no longer
    // exists; every persona now defaults to Your path.
    await seedPersona(page, 'researcher')
    await page.goto('/learn?mode=mypath')

    await expect(pathDepthToggle(page)).toBeVisible({ timeout: 25000 })
    await expect(page.getByRole('tab', { name: 'All modules', exact: true })).toBeVisible()
  })

  test('null persona lands on My Path with no curated path yet', async ({ page }) => {
    await seedPersona(page, null)
    await page.goto('/learn?mode=mypath')

    // Your path is the tab, but with no persona there is no curated path, so the
    // Path-depth switch is absent — the user is prompted to pick a role.
    await expectTabSelected(page, 'Your path')
    await expect(
      page.getByText('Pick a role in the top bar for a guided path, or browse every module.')
    ).toBeVisible()
    await expect(pathDepthToggle(page)).toHaveCount(0)
  })

  test('ops My Path shows the curated journey with switchable depth', async ({ page }) => {
    // Replaces the old "Try in playground" per-card test (that affordance was
    // removed from My Path in the redesign). Verifies the curated path renders
    // and its Essentials / Full track switch actually switches.
    await seedPersona(page, 'ops')
    await page.goto('/learn?mode=mypath')

    const toggle = pathDepthToggle(page)
    await expect(toggle).toBeVisible({ timeout: 25000 })

    // Essentials is the default; switching to Full is honored (reflected in ?tier=).
    await expect(toggle.getByRole('radio', { name: /^Essentials/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    await toggle.getByRole('radio', { name: /^Full track/ }).click()
    await expect(page).toHaveURL(/tier=full/)
    await expect(toggle.getByRole('radio', { name: /^Full track/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )
  })

  test('researcher taxonomy filter lives in All modules’ filter column', async ({ page }) => {
    // The algorithm/standard taxonomy filter is a closed group ("Algorithm and
    // standard") of the All modules filter column (BrowseAllView).
    await seedPersona(page, 'researcher')
    await page.goto('/learn?mode=browse')

    // Open the group, then the taxonomy region appears.
    await page
      .getByRole('button', { name: /^Algorithm and standard/ })
      .first()
      .click()
    const region = page.getByRole('region', {
      name: /browse modules by algorithm or standard/i,
    })
    await expect(region).toBeVisible({ timeout: 15000 })

    // The two top-level chips are scoped inside the taxonomy region so they
    // don't collide with the global "Algorithms view" nav button.
    await region.getByRole('button', { name: 'Algorithm', exact: true }).click()
    await expect(page.getByRole('listbox', { name: /Algorithms/i })).toBeVisible()
    // ML-KEM option is one of the curated taxons
    await expect(page.getByRole('option', { name: /ML-KEM/ })).toBeVisible()
  })
})

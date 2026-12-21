// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'

/**
 * Persona-overwhelm audit acceptance — the headline goal of the 2026-05-22
 * audit (`pqctoday-priv/docs/platform/ux/page-audits/2026-05-22-persona-overwhelm/compliance.md`):
 *
 *   Returning Finance executive sees ≤ 5 top-level rows above the tab bar.
 *
 * Unit tests in `src/components/Compliance/ComplianceView.test.tsx` cover the
 * equivalent jsdom logic. This spec asserts the same claim against a real
 * browser viewport — important because the row-count assertion depends on
 * CSS-resolved DOM structure (`md:hidden`/`hidden md:block`) that jsdom
 * cannot evaluate.
 *
 * RETIRED 2026-08-12 — the second acceptance criterion, "the persona-hint CTA
 * navigates to ?tab=certification with ?rtab=fips", tested a surface the
 * compliance redesign deliberately removed: the persona jump-links retired
 * along with the onboarding stack, and the landing tab is now chosen by
 * `defaultTabForPersona` rather than by a Finance→certification hint.
 * `PersonaHintCta.tsx` went with it.
 *
 * The test outlived the feature by one release. It merged red because the full
 * e2e suite runs nightly rather than per-PR, so nothing failed at the gate —
 * worth remembering when retiring any other surface that has a spec pinned to
 * it. The row-budget test below still earns its keep: it is the assertion that
 * the page stays reduced, which the redesign was for.
 */
/**
 * Measured against the production build on 2026-08-12, not assumed: exactly one
 * visible band then sat above the tab bar, down from the four the original
 * budget of 5 was written for. Raising this number is a product decision (a
 * block came back above the tab bar), never a test fix.
 *
 * Raised 1 → 2 on 2026-09-21 by decision (GitHub-workflows remediation plan,
 * §6): release 4.107.0 (B+ round 9, "the education surface on every item")
 * deliberately mounts the persona page note — `PersonaPageNote` from
 * `src/components/shared/PersonaPageNote.tsx`, `data-testid="persona-page-note"`,
 * one "For your role" line from `src/data/pagePersonaNotes.ts` — directly under
 * the PageHeader on /compliance (ComplianceView.tsx, right after `<PageHeader>`).
 * That is the one row this ceiling now admits; the count is pinned to exactly
 * the measured value again (PageHeader + persona note), and the test also asserts
 * the persona note is the row that was added, so a third block still fails here.
 *
 * 4.229 (UX grammar): the two rows are now the header and the notice band
 * (owner decision 40: the slim notice band, with the page's banners behind its
 * More). The persona note moved into the header as its one "For you" line
 * (decision 39), so it no longer adds a row; the ceiling of 2 is unchanged.
 */
const EXPECTED_ROWS_ABOVE_TABS = 2

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // Suppress disclaimer + WhatsNew overlays that intercept clicks.
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    // Seed the persona store to executive + Finance & Banking so the audit
    // baseline scenario matches the plan's acceptance criterion #2.
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'executive',
          hasAcknowledgedExecutiveGrcSplit: true,
          selectedRegion: 'global',
          selectedIndustry: 'Finance & Banking',
          selectedIndustries: ['Finance & Banking'],
          experienceLevel: 'expert',
          viewAccess: { allowed: [] },
        },
        version: 0,
      })
    )
    // Returning-user state: intro card dismissed + about-strip collapsed.
    // First-visit defaults would push the row count up by 1 (the strip
    // mounts open) which is still within the ≤ 5 budget, but the plan's
    // acceptance criterion is explicitly framed for returning users.
    localStorage.setItem('compliance-intro-dismissed-v1', '1')
    localStorage.setItem('compliance-about-expanded-v1', '0')
  })
})

test('returning Finance executive sees ≤ 5 rows above the tab bar', async ({ page }) => {
  await page.goto('/compliance?tab=foryou')

  // Wait for the desktop tab bar anchor to mount — it's the natural sentinel
  // for "the page rendered". Compliance is lazy-loaded; allow 15s for the
  // chunk to compile cold.
  const tabBar = page.locator('#compliance-tabs')
  await expect(tabBar).toBeVisible({ timeout: 15000 })

  // Count the top-level visible bands rendered above the tab bar. Since 4.229
  // the page is the grammar's list shape: its root (`[data-page-shape="list"]`)
  // holds one slot per part, in a fixed order — header, notice band, tabs, then
  // the tab's own content. The bands above the tab bar are the slots before the
  // one that holds `#compliance-tabs`; anything else that comes back above the
  // tabs would be a new slot child here and is counted.
  const aboveTabRowCount = await page.evaluate(() => {
    const tabBlock = document.getElementById('compliance-tabs')
    if (!tabBlock) return -1
    const root = tabBlock.closest('[data-page-shape]')
    if (!root) return -1
    let count = 0
    for (const child of Array.from(root.children)) {
      if (child.contains(tabBlock)) break
      const rect = child.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      const cs = window.getComputedStyle(child)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      count += 1
    }
    return count
  })

  // The original budget of 5 was set when the stack above the tab bar was
  // PageHeader · AboutThisPageStrip · PersonaHintCta · DeadlineTimelineGate.
  // The redesign removed the middle three, so the budget is now slack rather
  // than a constraint — a ≤5 assertion would still pass if two of the blocks
  // came back. Pinned to the measured count (header + notice band) so a
  // re-added block fails here, which is the regression this test exists to catch.
  expect(aboveTabRowCount).toBeGreaterThan(0)
  expect(aboveTabRowCount).toBeLessThanOrEqual(EXPECTED_ROWS_ABOVE_TABS)

  // The round-9 persona page note is no longer a band of its own: since 4.229
  // (owner decision 39) it is the page header's one "For you" line, closed
  // until asked for. It must sit inside the header (so it adds no row above the
  // tabs) and open to the executive's note.
  const header = page.locator('[data-shape-slot="header"] [data-page-part="A"]')
  const forYou = header.locator('[data-for-you]')
  await expect(forYou).toBeVisible()
  await expect(forYou).toContainText('For you, Executive / Business Leader')
  const note = forYou.getByTestId('persona-page-note')
  await expect(note).toBeHidden()
  await forYou.getByRole('button', { name: /what this means/ }).click()
  await expect(note).toBeVisible()
  await expect(note).not.toBeEmpty()
  const noteAboveTabs = await page.evaluate(() => {
    const tabBlock = document.getElementById('compliance-tabs')
    const note = document.querySelector('[data-testid="persona-page-note"]')
    if (!tabBlock || !note) return false
    return Boolean(note.compareDocumentPosition(tabBlock) & Node.DOCUMENT_POSITION_FOLLOWING)
  })
  expect(noteAboveTabs).toBe(true)
})

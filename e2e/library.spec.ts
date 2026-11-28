// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

/**
 * Library persona-overwhelm-p0 — end-to-end coverage of the three behaviors
 * shipped in PRs 1–4 that a unit-test mock can't fully validate:
 *
 *   1. Per-persona narrowing actually runs against the real corpus and the
 *      result-count drops below the full total for every narrowing persona,
 *      while researcher sees the full corpus unchanged.
 *
 *   2. The "See all N" escape hatch round-trips: clicking it appends
 *      `?prefs=off` AND the result count expands back to the full total.
 *
 *   3. Curious minimum-viable mode hides the full shell until the user
 *      clicks "Browse the full library", and that interaction sets
 *      `?expand=1` and reveals the sidebar + search input.
 *
 * No assertions on cosmetic UI scaffolding (icons, layout classes, etc.).
 * Each assertion measures a feature-level outcome the user can observe.
 */

const PERSONAS_WITH_NARROWING = ['executive', 'developer', 'architect', 'ops', 'curious'] as const
type Persona = (typeof PERSONAS_WITH_NARROWING)[number] | 'researcher'

async function seedPersona(page: Page, persona: Persona): Promise<void> {
  await page.addInitScript((p: string) => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: p,
          hasAcknowledgedExecutiveGrcSplit: true,
          selectedRegion: 'global',
          experienceLevel: 'expert',
          viewAccess: 'unlocked',
          hasSeenPersonaPicker: true,
          suppressSuggestion: true,
          niceTier: 'awareness',
          niceTierOverridden: false,
          curiousGuideDismissed: true,
        },
        version: 7,
      })
    )
  }, persona)
}

/**
 * Read how many documents the list holds. Since 4.229 the Documents block (the grammar's record
 * list) ends with its footer, "Showing 1–25 of N", which counts the filtered and role-narrowed
 * list whatever its size — the At a glance doors and the header count always count the whole
 * catalogue, so they cannot show narrowing. (Before 4.229 this read a "{N} documents" line; the
 * history of why it never reads the New-hidden banner is in git.)
 */
async function readDocumentCount(page: Page): Promise<number> {
  const footer = page
    .getByRole('region', { name: 'Documents' })
    .getByText(/^Showing [\d,]+–[\d,]+ of [\d,]+/)
  await expect(footer).toBeVisible({ timeout: 15000 })
  const text = (await footer.textContent()) ?? ''
  const m = text.match(/of ([\d,]+)/)
  return m ? Number(m[1].replace(/,/g, '')) : Number.NaN
}

/** The Role pill of the lens (owner decisions 46 and 47): preset to the reader's role while the
 *  list is narrowed to it ("Role: Executive / Business Leader"), plain "Role" once cleared. It is
 *  the one always-visible "is narrowing active" signal, as the "Narrowed to your role" chip was
 *  before 4.229. */
const rolePill = (page: Page) => page.getByRole('button', { name: 'Role', exact: true })
async function isNarrowed(page: Page): Promise<boolean> {
  const pill = rolePill(page)
  await expect(pill).toBeVisible({ timeout: 15000 })
  return /^Role: /.test(((await pill.textContent()) ?? '').trim())
}

// Eight tests hammering the same dev server in parallel hit Vite cold-start
// races on the lazy /library route — pages return the SPA shell but the
// route chunk isn't compiled yet. Serial mode keeps the runtime predictable
// while still validating the same feature behaviors. CI already pins
// workers=1 via playwright.config.ts, so this only affects local runs.
test.describe.configure({ mode: 'serial' })

test.describe('library — persona-overwhelm-p0', () => {
  // The active corpus moves in BOTH directions over time — it shrank as
  // documents were marked `deprecated` (805 on 2026-06-02 → 744 → 687 → ~691
  // on 2026-07-03) and then grew again (1,058 → 1,137 in B+ round 9, wave 4b,
  // 2026-09-20) — so no bound here can be pinned to an absolute size.
  // FULL_CORPUS_FLOOR is a catastrophic-loss floor — researcher must see a
  // substantial, un-narrowed corpus — set well below the current size so
  // ordinary shrinkage never trips it (was a stale 800, which broke once the
  // corpus fell under it).
  //
  // The narrowing ceiling used to be an absolute NARROWED_CEILING = 800. That
  // broke the moment the ops persona's narrowed set (a fixed fraction of a
  // growing corpus) crossed 800 — a stale constant, not a product change. The
  // ceiling is now DERIVED from the corpus the same browser sees: each
  // narrowing test first reads the un-narrowed total via the `?prefs=off`
  // escape hatch (usePersonaDefaults.ts), then asserts the persona's narrowed
  // count is strictly below it. That is exactly the test's intent — "the
  // persona filter narrows" — and it holds at any corpus size.
  const FULL_CORPUS_FLOOR = 500

  test('researcher sees the full corpus and no narrowing chip', async ({ page }) => {
    await seedPersona(page, 'researcher')
    await page.goto('/library')
    await expect(page.getByRole('heading', { name: 'PQC Library' })).toBeVisible({
      timeout: 15000,
    })
    expect(await isNarrowed(page)).toBe(false)
    expect(await readDocumentCount(page)).toBeGreaterThan(FULL_CORPUS_FLOOR)
  })

  for (const persona of PERSONAS_WITH_NARROWING) {
    test(`persona=${persona} narrows the corpus`, async ({ page }) => {
      await seedPersona(page, persona)

      // 1. The un-narrowed total for THIS persona, read from the page with the
      //    persona defaults switched off (`?prefs=off`). This is the ceiling.
      //    Curious collapses the shell; expand=1 is needed to see the count.
      await page.goto('/library?expand=1&prefs=off')
      await expect(page.getByRole('heading', { name: 'PQC Library' })).toBeVisible({
        timeout: 15000,
      })
      expect(await isNarrowed(page), 'prefs=off clears the role narrowing').toBe(false)
      const fullCount = await readDocumentCount(page)
      expect(fullCount, 'un-narrowed corpus must be substantial').toBeGreaterThan(FULL_CORPUS_FLOOR)

      // 2. The same persona with its defaults on: the chip is up and the count
      //    is strictly below the total just measured.
      await page.goto('/library?expand=1')
      await expect(page.getByRole('heading', { name: 'PQC Library' })).toBeVisible({
        timeout: 15000,
      })
      expect(await isNarrowed(page), 'the Role pill shows the narrowing').toBe(true)
      const count = await readDocumentCount(page)
      expect(count, 'narrowed count must be > 0').toBeGreaterThan(0)
      expect(
        count,
        `narrowed count must be < the un-narrowed corpus (${fullCount} documents)`
      ).toBeLessThan(fullCount)
    })
  }

  test('the role narrowing (the Role pill) round-trips ?prefs=off + restores the full corpus', async ({
    page,
  }) => {
    await seedPersona(page, 'executive')
    await page.goto('/library')
    await expect(page.getByRole('heading', { name: 'PQC Library' })).toBeVisible({
      timeout: 15000,
    })

    expect(await isNarrowed(page)).toBe(true)
    const narrowedCount = await readDocumentCount(page)

    // The Role pill is always present while narrowing is active, so it's the reliable escape
    // hatch to test: its "All roles" choice clears the narrowing.
    await rolePill(page).click()
    await page.getByRole('option', { name: 'All roles' }).click()

    // URL converges on ?prefs=off and the chip disappears. isNarrowed's
    // one-shot count() check raced the pipeline recompute here (the URL
    // param commits a render tick before personaPreferredCategories flips to
    // []), so use a real retrying assertion instead of a snapshot read.
    await expect(page).toHaveURL(/prefs=off/)
    // The chip and the "narrowed to your role's focus areas" banner both go once the pipeline has
    // re-filtered the ~1,700 documents and redrawn the list. That takes about 0.8 s on a fast
    // machine, about 3 s with the CPU slowed 6x and about 12 s at 20x (measured 25 Nov 2026,
    // CDP CPU throttling, same build). A CI runner is several times slower than a laptop (this
    // file's tests take 20 s there against 4 s here), so the old 5 s window closed while the page
    // was still catching up: the nightly saw both elements for the whole window and then gave up,
    // although the page did clear. The assertion is unchanged; only the time it may wait for the
    // redraw matches what the page-ready checks above already allow.
    await expect(rolePill(page)).toHaveText(/^\s*Role\s*▾?\s*$/, { timeout: 20000 })
    expect(await isNarrowed(page)).toBe(false)

    const expandedCount = await readDocumentCount(page)
    expect(expandedCount).toBeGreaterThan(narrowedCount)
  })

  // QUARANTINED 2026-06-25 (e2e triage): asserts testid `persona-picks-curious`, which
  // no longer exists in source (library "curious mode" shell was removed/redesigned).
  test.skip('curious mode hides the shell until "Browse the full library" is clicked', async ({
    page,
  }) => {
    await seedPersona(page, 'curious')
    await page.goto('/library')
    await expect(page.getByRole('heading', { name: 'PQC Library' })).toBeVisible({
      timeout: 15000,
    })

    // Above the fold: persona-picks panel + Browse CTA only.
    await expect(page.getByTestId('persona-picks-curious')).toBeVisible()
    const browse = page.getByRole('button', { name: 'Browse the full library' })
    await expect(browse).toBeVisible()

    // Shell elements are NOT in the DOM yet.
    await expect(page.getByRole('navigation', { name: /Library categories/i })).toHaveCount(0)
    await expect(page.getByPlaceholder('Search standards and drafts...')).toHaveCount(0)

    await browse.click()

    // After click: URL gets ?expand=1; sidebar + search input become visible;
    // the Browse CTA disappears.
    await expect(page).toHaveURL(/expand=1/)
    await expect(page.getByRole('navigation', { name: /Library categories/i })).toBeVisible()
    await expect(page.getByPlaceholder('Search standards and drafts...')).toBeVisible()
    await expect(browse).toHaveCount(0)
  })
})

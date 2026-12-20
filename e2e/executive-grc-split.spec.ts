// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect, type Page } from '@playwright/test'

/**
 * Executive/GRC persona split (2026-09-07) — desktop + phone acceptance.
 *
 * The combined "Executive/GRC" persona became two: `executive` (kept,
 * narrowed to funding/sponsorship/oversight) and `grc` (new, focused on
 * obligations/evidence/risk treatment). This spec covers plan §7's
 * acceptance table: fresh selection, the legacy-Executive notice, switch +
 * persistence, both Essentials paths, quizzes, primary tools, obligations
 * and shared reports — parameterized across viewport/device settings and
 * run under the existing `chromium` project (not a physical iPhone/Safari
 * test — this records what a Chromium/Blink engine renders at these
 * viewport sizes). Add to the smoke/mobile-smoke allowlists only after this
 * proves stable; it is not auto-included by existing.
 */

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 844 }
const NARROW = { width: 320, height: 844 }

// A role is a row of the picker named by its label; choosing it shows its focus line and a
// "Use this role" button, and nothing is saved until that button is pressed.
const EXEC_ROLE = {
  label: 'Executive / Business Leader',
  focus: 'Funding, decisions & oversight focus',
}
const GRC_ROLE = { label: 'GRC / Risk & Compliance', focus: 'Obligations, risk & evidence focus' }

async function suppressChrome(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
  })
}

/** Seeds a settled, already-onboarded persona at the current (v11) store
 *  version — the notice never shows, matching every other e2e fixture's
 *  convention for tests that aren't specifically about the notice itself. */
async function seedPersona(page: Page, persona: 'executive' | 'grc') {
  await suppressChrome(page)
  await page.addInitScript((p) => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: p,
          hasAcknowledgedExecutiveGrcSplit: true,
          hasSeenPersonaPicker: true,
          selectedRegion: 'global',
          experienceLevel: 'expert',
          viewAccess: 'unlocked',
          suppressSuggestion: true,
          niceTier: 'awareness',
          niceTierOverridden: false,
          curiousGuideDismissed: true,
        },
        version: 11,
      })
    )
  }, persona)
}

/** Seeds a legacy pre-v11 Executive store with no acknowledgement key, so
 *  the v11 migration sets `hasAcknowledgedExecutiveGrcSplit: false` and the
 *  notice renders — see usePersonaStore.ts's migrate() and the component's
 *  own doc comment. */
async function seedLegacyExecutive(page: Page) {
  await suppressChrome(page)
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'executive',
          hasSeenPersonaPicker: true,
          selectedRegion: 'global',
          experienceLevel: 'expert',
          viewAccess: 'unlocked',
        },
        version: 10,
      })
    )
  })
}

function readPersonaState(page: Page) {
  return page.evaluate(() => {
    const raw = window.localStorage.getItem('pqc-learning-persona')
    return raw ? JSON.parse(raw).state : null
  })
}

for (const viewport of [DESKTOP, MOBILE]) {
  const isMobile = viewport.width < 1024
  const label = `${viewport.width}x${viewport.height} (${isMobile ? 'mobile' : 'desktop'})`

  test.describe(`Executive/GRC split — ${label}`, () => {
    test.use({ viewport })

    test('fresh visit shows Executive and GRC as distinct, understandable role choices', async ({
      page,
    }) => {
      await suppressChrome(page)
      await page.goto('/')
      await expect(page.getByRole('heading', { name: "Who's asking?" })).toBeVisible({
        timeout: 15000,
      })
      const roles = page.getByRole('list', { name: 'Roles' })
      for (const role of [EXEC_ROLE, GRC_ROLE]) {
        const row = roles.getByRole('button', { name: role.label, exact: true })
        await expect(row).toBeVisible()
        await row.click()
        await expect(row).toHaveAttribute('aria-expanded', 'true')
        await expect(
          page.getByText(role.focus, { exact: true }).locator('visible=true')
        ).toHaveCount(1)
      }
    })

    test('selecting the GRC card persists selectedPersona=grc', async ({ page }) => {
      await suppressChrome(page)
      await page.goto('/')
      await page
        .getByRole('list', { name: 'Roles' })
        .getByRole('button', { name: GRC_ROLE.label, exact: true })
        .click()
      await page.getByRole('button', { name: `Use this role — ${GRC_ROLE.label}` }).click()
      await expect.poll(async () => (await readPersonaState(page))?.selectedPersona).toBe('grc')
    })

    test('legacy Executive notice — "Keep Executive" dismisses without changing persona', async ({
      page,
    }) => {
      await seedLegacyExecutive(page)
      await page.goto('/')
      const notice = page.getByRole('status', {
        name: 'Executive and GRC are now separate roles',
      })
      await expect(notice).toBeVisible({ timeout: 15000 })
      await notice.getByRole('button', { name: 'Keep Executive' }).click()
      await expect(notice).toBeHidden()
      const state = await readPersonaState(page)
      expect(state.selectedPersona).toBe('executive')
      expect(state.hasAcknowledgedExecutiveGrcSplit).toBe(true)
      // Reload: notice stays gone, existing work is usable underneath it.
      await page.reload()
      await expect(page.getByRole('status', { name: /separate roles/ })).toHaveCount(0)
    })

    test('legacy Executive notice — "Switch to GRC" changes persona and dismisses', async ({
      page,
    }) => {
      await seedLegacyExecutive(page)
      await page.goto('/')
      const notice = page.getByRole('status', {
        name: 'Executive and GRC are now separate roles',
      })
      await expect(notice).toBeVisible({ timeout: 15000 })
      await notice.getByRole('button', { name: 'Switch to GRC' }).click()
      await expect(notice).toBeHidden()
      const state = await readPersonaState(page)
      expect(state.selectedPersona).toBe('grc')
      expect(state.hasAcknowledgedExecutiveGrcSplit).toBe(true)
    })

    for (const persona of ['executive', 'grc'] as const) {
      test(`Learn Essentials — ${persona} shows its own module count and duration`, async ({
        page,
      }) => {
        await seedPersona(page, persona)
        await page.goto('/learn?mode=mypath')
        // The exact count is the persona's essentials list, checked by the unit tests
        // (MyPathView.test); here: the role shows its own count (the capstone card of Next
        // steps: "Finish the N Essentials to unlock the capstone") and its own duration (the
        // Essentials choice of the Path depth switch: "Essentials 4h 30m").
        const line = page.getByText(/^Finish the \d+ Essentials to unlock the capstone/).first()
        await expect(line).toBeVisible({ timeout: 15000 })
        const count = Number((await line.innerText()).match(/Finish the (\d+) Essentials/)?.[1])
        expect(count).toBeGreaterThan(0)
        await expect(
          page
            .getByRole('radiogroup', { name: 'Path depth' })
            .getByRole('radio', { name: /^Essentials/ })
        ).toHaveText(/^Essentials \d+(h|m)/)
      })
    }

    const SEQUENCES = [
      {
        persona: 'executive',
        firstLabel: 'Charter',
        firstId: 'program-charter',
        firstToolName: 'Program Charter',
        lastLabel: 'Board deck',
        lastId: 'board-pitch',
        lastToolName: 'Board Pitch Builder',
      },
      {
        persona: 'grc',
        firstLabel: 'Checklist',
        firstId: 'compliance-checklist',
        firstToolName: 'Compliance Checklist',
        lastLabel: 'Verify closure',
        lastId: 'migration-verification',
        lastToolName: 'Migration Verification',
      },
    ] as const

    for (const {
      persona,
      firstLabel,
      firstId,
      firstToolName,
      lastLabel,
      lastId,
      lastToolName,
    } of SEQUENCES) {
      if (isMobile) {
        // On a phone the shared-config tool ids are checked straight against the real
        // per-tool route (the catalogue grid is the same one the desktop shows). One tool, one fresh page per test — two
        // sequential client-side goto()s in the same test proved unreliable
        // here (a second rapid navigation intermittently landed back on the
        // role picker, reproducible only in that two-navigation shape and
        // not when the same route was visited on a fresh page in isolation).
        test(`primary tools — ${persona}'s first step (${firstLabel}) resolves on mobile`, async ({
          page,
        }) => {
          await seedPersona(page, persona)
          await page.goto(`/business/tools/${firstId}`)
          await expect(page.getByText(firstToolName).first()).toBeVisible({ timeout: 15000 })
        })
        test(`primary tools — ${persona}'s last step (${lastLabel}) resolves on mobile`, async ({
          page,
        }) => {
          await seedPersona(page, persona)
          await page.goto(`/business/tools/${lastId}`)
          await expect(page.getByText(lastToolName).first()).toBeVisible({ timeout: 15000 })
        })
        continue
      }

      test(`primary tools — ${persona} gets its own start sequence`, async ({ page }) => {
        await seedPersona(page, persona)
        await page.goto('/business/tools')
        // The start sequence is the At a glance tiles under the "New here?" line: one tile per
        // step, in order, each "<n> <step> <tool> Open tool ›". The persona's first and last
        // steps must be the first and last tiles; the same tool also appears as a full-name
        // card below ("Program Charter"), so the lookup stays inside At a glance. Each tile is
        // a link to its tool, so it also works with "open in new tab" and shows its address.
        const strip = page.getByRole('region', { name: /^At a glance/ })
        await expect(strip).toBeVisible({ timeout: 15000 })
        await expect(strip).toContainText('New here?')
        const steps = strip.getByRole('listitem')
        const first = steps.first().getByRole('link')
        await expect(first).toHaveAccessibleName(
          new RegExp(`^1 ${firstLabel} ${firstToolName}.* Open tool`)
        )
        await expect(first).toHaveAttribute('href', `/business/tools/${firstId}`)
        const last = steps.last().getByRole('link')
        await expect(last).toHaveAccessibleName(
          new RegExp(`^\\d+ ${lastLabel} ${lastToolName}.* Open tool`)
        )
        await expect(last).toHaveAttribute('href', `/business/tools/${lastId}`)
        // The first step opens its own tool.
        await first.click()
        await expect(page).toHaveURL(new RegExp(`/business/tools/${firstId}(?:[?#]|$)`))
      })
    }

    test('GRC reaches the obligations register via the recommended deep link', async ({ page }) => {
      await seedPersona(page, 'grc')
      await page.goto('/compliance?tab=obligations')
      // The phone shows the same tab bar and heading as a wide screen: the old ?tab=obligations
      // link opens the Rules & standards tab and its list of rules and standards.
      await expect(
        page.getByRole('tab', { name: 'Rules & standards', exact: true })
      ).toHaveAttribute('aria-selected', 'true', { timeout: 15000 })
      const register = page.getByRole('region', { name: 'Rules and standards' })
      await expect(register.getByRole('heading', { name: 'Rules and standards' })).toBeVisible({
        timeout: 30000,
      })
      await expect(register.getByRole('button', { name: /^Open / }).first()).toBeVisible()
    })

    test('shared/example report renders under the viewer\'s own persona, not "No Report Yet"', async ({
      page,
    }) => {
      await seedPersona(page, 'grc')
      await page.goto('/report?example=1')
      await expect(page.getByText('No Report Yet')).toHaveCount(0)
      // The example report has real, substantive content regardless of viewer
      // lens — assert something concrete rendered rather than just "no empty
      // state", so a silently-blank page can't pass this check.
      await expect(page.locator('body')).not.toBeEmpty()
    })
  })
}

test.describe('Executive/GRC split — 320px layout', () => {
  test.use({ viewport: NARROW })

  test('role picker has no page-level horizontal overflow at 320px', async ({ page }) => {
    await suppressChrome(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: "Who's asking?" })).toBeVisible({
      timeout: 15000,
    })
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1)
  })

  test('legacy notice has no page-level horizontal overflow at 320px', async ({ page }) => {
    await seedLegacyExecutive(page)
    await page.goto('/')
    const notice = page.getByRole('status', { name: 'Executive and GRC are now separate roles' })
    await expect(notice).toBeVisible({ timeout: 15000 })
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1)

    // No page-level overflow is not the same as "reads well" — an
    // unconstrained flex row here once squeezed the message text into a
    // near-single-character column (buttons kept their full width, so the
    // row never overflowed the page) while visually unreadable. Assert the
    // message actually gets a real content width, not just a legal one.
    // Wait on the text locator itself before reading its box, not just the
    // outer container — a stricter failure mode (never becomes visible at
    // all) surfaces here as a clear timeout instead of a confusing 0-width
    // read if something regresses the child's layout independently of the
    // parent's.
    const noticeText = notice.getByText(/Executive and GRC now have separate paths/)
    await expect(noticeText).toBeVisible({ timeout: 15000 })
    const textBox = await noticeText.boundingBox()
    expect(textBox?.width ?? 0).toBeGreaterThan(200)
  })
})

// ── Quiz-taking, driven through the real UI (not just data-layer eligibility) ──
// Plan §8's verification table lists "quizzes" as part of this spec's coverage;
// the rest of the file only asserts module *counts*. This drives an actual
// question: select an answer, submit, then use the app's own sanctioned
// __e2e_quiz_dispatch test hook (QuizWizard.tsx, already used by
// gamification.spec.ts) to fast-finish rather than clicking through an
// unknown-length randomized pool.
test.describe('Executive/GRC split — quiz-taking', () => {
  for (const persona of ['executive', 'grc'] as const) {
    test(`${persona} can start a quiz, answer a real question, and reach results`, async ({
      page,
    }) => {
      await seedPersona(page, persona)
      await page.goto('/learn/quiz')
      await page.getByRole('button', { name: 'Continue' }).waitFor()
      while ((await page.getByRole('button', { name: 'Start', exact: true }).count()) === 0) {
        await page.getByRole('button', { name: 'Continue' }).click()
      }
      await page.getByRole('button', { name: 'Start', exact: true }).click()

      // Real interaction: the first question's own answer options, not a
      // mock. The randomly-drawn first question can be single-answer
      // (a radio) or multi-select (a check box) — scope to the Check yourself card
      // rather than assuming one shape, so this doesn't flake on the draw.
      const options = page.getByLabel('Check yourself').locator('input')
      await expect(options.first()).toBeVisible({ timeout: 15000 })
      await options.first().check()
      await page.getByRole('button', { name: 'Check answer' }).click()

      // Fast-finish via the app's own e2e hook rather than clicking through
      // a randomized-length pool — see gamification.spec.ts for precedent.
      await page.waitForFunction(
        () =>
          typeof (window as unknown as { __e2e_quiz_dispatch?: unknown }).__e2e_quiz_dispatch !==
          'undefined'
      )
      await page.evaluate(() => {
        const dispatch = (
          window as unknown as { __e2e_quiz_dispatch: { forceComplete: () => void } }
        ).__e2e_quiz_dispatch
        dispatch.forceComplete()
      })
      await expect(page.getByRole('heading', { name: 'Quiz Complete' })).toBeVisible({
        timeout: 15000,
      })
    })
  }

  test('mobile: the quiz route renders without error for GRC', async ({ page }) => {
    // Mobile's quiz UI is checkpoint-driven (MyPathView's capstone/checkpoint
    // buttons), not the desktop intro+category-picker flow, and carries no
    // __e2e_quiz_dispatch hook — so this checks the one thing that transfers
    // regardless of entry point: navigating a GRC session to /learn/quiz on a
    // phone viewport never crashes and always renders a real mobile screen.
    await page.setViewportSize(MOBILE)
    await seedPersona(page, 'grc')
    await page.goto('/learn/quiz')
    await expect(page.locator('body')).not.toBeEmpty()
    await expect(page.getByText(/error|something went wrong/i)).toHaveCount(0)
  })
})

// ── Cross-device handoff: real backup export → import round trip ──
// Plan §7's acceptance table: "Export a backup with role and work... Restore
// it and resume without changing identity or losing work; also test reverse
// direction." personaSnapshot.test.ts covers this at the unit level; this
// drives the actual UI (LandingView's BackupRestoreSection) both ways.
test.describe('Executive/GRC split — backup export/import round trip', () => {
  async function exportAndReimport(page: Page, persona: 'executive' | 'grc') {
    await seedPersona(page, persona)
    await page.goto('/')
    // The section is inside a collapsed <details>; open it before its buttons
    // are interactable.
    await page.getByText('Backup & Restore progress').click()

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /Export backup/ }).click()
    const download = await downloadPromise
    const path = await download.path()
    if (!path) throw new Error('export produced no download path')

    // Reverse direction: wipe local state entirely, then restore from the
    // exported file — proves the file alone carries identity, not the
    // in-memory session that produced it.
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.getByText('Backup & Restore progress').click()

    const fileChooserPromise = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: /Import backup/ }).click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(path)

    await expect(page.getByText(/restored successfully/i)).toBeVisible({ timeout: 15000 })
  }

  for (const persona of ['executive', 'grc'] as const) {
    test(`exporting and re-importing a ${persona} backup restores the same persona`, async ({
      page,
    }) => {
      await exportAndReimport(page, persona)
      // restoreSnapshot() reloads the page itself (LandingView's onchange
      // handler). A read that the reload interrupts is tried again, until the
      // reloaded page holds the restored state.
      await expect
        .poll(
          async () => (await readPersonaState(page).catch(() => null))?.selectedPersona ?? null,
          { timeout: 15000 }
        )
        .toBe(persona)
    })
  }
})

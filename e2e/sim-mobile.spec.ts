import { test, expect } from './fixtures/blockAnalytics'
import type { Page, Locator } from '@playwright/test'

/**
 * sim-mobile-full-play WS-7 — the phone Simulation play-through, end to end,
 * at a real iPhone-13 viewport (this spec only runs under the `mobile-smoke`
 * Playwright project — see playwright.config.ts's MOBILE_SMOKE_SPECS list;
 * it is deliberately NOT added to smoke's desktop SMOKE_SPECS array, and
 * mobile-smoke itself is not yet CI-gated, matching the plan's WS-7 scope).
 *
 * Covers the plan's own acceptance bar (§6): every phase chip reachable,
 * "Play This Phase" routes to real Decide (not narrated), Executive Mandate
 * playable to L2 including at least one activity step's Brief + check, and
 * a mid-run reload resumes correctly.
 *
 * This drives REAL decisions rather than a scripted answer key, because the
 * card order is deterministic-but-derived (pickWrong in sections.tsx) and
 * asserting against it directly would couple this spec to that internal
 * detail. On Realistic (the default) a pick is first-answer-wins and is
 * persisted, so a wrong pick is NOT retried by reload — since 09-28 (WP1) the
 * wrong outcome exposes the sound move's own completion control, and the step
 * is completed through that, exactly as a player would.
 */

const seedUnlockedAssessment = async (page: Page) => {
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
    // IMPORTANT: addInitScript re-runs on EVERY navigation in this page,
    // INCLUDING page.reload() — this spec reloads mid-run (mobilePlayOpen,
    // sel, decisions) to test resume, so unconditionally overwriting
    // `pqc-simulation` here would silently wipe real, in-progress store
    // state on every reload (found the hard way: a fixed-value seed here
    // made every reload land back on the run-home screen with `mobilePlayOpen`
    // reset to false, looking exactly like a real persistence bug until the
    // localStorage writes were traced). Only seed it on the FIRST load, when
    // no simulation state exists yet.
    if (!localStorage.getItem('pqc-simulation')) {
      localStorage.setItem(
        'pqc-simulation',
        JSON.stringify({ state: { tourSeen: true }, version: 17 })
      )
    }
    // A persona is required for the /assess mobile entry to skip its "Who's
    // asking?" onboarding step straight to a resumed/complete wizard — not
    // needed here since we go through /report directly, but harmless to set
    // for parity with how a real unlocked visitor would arrive.
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: { selectedPersona: 'executive', hasAcknowledgedExecutiveGrcSplit: true },
        version: 10,
      })
    )
    localStorage.setItem(
      'pqc-assessment-form',
      JSON.stringify({
        state: {
          currentStep: 13,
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
          importComplianceSelection: true,
          importProductSelection: true,
          assessmentStatus: 'complete',
          lastWizardUpdate: '2026-01-01T00:00:00.000Z',
        },
        version: 0,
      })
    )
  })
  // /report computes + persists the assessment result → the sim unlocks off
  // it (same mechanism SimulationView's self-unlock effect reads) — the
  // same real seeding path e2e/sim-start-over.spec.ts already relies on.
  await page.goto('/report', { waitUntil: 'domcontentloaded', timeout: 45_000 })
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pqc-assessment-result')), {
      timeout: 30_000,
    })
    .toBeTruthy()
}

/** Open the simulation. The seeding page can still be reloading itself (the
 *  development server does this when it first meets a module), which cancels a
 *  navigation started at that moment, so a cancelled one is tried again. */
async function openSimulation(page: Page, search = ''): Promise<void> {
  await expect(async () => {
    await page.goto(`/simulation${search}`, { waitUntil: 'domcontentloaded', timeout: 45_000 })
  }).toPass({ timeout: 60_000 })
  // The app shows its loading screen first; wait for the simulation itself.
  await expect(
    page
      .getByTestId('sim-start-card')
      .or(page.getByTestId('sim-mobile-overview'))
      .or(page.getByTestId('sim-mobile-decide'))
      .or(page.getByTestId('sim-board'))
      .filter({ visible: true })
      .first()
  ).toBeVisible({ timeout: 30_000 })
}

/** Answer whatever quiz dialog is currently open (learn gate or Brief check),
 *  trying each option in turn until Check answer reveals a passing outcome. */
async function passAnyOpenQuiz(page: Page): Promise<void> {
  // The topmost dialog: since 09-28 (WP3.6) the Brief sheet is itself a
  // dialog, and its check (QuizGateModal) opens inside it.
  const dialog = page.getByRole('dialog').last()
  if ((await dialog.count()) === 0) return
  for (let attempt = 0; attempt < 8; attempt++) {
    // The options are the shared Check yourself's radio buttons (check boxes for a multi-select).
    const options = dialog.locator(
      'input[type="radio"]:not([disabled]), input[type="checkbox"]:not([disabled])'
    )
    const count = await options.count()
    if (count === 0) return
    await options
      .nth(attempt % count)
      .check({ force: true })
      .catch(() => {})
    await page.waitForTimeout(120)
    const checkBtn = dialog.getByRole('button', { name: /^Check answer$/i })
    if (await checkBtn.count()) {
      await checkBtn.click()
      await page.waitForTimeout(250)
    }
    if (await dialog.getByRole('button', { name: /Mark complete/i }).count()) {
      await dialog.getByRole('button', { name: /Mark complete/i }).click()
      return
    }
    const retryBtn = dialog.getByRole('button', { name: /Try again/i })
    if (await retryBtn.count()) {
      await retryBtn.click()
      await page.waitForTimeout(120)
      continue
    }
  }
}

/** Makes the decision for the currently-open phone Decide view and returns
 *  once a way forward is on screen: "Right call", or (Realistic/Hard) the
 *  wrong-pick "Do the sound move to continue" panel. On Easy a wrong pick shows
 *  "try again" instead, so the next option is tried. Idempotent: if the
 *  decision was already made (persisted), it just reports the outcome. */
async function pickCorrect(page: Page, decide: Locator): Promise<boolean> {
  const outcomeShown = async () =>
    (await decide.getByText('Right call', { exact: false }).count()) > 0 ||
    (await decide.getByTestId('wrong-pick-continue').count()) > 0 ||
    // A later task of a step already decided: the question is not asked again.
    (await decide.getByTestId('decision-carried').count()) > 0
  if (await outcomeShown()) return true
  for (const letter of ['A', 'B', 'C']) {
    const btn = decide.locator(`button[aria-label^="Option ${letter}:"]`)
    if ((await btn.count()) === 0 || (await btn.isDisabled())) continue
    await btn.click()
    await page.waitForTimeout(250)
    if (await outcomeShown()) return true
    const retry = decide.getByRole('button', { name: /try again/i })
    if (await retry.count()) {
      await retry.click()
      await page.waitForTimeout(150)
    }
  }
  return false
}

/** Drives ONE required step of the currently-open Decide view to genuine
 *  completion, covering every step kind the plan's Brief+check work added
 *  phone completion for. Returns a tag describing what kind of step this
 *  was, for the test to assert "at least one activity step" happened. */
async function completeOneStep(
  page: Page,
  decide: Locator
): Promise<'activity' | 'workshop' | 'architecture' | 'learn' | 'catalog' | 'reference' | 'stuck'> {
  // Every kind's own completion control (Mark complete / Read the brief /
  // See the result / the Hybrid-Pure PQC picker / the plain "open ->" link)
  // renders in the decision's outcome area — after a correct pick, or (since
  // 09-28, WP1) after a wrong pick that stands — so the decision must happen
  // FIRST, before dispatching on which control is present.
  const ok = await pickCorrect(page, decide)
  if (!ok) return 'stuck'
  // activity/workshop/architecture render their own completion control
  // alongside the plain "open ->" preview link — check for those FIRST.
  if (await decide.getByRole('button', { name: /Read the brief/i }).count()) {
    await decide.getByRole('button', { name: /Read the brief/i }).click()
    await page.waitForTimeout(400)
    const sheet = page.getByTestId('sim-brief-sheet')
    const checkBtn = sheet.getByRole('button', { name: /Take the check/i })
    const fileBtn = sheet.getByRole('button', { name: /File this brief/i })
    if (await checkBtn.count()) {
      await checkBtn.click()
      await page.waitForTimeout(300)
      await passAnyOpenQuiz(page)
    } else if (await fileBtn.count()) {
      await fileBtn.click()
    }
    await page.waitForTimeout(400)
    return 'activity'
  }
  if (await decide.getByRole('button', { name: /See the result/i }).count()) {
    await decide.getByRole('button', { name: /See the result/i }).click()
    await page.waitForTimeout(400)
    const sheet = page.getByTestId('sim-brief-sheet')
    const checkBtn = sheet.getByRole('button', { name: /Take the check/i })
    const fileBtn = sheet.getByRole('button', { name: /Log this result/i })
    if (await checkBtn.count()) {
      await checkBtn.click()
      await page.waitForTimeout(300)
      await passAnyOpenQuiz(page)
    } else if (await fileBtn.count()) {
      await fileBtn.click()
    }
    await page.waitForTimeout(400)
    return 'workshop'
  }
  if (await decide.getByText(/pick Hybrid or Pure PQC/i).count()) {
    const hybridBtn = decide.getByRole('button', { name: /^Hybrid$/i }).first()
    if (await hybridBtn.count()) {
      await hybridBtn.click()
      await page.waitForTimeout(300)
    }
    return 'architecture'
  }
  const markBtn = decide.getByRole('button', { name: /Mark complete/i })
  if (await markBtn.count()) {
    await markBtn.click()
    await page.waitForTimeout(300)
    await passAnyOpenQuiz(page)
    return 'learn'
  }
  const openLink = decide.getByRole('link', { name: /open/i }).first()
  if (await openLink.count()) {
    await openLink.click()
    // Let the resource page take over first: going back while that navigation
    // is still running is a race that fails at random.
    await page.waitForURL((url) => url.pathname !== '/simulation', { timeout: 20_000 })
    // The way back a player uses: the "Resume Simulation" bar.
    await page
      .getByRole('link', { name: /Resume Simulation/i })
      .first()
      .click({ timeout: 20_000 })
    await page.waitForURL((url) => url.pathname === '/simulation', { timeout: 20_000 })
    // The app boots through an "Initializing Secure Environment" (WASM
    // crypto) screen before the sim mounts — wait for the real Decide view
    // to reappear rather than a flat timeout, or the NEXT loop iteration
    // finds no option buttons yet and wrongly reports "stuck".
    await page
      .locator('[data-testid="sim-mobile-decide"]')
      .waitFor({ state: 'visible', timeout: 20_000 })
    return 'reference'
  }
  return 'stuck'
}

test.describe('Simulation — phone play (iPhone 13)', () => {
  test.setTimeout(180_000)

  test('every phase chip is reachable and shows a real Play CTA', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const group = page.getByRole('group', { name: /Choose a playable phase/i })
    await expect(group).toBeVisible({ timeout: 20_000 })
    const chipCount = await group.locator('button').count()
    // 9 lifecycle phases + Foundations.
    expect(chipCount).toBe(10)
    for (let i = 0; i < chipCount; i++) {
      await group.locator('button').nth(i).click()
      await page.waitForTimeout(150)
      await expect(page.getByRole('button', { name: /(Play|Resume) .* now/i })).toBeVisible()
    }
  })

  test('"Play This Phase" in the Watch chooser opens real Decide, not the narrated engine', async ({
    page,
  }) => {
    // Reached from the LOCKED screen's "Watch a guided tour" button —
    // exercise it from a genuinely locked state (no seeded assessment).
    await openSimulation(page)
    await page.getByRole('button', { name: /Watch a guided tour/i }).click()
    await page
      .getByText(/Play This Phase/i)
      .first()
      .click()
    await expect(page.getByTestId('sim-mobile-decide')).toBeVisible({ timeout: 10_000 })
    // The narrated transport bar (■ Stop / speed controls) must NOT be
    // showing — this is real play, not a walkthrough.
    await expect(page.getByRole('button', { name: /■ Stop/i })).toHaveCount(0)
  })

  test('Executive Mandate plays to L2 on the phone, including a Brief + check, and a mid-run reload resumes', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)

    const group = page.getByRole('group', { name: /Choose a playable phase/i })
    await group.getByRole('button', { name: /Executive Mandate/ }).click()
    await page.getByRole('button', { name: /(Play|Resume) Executive Mandate/i }).click()

    const decide = page.locator('[data-testid="sim-mobile-decide"]')
    await expect(decide).toBeVisible({ timeout: 10_000 })

    const kinds: string[] = []
    for (let i = 0; i < 25; i++) {
      const levelText = await decide
        .locator('text=/at L\\d/')
        .first()
        .innerText()
        .catch(() => '')
      const levelMatch = levelText.match(/at L(\d)/)
      if (levelMatch && Number(levelMatch[1]) >= 2) break
      // Also treat "PHASE CLEARED" (no next move left) as done.
      if (await decide.getByText('PHASE CLEARED', { exact: false }).count()) break
      const kind = await completeOneStep(page, decide)
      kinds.push(kind)
      if (kind === 'stuck') break

      // Mid-run reload check (WS-7): once at least one activity step has
      // been credited, reload and confirm the run resumes in the SAME
      // phase's Decide view with progress intact, then continue.
      if (kind === 'activity' && !kinds.slice(0, -1).includes('activity')) {
        const stepsBefore = await decide.locator('text=/\\d+\\/\\d+ · at L\\d/').first().innerText()
        await page.reload({ waitUntil: 'domcontentloaded' })
        await expect(page.locator('[data-testid="sim-mobile-decide"]')).toBeVisible({
          timeout: 20_000,
        })
        const stepsAfter = await page
          .locator('[data-testid="sim-mobile-decide"]')
          .locator('text=/\\d+\\/\\d+ · at L\\d/')
          .first()
          .innerText()
        expect(stepsAfter).toBe(stepsBefore)
      }
    }

    expect(kinds).toContain('activity')
    expect(kinds).not.toContain('stuck')
  })

  test('a wrong pick on Realistic is not a dead end — the sound move completes the step (09-28 WP1)', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const group = page.getByRole('group', { name: /Choose a playable phase/i })
    await group.getByRole('button', { name: /Executive Mandate/ }).click()
    await page.getByRole('button', { name: /(Play|Resume) Executive Mandate/i }).click()
    const decide = page.locator('[data-testid="sim-mobile-decide"]')
    await expect(decide).toBeVisible({ timeout: 10_000 })

    const counter = async () =>
      Number(
        ((await decide.locator('text=/\\d+\\/\\d+ · at L\\d/').first().innerText()).match(
          /^(\d+)\//
        ) ?? [])[1] ?? -1
      )

    // Always pick option A; within a few steps one of them is a trap.
    let sawWrong = false
    for (let i = 0; i < 20 && !sawWrong; i++) {
      // A later task of a step already decided asks no question: do the task and go on.
      if (await decide.getByTestId('decision-carried').count()) {
        expect(await completeOneStep(page, decide)).not.toBe('stuck')
        continue
      }
      const before = await counter()
      await decide.locator('button[aria-label^="Option A:"]').click()
      await page.waitForTimeout(250)
      sawWrong = (await decide.getByTestId('wrong-pick-continue').count()) > 0
      if (sawWrong) {
        await expect(decide.getByTestId('wrong-pick-continue')).toContainText(
          /Do the sound move to continue/i
        )
        // no retry on Realistic — the pick stands
        await expect(decide.getByRole('button', { name: /try again/i })).toHaveCount(0)
      }
      const kind = await completeOneStep(page, decide)
      expect(kind).not.toBe('stuck')
      await expect.poll(counter, { timeout: 15_000 }).toBeGreaterThan(before)
    }
    expect(sawWrong).toBe(true)
  })

  test('phone: More menu (Mode, Reset, Terms), End quarter from Decide, Resources lists the current level (09-28 WP6)', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const group = page.getByRole('group', { name: /Choose a playable phase/i })
    await expect(group).toBeVisible({ timeout: 20_000 })

    // Overview: the menu exists and Terms opens + closes
    await page.getByRole('button', { name: 'More run actions' }).click()
    const menu = page.getByRole('menu', { name: 'More run actions' })
    await expect(menu.getByRole('menuitem', { name: /Mode: Realistic/ })).toBeVisible()
    await expect(menu.getByRole('menuitem', { name: /Reset run/ })).toBeVisible()
    await menu.getByRole('menuitem', { name: /Terms/ }).click()
    await page.keyboard.press('Escape')

    // Resources lists the CURRENT level, with no "desktop" dead labels
    await page.getByText(/Resources for this phase · L1 in any order/).click()
    await expect(page.getByText(/continue this task on desktop/i)).toHaveCount(0)

    // Decide: End quarter advances the turn without leaving Decide
    await group.getByRole('button', { name: /Executive Mandate/ }).click()
    await page.getByRole('button', { name: /(Play|Resume) Executive Mandate/i }).click()
    const decide = page.locator('[data-testid="sim-mobile-decide"]')
    await expect(decide).toBeVisible({ timeout: 10_000 })
    // The start quarter moves with the calendar, so read it rather than type it in.
    const quarterLabel = decide.getByText(/^Q[1-4] 20\d\d$/).first()
    await expect(quarterLabel).toBeVisible()
    const startQuarter = (await quarterLabel.innerText()).trim()
    await decide.getByRole('button', { name: /End quarter/ }).click()
    // the quarter report opens over Decide; close it and the turn has moved
    await page.keyboard.press('Escape')
    // (a quarter's events can add a setback, so assert "moved on", not "Q2")
    await expect(decide.getByText(startQuarter, { exact: true })).toHaveCount(0)

    // Decide: Reset from the menu, confirmed, brings the run back to the start
    await decide.getByRole('button', { name: 'More run actions' }).click()
    await page.getByRole('menuitem', { name: /Reset run/ }).click()
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: /Reset run/ })
      .click()
    // a reset lands on the Overview (a fresh run starts there), back at the start quarter
    await expect(decide).toHaveCount(0)
    await expect(page.getByText(startQuarter, { exact: true }).first()).toBeVisible()
  })

  test('phone: sector-track steps appear in Resources and can be completed (09-28)', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const group = page.getByRole('group', { name: /Choose a playable phase/i })
    await expect(group).toBeVisible({ timeout: 20_000 })
    // play as the government sector
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('pqc-simulation') ?? '{"state":{}}')
      s.state.sector = 'government'
      localStorage.setItem('pqc-simulation', JSON.stringify(s))
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(group).toBeVisible({ timeout: 20_000 })
    await group.getByRole('button', { name: /Executive Mandate/ }).click()
    await page.getByText(/Resources for this phase/).click()
    const sector = page.getByTestId('phone-sector-steps')
    await expect(sector).toContainText(/government & defense/i)
    await sector
      .getByRole('button', { name: /Mark complete/i })
      .first()
      .click()
    await expect(page.getByRole('dialog').last()).toBeVisible()
  })
})

/** The whole element is on screen: text that exists below the fold is not a pass. */
async function expectFullyOnScreen(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeInViewport({ ratio: 0.99 })
  const box = (await target.boundingBox())!
  const view = page.viewportSize()!
  expect(box.x).toBeGreaterThanOrEqual(-1)
  expect(box.x + box.width).toBeLessThanOrEqual(view.width + 1)
}

const BAD_SAVE = { name: 'not-a-save.json', mimeType: 'application/json', buffer: Buffer.from('{') }

test.describe('Simulation — phone layout in every orientation', () => {
  for (const size of [
    { width: 863, height: 360 },
    { width: 844, height: 390 },
    { width: 750, height: 342 },
  ]) {
    test(`a phone on its side (${size.width}x${size.height}) shows the phone screens`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await seedUnlockedAssessment(page)
      await openSimulation(page)
      await expect(page.getByTestId('sim-mobile-overview')).toBeVisible({ timeout: 20_000 })
      await expect(page.getByTestId('sim-board')).toBeHidden()
    })
  }

  for (const size of [
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
  ]) {
    test(`a tablet (${size.width}x${size.height}) keeps the board`, async ({ page }) => {
      await page.setViewportSize(size)
      await seedUnlockedAssessment(page)
      await openSimulation(page)
      await expect(page.getByTestId('sim-board')).toBeVisible({ timeout: 20_000 })
      await expect(page.getByTestId('sim-mobile-overview')).toBeHidden()
    })
  }

  test('turning the phone during a decision keeps the phase and the answer', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    await page.getByRole('button', { name: /Play Executive Mandate/i }).click()
    const decide = page.getByTestId('sim-mobile-decide')
    await decide.locator('button[aria-label^="Option A:"]').click()
    const locked = decide.locator('button[aria-label^="Option B:"]')
    await expect(locked).toBeDisabled()
    await page.setViewportSize({ width: 844, height: 390 })
    await expect(decide).toBeVisible()
    await expect(decide.getByRole('heading', { name: 'Executive Mandate' })).toBeVisible()
    await expect(locked).toBeDisabled()
  })
})

test.describe('Simulation — messages are visible on a phone', () => {
  test('a file that is not a save says so on the start screen', async ({ page }) => {
    await openSimulation(page)
    await page.getByLabel('Saved simulation file').setInputFiles(BAD_SAVE)
    await expectFullyOnScreen(page, page.getByRole('alert').filter({ hasText: /Could not read/ }))
  })

  test('a bad file, an export and a restored run each show a message during a run', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const overview = page.getByTestId('sim-mobile-overview')
    await expect(overview).toBeVisible({ timeout: 20_000 })
    const notice = page.getByTestId('sim-notice')

    await page.locator('input[type="file"]').first().setInputFiles(BAD_SAVE)
    await expectFullyOnScreen(page, notice)
    await expect(notice).toHaveRole('alert')
    await notice.getByRole('button', { name: 'Dismiss notice' }).click()
    await expect(notice).toHaveCount(0)

    await overview.getByRole('button', { name: 'More run actions' }).click()
    const download = page.waitForEvent('download')
    await page.getByRole('menuitem', { name: /^Export/ }).click()
    const save = await (await download).path()
    await expect(notice).toContainText('Run saved to your downloads')
    await expectFullyOnScreen(page, notice)

    await page.locator('input[type="file"]').first().setInputFiles(save)
    await page.getByRole('button', { name: 'Restore run' }).click()
    await expect(notice).toContainText(/Restored the/)
    await expectFullyOnScreen(page, notice)
  })
})

const UPRIGHT = [
  { width: 390, height: 664 },
  { width: 360, height: 640 },
]

test.describe('Simulation — phone start screen, overview and play menu', () => {
  for (const size of [...UPRIGHT, { width: 320, height: 568 }]) {
    test(`start and overview fit without scrolling at ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await openSimulation(page)
      const play = page.getByRole('button', { name: /Play with a sample company/i })
      await expectFullyOnScreen(page, play)
      await expectFullyOnScreen(page, page.getByRole('button', { name: /Watch a guided tour/i }))
      await expectFullyOnScreen(page, page.getByRole('link', { name: /Use my own organization/i }))
      await expectFullyOnScreen(page, page.getByRole('button', { name: 'Import a saved run' }))
      const header = await page.getByRole('banner', { name: 'Simulation console' }).boundingBox()
      expect(header!.height).toBeLessThanOrEqual(56)

      await play.click()
      await expectFullyOnScreen(page, page.getByRole('button', { name: /▶ Play .* now/ }))
      await expect(page.getByTestId('sim-run-strip')).toContainText('Sample data')
    })
  }

  for (const size of [...UPRIGHT, { width: 863, height: 360 }]) {
    test(`the play menu opens on screen with its link at ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await openSimulation(page)
      await page.getByRole('button', { name: /Watch a guided tour/i }).click()
      const menu = page.getByRole('dialog', { name: 'Choose how to play' })
      await expectFullyOnScreen(page, menu.getByRole('heading', { name: 'Choose how to play' }))
      await expectFullyOnScreen(page, menu.getByRole('button', { name: 'Copy link to play menu' }))
      await expect
        .poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')))
        .toBe(true)
      await page.keyboard.press('Escape')
      await expect(menu).toHaveCount(0)
    })
  }

  test('Copy link copies the address that opens the play menu', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => {
            document.documentElement.dataset.copied = text
          },
        },
      })
    })
    await openSimulation(page)
    await page.getByRole('button', { name: /Watch a guided tour/i }).click()
    await page.getByRole('button', { name: 'Copy link to play menu' }).click()
    await expect(page.getByText('Link copied')).toBeVisible()
    const copied = await page.evaluate(() => document.documentElement.dataset.copied)
    expect(new URL(copied!).search).toBe('?play=menu')
    await page.goto(copied!)
    await expectFullyOnScreen(page, page.getByRole('heading', { name: 'Choose how to play' }))
  })

  test('the 10-minute intro starts on a phone', async ({ page }) => {
    await openSimulation(page)
    await page.getByRole('button', { name: /Watch a guided tour/i }).click()
    await page.getByRole('button', { name: /-minute intro/ }).click()
    await expect(page.getByRole('button', { name: /Stop/ }).first()).toBeVisible()
  })

  test('a phone player can see and change their seat', async ({ page }) => {
    await openSimulation(page)
    await page.evaluate(() => {
      const key = 'pqc-learning-persona'
      const saved = JSON.parse(localStorage.getItem(key) ?? '{"state":{}}')
      saved.state.selectedPersona = 'architect'
      localStorage.setItem(key, JSON.stringify(saved))
    })
    await page.reload()
    await page.getByRole('button', { name: /Play with a sample company/i }).click()
    const strip = page.getByTestId('sim-run-strip')
    await expect(strip).toContainText('Architect seat')
    for (const seat of ['Operations', 'Executive']) {
      await page.getByRole('button', { name: 'More run actions' }).click()
      await page.getByRole('menuitem', { name: /^Seat: / }).click()
      const seats = page.getByRole('group', { name: 'Simulation seat' })
      await expect(seats.getByRole('button')).toHaveCount(5)
      await seats.getByRole('button', { name: new RegExp(`^${seat}`) }).click()
      await expect(seats).toHaveCount(0)
      // Executive is the default seat: choosing it must not be undone by the site role.
      await expect(strip).toContainText(`${seat} seat`)
    }
  })

  test('the mode picker shows three modes, and Leave sample returns to the start', async ({
    page,
  }) => {
    await openSimulation(page)
    await page.getByRole('button', { name: /Play with a sample company/i }).click()
    const actions = page.getByRole('button', { name: 'More run actions' })
    await actions.click()
    await page.getByRole('menuitem', { name: /Mode: Realistic/ }).click()
    const modes = page.getByRole('group', { name: 'Simulation mode' })
    await expect(modes.getByRole('button')).toHaveCount(3)
    await expect(modes.getByRole('button', { name: /realistic/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await modes.getByRole('button', { name: /easy/i }).click()
    await expect(page.getByTestId('sim-run-strip')).toContainText(/easy/i)
    await actions.click()
    await page.getByRole('menuitem', { name: /Leave sample/ }).click()
    await expect(page.getByRole('button', { name: /Play with a sample company/i })).toBeVisible()
  })

  test('a link to a late phase shows its chip', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page, '?phase=p5')
    const chip = page.locator('[aria-label="Choose a playable phase"] [aria-pressed="true"]')
    await expect(chip).toContainText('Pilots')
    await expectFullyOnScreen(page, chip)
  })
})

test.describe('Simulation — phone decisions', () => {
  test.setTimeout(180_000)

  const openPhase = async (page: Page, name: string): Promise<Locator> => {
    await page
      .getByRole('group', { name: /Choose a playable phase/i })
      .getByRole('button', { name: new RegExp(name) })
      .click()
    await page.getByRole('button', { name: new RegExp(`(Play|Resume) ${name}`) }).click()
    const decide = page.getByTestId('sim-mobile-decide')
    await expect(decide).toBeVisible()
    return decide
  }

  test('the result of each pick is on screen, under the fixed header, and has focus', async ({
    page,
  }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const decide = await openPhase(page, 'Discovery & Inventory')
    const bar = decide.getByRole('button', { name: '← Overview' })
    let picks = 0
    for (let i = 0; i < 25 && picks < 4; i++) {
      // Only the first task of a step asks its question; later tasks go straight to the work.
      if (await decide.getByTestId('decision-carried').count()) {
        expect(await completeOneStep(page, decide)).not.toBe('stuck')
        continue
      }
      await decide.locator('button[aria-label^="Option "]').last().click()
      picks += 1
      const outcome = decide.getByTestId('decision-outcome')
      await expect(outcome).toBeFocused()
      const firstLine = outcome.getByText(/✓ Right call|✕ Common failure/).first()
      await expectFullyOnScreen(page, firstLine)
      await expectFullyOnScreen(page, bar)
      const barBox = (await bar.boundingBox())!
      await expect
        .poll(async () => (await firstLine.boundingBox())!.y)
        .toBeGreaterThanOrEqual(barBox.y + barBox.height)
      expect(await completeOneStep(page, decide)).not.toBe('stuck')
    }
    expect(picks).toBe(4)
  })

  test('the closing target leads to the connection choices and back', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    const decide = await openPhase(page, 'Verification & Closure')
    await expect(decide.getByText(/Verify & Close/)).toBeVisible()
    const go = decide.getByRole('button', { name: 'Go to Pilots & Migration' })
    for (let i = 0; i < 12; i++) {
      await pickCorrect(page, decide)
      if (await go.count()) break
      expect(await completeOneStep(page, decide)).not.toBe('stuck')
    }
    await go.click()
    const picker = decide.getByTestId('sim-link-picker')
    await expectFullyOnScreen(page, picker.getByRole('heading', { name: 'Decide the connections' }))
    const hybrid = picker.getByRole('button', { name: 'Hybrid' })
    const choices = await hybrid.count()
    expect(choices).toBeGreaterThan(0)
    await hybrid.first().click()
    await expect(picker.getByRole('button', { name: /^Undo/ })).toHaveCount(1)
    await picker.getByRole('button', { name: /Back to Verification & Closure/ }).click()
    await expect(decide.getByRole('heading', { name: 'Verification & Closure' })).toBeVisible()
    await expect(picker).toHaveCount(0)
  })
})

test.describe('Simulation — links into a phone', () => {
  test('a lesson link opens the lesson, and Back does not loop', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page)
    await page.goto('/simulation?open=1~p0~learn~/learn/pqc-business-case')
    await page.waitForURL(/\/learn\/pqc-business-case/, { timeout: 30_000 })
    await expect(page.getByRole('link', { name: /Resume Simulation/i }).first()).toBeVisible({
      timeout: 20_000,
    })
    await page.goBack()
    await page.waitForURL((url) => url.pathname === '/simulation')
    await expect(page.getByTestId('sim-mobile-overview')).toBeVisible({ timeout: 30_000 })
    expect(new URL(page.url()).search).toBe('')
  })

  test('a link that matches nothing says so and opens no page', async ({ page }) => {
    await seedUnlockedAssessment(page)
    await openSimulation(page, '?open=1~p0~learn~/learn/no-such-lesson')
    await expectFullyOnScreen(page, page.getByRole('alert').filter({ hasText: /no longer opens/ }))
    expect(new URL(page.url()).pathname).toBe('/simulation')
    await expect(page.locator('[data-sim-embed-pane]')).toHaveCount(0)
  })

  for (const tab of ['progress', 'resources']) {
    test(`?tab=${tab} opens that section`, async ({ page }) => {
      await seedUnlockedAssessment(page)
      await openSimulation(page, `?tab=${tab}`)
      const section = page.locator(`#sim-phone-${tab}`)
      const toggle = section.getByRole('button', { name: new RegExp(tab, 'i') }).first()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await expectFullyOnScreen(page, toggle)
    })
  }
})

test.describe('Simulation — guided tour on a phone', () => {
  for (const size of [
    { width: 390, height: 664 },
    { width: 320, height: 568 },
  ]) {
    test(`shows its chapter, with a small control bar, at ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await seedUnlockedAssessment(page)
      await openSimulation(page)
      await page.getByRole('button', { name: /Watch the Executive Overview/ }).click()
      const begin = page.getByRole('button', { name: /^Begin/ }).filter({ visible: true })
      await expect(begin.first()).toBeVisible({ timeout: 15_000 })
      await expectFullyOnScreen(page, begin.first())
      await begin.first().click()
      const chapter = page.getByTestId('sim-phone-chapter')
      await expectFullyOnScreen(page, chapter.getByRole('heading', { level: 1 }))
      const bar = (await page.getByTestId('sim-phone-transport').boundingBox())!
      expect(bar.height).toBeLessThanOrEqual(size.height * 0.15)
      for (const b of await page
        .getByRole('group', { name: 'Tour controls' })
        .locator('button')
        .all())
        await expectFullyOnScreen(page, b)
      await page
        .getByRole('button', { name: 'Stop', exact: true })
        .filter({ visible: true })
        .click()
      await expect(page.getByRole('button', { name: /Play Executive Mandate/ })).toBeVisible()
    })
  }
})

test('Simulation — phone buttons are at least 44 px high', async ({ page }) => {
  await seedUnlockedAssessment(page)
  await openSimulation(page)
  const small = (id: string) =>
    page
      .getByTestId(id)
      .evaluate((root) =>
        [...root.querySelectorAll('button, [data-step-link]')]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 43.5)
          .map((e) => e.textContent)
      )
  expect(await small('sim-mobile-overview')).toEqual([])
  await page.getByRole('button', { name: /Play Executive Mandate/ }).click()
  await page.getByTestId('sim-mobile-decide').locator('button[aria-label^="Option A:"]').click()
  expect(await small('sim-mobile-decide')).toEqual([])
})

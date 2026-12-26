// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { test, expect, type Page, type Locator } from '@playwright/test'
import { chooseSiteOption } from './helpers/siteDropdown'

/**
 * KMIP3.0's Dev sub-tab (pipeline builder half) — /playground/cacp?plane=kmip3,
 * click "Dev" (dev-tabs-pkcs11-kmip plan G6, WS-J; folded from its own
 * top-level "Developer" plane into KMIP3.0's tab bar, next to Commands,
 * 2026-08-31 — see gotoKmipDevTab below).
 *
 * Local-only per the 2026-07-01 directive. Sibling to
 * dev-tab-pkcs11.local.spec.ts — same core flows, KMIP-lane selectors.
 * The "Governed lifecycle" run is the highest-value assertion here: it
 * exercises the exact deniable-step codegen path a real bug was found and
 * fixed in during P3b (see kmipPipelineCodegen.test.ts for the unit-level
 * regression coverage of that same fix).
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
    localStorage.setItem('pqc-tour-completed', 'true')
  })
})

/**
 * The Developer tab is no longer its own top-level plane (2026-08-31 merge —
 * folded into the KMIP3.0 tab's "Dev" sub-tab, which also absorbed the OASIS
 * conformance corpus as a palette source on 2026-09-01 — see
 * kmip3-corpus-palette-plan-09012026.md — mirroring the PKCS#11 side's
 * Developer tab). ?plane=developer is a dead
 * URL now (falls back to the Agility plane, same as any invalid `plane`
 * value) — every test that used to deep-link straight there now lands on
 * the KMIP3.0 plane and clicks into Dev instead.
 */
async function gotoKmipDevTab(page: Page) {
  // 2026-09-02 redesign: Dev is a top-level tab, deep-linkable as ?tab=dev
  // (the legacy ?plane=kmip3 alias still resolves, to Learn).
  await page.goto('/playground/cacp?tab=dev')
  await expect(page.getByRole('tab', { name: 'Developer', exact: true })).toBeVisible({
    timeout: 30000,
  })
}

test('deep-links to the KMIP3.0 plane, opens Dev, and loads the default template', async ({
  page,
}) => {
  await gotoKmipDevTab(page)

  await expect(page.getByRole('tab', { name: 'Developer' })).toHaveAttribute(
    'aria-selected',
    'true',
    {
      timeout: 30000,
    }
  )
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible()
})

test('runs the Governed-lifecycle template and every step passes, including the deniable one', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })

  const okBadges = page.getByText('✓ ran')
  await expect(okBadges).toHaveCount(9, { timeout: 5000 })
  // Scoped to the step list, not the whole page: the generated Python shown
  // in the Monaco panel on the right also contains this exact string, in a
  // `# ── deny-early · Expect deny: sign-early ──` comment (found live once
  // G8's fix made Monaco actually render its content — see the dedicated
  // G8 regression test below).
  await expect(
    page.locator('[data-tour="kmip-dev-steps"]').getByText('Expect deny: sign-early')
  ).toBeVisible()
})

test('the ML-KEM round trip template runs and completes', async ({ page }) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: 'ML-KEM round trip' }).click()
  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
  await expect(page.getByText('✓ ran')).toHaveCount(5, { timeout: 5000 })
})

test('the Policy dry-run compare template shows two different real policy decisions', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: 'Policy dry-run compare' }).click()
  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
  await expect(page.getByText('✓ ran')).toHaveCount(4, { timeout: 5000 })
})

test('save → reload the page → load the saved pipeline → run green', async ({ page }) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  const uniqueName = `e2e-kmip-save-${Date.now()}`
  await page.getByLabel('Pipeline name').fill(uniqueName)
  // The pipeline's own Save sits in the Developer panel; the tool frame's run record has another.
  await page
    .getByRole('tabpanel', { name: 'Developer' })
    .getByRole('button', { name: 'Save', exact: true })
    .click()
  await expect(page.getByText(`Saved "${uniqueName}"`)).toBeVisible()

  // Reload preserves ?tab=dev (URL-synced) — Dev is a top-level tab now.
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Developer', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
    { timeout: 30000 }
  )
  await page.getByRole('button', { name: uniqueName, exact: true }).click()
  await expect(page.getByLabel('Pipeline name')).toHaveValue(uniqueName)

  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
})

test('Export .py downloads a file carrying the provenance header and pqctoday_kmip import', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /Export \.py/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.py$/)
  const content = await text(await download.createReadStream())
  expect(content).toContain('KMIP 3.0 + CACP Developer tab')
  expect(content).toContain('from pqctoday_kmip import KmipClient')
})

test('the guided lesson drives the real Dev sub-tab end to end, including a live run and the expect-deny card', async ({
  page,
}) => {
  await page.goto('/playground/cacp')
  await page.getByRole('button', { name: /Guided Tour/i }).click()
  await page.getByRole('button', { name: /Build a governed KMIP sequence/ }).click()

  // Step 1 (tourStep 0): act() clicked the "Dev" sub-tab button — lands on
  // the KMIP3.0 plane with it open (Pipeline is Dev's own default sub-tab,
  // so the template picker is already visible once this step's act runs).
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })
  // Not getByText: the step's own body text ("...the Dev tab's default
  // sub-tab...") case-insensitively contains the title too.
  await expect(page.getByRole('heading', { name: 'The Dev tab' })).toBeVisible()

  // Step 2 (tourStep 1): the lesson resets the palette to Standard, safe even
  // when it's already Standard — the palette choice now persists across
  // sessions (kmip3-corpus-palette-plan-09012026.md), so an earlier lesson (or
  // a returning visitor) could otherwise leave this lesson's later steps
  // (template/step-list/run) pointed at elements the Corpus palette doesn't
  // render.
  //
  // This WAS two steps ("Palette: open the switch", then "Palette: back to
  // Standard"). The Standard-vs-Corpus control became a 2-way toggle in the
  // 2026-09-02 redesign, so the open-the-switch step had nothing left to do and
  // the developer-lifecycle lesson now carries the single reset step —
  // KmipPlaygroundView.tsx's `developer-lifecycle` steps are the source of
  // truth: The Dev tab / Palette: back to Standard / Start from a template /
  // Four kinds of step / Run it for real / The refusal IS the lesson. The spec
  // was still pressing Next one extra time and asserting the deleted title.
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.getByText('Palette: back to Standard')).toBeVisible()

  // Step 3: act() clicked the real "Governed lifecycle" template button.
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.getByText('Start from a template')).toBeVisible()

  // Step 4: no act, just narration over the real step list.
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.getByText('Four kinds of step')).toBeVisible()

  // Step 5: act() fires the real Run click — wait for the genuine
  // completion signal, not the tour's own step-advance timing.
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.getByText('Run it for real')).toBeVisible()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })

  // Step 6 (last): spotlights the expect-deny card — the CACP teaching moment.
  await page.getByRole('button', { name: /^Next/ }).click()
  await expect(page.getByText('The refusal IS the lesson')).toBeVisible()
  // Scoped to the step list — the generated Python in the Monaco panel also
  // contains this exact string in a comment (see the note on the identical
  // scoping above, and the dedicated G8 regression test below).
  await expect(
    page.locator('[data-tour="kmip-dev-steps"]').getByText('Expect deny: sign-early')
  ).toBeVisible()

  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByText('The refusal IS the lesson')).not.toBeVisible()
})

test('Monaco genuinely loads on a fresh session — this tab alone, no prior PKCS#11 tab visit (G8)', async ({
  page,
}) => {
  // Regression guard for a real bug found while verifying G8: Monaco's
  // self-host install (monacoSelfHost.ts) used to be wired ONLY from
  // PkcsPipelineBuilder.tsx's module top level, so a session that opened
  // this tab WITHOUT ever loading the PKCS#11 Developer tab first hit
  // Monaco's default CDN loader — CSP-blocked in this app — and the code
  // panel silently rendered zero lines. Both builders now call
  // installMonacoSelfHost() (idempotent) independently.
  const pageErrors: string[] = []
  page.on('pageerror', (err) => pageErrors.push(err.message))

  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  // Monaco only mounts once the Code tab is active (Builder/Code split, v4.67.0)
  // — the self-host install this test guards against still has to have run
  // by the time it does, which is exactly what this test checks.
  await page.getByRole('tab', { name: 'Code' }).click()
  const viewLines = page.locator('.monaco-editor .view-lines').first()
  await expect(viewLines).toBeVisible({ timeout: 30000 })
  await expect(viewLines).toContainText('pqctoday_kmip')
  expect(pageErrors).toEqual([])
})

test('hex mode signs a genuinely binary (non-UTF-8) payload live — G9/W3b', async ({ page }) => {
  // Real capability found+fixed live: the shim's own doc comment claimed
  // the engine had no hex Data field for Sign/Encrypt and could only take
  // UTF-8 text — checked directly against the engine's Rust source
  // (wasm/src/lib.rs, spec_bytes(spec, "data", "text")) and that was
  // already wrong; `data` (hex) is preferred over `text` and always was.
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: 'hex', exact: true }).click()
  // ff/fe/80 are not valid UTF-8 lead bytes in this arrangement — genuinely
  // undecodable, not merely "looks like hex".
  const hexPayload = 'ff00fe0180deadbeef'
  await page.getByLabel('Message to sign').fill(hexPayload)

  // Real grammar (dev-tabs Python-grammar-realignment plan, Phase 1) put the
  // sign step's hex leaf several steps deep into a now much longer file —
  // deep enough that Monaco's virtualized-scroll DOM (expectMonacoToContainText)
  // proved unreliable to drive from Playwright (mouse-wheel and PageDown both
  // either under- or over-shot the target between checks; Monaco exposes no
  // `window.monaco` here to read the model directly). The exported .py is the
  // same generated text with none of that DOM virtualization — checking it
  // proves the same fact (real hex bytes reached the real generated code)
  // without depending on Monaco's rendering internals.
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /Export \.py/ }).click()
  const download = await downloadPromise
  const exported = await text(await download.createReadStream())
  expect(exported).toContain(`leaf('Data', 'ByteString', '${hexPayload}')`)
  expect(exported).not.toContain(`b'${hexPayload}'`)
  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
  await expect(page.locator('[data-tour="kmip-dev-steps"]').getByText('✓ ran')).toHaveCount(9, {
    timeout: 5000,
  })
})

test('hex mode with invalid hex blocks Run with a clear error', async ({ page }) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: 'hex', exact: true }).click()
  await page.getByLabel('Message to sign').fill('not-valid-hex!!')
  await expect(page.getByText(/Hex mode needs an even number of hex digits/).first()).toBeVisible()

  await page.getByRole('button', { name: /^Run$/ }).click()
  // The Run click surfaces the SAME message a second time, as the run-error
  // banner — both are legitimate (a proactive field hint, and confirmation
  // the click was actually blocked), so this asserts count 2, not .first().
  await expect(page.getByText(/Hex mode needs an even number of hex digits/)).toHaveCount(2)
  await expect(page.getByText(/\d+\.\d\ds/)).not.toBeVisible()
})

/**
 * G9/W2 — the drag/drop canvas. HTML5 DnD via Locator.dragTo() proved
 * unreliable across the palette (aside) and canvas (main) independently-
 * scrolling containers — a manual DataTransfer dispatch, driven entirely by
 * element handles already resolved on the Node side, is what actually
 * exercises the real onDragStart/onDragOver/onDrop handlers reliably.
 */
async function html5Drop(
  page: Page,
  source: Locator,
  target: Locator,
  type: string,
  value: string
) {
  const src = await source.elementHandle()
  const tgt = await target.elementHandle()
  await page.evaluate(
    ({ src, tgt, type, value }) => {
      const dt = new DataTransfer()
      dt.setData(type, value)
      dt.setData('text/plain', value)
      src!.dispatchEvent(
        new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt })
      )
      tgt!.dispatchEvent(
        new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt })
      )
      tgt!.dispatchEvent(
        new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })
      )
    },
    { src, tgt, type, value }
  )
}

function appendZone(page: Page) {
  return page
    .getByText('Drop here to append')
    .or(page.getByText('Drop a primitive or step here'))
    .first()
}
async function dragPrimToAppend(page: Page, primId = 'ml-dsa-65') {
  const src = page.locator('div[draggable="true"]', { hasText: 'ML-DSA-65' }).first()
  await html5Drop(page, src, appendZone(page), 'application/x-kmip-primitive', primId)
}
async function dragSpecialToAppend(page: Page, label: string, kind: string) {
  const src = page.locator('div[draggable="true"]', { hasText: label }).first()
  await html5Drop(page, src, appendZone(page), 'application/x-kmip-special', kind)
}

test('drag/drop assembles the Governed lifecycle from an empty canvas and runs it green (G9/W2)', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })
  await page.getByRole('button', { name: 'Empty', exact: true }).click()
  await expect(page.getByText('Drop a primitive or step here')).toBeVisible()

  // step 1: create (createKeyPair is the default op for a fresh drop)
  await dragPrimToAppend(page)

  // step 2: sign-early — the deliberately-too-early Sign the deny step targets
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 2', exact: true }),
    'sign'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'privUid for step 2', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  // step 3: expect-deny targeting step 2
  await dragSpecialToAppend(page, 'Expect deny', 'expect-deny')
  await chooseSiteOption(
    page.getByRole('button', { name: 'Target step for step 3', exact: true }),
    { label: '2. ML-DSA-65 · sign' }
  )

  // step 4: activate
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 4', exact: true }),
    'activate'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'uid for step 4', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  // step 5: sign (real, post-activate)
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 5', exact: true }),
    'sign'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'privUid for step 5', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  // step 6: getAttributes
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 6', exact: true }),
    'getAttributes'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'uid for step 6', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  // step 7: locate (no inputs)
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 7', exact: true }),
    'locate'
  )

  // step 8: revoke
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 8', exact: true }),
    'revoke'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'uid for step 8', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  // step 9: destroy
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 9', exact: true }),
    'destroy'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'uid for step 9', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })

  await expect(page.getByText('Every step input is bound')).toBeVisible()

  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
  await expect(page.getByText('✓ ran')).toHaveCount(9)
  // Semantic-token class name, not the raw red-500 palette class this
  // locator was written against (it never matched, so this assertion was
  // vacuously true — see the KeyboardInterrupt test's twin fix above).
  await expect(page.locator('.bg-status-error\\/5').filter({ hasText: '✗' })).toHaveCount(0)
})

test('drag/drop: reorder, delete, and rebind are all live (G9/W2)', async ({ page }) => {
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })
  await page.getByRole('button', { name: 'Empty', exact: true }).click()

  // Build: [1] createKeyPair, [2] activate — rebind step 2's uid to step 1's priv.
  await dragPrimToAppend(page)
  await dragPrimToAppend(page)
  await chooseSiteOption(
    page.getByRole('button', { name: 'Operation for step 2', exact: true }),
    'activate'
  )
  await chooseSiteOption(page.getByRole('button', { name: 'uid for step 2', exact: true }), {
    label: '1. ML-DSA-65 · private key',
  })
  await expect(page.getByText('Every step input is bound')).toBeVisible()

  // reorder: drag step 2's card onto step 1's card (native reorder carries
  // the source index over 'application/x-kmip-step').
  const step1Card = page
    .locator('div[draggable="true"]')
    .filter({ hasText: 'ML-DSA-65 · createKeyPair' })
  const step2Card = page
    .locator('div[draggable="true"]')
    .filter({ hasText: 'ML-DSA-65 · activate' })
  await html5Drop(page, step2Card, step1Card, 'application/x-kmip-step', '1')

  // Reordered: activate is now step 1, createKeyPair step 2 — activate's own
  // uid binding (unchanged) now points FORWARD. Validation must catch this
  // live, proving reorder actually re-evaluates bindings, not just order.
  await expect(page.getByText(/points at a later step/).first()).toBeVisible()

  // delete: remove the now-broken step; the finding clears.
  await page.getByRole('button', { name: /Remove step 1/ }).click()
  await expect(page.getByText('Every step input is bound')).toBeVisible()
})

test.describe('KMIP deadline enforcement (serial)', () => {
  test.describe.configure({ mode: 'serial' })

  test('a while-True loop genuinely dies at the 15s deadline via KeyboardInterrupt (G9/W4)', async ({
    page,
  }) => {
    // Same layer-1 true-timeout as the PKCS#11 tab (one shared pyRuntime +
    // watchdog worker — see that spec's twin test for the root-cause note).
    // Proven separately here because the plan's W4 gate names BOTH tabs.
    test.setTimeout(90000)
    await gotoKmipDevTab(page)
    await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
      timeout: 30000,
    })
    await expect(page.getByText(/preemptive kill/)).toBeVisible()

    // Monaco only mounts once the Code tab is active (Builder/Code split, v4.67.0).
    await page.getByRole('tab', { name: 'Code' }).click()
    // The editor starts read-only (Change 2) — typing does nothing, and
    // `detached` never flips, until this gate is explicitly unlocked. A real
    // bug this session found live: without this click, Run silently re-runs
    // the unmodified template instead of the typed script — no error, no
    // KeyboardInterrupt, just a fast, quiet false pass.
    await page.getByRole('button', { name: 'Edit as custom script' }).click()
    const editor = page.locator('.monaco-editor .view-lines').first()
    await editor.click()
    await page.keyboard.press('Control+A')
    // delay: 35 — see dev-tab-pkcs11.local.spec.ts's twin test for why this
    // script needs a wider margin than most typed content in this suite.
    await page.keyboard.type('while True: pass', { delay: 35 })
    // Renamed from "you edited the generated code" to the KmipSyncStatusChip
    // pill next to the Builder/Code switch (persistent header, Change 1).
    // The bullet distinguishes it from the unrelated "Edit as custom script"
    // button text, which also contains the substring "custom script".
    await expect(page.getByText('● custom script')).toBeVisible()

    const t0 = Date.now()
    await page.getByRole('button', { name: /^Run$/ }).click()
    // Locate the error banner by its KeyboardInterrupt text rather than palette classes,
    // with a 45s wait to tolerate CPU contention while keeping the >14s floor.
    const errorBanner = page.getByRole('alert').filter({ hasText: /KeyboardInterrupt/ })
    await expect(errorBanner).toBeVisible({ timeout: 45000 })
    const elapsed = Date.now() - t0
    expect(await errorBanner.textContent()).toMatch(/KeyboardInterrupt/)
    expect(elapsed).toBeGreaterThan(14000)
    expect(elapsed).toBeLessThan(35000)

    // The tab must be fully alive again: revert and run the template green.
    // Renamed from "Revert to template" to "Discard edits, resync" (Change 2/3).
    await page.getByRole('button', { name: 'Discard edits, resync' }).click()
    // Run results render in the Builder tab's step list, unmounted while Code
    // is active (see expectMonacoToContainText's twin fix above).
    await page.getByRole('tab', { name: 'Builder' }).click()
    await page.getByRole('button', { name: /^Run$/ }).click()
    await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })
    await expect(page.getByText('✓ ran')).toHaveCount(9, { timeout: 5000 })
  })
})

test("the real cross-plane audit trail shows this tab's own run activity", async ({ page }) => {
  // Regression guard: getKmipEngine() is a per-tab singleton shared with
  // the manual workbench, so every runOp/dryRun/loadPolicy call this tab's
  // script makes was already landing in engine.auditSnapshot() — the only
  // thing missing was rendering it here. Proves both the CACP (Plane 1)
  // and KMIP (Plane 2) tabs show real content from THIS tab's run, not
  // just that the panel chrome renders. Session activity is a proper
  // Inspector-style tab bar (Keystore/CACP/KMIP/PKCS#11) — each plane's
  // events only render once its own tab is selected.
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })

  await page.getByText('Session activity').click()
  await page.getByRole('button', { name: /Plane 1/ }).click()
  // A real policy decision, not just the tab label.
  await expect(page.getByText(/policy activated|decision:/).first()).toBeVisible()

  await page.getByRole('button', { name: /Plane 2/ }).click()
  // A real KMIP request marker, not just the tab label.
  await expect(page.getByText(/▸ CreateKeyPair|▸ Activate|▸ Sign/).first()).toBeVisible()
})

test("the keystore shows this run's real objects with real lifecycle states", async ({ page }) => {
  // Regression guard: KmipObject is addressed by uid natively (no
  // PKCS#11-style ephemeral handle to go stale, no session/login
  // lifecycle to be invalidated between runs — see the PKCS#11 twin's
  // fix for what that class of bug looked like). listObjects() just
  // reads the engine singleton's own persistent state, refreshed the
  // same way audit is. The Governed-lifecycle template's own last step
  // destroys its key — Destroyed is the real, honest end state, not "✓ ran"
  // in disguise.
  await gotoKmipDevTab(page)
  await expect(page.getByRole('button', { name: 'Governed lifecycle' })).toBeVisible({
    timeout: 30000,
  })

  await page.getByRole('button', { name: /^Run$/ }).click()
  await expect(page.getByText(/\d+\.\d\ds/)).toBeVisible({ timeout: 20000 })

  await page.getByText('Session activity').click()
  // Keystore is the default active tab — its count shows right on the tab.
  await expect(page.getByRole('button', { name: /Keystore \(\d+\)/ })).toBeVisible()
  // Look inside the keystore table: the page also holds hidden palette text naming ML-DSA-65.
  await expect(page.getByRole('cell', { name: /ML-DSA-65/ }).first()).toBeVisible()
  await expect(page.getByRole('cell', { name: /Destroyed/ }).first()).toBeVisible()
})

/** Switches the pipeline builder's palette-source toggle to Corpus — the
 * OASIS conformance corpus folded in as an alternate palette source
 * (2026-09-01, kmip3-corpus-palette-plan-09012026.md; a 2-way toggle since
 * the 2026-09-02 redesign, not a dropdown any more), not a separate
 * sibling tab. */
async function switchToCorpusPalette(page: Page) {
  await page
    .locator('[data-tour="kmip-dev-palette-source"]')
    .getByRole('tab', { name: /Corpus/ })
    .click()
}

/**
 * The corpus palette reuses Pipeline's own Builder/Code split
 * (`kmip-dev-view-tabs`) rather than owning a second one — Code mode's
 * palette has the same category-tree test picker as Builder's, and the
 * canvas shows the decoded REQUEST tree (the real script this corpus
 * replays), not generated Python. Selecting a test in the picker runs it
 * if it hasn't been already — runCorpusTest() decodes request and response
 * together, there is no decode-only path. The same `selectedTest` state
 * drives both tabs, so switching between them keeps the same test in view.
 */
test('Corpus palette Code mode: selecting a test runs it and shows the decoded request script', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await switchToCorpusPalette(page)

  const viewTabs = page.locator('[data-tour="kmip-dev-view-tabs"]')
  await expect(viewTabs.getByRole('tab', { name: 'Code' })).toBeVisible({ timeout: 30000 })
  await viewTabs.getByRole('tab', { name: 'Code' }).click()

  await expect(
    page.getByText('Pick a test on the left to see the decoded KMIP request')
  ).toBeVisible()

  // Any test in the picker — its exact name isn't load-bearing here, just
  // that clicking it runs the real replay and decodes a real request tree.
  await page.locator('button.font-mono').first().click()

  // The decoded tree renders the real RequestMessage envelope — same
  // wire-format nodes WireTreeView already proves for responses elsewhere.
  // .first(): a test with more than one request/response pair (a chained
  // group, or a batch) renders one RequestMessage node per pair.
  await expect(page.getByText('RequestMessage').first()).toBeVisible({ timeout: 20000 })
  await expect(page.getByText('RequestHeader').first()).toBeVisible()
  await expect(page.getByText(/PASS|FAIL|SKIP/).first()).toBeVisible()
})

test('Corpus palette: a run triggered from Code mode is reflected back in Builder', async ({
  page,
}) => {
  await gotoKmipDevTab(page)
  await switchToCorpusPalette(page)

  const viewTabs = page.locator('[data-tour="kmip-dev-view-tabs"]')
  await viewTabs.getByRole('tab', { name: 'Code' }).click()

  const firstTestButton = page.locator('button.font-mono').first()
  const testName = (await firstTestButton.textContent())?.trim()
  await firstTestButton.click()
  await expect(page.getByText('RequestMessage').first()).toBeVisible({ timeout: 20000 })

  await viewTabs.getByRole('tab', { name: 'Builder' }).click()
  // Same shared `results` + `selectedTest` state the corpus hook exposes to
  // both tabs — the summary card's aggregate count and the canvas detail's
  // status badge both reflect the run that actually happened in Code mode,
  // not a second, separate one.
  const summary = page.getByRole('complementary').filter({ hasText: 'Corpus summary' })
  await expect(summary).toHaveCount(1)
  await expect(
    summary.getByText('1 passed, 0 failed, 0 skipped (1 total)', { exact: true })
  ).toBeVisible()
  if (testName) {
    await expect(page.getByText(testName).first()).toBeVisible()
    await expect(page.getByText(/PASS|FAIL|SKIP/).first()).toBeVisible()
  }
})

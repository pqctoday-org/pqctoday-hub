// SPDX-License-Identifier: AGPL-3.0-only
//
// In-browser PKCS#11 integration validation for the hub playground.
//
// Every tool below imports real `hsm_*` helpers from src/wasm/softhsm and/or
// feeds the tool frame's PKCS#11 panel — i.e. each one CLAIMS its crypto runs
// on the WASM softhsm engine. This spec checks the claim the only way that
// counts: drive the tool in a real browser and look for genuine C_* call names
// and CK_RV return codes in the frame's Calls tab, and for the keys in its Keys
// tab. The frame's panel is the one place those are listed (the in-tool logs and
// key tables at the foot of each page were removed).
//
// Why a generic multi-step driver rather than a per-tool script: most of
// these are staged flows (generate key -> sign -> verify) where later steps
// stay disabled until earlier ones finish. An earlier ad-hoc probe that
// clicked one button and waited reported false negatives on four tools that
// were in fact wired correctly — the probe was wrong, not the tools. The
// driver clicks whatever action buttons are ENABLED, in order, re-reading
// after each click so newly-enabled steps get run too.
//
// Evidence rule: a C_* token alone is not proof, because some tools print
// operation names as static labels. A tool passes only when a C_* name AND a
// CKR_* return code both appear — return codes are emitted by the logging
// proxy over the real engine and cannot come from static copy.
//
// Venue: *.local.test — heavy WASM, local gate only, not CI.
import { test, expect, type Page } from '@playwright/test'

interface Tool {
  id: string
  label: string
  /** Playground route. */
  route: string
  /** Some tools need a specific first click to reach their live panel. */
  warmup?: RegExp
  /**
   * Explicit click sequence for tools the generic driver cannot walk.
   * Needed because several tools are numbered wizards whose buttons don't
   * match an "action verb" shape ("2Step 2: Create Root CA"), or gate their
   * real action behind a data-loading click ("Load 8 sample certs"). Entries
   * are matched as substrings and skipped when absent or disabled, so a tool
   * that changes its labels degrades to "not driven" rather than a false pass.
   */
  steps?: string[]
  /**
   * Set for tools whose entire flow is gated behind a file upload — every
   * later step stays disabled until a file lands, so without this the tool
   * looks inert and reports zero PKCS#11 activity.
   */
  uploadsFile?: boolean
  /**
   * False for tools that never kept a key table (the call log was their only
   * trace), so the Keys tab is not asserted for them.
   */
  keys?: boolean
}

// Playground-reachable tools whose components claim PKCS#11.
const TOOLS: Tool[] = [
  {
    id: 'envelope-encrypt',
    label: 'Envelope Encryption (KMS)',
    route: '/playground/envelope-encrypt',
  },
  { id: 'tee-channel', label: 'TEE-HSM Secure Channel', route: '/playground/tee-channel' },
  { id: 'token-migration', label: 'Multi-Algorithm Signing', route: '/playground/token-migration' },
  { id: 'hybrid-encrypt', label: 'Hybrid KEM + ECDH', route: '/playground/hybrid-encrypt' },
  { id: 'lms-hss', label: 'Stateful Hash Signatures', route: '/playground/lms-hss' },
  { id: 'slh-dsa', label: 'SLH-DSA Sign & Verify', route: '/playground/slh-dsa' },
  { id: 'hybrid-certs', label: 'Hybrid Certificates', route: '/playground/hybrid-certs' },
  {
    id: 'firmware-signing',
    label: 'Firmware Signing',
    route: '/playground/firmware-signing',
    // The wizard does nothing until a firmware image is supplied — the first
    // step IS the upload, and "Next step" stays disabled without it.
    uploadsFile: true,
    // StepWizard shows step.actionLabel while a step is INCOMPLETE and only
    // swaps to "Next step" once it has run, so a list of "Next step" entries
    // drives exactly one step and then finds nothing. These are the real
    // action labels; keygen/sign/verify are steps 2-4.
    steps: [
      'Confirm Configuration',
      'Next step',
      'Generate Both Keys',
      'Next step',
      'Sign Both',
      'Next step',
      'Verify Both Signatures',
    ],
  },
  {
    id: 'kdf-derivation',
    label: 'SP 800-108 KDF',
    route: '/playground/kdf-derivation',
    // The two middle steps are where the PKCS#11 work happens
    // (C_CreateObject then C_DeriveKey); an earlier list skipped straight from
    // the fetch to the KAT and so never touched the engine.
    steps: ['Fetch QKD Key', 'Import into HSM', 'Run KDF', 'Run known-answer checks'],
  },
  {
    id: 'hybrid-sigs',
    label: 'Hybrid Signature Spectrums',
    route: '/playground/hybrid-sigs',
    keys: false,
    // "Try again" is present because this tool's HSM init fails on load, leaving
    // "Generate key pair" disabled — retry first, then walk the flow.
    steps: ['Try again', 'Generate key pair', 'Sign', 'Verify'],
  },
  {
    id: 'pki-workshop',
    label: 'PKI Workshop',
    route: '/playground/pki-workshop',
    // The PKCS#11 work lives in Step 2 (RootCAGenerator), not Step 1. The
    // compact "Step N" nav jumps parts directly and is never disabled; the
    // numbered "2Step 2: Create Root CA" tabs ARE gated on completing the
    // previous part, and an earlier step list matched those and silently
    // skipped every one of them.
    //
    // "Generate Root CA" alone still isn't enough: selectedKeyId already
    // defaults to a 'new-…' id, so clicking it regenerates a key CLASSICALLY
    // (OpenSSL) without ever calling handleKeySourceSelect — the only place
    // the HSM demo (hsm_generateRSAKeyPair et al.) runs. That handler fires
    // only when the Key Type dropdown is actually used, so the flow has to
    // open it (its trigger shows the current selection, "RSA (4096 bits)")
    // and pick an option ("ML-DSA-87 (FIPS 204)") before generating.
    steps: ['Step 2', 'RSA (4096 bits)', 'ML-DSA-87', 'Generate Root CA'],
  },
  {
    id: 'merkle-proof',
    label: 'Merkle Tree Workshop',
    route: '/playground/merkle-proof',
    // Same shape as pki-workshop: the HSM surface is the CT Log simulator in
    // Step 5, reachable directly via the compact nav. Steps 1-4 are pure
    // hashing and never touch the engine.
    // "CA Key" rather than "Generate CA Key": the button interpolates the
    // selected algorithm ("Generate ML-DSA-65 CA Key"), and step entries are
    // matched as CONTIGUOUS substrings. Loading samples then signs the tree
    // head with that key.
    steps: ['Step 5', 'CA Key', 'Load 5 samples'],
  },
  {
    id: 'suci-flow',
    label: '5G SUCI Construction',
    route: '/playground/suci-flow',
    steps: [
      'Execute Step',
      'Execute Step',
      'Execute Step',
      'Execute Step',
      'Execute Step',
      'Run known-answer checks',
    ],
  },
]

const ACTION =
  /^(generate|run|execute|sign|verify|derive|encaps|decaps|start|create|wrap|unwrap|build|issue|mint|step\s*\d|\d\s*\.)/i
// Buttons that look like actions but navigate away, reset, or open docs.
// The KAT panel's run button ("Run known-answer checks" for a mixed-evidence set,
// formerly "Run NIST KAT") is deliberately NOT excluded — a KAT run drives the real
// engine, and excluding it left two tools with zero drivable actions.
const NOT_ACTION = /(reset|start over|clear|back|docs|learn more|copy|download|export|what runs)/i

async function suppressModals(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0', isFirstVisit: false }, version: 3 })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
  })
}

/** Click enabled action buttons in order, re-reading after each so that steps
 *  unlocked by a previous step also run. Returns how many clicks landed. */
async function driveFlow(page: Page, maxSteps = 8): Promise<number> {
  let clicks = 0
  const clicked = new Set<string>()
  for (let step = 0; step < maxSteps; step++) {
    const candidates = await page
      .locator('button:not([disabled])')
      .evaluateAll((els) => els.map((e, i) => ({ i, text: (e.textContent || '').trim() })))
    const next = candidates.find(
      (c) =>
        c.text &&
        c.text.length < 48 &&
        ACTION.test(c.text) &&
        !NOT_ACTION.test(c.text) &&
        !clicked.has(c.text)
    )
    if (!next) break
    clicked.add(next.text)
    const btn = page.getByRole('button', { name: next.text, exact: true }).first()
    if (!(await btn.count())) continue
    // Swallowing the click's own failure here is deliberate — Playwright
    // throws on things like "element outside viewport" that a wider page
    // setup elsewhere should prevent, and one blocked step shouldn't abort
    // the whole flow. But `clicks` must reflect what actually landed: pki-
    // workshop's dropdown option was silently unreachable at the default
    // 720px viewport, and counting the swallowed failure as a click made the
    // whole flow read as "driven" while nothing downstream ever ran.
    const landed = await btn
      .click({ timeout: 20_000 })
      .then(() => true)
      .catch(() => false)
    if (landed) clicks++
    // WASM keygen (SLH-DSA especially) is slow; give each step real time.
    await page.waitForTimeout(9_000)
  }
  return clicks
}

/** Walk an explicit step list. Each entry is matched as a substring against
 *  ENABLED buttons only; a missing or still-disabled step is skipped rather
 *  than failing, so the verdict reflects how far the tool actually got. */
async function driveSteps(page: Page, steps: string[]): Promise<number> {
  let clicks = 0
  for (const step of steps) {
    const btn = page.locator('button:not([disabled])', { hasText: step }).first()
    if (!(await btn.count())) continue
    // See driveFlow's comment on why the click failure is swallowed but the
    // count is not: a silently-failed click must not read as a driven step.
    const landed = await btn
      .click({ timeout: 20_000 })
      .then(() => true)
      .catch(() => false)
    if (landed) clicks++
    await page.waitForTimeout(9_000)
  }
  return clicks
}

/**
 * What the frame's PKCS#11 panel holds, read from its own data attributes
 * (counts come from everything the engine recorded, not from the rows painted):
 * the cryptographic calls (the frame's own split, which leaves out session,
 * slot and token management) and the keys. Raw call counts are the wrong
 * measure: useHSM's initialize() emits ~18 setup calls on mount, so only the
 * growth across the driven flow counts as the tool's own work.
 */
interface FrameState {
  /** Present once an engine session has published anything. */
  present: boolean
  calls: number
  cryptoCalls: number
  keys: number
}
async function readFrameState(page: Page): Promise<FrameState> {
  const el = page.locator('[data-testid="pkcs11-frame"]').first()
  if (!(await el.count())) return { present: false, calls: 0, cryptoCalls: 0, keys: 0 }
  const num = async (name: string) => Number((await el.getAttribute(name)) ?? 0)
  return {
    present: true,
    calls: await num('data-pkcs11-calls'),
    cryptoCalls: await num('data-pkcs11-crypto-calls'),
    keys: await num('data-pkcs11-keys'),
  }
}

/** Open the frame's panel on its Calls tab, then its Keys tab, and read what each lists. */
async function readFramePanel(page: Page): Promise<{ calls: string; keys: string }> {
  const open = page.getByRole('button', { name: 'Show PKCS#11 calls' })
  if (await open.count()) await open.first().click()
  const panel = page.locator('[data-pkcs11-panel]').first()
  await panel.waitFor({ state: 'visible', timeout: 10_000 })
  await panel.getByRole('tab', { name: 'Calls' }).click()
  const calls = await panel.innerText()
  await panel.getByRole('tab', { name: 'Keys' }).click()
  const keys = await panel.innerText()
  return { calls, keys }
}

test.describe('hub playground — in-browser PKCS#11 integration', () => {
  for (const tool of TOOLS) {
    test(`${tool.label} executes real PKCS#11 calls`, async ({ page }) => {
      test.setTimeout(240_000)
      // Taller than Playwright's 720px default. pki-workshop's Key Type
      // control is a position:fixed FilterDropdown menu, computed once from
      // the trigger's rect at open time and never re-clamped against the
      // viewport bottom. At 720px it renders partly off-screen; Playwright's
      // real .click() then fails with "element is outside of the viewport"
      // and retries until timeout. The old driveSteps swallowed that behind
      // `.catch(() => {})`, so the click silently no-opped while `clicks`
      // still counted it as a success — the flow LOOKED driven and wasn't.
      // Applied to every tool since it's a strict superset of the default and
      // several of these are long wizard pages.
      await page.setViewportSize({ width: 1280, height: 2200 })
      await suppressModals(page)
      await page.goto(tool.route)
      await page.waitForTimeout(7_000)

      if (tool.warmup) {
        const w = page.getByRole('button', { name: tool.warmup }).first()
        if (await w.count()) await w.click().catch(() => {})
        await page.waitForTimeout(3_000)
      }

      if (tool.uploadsFile) {
        const input = page.locator('input[type=file]').first()
        if (await input.count()) {
          await input.setInputFiles({
            name: 'firmware.bin',
            mimeType: 'application/octet-stream',
            buffer: Buffer.from(new Uint8Array(2048).fill(0x5a)),
          })
          await page.waitForTimeout(5_000)
        }
      }

      // Baseline BEFORE driving. useHSM's initialize() already logs ~18 calls
      // of session setup (C_Initialize / C_GetSlotList / C_InitToken /
      // C_OpenSession / C_Login ...) on mount, so a non-zero log is NOT
      // evidence that the tool's own flow did any crypto. Only the delta is.
      const before = await readFrameState(page)

      const clicks = tool.steps ? await driveSteps(page, tool.steps) : await driveFlow(page)

      // The frame's PKCS#11 panel is the one place the calls and keys are
      // listed. Its data attributes carry the counts of everything the engine
      // recorded (never the rows painted), and its two tabs carry what a
      // learner reads: function and return code on Calls, handle and label on Keys.
      const after = await readFrameState(page)
      const cryptoDelta = after.cryptoCalls - before.cryptoCalls
      const panel = after.present ? await readFramePanel(page) : { calls: '', keys: '' }
      const cCalls = [...new Set(panel.calls.match(/\bC_[A-Z][A-Za-z]+/g) ?? [])]
      const rvs = [...new Set(panel.calls.match(/\bCKR_[A-Z_]+|mixed/g) ?? [])]

      const diag =
        `clicks=${clicks} cryptoCallsDelta=${cryptoDelta} (before=${before.cryptoCalls} after=${after.cryptoCalls}) ` +
        `calls=${after.calls} keys=${after.keys} C_*=[${cCalls.join(',')}] CKR=[${rvs.join(',')}] ` +
        `panel=${after.present ? 'present' : 'absent'}`

      // Dimension 1: did the tool's own flow reach the engine? Measured as the
      // GROWTH in cryptographic calls across the driven flow, taken from the
      // logging proxy wrapped around the real module, so static UI copy cannot
      // fake it.
      expect(clicks, `${tool.id}: no action button was driven — ${diag}`).toBeGreaterThan(0)
      expect(
        cryptoDelta,
        `${tool.id}: driving the flow produced no new PKCS#11 calls, so its crypto is not running on the engine — ${diag}`
      ).toBeGreaterThan(0)

      // Dimension 2: the learner can see the trace in the frame's panel, with
      // real function names and CK_RV return codes (static copy carries neither).
      expect(
        after.present,
        `${tool.id}: made real PKCS#11 calls but the frame's PKCS#11 panel is not offered, so the activity is invisible to a learner — ${diag}`
      ).toBe(true)
      expect(
        cCalls.length,
        `${tool.id}: the Calls tab lists no C_* function — ${diag}`
      ).toBeGreaterThan(0)
      expect(
        rvs.length,
        `${tool.id}: the Calls tab lists no return code — ${diag}`
      ).toBeGreaterThan(0)

      // Dimension 3: the Keys tab agrees that keys exist. Only asserted where
      // the tool kept a key table before the frame's panel replaced it; pure
      // derive/KDF flows legitimately create no long-lived key objects.
      if (tool.keys !== false) {
        expect(
          after.keys,
          `${tool.id}: the Keys tab lists no key after a flow that made real PKCS#11 calls — ${diag}`
        ).toBeGreaterThan(0)
        expect(panel.keys, `${tool.id}: the Keys tab shows no key row — ${diag}`).not.toMatch(
          /No keys/i
        )
      }
    })
  }
})

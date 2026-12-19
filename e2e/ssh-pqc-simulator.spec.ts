// SPDX-License-Identifier: AGPL-3.0-only
//
// ssh-pqc-simulator.spec.ts — E2E tests for the PQC SSH Simulator playground tool.
//
// Every test here is browser-agnostic: the handshakes need neither SharedArrayBuffer nor WASM
// threads, and run in Chromium, Firefox and WebKit.

import { test, expect, type Page } from '@playwright/test'

async function runComparison(page: Page) {
  await page.getByRole('button', { name: 'Run SSH comparison' }).click()
  await expect(page.getByText('Comparison runs finished')).toBeVisible({ timeout: 90_000 })
  await expect(page.getByText(/Classical done: connection_ok=true/)).toBeVisible()
  await expect(page.getByText(/REAL PQC done: connection_ok=true/)).toBeVisible()
}

test.describe('PQC SSH Simulator', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
    })
    await page.goto('/playground/pqc-ssh-sim')
    // Readiness: the tool route is lazy-loaded and pulls the softhsmv3 WASM;
    // under parallel workers the panel's <h2> can land after the 7.5 s default
    // expect timeout the static tests below rely on (nightly flake 2026-09-21:
    // "shows host trust", "operator cheat sheet", "run handshakes button" each
    // failed once at ~8.6 s and passed on retry). Wait for the panel heading
    // with the 15 s budget the suite gives every lazy route before asserting.
    // level 2 + exact: the top bar's <h1> is "PQC SSH Simulator — …" as well.
    await expect(
      page.getByRole('heading', { name: 'PQC SSH Simulator', level: 2, exact: true })
    ).toBeVisible({ timeout: 15_000 })
  })

  // ── Static UI tests ────────────────────────────────────

  test('renders the tool title', async ({ page }) => {
    await expect(page.getByText('PQC SSH Simulator').first()).toBeVisible()
  })

  test('description distinguishes real OpenSSH and modeled operations', async ({ page }) => {
    await expect(
      page
        .getByText(
          /Supported combinations run real OpenSSH; other combinations show modeled token operations/
        )
        .first()
    ).toBeVisible()
  })

  test('shows the run handshakes button', async ({ page }) => {
    const runBtn = page.getByRole('button', { name: 'Run SSH comparison' })
    await expect(runBtn).toBeVisible()
    await expect(runBtn).toBeEnabled()
  })

  test('shows the reset button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /start over/i })).toBeVisible()
  })

  test('renders comparison panel placeholders for both legs', async ({ page }) => {
    // Classical baseline was changed to the ECDSA host key (commit 87042141).
    // Role-based: the round-9 "For your role" persona paragraph (personaBlocks.ts,
    // 4.100.0) quotes both leg titles verbatim, so a text locator resolves to two
    // elements. The leg cards render their title as an <h4> (SshComparisonPanel).
    await expect(
      page.getByRole('heading', { name: 'Classical (ecdsa-nistp256 + curve25519)' })
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: /ML-DSA-65.*ML-KEM-768/i })).toBeVisible()
  })

  test('comparison panel shows "Not executed" cards in idle state', async ({ page }) => {
    await expect(page.getByText(/Not executed/i).first()).toBeVisible()
  })

  test('shows the handshake log tab with idle message', async ({ page }) => {
    await expect(page.getByText(/Click.*Run comparison/i)).toBeVisible()
  })

  test('shows the PKCS#11 calls tab', async ({ page }) => {
    // The calls live in the tool frame's PKCS#11 panel, opened on its Calls tab.
    await page.getByRole('button', { name: 'Show PKCS#11 calls' }).click()
    const panel = page.locator('[data-pkcs11-panel]')
    await expect(panel.getByRole('tab', { name: 'Calls' })).toBeVisible()
  })

  test('shows the wire packets tab unconditionally', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /wire packets/i })).toBeVisible()
  })

  test('links to the learn module', async ({ page }) => {
    const learnLink = page.getByRole('link', { name: 'Learn', exact: true })
    await expect(learnLink).toBeVisible()
    // The SSH sim links to the SSH-specific learn module, not the broader
    // network-security one (SshSimulationPanel.tsx:230, workshopRegistry).
    await expect(learnLink).toHaveAttribute('href', '/learn/vpn-ssh-pqc')
  })

  test('shows SSH Key Roles learn section', async ({ page }) => {
    await expect(page.getByText('SSH Key Roles — Classical vs PQC')).toBeVisible()
  })

  test('shows the SSH-2 handshake phases learn section', async ({ page }) => {
    await expect(page.getByText(/SSH-2 Transport/i)).toBeVisible()
  })

  test('shows OpenSSH PQC migration timeline learn section', async ({ page }) => {
    await expect(page.getByText(/Migration Timeline/i)).toBeVisible()
  })

  test('shows host trust learn section', async ({ page }) => {
    // The persona paragraph names the "Host Trust & TOFU note" too — target the
    // SectionToggle button (SshLearnSection) rather than any text on the page.
    await expect(page.getByRole('button', { name: /Host Trust/i })).toBeVisible()
  })

  test('shows operator cheat sheet learn section', async ({ page }) => {
    await expect(page.getByText(/Operator Cheat Sheet/i)).toBeVisible()
  })

  test('shows updated comparison panel title', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'SSH sample operations and handshake telemetry' })
    ).toBeVisible()
  })

  test('shows expanded spec citations below comparison panel', async ({ page }) => {
    await expect(page.getByRole('link', { name: /RFC 4253/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /FIPS 204/i })).toBeVisible()
  })

  test('appears in the playground grid', async ({ page }) => {
    // The plain /playground landing (Overview tab) only lists beginner tools;
    // this sim is 'advanced' + category 'Protocol Simulations' (workshopRegistry
    // 268-274), so deep-link into its category to see it in the grid.
    await page.goto('/playground?cat=Protocol%20Simulations')
    await expect(page.getByText('PQC SSH Simulator').first()).toBeVisible()
  })

  // ── Live handshake tests — real softhsmv3 crypto ───────────

  test.describe('Live handshake', () => {
    test('full run completes and produces wire packets', async ({ page }) => {
      await runComparison(page)
      await page.getByRole('tab', { name: /wire packets/i }).click()
      await expect(page.getByText('SSH_MSG_KEX_ECDH_INIT').first()).toBeVisible()
      await expect(page.getByText('SSH_MSG_USERAUTH_SUCCESS').first()).toBeVisible()
    })

    test('PKCS#11 log shows real ML-DSA + ML-KEM mechanisms after run', async ({ page }) => {
      await runComparison(page)
      await page.getByRole('button', { name: 'Show PKCS#11 calls' }).click()
      const panel = page.locator('[data-pkcs11-panel]')
      await expect(panel.getByRole('tab', { name: 'Calls' })).toBeVisible()
      await expect(
        panel.getByText(/C_GenerateKeyPair|C_Sign|C_EncapsulateKey/i).first()
      ).toBeVisible()
    })

    test('only the real PQC profile reports the quantum-safe status', async ({ page }) => {
      await runComparison(page)
      await expect(
        page.locator('span.text-status-success').filter({ hasText: /^\s*quantum-safe\s*$/ })
      ).toHaveCount(1)
    })

    test('PQC leg shows ML-DSA-65 signature size 3,309 B', async ({ page }) => {
      await runComparison(page)
      await expect(page.getByText(/3,309 B/i).first()).toBeVisible({ timeout: 90_000 })
    })

    test('hybrid KEX share is 1,216 B', async ({ page }) => {
      await runComparison(page)
      await expect(page.getByText(/1,216 B/i).first()).toBeVisible()
    })

    test('classical leg reports its ECDSA-P256 signature bytes', async ({ page }) => {
      await runComparison(page)
      const card = page
        .getByRole('heading', { name: 'Classical (ecdsa-nistp256 + curve25519)' })
        .locator('..')
        .locator('..')
      const signature = await card
        .getByText('Host signature', { exact: true })
        .locator('..')
        .textContent()
      const bytes = Number(signature?.match(/(\d+) B/)?.[1])
      expect(bytes).toBeGreaterThanOrEqual(8)
      expect(bytes).toBeLessThanOrEqual(72)
    })

    test('both legs show connected pill', async ({ page }) => {
      await runComparison(page)
      const connectedPills = page.getByText('connected')
      await expect(connectedPills).toHaveCount(2)
    })

    test('comparison panel shows per-phase timing breakdown', async ({ page }) => {
      await runComparison(page)
      await expect(page.getByText(/keygen/i).first()).toBeVisible()
    })

    // 2026-08-31: openssh-pkcs11's ssh-mldsa.c was generalized from a single
    // hardcoded ML-DSA-65 impl to all 3 FIPS 204 parameter sets (see
    // pqctoday-hsm/openssh-pkcs11/CHANGELOG.md), and the panel's isRealCombo
    // check widened to match — these two now drive the REAL OpenSSH WASM
    // binary (real C_Sign, not the modeled TS engine), not just ssh-mldsa-65.
    test('ssh-mldsa-44 host key drives a real handshake (sig 2,420 B)', async ({ page }) => {
      await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
      await page.getByRole('option', { name: /^ssh-mldsa-44/ }).click()
      await runComparison(page)
      await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
      await expect(page.getByText(/2,420 B/i).first()).toBeVisible()
    })

    test('ssh-mldsa-87 host key drives a real handshake (sig 4,627 B)', async ({ page }) => {
      await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
      await page.getByRole('option', { name: /^ssh-mldsa-87/ }).click()
      await runComparison(page)
      await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
      await expect(page.getByText(/4,627 B/i).first()).toBeVisible()
    })

    // The signature OpenSSH 10.6 enabled: ML-DSA-44 (2,420 B) and Ed25519 (64 B) together, with
    // each post-quantum key exchange that 10.6p2 implements.
    for (const kex of [
      'mlkem768x25519-sha256',
      'mlkem768nistp256-sha256',
      'sntrup761x25519-sha512',
    ]) {
      test(`ssh-mldsa44-ed25519 host key drives a real handshake with ${kex}`, async ({ page }) => {
        await page.getByRole('button', { name: /PQC KEX algorithm/ }).click()
        await page.getByRole('option', { name: new RegExp(`^${kex}`) }).click()
        await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
        await page.getByRole('option', { name: /^ssh-mldsa44-ed25519/ }).click()
        await runComparison(page)
        await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
        await expect(page.getByText(/2,484 B/).first()).toBeVisible()
      })
    }

    // 2026-08-31: SLH-DSA UI wiring. openssh-pkcs11's ssh-slhdsa.c implements
    // 8 of the connector's 12 FIPS 205 parameter sets (patches/ssh-slhdsa.c),
    // selected through the same HOSTKEY_VARIANTS[] table as ML-DSA — these
    // three cover the small (128s), fast (128f/shake), and largest (256f)
    // ends of the size range, each against its real FIPS 205 s11 Table 2
    // signature size.
    test('ssh-slh-dsa-sha2-128s host key drives a real handshake (sig 7,856 B)', async ({
      page,
    }) => {
      await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
      await page.getByRole('option', { name: /^ssh-slh-dsa-sha2-128s/ }).click()
      await runComparison(page)
      await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
      await expect(page.getByText(/7,856 B/i).first()).toBeVisible()
    })

    test('ssh-slh-dsa-shake-128f host key drives a real handshake (sig 17,088 B)', async ({
      page,
    }) => {
      await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
      await page.getByRole('option', { name: /^ssh-slh-dsa-shake-128f/ }).click()
      await runComparison(page)
      await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
      await expect(page.getByText(/17,088 B/i).first()).toBeVisible()
    })

    test('ssh-slh-dsa-sha2-256f host key drives a real handshake (sig 49,856 B)', async ({
      page,
    }) => {
      await page.getByRole('button', { name: /PQC host-key algorithm/ }).click()
      await page.getByRole('option', { name: /^ssh-slh-dsa-sha2-256f/ }).click()
      await runComparison(page)
      await expect(page.getByText('Runs the bundled, modified OpenSSH binary.')).toBeVisible()
      await expect(page.getByText(/49,856 B/i).first()).toBeVisible()
    })
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
//
// vpn-engine-extras.spec.ts — real two-daemon runs of the VPN workshop's optional extras:
//   * RFC 8784 post-quantum pre-shared key (used, mismatched, required but missing),
//   * a large signature (ML-DSA-87) and SLH-DSA certificates,
//   * a timed rekey of the running tunnel.
//
// Every assertion reads lines a charon daemon wrote (the log rows carry data-role="initiator" or
// "responder"), per peer, and excludes charon's own "(myself)" signing lines. A stub that only
// flips a status badge cannot pass them.
//
// Requires Chromium (SharedArrayBuffer + COOP/COEP from the Vite dev server).

import { test, expect, type Page } from '@playwright/test'

const BASE = '/playground/vpn-sim'
type Role = 'initiator' | 'responder'

async function open(page: Page, query: string) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
  await page.goto(`${BASE}?${query}`, { waitUntil: 'networkidle', timeout: 30_000 })
}

async function pick(page: Page, trigger: string, option: string | RegExp) {
  const t = page.getByRole('button', { name: trigger })
  await t.waitFor({ state: 'visible', timeout: 15_000 })
  await t.click()
  await page
    .getByRole('option', { name: option, exact: typeof option === 'string' })
    .first()
    .click()
}

/** Text of the charon.log rows a given daemon wrote. */
async function peerLines(page: Page, role: Role): Promise<string[]> {
  return page.evaluate(
    (r) =>
      Array.from(document.querySelectorAll(`[data-role="${r}"]`)).map(
        (el) => (el as HTMLElement).innerText
      ),
    role
  )
}

async function startPsk(page: Page) {
  const startBtn = page.locator('[data-testid="vpn-start-daemon"]')
  await expect(startBtn).toBeVisible({ timeout: 15_000 })
  await expect(startBtn).toBeEnabled({ timeout: 30_000 })
  await startBtn.click()
}

async function startCert(page: Page) {
  await page.locator('[data-testid="vpn-gen-certs"]').click()
  await page.waitForFunction(
    () => !document.querySelector<HTMLButtonElement>('[data-testid="vpn-start-daemon"]')?.disabled,
    undefined,
    { timeout: 300_000 }
  )
  await page.locator('[data-testid="vpn-start-daemon"]').click()
}

function verifiedBy(lines: string[], scheme: string): string[] {
  const re = new RegExp(`authentication of '([^']+)' with ${scheme} successful`)
  return lines.filter((l) => !/\(myself\)/.test(l)).flatMap((l) => re.exec(l)?.slice(1) ?? [])
}

test.describe('VPN workshop extras on the real engine', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Requires Chromium')

  test('PPK: both peers log that the PPK was used, with the notifies', async ({ page }) => {
    test.setTimeout(240_000)
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-required"]').check()
    await page.locator('[data-testid="vpn-ppk-id"]').fill('workshop-ppk-7')
    await startPsk(page)
    await expect(page.locator('[data-testid="vpn-status-button"]')).toHaveText(
      /Tunnel Established/i,
      { timeout: 120_000 }
    )
    for (const role of ['initiator', 'responder'] as Role[]) {
      await expect(page.locator(`[data-testid="vpn-proof-ppk-${role}"]`)).toHaveAttribute(
        'data-state',
        'ok',
        { timeout: 30_000 }
      )
      const lines = await peerLines(page, role)
      expect(lines.some((l) => /using PPK for PPK_ID 'workshop-ppk-7'/.test(l))).toBe(true)
      expect(lines.some((l) => /IKE_SA_INIT (request|response) 0 \[.*N\(USE_PPK\)/.test(l))).toBe(
        true
      )
      expect(lines.some((l) => /IKE_AUTH (request|response) 1 \[.*N\(PPK_ID\)/.test(l))).toBe(true)
      expect(lines.some((l) => /established between/.test(l))).toBe(true)
    }
  })

  test('PPK: different PPK values are refused with the daemon’s own reason', async ({ page }) => {
    test.setTimeout(240_000)
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-required"]').check()
    await page.locator('[data-testid="vpn-ppk-client"]').fill('pq-secret-AAAAAAAAAAAAAAAAAA')
    await page.locator('[data-testid="vpn-ppk-server"]').fill('pq-secret-BBBBBBBBBBBBBBBBBB')
    await startPsk(page)
    const refusal = page.locator('[data-testid="vpn-proof-refusal"]')
    await expect(refusal).toBeVisible({ timeout: 90_000 })
    await expect(refusal).toContainText('MAC mismatched')
    // The PPK was loaded on both peers before the AUTH check failed: no PPK row may be green.
    for (const role of ['initiator', 'responder'] as Role[]) {
      await expect(page.locator(`[data-testid="vpn-proof-ppk-${role}"]`)).toHaveAttribute(
        'data-state',
        'bad'
      )
    }
    await expect(page.locator('[data-testid="vpn-proof-ppk-responder"]')).toContainText(
      'before the exchange was refused'
    )
    await expect(page.locator('[data-state="ok"]')).toHaveCount(0)
    // The responder is the daemon that could not verify the AUTH payload.
    const responder = (await peerLines(page, 'responder')).join('\n')
    expect(responder).toMatch(/tried 1 shared key .* but MAC mismatched/)
    expect(responder).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
    const initiator = (await peerLines(page, 'initiator')).join('\n')
    expect(initiator).toContain('received AUTHENTICATION_FAILED notify error')
    expect(initiator).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
    await expect(page.locator('[data-testid="vpn-status-button"]')).not.toHaveText(
      /Tunnel Established/i
    )
  })

  test('PPK: required but one peer has none is refused as a PPK policy mismatch', async ({
    page,
  }) => {
    test.setTimeout(240_000)
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-required"]').check()
    await page.locator('[data-testid="vpn-ppk-client"]').fill('')
    await startPsk(page)
    const refusal = page.locator('[data-testid="vpn-proof-refusal"]')
    await expect(refusal).toBeVisible({ timeout: 90_000 })
    await expect(refusal).toContainText('PPK policy mismatch')
    const responder = (await peerLines(page, 'responder')).join('\n')
    expect(responder).toContain("selected peer config 'wasm' unacceptable: PPK policy mismatch")
    // The initiator had no PPK, so it never sent N(USE_PPK).
    const initiator = (await peerLines(page, 'initiator')).join('\n')
    expect(initiator).not.toMatch(/IKE_SA_INIT request 0 \[.*N\(USE_PPK\)/)
    expect(initiator).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
  })

  test('PPK: required but the SERVER has no value is refused by the peer that holds the PPK', async ({
    page,
  }) => {
    test.setTimeout(240_000)
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-required"]').check()
    await page.locator('[data-testid="vpn-ppk-server"]').fill('')
    await startPsk(page)
    const refusal = page.locator('[data-testid="vpn-proof-refusal"]')
    await expect(refusal).toBeVisible({ timeout: 90_000 })
    await expect(refusal).toContainText('PPK required but peer does not support PPK')
    expect((await peerLines(page, 'initiator')).join('\n')).toContain(
      'PPK required but peer does not support PPK'
    )
    const all = [
      ...(await peerLines(page, 'initiator')),
      ...(await peerLines(page, 'responder')),
    ].join('\n')
    expect(all).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
    await expect(page.locator('[data-state="ok"]')).toHaveCount(0)
  })

  test('The page-side algorithm matrix is disabled, with a reason, for SLH-DSA and composite', async ({
    page,
  }) => {
    await open(page, 'vpnMode=classical&vpnAuth=dual')
    for (const alg of [/SLH-DSA/, /Composite ML-DSA/]) {
      await pick(page, 'Client authentication key type', alg)
      await page.getByRole('tab', { name: 'Config' }).click()
      await expect(page.locator('[data-testid="vpn-benchmark-blocked"]')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Run algorithm matrix' })).toBeDisabled()
      await page.getByRole('tab', { name: 'Form' }).click()
    }
    await pick(page, 'Client authentication key type', /ML-DSA \(PQC\)/)
    await page.getByRole('tab', { name: 'Config' }).click()
    await expect(page.locator('[data-testid="vpn-benchmark-blocked"]')).toHaveCount(0)
  })

  test('PPK: required with no value on either peer cannot be started', async ({ page }) => {
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-required"]').check()
    await page.locator('[data-testid="vpn-ppk-client"]').fill('')
    await page.locator('[data-testid="vpn-ppk-server"]').fill('')
    await expect(page.locator('[data-testid="vpn-ppk-nothing"]')).toBeVisible()
    await expect(page.locator('[data-testid="vpn-start-daemon"]')).toBeDisabled()
  })

  test('PPK proof belongs to the current run: a later run without PPK shows none', async ({
    page,
  }) => {
    test.setTimeout(300_000)
    await open(page, 'vpnMode=classical&vpnAuth=psk')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await startPsk(page)
    await expect(page.locator('[data-testid="vpn-proof-ppk-responder"]')).toHaveAttribute(
      'data-state',
      'ok',
      { timeout: 120_000 }
    )
    await expect(page.locator('[data-testid="vpn-proof-ppk-initiator"]')).toHaveAttribute(
      'data-state',
      'ok'
    )
    // Start over, switch the PPK off and run again.
    await page
      .getByRole('button', { name: /start over/i })
      .first()
      .click()
    await page.locator('[data-testid="vpn-ppk-enable"]').uncheck()
    await startPsk(page)
    await expect(page.locator('[data-testid="vpn-status-button"]')).toHaveText(
      /Tunnel Established/i,
      { timeout: 120_000 }
    )
    await expect(page.locator('[data-testid="vpn-proof-ppk"]')).toHaveCount(0)
    const all = [
      ...(await peerLines(page, 'initiator')),
      ...(await peerLines(page, 'responder')),
    ].join('\n')
    expect(all).not.toContain('using PPK')
  })

  test('ML-DSA-87 certificates (large signatures) complete the handshake', async ({ page }) => {
    test.setTimeout(300_000)
    await open(page, 'vpnMode=hybrid&vpnAuth=dual')
    await pick(page, 'Client ML-DSA parameter set', 'ML-DSA-87')
    await page
      .getByRole('tab', { name: /Server Token/i })
      .first()
      .click()
    await pick(page, 'Server ML-DSA parameter set', 'ML-DSA-87')
    await startCert(page)
    await page.locator('text=/state change.*ESTABLISHED/').first().waitFor({ timeout: 120_000 })
    await expect
      .poll(async () => (await peerLines(page, 'initiator')).join('\n'), { timeout: 60_000 })
      .toMatch(/authentication of '[^']+' with ML_DSA_87 successful/)
    const init = await peerLines(page, 'initiator')
    const resp = await peerLines(page, 'responder')
    // Each daemon verified the OTHER peer's ML-DSA-87 signature; the two identities differ.
    const byInit = verifiedBy(init, 'ML_DSA_87')
    const byResp = verifiedBy(resp, 'ML_DSA_87')
    expect(byInit).toHaveLength(1)
    expect(byResp).toHaveLength(1)
    expect(byInit[0]).not.toBe(byResp[0])
    const all = [...init, ...resp].join('\n')
    expect(all).not.toContain('exceeds the maximum packet size')
    expect(all).not.toContain('signature validation failed')
  })

  for (const [bits, sigBytes] of [
    [128, 7856],
    [192, 16224],
    [256, 29792],
  ] as const) {
    test(`SLH-DSA-SHA2-${bits}s certificates complete the handshake on both peers`, async ({
      page,
    }) => {
      test.setTimeout(900_000)
      await open(page, 'vpnMode=classical&vpnAuth=dual')
      await pick(page, 'Client authentication key type', /SLH-DSA/)
      await pick(page, 'Client SLH-DSA parameter set', new RegExp(`SLH-DSA-SHA2-${bits}s`))
      await page
        .getByRole('tab', { name: /Server Token/i })
        .first()
        .click()
      await pick(page, 'Server authentication key type', /SLH-DSA/)
      await pick(page, 'Server SLH-DSA parameter set', new RegExp(`SLH-DSA-SHA2-${bits}s`))
      await startCert(page)
      // The signing line is logged before the handshake; large signatures then fill the
      // 500-line log window, so read it as soon as it appears.
      await expect
        .poll(async () => page.evaluate(() => document.body.innerText), { timeout: 600_000 })
        .toContain(
          `SLH-DSA-SHA2-${bits}s: certificate signed in the token, signature ${sigBytes} B`
        )
      await page.locator('text=/state change.*ESTABLISHED/').first().waitFor({ timeout: 600_000 })
      const method = `SLH_DSA_SHA2_${bits}S`
      await expect
        .poll(async () => (await peerLines(page, 'initiator')).join('\n'), { timeout: 300_000 })
        .toMatch(new RegExp(`authentication of '[^']+' with ${method} successful`))
      const init = await peerLines(page, 'initiator')
      const resp = await peerLines(page, 'responder')
      expect(verifiedBy(init, method)).toHaveLength(1)
      expect(verifiedBy(resp, method)).toHaveLength(1)
      expect([...init, ...resp].join('\n')).not.toContain('exceeds the maximum packet size')
    })
  }

  test('Rekey: both peers log the CHILD_SA and IKE_SA rekey (hybrid)', async ({ page }) => {
    test.setTimeout(240_000)
    await open(page, 'vpnMode=hybrid&vpnAuth=psk')
    await page.locator('[data-testid="vpn-rekey-enable"]').check()
    await page.locator('[data-testid="vpn-rekey-secs"]').fill('3')
    await startPsk(page)
    await expect(page.locator('[data-testid="vpn-status-button"]')).toHaveText(
      /Tunnel Established/i,
      { timeout: 120_000 }
    )
    for (const role of ['initiator', 'responder'] as Role[]) {
      await expect(page.locator(`[data-testid="vpn-proof-rekey-child-${role}"]`)).toHaveAttribute(
        'data-state',
        'ok',
        { timeout: 60_000 }
      )
      await expect(page.locator(`[data-testid="vpn-proof-rekey-ike-${role}"]`)).toHaveAttribute(
        'data-state',
        'ok',
        { timeout: 60_000 }
      )
      const lines = (await peerLines(page, role)).join('\n')
      expect(lines).toMatch(/rekeyed CHILD_SA \S+\{1\} with SPIs \S+ \S+ with \S+\{2\} with SPIs/)
      expect(lines).toMatch(/IKE_SA \S+\[2\] rekeyed between/)
      // Hybrid: the IKE_SA rekey carried the additional key exchange.
      expect(lines).toMatch(/IKE_FOLLOWUP_KE (request|response)/)
    }
  })

  for (const [label, method, timeout] of [
    ['ML-DSA-65 + ECDSA P-256', 'MLDSA65_ECDSA_P256', 300_000],
    ['ML-DSA-65 + Ed25519', 'MLDSA65_ED25519', 300_000],
    ['ML-DSA-87 + RSA-4096 PSS', 'MLDSA87_RSA4096_PSS', 600_000],
  ] as const) {
    test(`Composite ${label}: both peers verify each other's composite signature`, async ({
      page,
    }) => {
      test.setTimeout(timeout)
      await open(page, 'vpnMode=classical&vpnAuth=dual')
      await pick(page, 'Client authentication key type', /Composite ML-DSA/)
      await pick(page, 'Client composite ML-DSA variant', label)
      // The label must say this is not standardised for IKEv2.
      await expect(page.locator('[data-testid="vpn-client-composite-note"]')).toContainText(
        'not yet standardised'
      )
      await startCert(page)
      await page
        .locator('text=/state change.*ESTABLISHED/')
        .first()
        .waitFor({ timeout: timeout - 60_000 })
      await expect
        .poll(async () => (await peerLines(page, 'initiator')).join('\n'), { timeout: 90_000 })
        .toMatch(new RegExp(`authentication of '[^']+' with ${method} successful`))
      const init = await peerLines(page, 'initiator')
      const resp = await peerLines(page, 'responder')
      const byInit = verifiedBy(init, method)
      const byResp = verifiedBy(resp, method)
      expect(byInit).toHaveLength(1)
      expect(byResp).toHaveLength(1)
      // Composite certificates have no SubjectKeyIdentifier: peers are named by key fingerprint.
      expect(byInit[0]).toMatch(/^([0-9a-f]{2}:){19}[0-9a-f]{2}$/)
      expect(byInit[0]).not.toBe(byResp[0])
      // What each daemon verified is the OTHER daemon's own signing identity.
      const myself = (lines: string[]) =>
        lines.map((l) => /authentication of '([^']+)' \(myself\) with/.exec(l)?.[1]).find(Boolean)
      expect(byInit[0]).toBe(myself(resp))
      expect(byResp[0]).toBe(myself(init))
    })
  }

  test('Composite: a peer given the wrong certificate refuses with the daemon’s reason', async ({
    page,
  }) => {
    test.setTimeout(300_000)
    await open(page, 'vpnMode=classical&vpnAuth=dual')
    await pick(page, 'Client authentication key type', /Composite ML-DSA/)
    await page.locator('[data-testid="vpn-composite-wrong-cert"]').check()
    await startCert(page)
    const refusal = page.locator('[data-testid="vpn-proof-refusal"]')
    await expect(refusal).toBeVisible({ timeout: 120_000 })
    await expect(refusal).toContainText('no trusted MLDSA65_ECDSA_P256 public key found')
    const resp = (await peerLines(page, 'responder')).join('\n')
    expect(resp).toMatch(/no trusted MLDSA65_ECDSA_P256 public key found for '([0-9a-f]{2}:){19}/)
    expect(resp).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
    const init = (await peerLines(page, 'initiator')).join('\n')
    expect(init).toContain('received AUTHENTICATION_FAILED notify error')
    expect(init).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
  })

  test('Composite: the initiator given the wrong responder certificate shows the refusal', async ({
    page,
  }) => {
    test.setTimeout(300_000)
    await open(page, 'vpnMode=classical&vpnAuth=dual')
    await pick(page, 'Client authentication key type', /Composite ML-DSA/)
    await page.locator('[data-testid="vpn-composite-wrong-resp-cert"]').check()
    await startCert(page)
    const refusal = page.locator('[data-testid="vpn-proof-refusal"]')
    await expect(refusal).toBeVisible({ timeout: 120_000 })
    await expect(refusal).toContainText('Initiator logged')
    await expect(refusal).toContainText('no trusted MLDSA65_ECDSA_P256 public key found')
    const init = (await peerLines(page, 'initiator')).join('\n')
    expect(init).toMatch(/no trusted MLDSA65_ECDSA_P256 public key found for '([0-9a-f]{2}:){19}/)
    expect(init).not.toMatch(/IKE_SA \S+\[\d+\] established between/)
    // The responder accepted the initiator's signature: it verified it, whether or not it already
    // logged ESTABLISHED. The banner must show either way.
    const resp = (await peerLines(page, 'responder')).join('\n')
    expect(resp).toMatch(/authentication of '[^']+' with MLDSA65_ECDSA_P256 successful/)
    // The ordering the banner must survive: the responder is already established.
    expect(resp).toMatch(/IKE_SA \S+\[\d+\] established between/)
  })
})

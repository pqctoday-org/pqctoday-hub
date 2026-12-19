// SPDX-License-Identifier: AGPL-3.0-only
//
// vpn-cert-auth-handshake.spec.ts — certificate authentication in the VPN
// simulator completes for RSA on both peers and for a mixed RSA / ML-DSA pair.
//
// Keys and certificates are made in each daemon worker's own token, which is
// where charon looks for the private key at IKE_AUTH. Each test asserts the
// tunnel is established and reads the signature schemes from charon's log.
//
// Requires Chromium (SharedArrayBuffer + COOP/COEP from the Vite dev server).

import { test, expect, type Page } from '@playwright/test'

const BASE = '/playground/vpn-sim'

async function open(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
  await page.goto(`${BASE}?vpnMode=hybrid&vpnAuth=dual`, {
    waitUntil: 'networkidle',
    timeout: 30_000,
  })
}

async function pick(page: Page, trigger: string, option: string) {
  const t = page.getByRole('button', { name: trigger })
  await t.waitFor({ state: 'visible', timeout: 15_000 })
  await t.click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

// Lines where one peer VERIFIED the other's signature. charon also logs its own
// signing as "authentication of '<id>' (myself) with ..."; those are excluded.
function verified(log: string, scheme: string): Set<string> {
  const re = new RegExp(`authentication of '([^']+)' with ${scheme} successful`, 'g')
  return new Set([...log.matchAll(re)].map((m) => m[1]))
}

async function runHandshake(page: Page, lastVerification: RegExp): Promise<string> {
  await page.locator('[data-testid="vpn-gen-certs"]').click()
  // RSA key generation in WASM is slow; wait for the start button to enable.
  await page.waitForFunction(
    () => !document.querySelector<HTMLButtonElement>('[data-testid="vpn-start-daemon"]')?.disabled,
    undefined,
    { timeout: 300_000 }
  )
  await page.locator('[data-testid="vpn-start-daemon"]').click()
  // The initiator verifies the responder last; wait for that line, not only
  // for the responder's own ESTABLISHED state.
  await page.locator('text=/state change.*ESTABLISHED/').first().waitFor({ timeout: 120_000 })
  await page.getByText(lastVerification).first().waitFor({ timeout: 60_000 })
  return page.evaluate(() => document.body.innerText)
}

test.describe('VPN certificate authentication', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Requires Chromium')

  test('RSA on both peers establishes the tunnel with RSA signatures', async ({ page }) => {
    test.setTimeout(600_000)
    await open(page)
    await pick(page, 'Client authentication key type', 'RSA (Classical)')
    // A non-default size on one peer proves the size choice reaches key generation.
    await pick(page, 'Client RSA key size', 'RSA-2048')
    await page
      .getByRole('tab', { name: /Server Token/i })
      .first()
      .click()
    await pick(page, 'Server authentication key type', 'RSA (Classical)')
    const log = await runHandshake(page, /' with RSA_EMSA_PKCS1_SHA2_256 successful/)
    // Each peer verified the other: two distinct identities.
    expect(log).toContain('RSA-2048 (initiator) and RSA-3072 (responder) certs provisioned')
    expect(verified(log, 'RSA_EMSA_PKCS1_SHA2_256').size).toBe(2)
    expect(log).not.toContain('no private key found')
    expect(log).not.toContain('signature validation failed')
  })

  test('RSA client and ML-DSA server establishes the tunnel with one signature of each', async ({
    page,
  }) => {
    test.setTimeout(600_000)
    await open(page)
    await pick(page, 'Client authentication key type', 'RSA (Classical)')
    const log = await runHandshake(page, /' with ML_DSA_65 successful/)
    // The client (initiator) holds the RSA key and the server the ML-DSA key.
    expect(log).toContain('RSA-3072 (initiator) and ML-DSA-65 (responder) certs provisioned')
    const rsaPeers = verified(log, 'RSA_EMSA_PKCS1_SHA2_256')
    const mldsaPeers = verified(log, 'ML_DSA_65')
    expect(rsaPeers.size).toBe(1)
    expect(mldsaPeers.size).toBe(1)
    expect([...rsaPeers][0]).not.toBe([...mldsaPeers][0])
    expect(log).not.toContain('no private key found')
    expect(log).not.toContain('signature validation failed')
  })
})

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

async function runHandshake(page: Page): Promise<string> {
  await page.locator('[data-testid="vpn-gen-certs"]').click()
  // RSA key generation in WASM is slow; wait for the start button to enable.
  await page.waitForFunction(
    () => !document.querySelector<HTMLButtonElement>('[data-testid="vpn-start-daemon"]')?.disabled,
    undefined,
    { timeout: 300_000 }
  )
  await page.locator('[data-testid="vpn-start-daemon"]').click()
  await page.locator('text=/state change.*ESTABLISHED/').first().waitFor({ timeout: 120_000 })
  return page.evaluate(() => document.body.innerText)
}

test.describe('VPN certificate authentication', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Requires Chromium')

  test('RSA on both peers establishes the tunnel with RSA signatures', async ({ page }) => {
    test.setTimeout(600_000)
    await open(page)
    await pick(page, 'Client authentication key type', 'RSA (Classical)')
    await page
      .getByRole('tab', { name: /Server Token/i })
      .first()
      .click()
    await pick(page, 'Server authentication key type', 'RSA (Classical)')
    const log = await runHandshake(page)
    // One line per peer; the log is shown in more than one place, so count distinct peers.
    const peers = new Set(
      [...log.matchAll(/authentication of '([^']+)' with RSA_EMSA_PKCS1_SHA2_256 successful/g)].map(
        (m) => m[1]
      )
    )
    expect(peers.size).toBe(2)
    expect(log).not.toContain('no private key found')
  })

  test('RSA client and ML-DSA server establishes the tunnel with one signature of each', async ({
    page,
  }) => {
    test.setTimeout(600_000)
    await open(page)
    await pick(page, 'Client authentication key type', 'RSA (Classical)')
    const log = await runHandshake(page)
    expect(log).toMatch(/with RSA_EMSA_PKCS1_SHA2_256 successful/)
    expect(log).toMatch(/with ML_DSA_65 successful/)
    expect(log).not.toContain('no private key found')
  })
})

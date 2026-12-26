// SPDX-License-Identifier: AGPL-3.0-only
//
// vpn-presets-sessions.spec.ts — real two-daemon runs of the VPN workshop's option sets, and the two
// things a learner keeps from a run: the saved session and the downloaded configuration.
//
// Requires Chromium (SharedArrayBuffer + COOP/COEP from the Vite dev server).

import { readFileSync } from 'node:fs'
import JSZip from 'jszip'
import { test, expect, type Page } from '@playwright/test'

type Role = 'initiator' | 'responder'

async function open(page: Page, path: string) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
  await page.goto(path, { waitUntil: 'networkidle', timeout: 30_000 })
}

async function peerLog(page: Page, role: Role): Promise<string> {
  return page.evaluate(
    (r) =>
      Array.from(document.querySelectorAll(`[data-role="${r}"]`))
        .map((el) => (el as HTMLElement).innerText)
        .join('\n'),
    role
  )
}

async function certRun(page: Page) {
  await page.locator('[data-testid="vpn-gen-certs"]').click()
  const start = page.locator('[data-testid="vpn-start-daemon"]')
  await expect(start).toBeEnabled({ timeout: 300_000 })
  await start.click()
  await expect(page.locator('[data-testid="vpn-status-button"]')).toHaveText(
    /Tunnel Established/i,
    { timeout: 120_000 }
  )
}

test.describe('VPN workshop option sets, sessions and download', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Requires Chromium')

  test('CNSA 2.0: both daemons negotiate the IKE set and verify ML-DSA-87', async ({ page }) => {
    test.setTimeout(480_000)
    await open(page, '/playground/vpn-sim?vpnPreset=cnsa2')
    const checks = page.locator('[data-testid="vpn-cnsa-checks"]')
    // Seven choices match the profile (the optional pre-shared key line only shows when a key is
    // used); the certificate profile is the one line the workshop does not show.
    const matched = checks.locator('[data-state="match"]')
    await expect(matched).toHaveCount(7)
    await expect(matched.locator('span.text-foreground')).toHaveText([
      'IKE encryption',
      'IKE key derivation',
      'First key exchange (IKE_SA_INIT)',
      'Additional key exchange (IKE_INTERMEDIATE)',
      'IKEv2 fragmentation',
      'Authentication, both peers',
      'IPsec (ESP) encryption',
    ])
    await expect(checks.locator('[data-state="differs"]')).toHaveCount(0)
    await expect(checks.locator('[data-state="not-shown"]')).toHaveText(/Certificates/)
    await certRun(page)
    for (const role of ['initiator', 'responder'] as Role[]) {
      const log = await peerLog(page, role)
      expect(log).toContain(
        'selected proposal: IKE:AES_GCM_16_256/PRF_HMAC_SHA2_384/ECP_384/KE1_ML_KEM_1024'
      )
      // The engine's default, and the page says so (ESP_PROPOSAL in vpn/ikeSuite.ts).
      expect(log).toContain('selected proposal: ESP:AES_GCM_16_256/NO_EXT_SEQ')
      expect(log).not.toContain('selected proposal: ESP:AES_CBC')
      expect(log).toMatch(/authentication of '[^']+' with ML_DSA_87 successful/)
    }
  })

  test('a saved session comes back with its certificate, PPK and rekey choices', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await open(page, '/playground/vpn-sim?vpnMode=hybrid&vpnPreset=composite')
    await page.locator('[data-testid="vpn-ppk-enable"]').check()
    await page.locator('[data-testid="vpn-ppk-id"]').fill('kept-ppk')
    await page.locator('[data-testid="vpn-rekey-enable"]').check()
    await page.getByRole('tab', { name: 'Config' }).click()
    await page.getByRole('button', { name: 'Save session' }).click()
    // The save finishes in the background: leave the page only once the entry is stored.
    await expect(async () => {
      await page.getByRole('button', { name: 'History', exact: true }).click()
      await expect(page.getByRole('button', { name: 'Load', exact: true })).toBeVisible({
        timeout: 1_000,
      })
    }).toPass({ timeout: 20_000 })

    await open(page, '/playground/vpn-sim')
    await expect(page.locator('[data-testid="vpn-ppk-enable"]')).not.toBeChecked()
    await page.getByRole('tab', { name: 'Config' }).click()
    await page.getByRole('button', { name: 'History', exact: true }).click()
    await page.getByRole('button', { name: 'Load', exact: true }).first().click()
    await expect(page.locator('[data-testid="vpn-ppk-enable"]')).toBeChecked()
    await expect(page.locator('[data-testid="vpn-ppk-id"]')).toHaveValue('kept-ppk')
    await expect(page.locator('[data-testid="vpn-rekey-enable"]')).toBeChecked()
    await expect(page.getByText('Composite ML-DSA-65 + ECDSA P-256').first()).toBeVisible()
  })

  test('the downloaded configuration carries the PPK and the rekey choice', async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, '/playground/vpn-sim?vpnMode=classical&vpnPreset=ppk')
    const secret = await page.locator('[data-testid="vpn-ppk-client"]').inputValue()
    expect(secret).toMatch(/^[0-9a-f]{64}$/)
    await page.locator('[data-testid="vpn-rekey-enable"]').check()
    await page.getByRole('tab', { name: 'Config' }).click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Download config bundle/ }).click(),
    ])
    const zip = await JSZip.loadAsync(readFileSync(await download.path()))
    const conf = await zip.file('initiator/swanctl.conf')!.async('string')
    expect(conf).toContain('ppk_required = yes')
    expect(conf).toContain(secret)
    expect(conf).toContain('rekey_time')
  })

  test('a lesson exercise opens the workshop with its options set', async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, '/learn/vpn-pqc?tab=exercises')
    const title = page.getByText('9. Rekey a Running Hybrid Tunnel')
    await expect(title).toBeVisible({ timeout: 30_000 })
    await title.locator('xpath=following::button[1]').click()
    await expect(page.locator('[data-testid="vpn-rekey-enable"]')).toBeChecked({ timeout: 30_000 })
  })
})

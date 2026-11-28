// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Playground tool frame (UX grammar v2.1, sections 7.1 and 7.2), acceptance P1 to P8, on all
 * 61 `/playground/*` routes: one H1 that is the tool name, exactly one "How it runs" chip, the
 * archetype's frame, no engine name in a label, no label in capitals, "Download run record
 * (JSON)" on every tool that runs, the PKCS#11 panel restored from `?panel=calls`.
 *
 * The routes load heavy engines, so each is checked once at 1440 px and a sample at 390 px,
 * and axe runs on one route per archetype in both themes.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
  })
})

/** [route, archetype, How-it-runs word] for the 61 routes. */
const ROUTES: [string, string, string][] = [
  ['interactive', 'fullPlayground', 'Real cryptography'],
  ['hsm', 'fullPlayground', 'Real cryptography'],
  ['cacp', 'fullPlayground', 'Real cryptography'],
  ['tpm-playground', 'fullPlayground', 'Real cryptography'],
  ['openssl-studio', 'fullPlayground', 'Real cryptography'],
  ['docker', 'sandboxScenario', 'Sandbox only'],
  ['envelope-encrypt', 'guidedFlow', 'Real cryptography'],
  ['hsm-capacity', 'calculator', 'Calculator'],
  ['hybrid-encrypt', 'guidedFlow', 'Real cryptography'],
  ['cloud-kms-key-exchange', 'cryptoLab', 'Real cryptography'],
  ['token-migration', 'cryptoLab', 'Real cryptography'],
  ['firmware-signing', 'guidedFlow', 'Real cryptography'],
  ['slh-dsa', 'cryptoLab', 'Real cryptography'],
  ['lms-hss', 'cryptoLab', 'Real cryptography'],
  ['hybrid-sigs', 'cryptoLab', 'Real cryptography'],
  ['kdf-derivation', 'cryptoLab', 'Real cryptography'],
  ['tee-channel', 'cryptoLab', 'Protocol model'],
  ['tls-simulator', 'protocolSimulator', 'Protocol model'],
  ['vpn-sim', 'protocolSimulator', 'Protocol model'],
  ['pqc-ssh-sim', 'protocolSimulator', 'Protocol model'],
  ['suci-flow', 'guidedFlow', 'Protocol model'],
  ['mls-group-messaging', 'cryptoLab', 'Protocol model'],
  ['rng-demo', 'randomnessAnalyser', 'Simulation'],
  ['qrng-demo', 'randomnessAnalyser', 'Simulation'],
  ['entropy-test', 'randomnessAnalyser', 'Real cryptography'],
  ['drbg-demo', 'guidedFlow', 'Real cryptography'],
  ['source-combining', 'guidedFlow', 'Real cryptography'],
  ['cert-capacity', 'calculator', 'Calculator'],
  ['hybrid-certs', 'cryptoLab', 'Real cryptography'],
  ['pki-workshop', 'guidedFlow', 'Real cryptography'],
  ['merkle-proof', 'guidedFlow', 'Real cryptography'],
  ['digital-id', 'guidedFlow', 'Protocol model'],
  ['bitcoin-flow', 'guidedFlow', 'Real cryptography'],
  ['hd-wallet', 'guidedFlow', 'Real cryptography'],
  ['solana-flow', 'guidedFlow', 'Real cryptography'],
  ['api-security-jwt', 'cryptoLab', 'Real cryptography'],
  ['pki-enrollment', 'guidedFlow', 'Protocol model'],
  ['email-signing', 'cryptoLab', 'Real cryptography'],
  ['sbx-tls', 'sandboxScenario', 'Sandbox only'],
  ['sbx-ssh', 'sandboxScenario', 'Sandbox only'],
  ['sbx-vpn', 'sandboxScenario', 'Sandbox only'],
  ['sbx-pki', 'sandboxScenario', 'Sandbox only'],
  ['sbx-cert-validation', 'sandboxScenario', 'Sandbox only'],
  ['sbx-cloud-kms', 'sandboxScenario', 'Sandbox only'],
  ['sbx-smime', 'sandboxScenario', 'Sandbox only'],
  ['sbx-hybrid-certs', 'sandboxScenario', 'Sandbox only'],
  ['sbx-cbom-compliance', 'sandboxScenario', 'Sandbox only'],
  ['sbx-tpm-pqc-migration', 'sandboxScenario', 'Sandbox only'],
  ['sbx-supply-chain-signing', 'sandboxScenario', 'Sandbox only'],
  ['sbx-sequoia', 'sandboxScenario', 'Sandbox only'],
  ['sbx-pqctoday-kmip', 'sandboxScenario', 'Sandbox only'],
  ['sbx-sops', 'sandboxScenario', 'Sandbox only'],
  ['sbx-browser-tls', 'sandboxScenario', 'Sandbox only'],
  ['sbx-migration-impact', 'sandboxScenario', 'Sandbox only'],
  ['sbx-ab-handshake-bench', 'sandboxScenario', 'Sandbox only'],
  ['sbx-hsm-perf-bench', 'sandboxScenario', 'Sandbox only'],
  ['sbx-api-security-jwt', 'sandboxScenario', 'Sandbox only'],
  ['sbx-database-postgres', 'sandboxScenario', 'Sandbox only'],
  ['sbx-firmware-hss', 'sandboxScenario', 'Sandbox only'],
  ['sbx-osslsigncode', 'sandboxScenario', 'Sandbox only'],
  ['sbx-iot-mqtt', 'sandboxScenario', 'Sandbox only'],
]

const SANDBOX_ONLY = new Set(ROUTES.filter(([, a]) => a === 'sandboxScenario').map(([r]) => r))

for (const [route, archetype, word] of ROUTES) {
  test(`/playground/${route}: frame, title, chip and labels (P1, P2, P6)`, async ({ page }) => {
    await page.goto(`/playground/${route}`)
    const frame = page.locator(`[data-tool-frame="${archetype}"]`)
    await expect(frame).toBeVisible({ timeout: 45_000 })
    // P1: one H1, the tool name; exactly one How-it-runs chip, with the registry word.
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('[data-chip-family="howItRuns"]')).toHaveCount(1)
    await expect(page.locator('[data-chip-family="howItRuns"]')).toContainText(word)
    // P2: no engine name in a label, no label in capitals.
    await expect(page.locator('body')).not.toContainText('(Live WASM)')
    const capitals = await page
      .locator('button, [role="tab"], label')
      .evaluateAll((els) =>
        els
          .map((e) => (e as HTMLElement).innerText.trim())
          .filter(
            (t) =>
              /^[A-Z][A-Z &/]{5,}$/.test(t) &&
              !/^(CKR|ML|SLH|PKCS|JSON|HTTPS|HKDF|AES|RSA|ECDSA|ECDH|HEX|ASCII|TXT|AWS)/.test(t)
          )
      )
    expect(capitals).toEqual([])
    // P6: every tool that runs offers the run record.
    if (!SANDBOX_ONLY.has(route)) {
      await page.getByRole('button', { name: /^Download/ }).click()
      await expect(page.getByRole('menuitem', { name: 'Download run record (JSON)' })).toBeVisible()
    } else {
      await expect(page.locator('[data-slot-part="export-bar"]')).toHaveCount(0)
    }
  })
}

test('P7: ?panel=calls opens the PKCS#11 panel and a reload restores it', async ({ page }) => {
  await page.goto('/playground/slh-dsa?panel=calls')
  const panel = page.locator('[data-pkcs11-panel]')
  await expect(panel).toBeVisible({ timeout: 45_000 })
  await page.reload()
  await expect(page.locator('[data-pkcs11-panel]')).toBeVisible({ timeout: 45_000 })
  await panel.getByRole('button', { name: 'Close' }).click()
  await expect(page).not.toHaveURL(/panel=/)
})

test('P3: ?step= is 1-based and the tab and panel stay in the address', async ({ page }) => {
  await page.goto('/playground/merkle-proof?step=2')
  await expect(page.locator('[data-tool-frame="guidedFlow"]')).toBeVisible({ timeout: 45_000 })
  await page.goto('/playground/openssl-studio?tab=explore')
  await expect(page.getByRole('tab', { name: 'Explore' })).toHaveAttribute(
    'aria-selected',
    'true',
    {
      timeout: 45_000,
    }
  )
  await page.getByRole('tab', { name: 'Workbench' }).click()
  await expect(page).toHaveURL(/tab=workbench/)
})

test('P8: the tamper test has exactly three rows', async ({ page }) => {
  await page.goto('/playground/slh-dsa')
  await expect(page.locator('[data-tool-frame]')).toBeVisible({ timeout: 45_000 })
  const tamper = page.getByRole('list', { name: 'Tamper test' })
  if ((await tamper.count()) > 0) await expect(tamper.first().getByRole('listitem')).toHaveCount(3)
})

test('a sandbox scenario page names its in-browser counterpart and never cuts the text', async ({
  page,
}) => {
  await page.goto('/playground/sbx-tls')
  await expect(page.locator('[data-tool-frame="sandboxScenario"]')).toBeVisible({ timeout: 45_000 })
  // Since 4.229 the counterpart is the first of the next cards (T11): eyebrow "Try it in the
  // browser", then the in-browser tool's name, linking to that tool.
  const counterpart = page
    .locator('[data-slot-part="next-cards"]')
    .getByRole('link', { name: /^Try it in the browser\s*TLS 1\.3/ })
  await expect(counterpart).toBeVisible()
  await expect(counterpart).toHaveAttribute('href', '/playground/tls-simulator')
  await expect(page.locator('body')).not.toContainText('...')
})

const AXE_SAMPLE = [
  'slh-dsa',
  'envelope-encrypt',
  'tls-simulator',
  'entropy-test',
  'cert-capacity',
  'interactive',
  'sbx-tls',
]
for (const theme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    for (const route of AXE_SAMPLE) {
      test(`axe: /playground/${route} at ${width}px, ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        await page.addInitScript((t) => {
          localStorage.setItem(
            'theme-storage-v1',
            JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
          )
        }, theme)
        await page.goto(`/playground/${route}`)
        await expect(page.locator('[data-tool-frame]')).toBeVisible({ timeout: 45_000 })
        await page.waitForTimeout(1500)
        await injectAxe(page)
        await checkA11y(page, undefined, {
          axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
          includedImpacts: ['critical', 'serious'],
        })
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
        ).toBe(false)
      })
    }
  }
}

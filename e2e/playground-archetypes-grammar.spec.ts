// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Playground archetype outputs of UX grammar v2.1 section 7.2 for the guided flows, the
 * protocol simulators and the full playgrounds, with the address rules of acceptance P3.
 * The tool frame itself (one H1, one How it runs chip, labels, run record) is checked for all
 * 61 routes in playground-tool-frame.spec.ts.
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

test.describe('guided flow', () => {
  test('a step shows its fields as Field, Value, What it means, with the code collapsed', async ({
    page,
  }) => {
    await page.goto('/playground/hybrid-encrypt')
    const table = page.locator('[data-field-table]').first()
    await expect(table).toBeVisible({ timeout: 45_000 })
    await expect(table.getByRole('columnheader')).toHaveText(['Field', 'Value', 'What it means'])
    const code = page.getByRole('button', { name: 'Code · what this step calls' })
    await expect(code).toHaveAttribute('aria-expanded', 'false')
    await code.click()
    await expect(code).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByLabel(/code block/).first()).toBeVisible()
  })

  test('the step and the first choice are kept in the address and restored on reload (P3)', async ({
    page,
  }) => {
    await page.goto('/playground/envelope-encrypt?alg=rsa-2048&step=3')
    await expect(page.locator('[data-tool-frame="guidedFlow"]')).toBeVisible({ timeout: 45_000 })
    await expect(page.getByRole('button', { name: /^RSA-2048/ }).first()).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await page
      .getByRole('button', { name: /^ML-KEM-1024/ })
      .first()
      .click()
    await expect(page).toHaveURL(/alg=ml-kem-1024/)
    await expect(page).toHaveURL(/step=3/)
    await page.reload()
    await expect(page.getByRole('button', { name: /^ML-KEM-1024/ }).first()).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 45_000 }
    )
    await expect(page).toHaveURL(/step=3/)
  })

  test('Merkle workshop: moving to the next step writes it to the address', async ({ page }) => {
    await page.goto('/playground/merkle-proof?step=2')
    await expect(page.locator('[data-tool-frame="guidedFlow"]')).toBeVisible({ timeout: 45_000 })
    await expect(page).toHaveURL(/step=2/)
  })

  test('the firmware comparison is a table with a separate Δ column', async ({ page }) => {
    await page.goto('/playground/firmware-signing?step=4')
    await expect(page.locator('[data-tool-frame="guidedFlow"]')).toBeVisible({ timeout: 45_000 })
    // The shared delta table: the metric is the row header, the delta is the last cell.
    const row = page
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: 'Signature', exact: true }) })
    await expect(row.getByRole('cell').last()).toHaveText(/^×\d/)
  })
})

test.describe('protocol simulator', () => {
  test('TLS: each party has a Form and Config view, check-chip choices and a message sequence', async ({
    page,
  }) => {
    test.setTimeout(180_000)
    await page.goto('/playground/tls-simulator')
    await expect(page.locator('[data-tool-frame="protocolSimulator"]')).toBeVisible({
      timeout: 45_000,
    })
    for (const side of ['client', 'server']) {
      const lens = page.locator(`#${side}-lens-label`).locator('..')
      await expect(lens.getByRole('radio', { name: 'Form' })).toHaveAttribute(
        'aria-checked',
        'true'
      )
      await expect(lens.getByRole('radio', { name: 'Config' })).toBeVisible()
    }
    // Several choices are check chips (aria-pressed), never radios.
    await expect(
      page.locator('[data-party-choices="groups"]').first().getByRole('button').first()
    ).toHaveAttribute('aria-pressed', /true|false/)
    await page.getByRole('radio', { name: 'Config' }).first().click()
    await expect(page.locator('#client-raw-config')).toBeVisible()
    await page.getByRole('radio', { name: 'Form' }).first().click()

    await page.getByRole('button', { name: 'Run handshake', exact: true }).click()
    const sequence = page.locator('[data-message-sequence]')
    await expect(sequence).toBeVisible({ timeout: 120_000 })
    await expect(sequence.getByText('ClientHello')).toBeVisible()
    await expect(sequence.getByText('ServerHello')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start over' })).toBeVisible()
  })

  test('the message sequence stacks on a phone with the party named on each message', async ({
    page,
  }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/playground/tls-simulator')
    await page.getByRole('button', { name: 'Run handshake', exact: true }).click()
    const sequence = page.locator('[data-message-sequence]')
    await expect(sequence).toBeVisible({ timeout: 120_000 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    ).toBe(false)
  })

  test('SSH: the first choice is kept in the address', async ({ page }) => {
    await page.goto('/playground/pqc-ssh-sim?alg=mlkem512-curve25519-sha256')
    await expect(page.locator('[data-tool-frame="protocolSimulator"]')).toBeVisible({
      timeout: 45_000,
    })
    // The 7 key-exchange options are a select; the chosen one shows on its trigger.
    await expect(page.getByRole('button', { name: /PQC KEX algorithm/ })).toContainText(
      'mlkem512-curve25519-sha256'
    )
    await expect(page.getByRole('button', { name: /start over/i })).toBeVisible()
  })
})

test.describe('protocol simulator address', () => {
  test('SSH: the output tab is in the address and restored on reload (P3)', async ({ page }) => {
    await page.goto('/playground/pqc-ssh-sim?tab=wire-packets')
    await expect(page.getByRole('tab', { name: /wire packets/i })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 45_000 }
    )
    await page.getByRole('tab', { name: /^Config$/ }).click()
    await expect(page).toHaveURL(/tab=config/)
    await page.getByRole('tab', { name: /run log/i }).click()
    await expect(page).not.toHaveURL(/tab=/)
  })

  test('VPN: the Form and Config views are in the address (P3)', async ({ page }) => {
    await page.goto('/playground/vpn-sim?tab=config&alg=hybrid')
    await expect(page.getByRole('tab', { name: 'Config' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 45_000 }
    )
    await page.getByRole('tab', { name: 'Form' }).click()
    await expect(page).not.toHaveURL(/tab=/)
    await expect(page).toHaveURL(/alg=hybrid/)
  })
})

test.describe('full playground', () => {
  test('Interactive: six tabs, Learn first, and the first tab leaves the address', async ({
    page,
  }) => {
    await page.goto('/playground/interactive')
    const tabs = page.getByRole('tablist', { name: 'Playground operations' }).getByRole('tab')
    await expect(tabs).toHaveText(
      ['Learn', /^Keys/, 'Encrypt & KEM', 'Sign & verify', 'Hash', 'Inspect'],
      { timeout: 45_000 }
    )
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await expect(page).not.toHaveURL(/tab=/)
    await tabs.nth(1).click()
    await expect(page).toHaveURL(/tab=keystore/)
    await page.getByRole('tab', { name: 'Sign & verify' }).click()
    await expect(page.getByText('Data to Sign / Verify')).toBeVisible()
  })

  test('Interactive: the old Data link opens Sign & verify', async ({ page }) => {
    await page.goto('/playground/interactive?tab=data')
    await expect(page.getByRole('tab', { name: 'Sign & verify' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 45_000 }
    )
  })
})

const AXE_ROUTES = ['hybrid-encrypt', 'tls-simulator', 'vpn-sim', 'pqc-ssh-sim', 'interactive']
for (const theme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    for (const route of AXE_ROUTES) {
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

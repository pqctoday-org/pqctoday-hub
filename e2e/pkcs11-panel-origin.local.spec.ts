// SPDX-License-Identifier: AGPL-3.0-only
//
// The one PKCS#11 frame panel (T9) on every HSM tool: the origin filter (All, Operate, Build,
// Learn, Setup) and each call's decoded parameters. Checked on the PKCS#11 HSM playground and on
// one crypto lab (owner decision 19, 27 Nov 2026). Venue: *.local.spec.ts — real WASM engine.
import { test, expect, type Locator, type Page } from '@playwright/test'

async function seed(page: Page) {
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

/** "144 calls · 1 cryptographic" -> 144 */
async function callCount(panel: Locator): Promise<number> {
  const line = await panel
    .locator('p', { hasText: /calls ·/ })
    .first()
    .innerText()
  return Number(/^(\d+) calls/.exec(line)?.[1] ?? NaN)
}

/** The tool reads attributes back for a moment after a step; wait until the count stops growing. */
async function settledCount(panel: Locator, page: Page): Promise<number> {
  let last = await callCount(panel)
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(1_000)
    const now = await callCount(panel)
    if (now === last) return now
    last = now
  }
  return last
}

async function checkPanel(page: Page, cryptoFn: RegExp) {
  await page.getByRole('button', { name: 'Show PKCS#11 calls' }).click()
  const panel = page.locator('[data-pkcs11-panel]')
  await expect(panel.getByRole('tab', { name: 'Calls' })).toBeVisible()

  // The origin filter has the five choices, All first and pressed.
  const filter = panel.getByRole('group', { name: 'Filter calls by origin' })
  await expect(filter.getByRole('button')).toHaveText(['All', 'Operate', 'Build', 'Learn', 'Setup'])
  await expect(filter.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  const all = await settledCount(panel, page)
  expect(all).toBeGreaterThan(0)

  // Each choice narrows the list; together they hold every call that carries an origin.
  let sum = 0
  for (const name of ['Operate', 'Build', 'Learn', 'Setup']) {
    await filter.getByRole('button', { name, exact: true }).click()
    await expect(filter.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    const n = await callCount(panel)
    expect(n).toBeLessThanOrEqual(all)
    sum += n
  }
  expect(sum).toBeLessThanOrEqual(all)
  await filter.getByRole('button', { name: 'Operate', exact: true }).click()
  expect(await callCount(panel)).toBeGreaterThan(0)
  // The tool's own work shows under Operate and not under Setup.
  await expect(panel.getByRole('button', { name: cryptoFn }).first()).toBeVisible()
  await filter.getByRole('button', { name: 'Setup', exact: true }).click()
  await expect(panel.getByRole('button', { name: cryptoFn })).toHaveCount(0)
  await filter.getByRole('button', { name: 'All', exact: true }).click()
  expect(await callCount(panel)).toBe(all)

  // A call opens to its decoded parameters.
  const row = panel.getByRole('button', { name: cryptoFn }).first()
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await row.click()
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  const decoded = panel.locator('[data-pkcs11-decoded]:visible').first()
  await expect(decoded).toBeVisible()
  await expect(decoded).toContainText('CKR_OK')
  await expect(decoded.locator('dt').first()).toBeVisible()
  await row.click()
  await expect(row).toHaveAttribute('aria-expanded', 'false')

  // The panel keeps its Keys tab.
  await panel.getByRole('tab', { name: 'Keys' }).click()
  await expect(panel.getByRole('tab', { name: 'Keys' })).toHaveAttribute('aria-selected', 'true')
}

test.describe('PKCS#11 frame panel: origin filter and decoded parameters', () => {
  test('PKCS#11 HSM playground', async ({ page }) => {
    test.setTimeout(120_000)
    await seed(page)
    await page.goto('/playground/hsm?tab=operate')
    await page.getByRole('button', { name: 'Generate Key Pair' }).first().click({ timeout: 60_000 })
    await expect(page.getByRole('button', { name: 'Show PKCS#11 calls' })).toBeVisible({
      timeout: 60_000,
    })
    await checkPanel(page, /^C_GenerateKeyPair$/)
  })

  test('a crypto lab (SP 800-108 KDF)', async ({ page }) => {
    test.setTimeout(120_000)
    await seed(page)
    await page.goto('/playground/kdf-derivation')
    await page.getByRole('button', { name: /Fetch QKD key/ }).click({ timeout: 60_000 })
    await page.getByRole('button', { name: /Import into HSM/ }).click({ timeout: 60_000 })
    await expect(page.getByRole('button', { name: 'Show PKCS#11 calls' })).toBeVisible({
      timeout: 60_000,
    })
    await checkPanel(page, /^C_CreateObject$/)
  })
})

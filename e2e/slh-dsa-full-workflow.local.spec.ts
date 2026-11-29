// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { getViolations, injectAxe } from 'axe-playwright'
import { closeSetup, openSetup } from './helpers/toolSetup'

async function seed(page: import('@playwright/test').Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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
    localStorage.setItem(
      'pqc-hsm-mode-storage',
      JSON.stringify({ state: { liveHsmEnabled: true }, version: 1 })
    )
  })
}

async function expectNoSeriousAxeViolations(page: import('@playwright/test').Page) {
  await page.waitForTimeout(300)
  await injectAxe(page)
  const violations = await getViolations(page, 'main', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
}

for (const width of [1280, 390]) {
  test(`SLH-DSA real sign/verify and tamper recovery at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000)
    await seed(page)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/playground/slh-dsa')
    await expect(page.getByRole('heading', { name: 'SLH-DSA Live Demo (FIPS 205)' })).toBeVisible({
      timeout: 30_000,
    })
    await expect(page.getByText(/PKCS#11 v3\.2 · (Rust|C\+\+) · session open/)).toBeVisible({
      timeout: 60_000,
    })
    await expectNoSeriousAxeViolations(page)

    const message = page.getByRole('textbox', { name: 'Message to sign' })
    await openSetup(page)
    await message.fill('Firmware manifest approved by PQC Today')
    await closeSetup(page)
    await page.getByRole('button', { name: '1. Generate Key Pair' }).click()
    // The public key and the signature are value cards: the label, the size, the value.
    const publicKey = page.getByRole('article').filter({ hasText: 'Public key (CKA_VALUE)' })
    await expect(publicKey.getByText('32 B', { exact: true })).toBeVisible({ timeout: 30_000 })
    await expect(publicKey).toContainText('Extracted via C_GetAttributeValue')
    await page.getByRole('button', { name: '2. Sign', exact: true }).click()
    const signature = page.getByRole('article').filter({ hasText: 'SLH-DSA signature' })
    await expect(signature.getByText('7,856 B', { exact: true })).toBeVisible({ timeout: 30_000 })

    const verify = page.getByRole('button', { name: '3. Verify' })
    await expect(verify).toBeEnabled()
    await verify.focus()
    await page.keyboard.press('Space')
    await expect(page.locator('[data-verdict="Valid"]')).toBeVisible({
      timeout: 30_000,
    })

    await openSetup(page)
    await message.fill('Firmware manifest changed after signing')
    await closeSetup(page)
    await expect(page.locator('[data-verdict="Valid"]')).toHaveCount(0)
    await verify.click()
    await expect(page.locator('[data-verdict="Invalid"]')).toBeVisible({
      timeout: 30_000,
    })

    // The frame's PKCS#11 panel lists the calls the lab made.
    await page.getByRole('button', { name: 'Show PKCS#11 calls' }).click()
    const log = page.locator('[data-pkcs11-panel]')
    await expect(log).toContainText('C_GenerateKeyPair')
    await expect(log).toContainText('C_Sign')
    await expect(log).toContainText('C_Verify')
    if (width === 390) {
      // On a phone the calls open in a bottom sheet over the lab: close it to go back.
      const sheet = page.getByRole('dialog').filter({ has: log })
      await expect(sheet).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(sheet).toHaveCount(0)
    }
    await page.getByRole('button', { name: 'Start over', exact: true }).click()
    await expect(page.locator('[data-verdict="Invalid"]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '3. Verify' })).toBeDisabled()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1)
    await expectNoSeriousAxeViolations(page)
  })
}

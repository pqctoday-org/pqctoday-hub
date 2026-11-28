// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

for (const { route, width, useHsm } of [
  // The message-encryption tool is the third step of the Learn workshop.
  { route: '/learn/mls-group-messaging?tab=workshop&step=2', width: 390, useHsm: false },
  { route: '/playground/mls-group-messaging', width: 1280, useHsm: true },
]) {
  test(`${route}: receive the same application content under matching and mismatched contexts`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
    })
    await page.goto(route)
    // The three steps are shown one at a time; open the third from the step strip.
    await page
      .getByRole('button', { name: 'Application message encryption — AES-128-GCM', exact: true })
      .click()
    const card = page.getByRole('region', {
      name: 'Application message encryption — AES-128-GCM',
      exact: true,
    })
    await expect(card).toBeVisible()
    const hsmMode = page.getByText(/PKCS#11 v3\.2 · (Rust|C\+\+) · session open/).first()
    await expect(hsmMode).toBeVisible({ timeout: 20_000 })
    if (!useHsm) {
      const browserHsm = page.getByRole('switch', { name: 'Use the browser HSM' }).first()
      await browserHsm.uncheck()
      await expect(browserHsm).not.toBeChecked()
    }
    // On a phone the setup is one row that opens as a sheet; the sheet is closed to run the step.
    const setupRow = card.getByRole('button', { name: /^Setup ·/ })
    const openSetup = async () => {
      if (await setupRow.isVisible()) await setupRow.click()
    }
    const closeSetup = async () => {
      const sheet = page.getByRole('dialog', { name: 'Setup' })
      if (await sheet.isVisible()) await sheet.getByRole('button', { name: 'Close' }).click()
    }
    await openSetup()

    const message = 'Quarterly exercise café'
    await card.getByLabel('Message:').fill(message)
    const context = card.getByRole('button', { name: 'Receiver context' })
    const run = card.getByRole('button', { name: 'Run step', exact: true })
    const output = card.locator('pre')
    for (const label of ['Different epoch', 'Different group', 'Different content type']) {
      await context.click()
      await page.getByRole('option', { name: label, exact: true }).click()
      await closeSetup()
      await run.click()
      await openSetup()
      await expect(output).toContainText('Receiver rejected the message.')
      await expect(output).not.toContainText(message)
      if (useHsm) await expect(output).toContainText('[HSM] Ciphertext')
    }

    await context.click()
    await page.getByRole('option', { name: 'Matching context', exact: true }).click()
    await closeSetup()
    await run.click()
    await expect(output).toContainText('Receiver accepted the message.')
    await expect(output).toContainText(`Recovered message: "${message}"`)
    if (useHsm) await expect(output).toContainText('[HSM] Ciphertext')
  })
}

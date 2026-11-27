// SPDX-License-Identifier: AGPL-3.0-only
import { createHmac } from 'node:crypto'
import { test, expect } from './fixtures/blockAnalytics'

for (const { route, width } of [
  { route: '/playground/kdf-derivation', width: 1280 },
  { route: '/learn/qkd?tab=workshop&step=4', width: 390 },
]) {
  test(`${route}: compare real HSM derivations with independent HMAC calculations`, async ({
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
    await expect(page.getByText(/PKCS#11 v3\.2 · (Rust|C\+\+) · session open/)).toBeVisible({
      timeout: 20_000,
    })
    await page.getByRole('button', { name: /^1\. Fetch QKD key$/ }).click()
    const input = page.getByText('QKD Secret (32 B)', { exact: true }).locator('..').locator('code')
    const secret = await input.innerText()
    expect(secret).toMatch(/^[\da-f]{64}$/)
    await page.getByRole('button', { name: /^2\. Import into HSM$/ }).click()
    await page.getByRole('button', { name: /^3\. Attempt sample HSM derivation$/ }).click()

    // The output draws each derived value as a card (four-byte words); read it back as plain hex.
    const card = async (name: string) =>
      (
        await page
          .getByRole('article')
          .filter({ has: page.getByRole('heading', { name, exact: true }) })
          .locator('[data-value]')
          .innerText()
      ).replace(/\s+/g, '')
    await expect(page.getByText('Changed context', { exact: true }).first()).toBeVisible()
    const sessionId = await card('Session ID (KDF context)')
    const baseline = await card('Output')
    const repeatedKey = await card('Repeated context')
    const changedSessionId = await card('Changed context · Session ID')
    const differentKey = await card('Changed context · Output')

    function expected(context: string) {
      return createHmac('sha256', Buffer.from(secret, 'hex'))
        .update(Buffer.from('00000001', 'hex'))
        .update('session-key-v1\0')
        .update(Buffer.from(context, 'hex'))
        .update(Buffer.from('00000100', 'hex'))
        .digest('hex')
    }

    expect(sessionId).toMatch(/^[\da-f]{32}$/)
    expect(changedSessionId).toMatch(/^[\da-f]{32}$/)
    expect(baseline).toBe(expected(sessionId))
    expect(repeatedKey).toBe(baseline)
    expect(differentKey).toBe(expected(changedSessionId))
    expect(differentKey).not.toBe(baseline)
  })
}

test('software illustration labels its random output and omits the derivation comparison', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-hsm-mode-storage',
      JSON.stringify({ state: { liveHsmEnabled: false }, version: 1 })
    )
  })
  await page.goto('/playground/kdf-derivation')
  await page.getByRole('button', { name: /^1\. Fetch QKD key$/ }).click()
  await page.getByRole('button', { name: /^2\. Import into HSM$/ }).click()
  await page.getByRole('button', { name: /^3\. Show illustrative random output$/ }).click()
  await expect(page.getByText('Illustrative random output — no KDF executed.')).toBeVisible()
  await expect(page.getByText('Repeated context', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Changed context', { exact: true })).toHaveCount(0)
})

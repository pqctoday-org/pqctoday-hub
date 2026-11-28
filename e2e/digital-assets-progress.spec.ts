// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

for (const width of [1280, 390]) {
  test(`Digital Assets at ${width}px records a completed exercise and keeps unrelated files`, async ({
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
    await page.goto('/learn/digital-assets?tab=workshop')
    // One workshop step per chain; the strip says which chains are done.
    const strip = page.getByRole('list', { name: 'Workshop steps' })
    const bitcoin = strip.getByRole('listitem').filter({ hasText: 'Bitcoin Flow' })
    const custody = strip.getByRole('listitem').filter({ hasText: 'Custody Architecture' })
    await expect(page.locator('[data-workshop-step="bitcoin"]')).toBeVisible()
    await expect(bitcoin).not.toContainText('(done)')

    await custody.getByRole('button').click()
    const chain = page.locator('[data-workshop-step="custody-architecture"]')
    const steps = chain.getByRole('button', { name: /^Transaction step \d+$/ })
    await expect(steps.first()).toBeVisible()
    expect(
      await steps.evaluateAll((buttons) =>
        buttons.every((button) => {
          const bounds = button.getBoundingClientRect()
          return bounds.left >= 0 && bounds.right <= window.innerWidth
        })
      )
    ).toBe(true)
    const complete = chain.getByRole('button', { name: 'Complete', exact: true })
    await steps.last().click()
    await expect(complete).toBeDisabled()
    for (const step of await steps.all()) await step.click()
    await expect(complete).toBeEnabled()
    await complete.click()
    await expect(custody).toContainText('(done)')
    await expect(bitcoin).not.toContainText('(done)')
    await page.reload()
    await expect(custody).toContainText('(done)')

    const unrelated = JSON.stringify({
      state: { files: [{ name: 'unrelated-session.txt', content: 'Retain this sample.' }] },
      version: 1,
    })
    await page.evaluate((value) => localStorage.setItem('openssl-studio-storage', value), unrelated)
    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: 'Start over', exact: true }).click()
    await expect(custody).not.toContainText('(done)')
    expect(await page.evaluate(() => localStorage.getItem('openssl-studio-storage'))).toBe(
      unrelated
    )
  })
}

test('Bitcoin records completion after the live signing and verification journey', async ({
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
  })
  await page.goto('/learn/digital-assets?tab=workshop')
  // The chain's run buttons sit in the chain; the lesson's one step bar (Back, Skip step, Next
  // step) walks through the chain's steps first, then on to the next workshop step.
  const chain = page.locator('[data-workshop-step="bitcoin"]')
  const nextStep = page.getByRole('button', { name: 'Next step', exact: true })
  const bitcoin = page
    .getByRole('list', { name: 'Workshop steps' })
    .getByRole('listitem')
    .filter({ hasText: 'Bitcoin Flow' })
  await expect(page.getByText(/PKCS#11 v3\.2 · (Rust|C\+\+) · session open/)).toBeVisible({
    timeout: 20_000,
  })
  for (const action of [
    'Generate source key',
    'Extract public key',
    'Create source address',
    'Generate recipient key',
    'Create recipient address',
    'Format transaction',
    'Visualize message',
    'Sign transaction',
  ]) {
    await chain.getByRole('button', { name: action, exact: true }).click()
    await nextStep.click()
  }
  await chain.getByRole('button', { name: 'Verify signature', exact: true }).click()
  await expect(page.getByText('Original sample signature verified.').first()).toBeVisible()
  await expect(bitcoin).not.toContainText('(done)')
  // Next step on the chain's last step finishes it: the chain is recorded and the next chain's
  // step opens.
  await nextStep.click()
  await expect(bitcoin).toContainText('(done)')
  await expect(page.locator('[data-workshop-step="ethereum"]')).toBeVisible()
})

// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { getViolations, injectAxe } from 'axe-playwright'

async function expectNoSeriousAxeViolations(page: import('@playwright/test').Page) {
  await page.waitForTimeout(350)
  await injectAxe(page)
  const violations = await getViolations(page, 'main', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
}

for (const { route, width } of [
  { route: '/playground/firmware-signing', width: 1280 },
  { route: '/learn/secure-boot-pqc?tab=workshop&step=1', width: 390 },
]) {
  test(`${route}: reject a changed firmware manifest and complete with the original`, async ({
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
    await expectNoSeriousAxeViolations(page)
    const next = page.getByRole('button', { name: 'Next Step', exact: true })
    await next.click()
    await page.getByRole('button', { name: 'Generate Both Keys', exact: true }).first().click()
    await next.click()
    await page.getByRole('button', { name: 'Sign Both', exact: false }).first().click()
    await next.click()

    const verify = page.getByRole('button', { name: 'Verify Both Signatures', exact: true }).first()
    const changed = page.getByRole('checkbox', { name: 'Change the received firmware manifest' })
    const finished = page.getByRole('button', { name: 'Start Over', exact: true })
    await changed.check()
    await verify.click()
    await expect(page.getByText('Failed', { exact: true })).toHaveCount(2)
    await expect(finished).toHaveCount(0)
    const decision = page.getByRole('status', { name: 'Sample rollback decision' })
    await expect(decision).toHaveText('Sample rejected because signature verification failed.')

    await changed.uncheck()
    await verify.click()
    await expect(page.getByText('VERIFIED', { exact: true })).toHaveCount(2)
    await expect(finished).toBeEnabled()
    await expect(decision).toHaveText(
      'Sample meets the sequence policy and both signatures verify.'
    )
    const minimum = page.getByLabel('Minimum manifest sequence')
    await minimum.fill('8')
    await expect(decision).toHaveText(
      'Sample rejected by the rollback policy. Both signatures still verify.'
    )
    await expect(page.getByText('VERIFIED', { exact: true })).toHaveCount(2)
    await minimum.fill('7')
    await expect(decision).toHaveText(
      'Sample meets the sequence policy and both signatures verify.'
    )
    await expectNoSeriousAxeViolations(page)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1)
  })
}

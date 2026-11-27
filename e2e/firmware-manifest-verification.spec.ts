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
  test(`${route}: the tamper test rejects a changed manifest, and the original still verifies`, async ({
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
    // One Next step on the page: the lesson's own in a Learn lesson (the flow hands over its steps),
    // the flow's own on its Playground page.
    const next = page.getByRole('button', { name: 'Next step', exact: true })
    await expect(next).toHaveCount(1)
    await next.click()
    await page.getByRole('button', { name: 'Generate both keys', exact: true }).first().click()
    await next.click()
    await page.getByRole('button', { name: 'Sign both', exact: false }).first().click()
    await next.click()

    // The changed-manifest toggle is gone: the tamper test is the one check of a changed copy.
    await expect(page.getByRole('checkbox', { name: /received firmware manifest/ })).toHaveCount(0)
    const verify = page.getByRole('button', { name: 'Verify both signatures', exact: true }).first()
    await verify.click()
    await expect(page.locator('[data-verdict="Valid"]')).toHaveCount(2)
    const decision = page.getByRole('status', { name: 'Sample rollback decision' })
    await expect(decision).toHaveText(
      'Sample meets the sequence policy and both signatures verify.'
    )

    // The first one is the verify step's own; the known-answer panel below has tamper buttons of its own.
    await page.getByRole('button', { name: 'Run tamper test', exact: true }).first().click()
    await expect(page.locator('[data-verdict="Rejected as expected"]')).toHaveCount(2)
    const minimum = page.getByLabel('Minimum manifest sequence')
    await minimum.fill('8')
    await expect(decision).toHaveText(
      'Sample rejected by the rollback policy. Both signatures still verify.'
    )
    // Two from Verify both signatures and four from the tamper test's original and restored rows.
    await expect(page.locator('[data-verdict="Valid"]')).toHaveCount(6)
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

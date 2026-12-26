// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { getViolations, injectAxe } from 'axe-playwright'
import { closeSetup, openSetup } from './helpers/toolSetup'
import { chooseSiteOption } from './helpers/siteDropdown'

async function expectNoSeriousAxeViolations(page: import('@playwright/test').Page) {
  await page.waitForTimeout(300)
  await injectAxe(page)
  const violations = await getViolations(page, 'main', {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
  })
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
}

const routes = ['/learn/confidential-computing?tab=workshop&step=3', '/playground/tee-channel']
for (const route of routes) {
  for (const width of [1280, 390]) {
    test(`TEE sample requires its expected signing key at ${width}px on ${route}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript(() => {
        localStorage.setItem(
          'pqc-disclaimer-storage',
          JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
        )
      })
      await page.goto(route)
      // Scan the page once the tool has loaded, not the "Loading Module..." line that comes first.
      const preset = page.getByRole('button', { name: 'Intel SGX + Thales Luna', exact: true })
      await expect(preset).toBeVisible({ timeout: 20_000 })
      await expectNoSeriousAxeViolations(page)
      await preset.click({ timeout: 10_000 })
      await page.getByRole('button', { name: 'PQC', exact: true }).click()
      await page.getByRole('switch', { name: 'Use the browser HSM' }).check()
      const execute = page.getByRole('button', { name: 'Run provisioning', exact: true })
      await expect(execute).toBeVisible({ timeout: 20_000 })
      const signer = page.getByRole('button', { name: 'Expected sample signer' })
      const outcome = page
        .getByText('Enclave: Verify + Decap + Re-derive KEK + Unwrap', {
          exact: true,
        })
        .last()
      await openSetup(page)
      await expect(signer).toHaveAttribute('data-selected-id', 'provisioning')
      await closeSetup(page)
      await execute.click()
      await expect(outcome).toBeVisible({ timeout: 20_000 })
      await expect(
        page.getByText(/the sample uses extractable secrets during derivation/i)
      ).toBeVisible()

      await openSetup(page)
      await chooseSiteOption(signer, 'staging')
      await closeSetup(page)
      await expect(outcome).toHaveCount(0)
      await execute.click()
      // A signer other than the expected one is a rejection the learner asked for: it shows as
      // "Rejected as expected" with the reason, and nothing was unwrapped.
      await expect(
        page
          .locator('[data-verdict="Rejected as expected"]')
          .filter({ hasText: 'No provisioning key was unwrapped.' })
      ).toBeVisible()
      await expect(outcome).toHaveCount(0)

      await openSetup(page)
      await chooseSiteOption(signer, 'provisioning')
      await closeSetup(page)
      await expect(
        page.getByText('No provisioning key was unwrapped.', { exact: false })
      ).toHaveCount(0)
      await execute.click()
      await expect(outcome).toBeVisible()
      await expectNoSeriousAxeViolations(page)
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
        .toBeLessThanOrEqual(1)
    })
  }
}

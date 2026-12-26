// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { chooseSiteOption } from './helpers/siteDropdown'

const routes = ['/learn/merkle-tree-certs?tab=workshop&step=5', '/playground/merkle-proof?step=6']
for (const route of routes) {
  for (const width of [1280, 390]) {
    test(`signed subtree membership is independent of a changed proof at ${width}px on ${route}`, async ({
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
      await expect(page.getByText(/PKCS#11 v3\.2 · (Rust|C\+\+) · session open/)).toBeVisible({
        timeout: 25_000,
      })
      await page.getByRole('button', { name: /Generate ML-DSA-65 CA \+ Cosigner Keys/ }).click()
      await page.getByRole('button', { name: 'Load 5 samples' }).click()
      await expect(page.getByText('CA ML-DSA-65 signature created', { exact: true })).toBeVisible()
      await expect(page.getByText('External cosigner signed', { exact: true })).toBeVisible()
      const membership = page.getByRole('region', {
        name: 'Verify a certificate against its signed subtree',
      })
      await chooseSiteOption(membership.getByRole('button', { name: 'Certificate to verify' }), '1')
      const check = membership.getByRole('button', { name: 'Verify certificate membership' })
      const outcome = membership.getByRole('status', { name: 'Subtree membership result' })
      await check.click()
      await expect(outcome).toContainText('Subtree [0, 4) signatures verified (CA and cosigner).')
      await expect(outcome).toContainText('Proof path matches the signed subtree hash.')
      await expect(outcome).toContainText('Membership accepted.')

      const sibling = membership.getByLabel('Change one sibling hash')
      await sibling.check()
      await expect(outcome).toBeEmpty()
      await check.click()
      await expect(outcome).toContainText('Subtree [0, 4) signatures verified (CA and cosigner).')
      await expect(outcome).toContainText('Proof path differs from the signed subtree hash.')
      await expect(outcome).toContainText('Membership rejected.')

      await sibling.uncheck()
      await check.click()
      await expect(outcome).toContainText('Membership accepted.')
    })
  }
}

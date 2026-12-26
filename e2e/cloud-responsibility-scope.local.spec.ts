// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { expect, test } from './fixtures/blockAnalytics'
import { chooseDownload } from './helpers/artifactDownload'
import { reveal } from './helpers/reveal'

for (const width of [1280, 390]) {
  test(`cloud product clues stay scoped to the selected services at ${width}px`, async ({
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
      localStorage.setItem('pqc-tour-completed', 'true')
    })
    await page.goto('/business/tools/cloud-responsibility-matrix')
    const models = page.getByRole('group', { name: 'Service-model mix', exact: true })
    const assets = page.getByRole('group', { name: 'Asset classes in scope' })
    const caas = models.getByRole('checkbox', { name: /Container-as-a-service/ })
    const faas = models.getByRole('checkbox', { name: /FaaS/ })
    const preview = page.getByRole('radio', { name: 'Preview', exact: true })
    const edit = page.getByRole('radio', { name: 'Edit', exact: true })

    // The planner shows one step at a time: the service models and the asset classes are on different steps.
    // c158762c9 (28 Nov): the guided planner opens blank, so the reader picks the starting choices too.
    await reveal(page, caas)
    const providers = page.getByRole('group', { name: 'Cloud providers', exact: true })
    // The blank start: no provider, service model or asset class is chosen yet.
    await expect(providers.getByRole('checkbox', { checked: true })).toHaveCount(0)
    await expect(models.getByRole('checkbox', { checked: true })).toHaveCount(0)
    await providers.getByRole('checkbox', { name: 'AWS', exact: true }).check()
    await models.getByRole('checkbox', { name: 'IaaS', exact: true }).check()
    await models.getByRole('checkbox', { name: 'PaaS', exact: true }).check()
    await caas.check()
    await faas.check()
    const keys = assets.getByRole('checkbox', { name: /Customer-managed keys/ })
    await reveal(page, keys)
    await expect(assets.getByRole('checkbox', { checked: true })).toHaveCount(0)
    await assets.getByRole('checkbox', { name: /TLS termination/ }).check()
    await assets.getByRole('checkbox', { name: /KMS-backed keys/ }).check()
    await keys.check()
    await assets.getByRole('checkbox', { name: /FaaS function payloads/ }).check()
    await preview.click()
    const row = (asset: string, model: string) =>
      page
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: asset, exact: true }) })
        .filter({ has: page.getByRole('cell', { name: model, exact: true }) })

    await expect(row('TLS termination', 'PaaS')).toContainText('Related product available')
    await expect(row('TLS termination', 'IaaS')).toContainText('Unverified')
    await expect(row('TLS termination', 'CaaS')).toContainText('deployed container configuration')
    await expect(row('TLS termination', 'CaaS')).toContainText('Unverified')
    await expect(row('FaaS function payloads', 'FaaS')).toBeVisible()
    await expect(row('FaaS function payloads', 'CaaS')).toHaveCount(0)
    await expect(row('KMS-backed keys', 'PaaS')).toContainText('Related product available')
    await expect(row('Customer-managed keys', 'PaaS')).toContainText('Unverified')

    await edit.click()
    await reveal(page, faas)
    await faas.uncheck()
    await preview.click()
    await expect(row('FaaS function payloads', 'FaaS')).toHaveCount(0)
    await expect(row('TLS termination', 'CaaS')).toBeVisible()

    const [file] = await Promise.all([page.waitForEvent('download'), chooseDownload(page, 'md')])
    const markdown = await text(await file.createReadStream())
    expect(markdown).toMatch(/\| Customer-managed keys \| PaaS \|[^\n]+Unverified/)
    expect(markdown).toMatch(/\| KMS-backed keys \| PaaS \|[^\n]+Related product available/)
    expect(markdown).toMatch(/\| TLS termination \| CaaS \|[^\n]+deployed container configuration/)
    expect(markdown).not.toMatch(/\| FaaS function payloads \| FaaS \|/)

    await page.reload()
    await preview.click()
    await expect(row('TLS termination', 'CaaS')).toBeVisible()
    await expect(row('Customer-managed keys', 'PaaS')).toContainText('Unverified')
  })
}

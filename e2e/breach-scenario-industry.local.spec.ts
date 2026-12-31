// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { expect, test } from './fixtures/blockAnalytics'
import { chooseDownload } from './helpers/artifactDownload'

for (const width of [1280, 390]) {
  test(`breach scenario findings and export follow the selected sector at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.goto('/business/tools/breach-simulator')
    const sector = page.getByRole('button', { name: 'Industry sector', exact: true })
    const findings = page
      .getByRole('heading', { name: 'Key Findings', exact: true })
      .locator('../..')
    await expect(sector).toContainText('Other')
    await page.getByRole('button', { name: 'Load sample' }).click()
    await expect(sector).toContainText('Finance & Banking')

    await sector.click()
    await page.getByRole('option', { name: 'Healthcare', exact: true }).click()
    // The number follows the published records; breachIndustries.test.ts checks which ones count.
    await expect(findings).toContainText(
      /lists \d+ high or critical attack scenarios? that appl(y|ies) to Healthcare/
    )
    await sector.click()
    await page.getByRole('option', { name: 'Telecommunications', exact: true }).click()
    const telecom =
      /lists \d+ high or critical attack scenarios? that appl(y|ies) to Telecommunications/
    await expect(findings).toContainText(telecom)
    const shown = telecom.exec((await findings.textContent()) ?? '')?.[0]
    expect(shown).toBeTruthy()

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      chooseDownload(page, 'md'),
    ])
    const markdown = await text(await download.createReadStream())
    expect(markdown).toContain('# PQC Breach Scenario — Telecommunications')
    expect(markdown).toContain(shown!)
    expect(markdown).not.toMatch(/attack scenarios? that appl(y|ies) to Healthcare/)
  })
}

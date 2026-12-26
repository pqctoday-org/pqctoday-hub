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
    // Current published catalogue: 19 cross-industry, 1 healthcare, 14 in the telecommunications sector grouping.
    await expect(findings).toContainText('20 high or critical entries that apply to Healthcare')
    await sector.click()
    await page.getByRole('option', { name: 'Telecommunications', exact: true }).click()
    // 29: IT-002 and IT-003 are now rated below High and INTE-001 moved to Semiconductors / Secure Elements
    // (20 Dec 2026), down from 32. SEMI-001 (SIM and UICC cards) counts only under its own sector in this tool (11 Dec 2026),
    // though the site's sector groups put Semiconductors / Secure Elements with Telecommunications.
    await expect(findings).toContainText(
      '29 high or critical entries that apply to Telecommunications'
    )

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      chooseDownload(page, 'md'),
    ])
    const markdown = await text(await download.createReadStream())
    expect(markdown).toContain('# PQC Breach Scenario — Telecommunications')
    expect(markdown).toContain('29 high or critical entries that apply to Telecommunications')
    expect(markdown).not.toContain('entries that apply to Healthcare')
  })
}

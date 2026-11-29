// SPDX-License-Identifier: AGPL-3.0-only
// E2E — IT operations pack: an ops user saves results from the capacity
// calculators and the SSH config generator, sees them counted in the Command
// Center's operations pack, and downloads the zip with one CSV per table. The
// VPN simulator's save button stays disabled until a tunnel is established.
import { test, expect, type Page } from '@playwright/test'
import JSZip from 'jszip'
import { readFile } from 'node:fs/promises'

async function seedOps(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: {
          selectedPersona: 'ops',
          hasAcknowledgedExecutiveGrcSplit: true,
          hasSeenPersonaPicker: true,
          selectedRegion: 'global',
          selectedIndustries: [],
          suppressSuggestion: true,
          experienceLevel: 'expert',
          advancedViewsUnlocked: true,
        },
        version: 3,
      })
    )
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
  })
}

test('ops user builds an operations pack from saved tool results', async ({ page }) => {
  test.setTimeout(120_000)
  await seedOps(page)

  await page.goto('/business', { waitUntil: 'domcontentloaded' })
  // The pack is a closed section on the Command Center: open its row (the #operations-pack
  // address below opens it on arrival).
  const packRow = page.locator(
    '[data-closed-section="operations-pack"] > :is(h2, h3, h4) > button[aria-expanded]'
  )
  await expect(packRow).toHaveAttribute('aria-expanded', 'false', { timeout: 30_000 })
  await packRow.click()
  await expect(packRow).toHaveAttribute('aria-expanded', 'true')
  const count = page.getByTestId('operations-pack-count')
  await expect(count).toContainText('0 of 12 sections saved', { timeout: 30_000 })

  await page.goto('/playground/hsm-capacity', { waitUntil: 'domcontentloaded' })
  await page.getByTestId('save-to-operations-pack').click({ timeout: 30_000 })
  await expect(page.getByTestId('save-to-operations-pack')).toHaveText('Saved to operations pack')

  await page.goto('/playground/cert-capacity', { waitUntil: 'domcontentloaded' })
  await page.getByTestId('save-to-operations-pack').click({ timeout: 30_000 })

  await page.goto('/playground/vpn-sim', { waitUntil: 'domcontentloaded' })
  await expect(page.getByTestId('vpn-sim-save-to-pack')).toBeDisabled({ timeout: 30_000 })

  await page.goto('/business#operations-pack', { waitUntil: 'domcontentloaded' })
  await expect(packRow).toHaveAttribute('aria-expanded', 'true', { timeout: 30_000 })
  await expect(count).toContainText('2 of 12 sections saved', { timeout: 30_000 })

  const download = page.waitForEvent('download')
  await page.getByTestId('operations-pack-zip').click()
  const file = await (await download).path()
  const zip = await JSZip.loadAsync(await readFile(file))
  const names = Object.keys(zip.files)
  expect(names).toContain('operations-pack/operations-pack.md')
  expect(names).toContain('operations-pack/README.md')
  expect(
    names.some((n) => /^operations-pack\/tables\/hsm-capacity-plan--results\.csv$/.test(n))
  ).toBe(true)
  const md = await zip.file('operations-pack/operations-pack.md')!.async('string')
  expect(md).toContain('## 4. HSM Capacity Plan')
  // The calculator rewrite (19 Oct) states the claim once per report instead of per rate.
  expect(md).toContain('Claim status: Estimate.')
  expect(md).toContain('## 5. Certificate Capacity Plan')
  expect(md).toContain('## What is missing')
})

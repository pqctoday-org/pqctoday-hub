// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import { expect, test } from './fixtures/blockAnalytics'
import { chooseDownload } from './helpers/artifactDownload'

for (const width of [1280, 390]) {
  test(`storage operator records a captured-backup decision and handoff at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.goto('/business/tools/data-at-rest-strategy')
    await expect(
      page.getByRole('heading', { level: 2, name: 'Data-at-Rest Strategy', exact: true })
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ).toBeLessThanOrEqual(1)
    const archive = page.getByRole('group', { name: 'Backups & archives', exact: true })
    const history = archive.getByRole('button', { name: /Old wrapped key exposure/ })
    const result = archive.getByRole('status')
    await expect(history).toContainText('History unknown')
    await expect(result).toContainText('Establish the old key history first')
    await history.click()
    await page.getByRole('option', { name: 'No known capture' }).click()
    await expect(result).toContainText('Re-wrap can improve future key protection')
    await history.click()
    await page.getByRole('option', { name: 'Old wrap captured' }).click()
    await expect(result).toContainText('Re-wrap leaves the same data key in use')
    await archive.getByRole('button', { name: /Re-encrypt with fresh AES-256 DEK/ }).click()
    await expect(result).toContainText('Re-encrypt the controlled copies with a fresh data key')
    await expect(result).toContainText('Captured copies still depend on the old key')
    const ownerNote = 'Storage platform team: validate restore from retained copies before rollout.'
    await archive.getByRole('textbox', { name: 'Note (optional)' }).fill(ownerNote)
    await page.getByRole('button', { name: /^Save/ }).click()
    await expect(page.getByText(/Saved to Command Center/)).toBeVisible()

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      chooseDownload(page, 'md'),
    ])
    const markdown = await text(await download.createReadStream())
    const archiveRow = markdown
      .split('\n')
      .find((line) => line.startsWith('| Backups & archives |'))
    expect(archiveRow).toContain('Old wrap captured')
    expect(archiveRow).toContain('Re-encrypt the controlled copies with a fresh data key')
    expect(archiveRow).toContain('Captured copies still depend on the old key')
    expect(archiveRow).toContain(ownerNote)

    await page.reload()
    await expect(history).toContainText('Old wrap captured')
    await expect(result).toContainText('Re-encrypt the controlled copies with a fresh data key')
    await expect(archive.getByRole('textbox', { name: 'Note (optional)' })).toHaveValue(ownerNote)
  })
}

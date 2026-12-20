// SPDX-License-Identifier: AGPL-3.0-only
import { expect, type Locator, type Page } from '@playwright/test'

/**
 * A link in the left rail, opened the way a learner opens it. The rail starts as 68 px of icons,
 * where Workflow, Practice and Reference are single buttons; the "Expand navigation rail" button
 * widens it, and a collapsed group opens from its "Show …" header.
 */
export async function railLink(page: Page, name: string | RegExp): Promise<Locator> {
  const rail = page.getByRole('complementary', { name: 'Site navigation rail' })
  await expect(rail).toBeVisible({ timeout: 15_000 })
  const link = rail.getByRole('link', { name })
  if (await link.isVisible()) return link
  const expand = rail.getByRole('button', { name: 'Expand navigation rail' })
  if (await expand.isVisible()) await expand.click()
  for (const header of await rail.getByRole('button', { name: /^Show / }).all()) {
    if (await link.isVisible()) break
    await header.click()
  }
  await expect(link).toBeVisible()
  return link
}

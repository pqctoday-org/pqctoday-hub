// SPDX-License-Identifier: AGPL-3.0-only
import type { Page } from '@playwright/test'

/**
 * Opens one section of a lesson's Learn tab. Only the first section is open on arrival. A closed section's
 * control reads "Section NN", its title, then a line of its text, so the title is matched at the start of the
 * name, after the optional section number.
 */
export async function openSection(page: Page, title: string): Promise<void> {
  const name = new RegExp(
    `^(?:Section\\s*\\d+\\s*)?${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
  )
  await page.locator('button[aria-expanded="false"]').filter({ hasText: name }).first().click()
}

// SPDX-License-Identifier: AGPL-3.0-only
import type { Page } from '@playwright/test'

/**
 * On a phone a tool's setup collapses to one row ("Setup · 4 settings · …") that opens its fields
 * as a bottom sheet; from 768 px up the fields are in the page. Opens the sheet when the row is
 * there, and does nothing otherwise, so a spec runs the same at either width.
 */
export async function openSetup(page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 1280
  if (width >= 768) return
  await page
    .getByRole('button', { name: /^Setup · \d+ settings?/ })
    .first()
    .click()
}

/** Closes the setup sheet if it is open. */
export async function closeSetup(page: Page): Promise<void> {
  const sheet = page.getByRole('dialog', { name: 'Setup' })
  if ((await sheet.count()) > 0) await sheet.getByRole('button', { name: 'Close' }).click()
}

// SPDX-License-Identifier: AGPL-3.0-only
import type { Page } from '@playwright/test'

/**
 * On a phone the setup of a Playground tool is one row, "Setup · n settings · current value",
 * that opens a sheet (UX grammar v2.1, section 7.1). This opens it when the row is shown, and
 * does nothing from 768 px up where the fields are in place.
 */
export async function openSetup(page: Page): Promise<void> {
  const row = page.getByRole('button', { name: /^Setup/ })
  if ((await row.count()) > 0 && (await row.first().isVisible())) {
    if ((await row.first().getAttribute('aria-expanded')) !== 'true') await row.first().click()
  }
}

/** Shuts the setup sheet again after the fields were changed. */
export async function closeSetup(page: Page): Promise<void> {
  const sheet = page.getByRole('dialog', { name: 'Setup' })
  if ((await sheet.count()) > 0) await sheet.getByRole('button', { name: 'Close' }).click()
}

/** The Download menu of the tool frame: opens it and picks one entry. */
export async function downloadFromMenu(page: Page, entry: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: /^Download/ }).click()
  await page.getByRole('menuitem', { name: entry }).click()
}

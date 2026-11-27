// SPDX-License-Identifier: AGPL-3.0-only
import type { Locator, Page } from '@playwright/test'

/** The names the Download menu gives each format (the grammar's one table). */
export const DOWNLOAD_ITEM = {
  md: 'Markdown',
  csv: 'CSV',
  pdf: 'PDF',
  docx: 'Word',
  cbom: 'CycloneDX 1.7',
} as const

/**
 * Opens the Download menu of the tool's record bar and chooses one format. Every Business tool has
 * one bar; where a page holds more than one (a worked sample beside the tool), pass `last`.
 */
export async function chooseDownload(
  scope: Page | Locator,
  format: keyof typeof DOWNLOAD_ITEM,
  options: { last?: boolean } = {}
): Promise<void> {
  const buttons = scope.getByRole('button', { name: 'Download ▾' })
  await (options.last ? buttons.last() : buttons.first()).click()
  await scope.getByRole('menuitem', { name: DOWNLOAD_ITEM[format] }).click()
}

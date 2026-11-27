// SPDX-License-Identifier: AGPL-3.0-only
import type { Locator, Page } from '@playwright/test'
import { reveal } from './reveal'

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

/**
 * Chooses one option of a picker by the picker's name. Five options or fewer are a segmented
 * control (a radio group); six or more are a dropdown (a button that opens options).
 */
export async function choosePicker(
  scope: Page | Locator,
  name: string,
  option: string | RegExp
): Promise<void> {
  const group = scope.getByRole('radiogroup', { name, exact: true })
  const trigger = scope.getByRole('button', { name, exact: true })
  // A planner shows one step at a time: visit steps until the picker is on the page.
  if ('goto' in scope) await reveal(scope, group.or(trigger))
  // Wait for whichever form the picker takes to be drawn before choosing between them.
  await group.or(trigger).first().waitFor()
  if ((await group.count()) > 0) {
    await group.getByRole('radio', { name: option }).click()
    return
  }
  await trigger.click()
  await scope.getByRole('option', { name: option }).click()
}

/** The option a picker currently shows: the pressed segment, or the text of the dropdown. */
export async function pickedOption(scope: Page | Locator, name: string): Promise<string> {
  const group = scope.getByRole('radiogroup', { name, exact: true })
  const trigger = scope.getByRole('button', { name, exact: true })
  if ('goto' in scope) await reveal(scope, group.or(trigger))
  await group.or(trigger).first().waitFor()
  if ((await group.count()) > 0)
    return (await group.getByRole('radio', { checked: true }).innerText()).trim()
  return (await trigger.innerText()).trim()
}

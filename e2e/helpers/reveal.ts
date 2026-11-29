// SPDX-License-Identifier: AGPL-3.0-only
import type { Locator, Page } from '@playwright/test'

/**
 * The guided planners show one step at a time and the checklist tools open one group at a time
 * (the step is ?step=, the group ?group=). Makes `target` visible: visits steps, then opens
 * accordion groups, until it is on the page. Does nothing when it is already there.
 */
export async function reveal(page: Page, target: Locator): Promise<void> {
  const shown = () =>
    target
      .first()
      .waitFor({ state: 'visible', timeout: 1500 })
      .then(() => true)
      .catch(() => false)
  if (await shown()) return
  // The tool loads lazily: its record bar is drawn once it has, and only then are its steps and groups there to visit.
  await page
    .locator('[data-slot-part="export-bar"]')
    .first()
    .waitFor({ timeout: 15_000 })
    .catch(() => undefined)
  if (await shown()) return
  const steps = page.locator('ol[data-block="12"] button')
  for (let i = 0; i < (await steps.count()); i++) {
    await steps.nth(i).click()
    if (await shown()) return
  }
  // An accordion group's header is a button inside a heading (its level follows the page: H3 or H4).
  const groups = page.locator('main :is(h2, h3, h4) > button[aria-expanded="false"][aria-controls]')
  for (let i = 0; i < (await groups.count()); i++) {
    await groups.nth(i).click()
    if (await shown()) return
  }
}

/** After a reload the Edit or Preview lens is still in the address: return to the form if it is not showing. */
export async function backToEdit(page: Page): Promise<void> {
  // A tool without the lens has no Edit choice: nothing to return from.
  // The record bar is drawn once the tool has loaded.
  await page.locator('[data-slot-part="export-bar"]').first().waitFor()
  // The lens is the "Document" choice: Edit and Preview are radios.
  const edit = page
    .getByRole('radiogroup', { name: 'Document', exact: true })
    .getByRole('radio', { name: 'Edit', exact: true })
  if ((await edit.count()) > 0 && !(await edit.isChecked())) {
    await edit.click()
  }
}

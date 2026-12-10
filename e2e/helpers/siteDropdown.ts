// SPDX-License-Identifier: AGPL-3.0-only
import { expect, type Locator } from '@playwright/test'

/**
 * Chooses an option in the site's dropdown (FilterDropdown), which replaced many native
 * `<select>`s, so `selectOption` no longer applies. The trigger is a button with the old select's
 * name; it opens a listbox in a portal. Pass the option's value (the id `selectOption(value)` used,
 * which each option carries as `data-option-id`) or `{ label }` for its visible text.
 */
export async function chooseSiteOption(
  trigger: Locator,
  value: string | { label: string }
): Promise<void> {
  // Guard first: a missing trigger would otherwise hang the test budget.
  await expect(trigger).toBeVisible({ timeout: 15_000 })
  await trigger.click()
  const listbox = trigger.page().locator('[role="listbox"]:visible').last()
  const option =
    typeof value === 'string'
      ? listbox.locator(`[role="option"][data-option-id=${JSON.stringify(value)}]`)
      : listbox.getByRole('option', { name: value.label, exact: true })
  // Choose with the keyboard (the option's Enter handler): under load the page can shift after the
  // menu opens and leave the portal menu outside the viewport, where a click cannot land.
  await option.focus()
  await option.press('Enter')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
}

/** The value the site's dropdown shows as chosen, for specs that read a select's value. */
export async function siteOptionValue(trigger: Locator): Promise<string | null> {
  await trigger.click()
  const listbox = trigger.page().locator('[role="listbox"]:visible').last()
  const value = await listbox
    .locator('[role="option"][aria-selected="true"]')
    .first()
    .getAttribute('data-option-id')
  await trigger.press('Escape')
  return value
}

// SPDX-License-Identifier: AGPL-3.0-only
import type { Page } from '@playwright/test'
import { expect, test } from './fixtures/blockAnalytics'

// How long each probe waits for the group after a click. Under the parallel local tier the step's
// group can take longer than 1.5 s to render, so a short probe stepped past it.
const REVEAL_PROBE_MS = 6000

/**
 * A checklist group can sit in a closed accordion item (the checklist tools) or on a later step
 * (the guided planners): open items and visit steps until the named group is on the page.
 */
async function revealGroup(page: Page, label: string) {
  const group = page.getByRole('group', { name: label, exact: true }).first()
  const shown = () =>
    group
      .waitFor({ state: 'visible', timeout: REVEAL_PROBE_MS })
      .then(() => true)
      .catch(() => false)
  const accordion = page.locator(
    'main :is(h2, h3, h4) > button[aria-expanded="false"][aria-controls]'
  )
  const steps = page.locator('ol[data-block="12"] button')
  // Wait for the tool itself: counted before it renders, both lists are empty and nothing is visited.
  await expect(group.or(accordion).or(steps).first()).toBeVisible()
  if (await shown()) return
  for (let i = 0; i < (await accordion.count()); i++) {
    await accordion.nth(i).click()
    if (await shown()) return
  }
  for (let i = 0; i < (await steps.count()); i++) {
    await steps.nth(i).click()
    if (await shown()) return
  }
}

const tools = [
  ['compliance-checklist', 'Controls'],
  ['contract-clause', 'Evidence Requirements'],
  ['policy-generator', 'Applicable Standards / Frameworks'],
  ['audit-checklist', 'Inventory Planning Topics'],
  ['cloud-responsibility-matrix', 'Cloud providers'],
  ['crypto-api-refactor-audit', 'Current crypto API(s) in use'],
  ['mti-negotiator', 'Interoperability profile'],
  ['hybrid-transition-planner', 'Interoperability requirements'],
] as const

for (const [tool, label] of tools) {
  for (const width of [1280, 390]) {
    test(`${tool} names its checklist group and preserves keyboard focus at ${width}px`, async ({
      page,
    }) => {
      // The guided planner reaches its group only after several steps, each probed by revealGroup.
      // Measured on 11 Dec 2026: about 8 s alone, about 33 s inside the parallel local tier on the
      // dev server, over the 30 s default. test.slow() gives it three times the timeout.
      test.slow(
        tool === 'hybrid-transition-planner',
        'guided planner: ~8 s alone, ~33 s inside the parallel local tier'
      )
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript(() => {
        localStorage.setItem(
          'pqc-disclaimer-storage',
          JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
        )
      })
      await page.goto(`/business/tools/${tool}`)
      if (tool === 'compliance-checklist') {
        await page.getByRole('button', { name: 'Load sample frameworks', exact: true }).click()
      }
      await revealGroup(page, label)
      const group = page.getByRole('group', { name: label, exact: true }).first()
      await expect(group).toBeVisible()
      const checkbox = group.getByRole('checkbox').first()
      const initial = await checkbox.isChecked()
      await checkbox.focus()
      await expect(checkbox).toBeFocused()
      await page.keyboard.press('Space')
      await expect(checkbox).toBeFocused()
      if (initial) await expect(checkbox).not.toBeChecked()
      else await expect(checkbox).toBeChecked()
      await page.keyboard.press('Space')
      if (initial) await expect(checkbox).toBeChecked()
      else await expect(checkbox).not.toBeChecked()
    })
  }
}

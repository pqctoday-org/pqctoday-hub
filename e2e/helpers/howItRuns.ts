// SPDX-License-Identifier: AGPL-3.0-only
import type { Locator, Page } from '@playwright/test'
import { CHIP_FAMILIES } from '../../src/components/grammar/chipRegistry'

/** The words the How it runs chip may show, from the grammar's chip registry. */
export const HOW_IT_RUNS_WORDS = Object.keys(CHIP_FAMILIES.howItRuns)

/**
 * The one How it runs chip in a Playground tool page's header: the page's own statement of whether
 * the tool runs real cryptography, a protocol model, a calculator, a simulation or only in the
 * sandbox. Since 4.229 the chip sits beside the title (the page header's `titleAside`), not in the
 * provenance line under it, so it is looked for anywhere in the page header (part A). Matching the
 * chip family and a registry word, not a label, so a chip that shows a word outside the registry
 * does not count.
 */
export function howItRunsChip(page: Page): Locator {
  return page
    .locator('header[data-page-part="A"] [data-chip-family="howItRuns"]')
    .filter({ hasText: new RegExp(`^\\W*(${HOW_IT_RUNS_WORDS.join('|')})$`) })
}

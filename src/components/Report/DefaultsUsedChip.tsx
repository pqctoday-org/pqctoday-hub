// SPDX-License-Identifier: AGPL-3.0-only
import { Chip, Expander } from '@/components/grammar'

/**
 * Header-level chip for report sections whose figures depend on fields the
 * quick-track assessment never collects (vendor dependency, infrastructure)
 * — those inputs fall back to neutral scoring defaults, not the user's real
 * answers (see `computeMigrationCostFromProfile` in roiMath.ts, which
 * substitutes a 1.0 multiplier for every unset field). Mirrors the
 * `FilteredChip` header-badge pattern already used on this page (threat
 * landscape section), but purely informational — no restore action.
 */
export function DefaultsUsedChip() {
  return (
    <>
      <span className="print:hidden">
        <Chip family="category" word="Uses fast-track defaults" />
      </span>
      <Expander compact title="What this means" className="print:hidden">
        The fast assessment doesn't collect vendor dependency or infrastructure — this section uses
        neutral defaults for those, not your actual answers.
      </Expander>
    </>
  )
}

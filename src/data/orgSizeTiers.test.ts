// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ANNUAL_BREACH_PROBABILITY_PCT } from '@/data/roiBaselines'
import { ORG_SIZE_TIER_OPTIONS, orgSizeTierLabel } from './orgSizeTiers'

describe('organisation-size tiers', () => {
  it('say the same three labels with the percentage that drives the calculation', () => {
    expect(ORG_SIZE_TIER_OPTIONS.map((o) => o.label)).toEqual([
      'SMB (8.7%)',
      'Average org (9.3%)',
      'Fortune-1000-class (12.8%)',
    ])
  })

  it('reads every percentage from the baseline table', () => {
    for (const tier of ['smb', 'average', 'fortune1000'] as const) {
      expect(orgSizeTierLabel(tier)).toContain(`${ANNUAL_BREACH_PROBABILITY_PCT[tier]}%`)
    }
  })
})

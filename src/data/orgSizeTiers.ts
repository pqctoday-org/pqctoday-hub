// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one list of organisation-size tiers the Business tools offer, with the annual breach
 * probability each tier carries. The percentages come from ANNUAL_BREACH_PROBABILITY_PCT, so a
 * label can never disagree with the number behind it: "SMB (8.7%)", "Average org (9.3%)",
 * "Fortune-1000-class (12.8%)".
 */
import { ANNUAL_BREACH_PROBABILITY_PCT, type OrgSizeTier } from '@/data/roiBaselines'
import { formatPercent } from '@/lib/format'

const TIER_NAME: Record<OrgSizeTier, string> = {
  smb: 'SMB',
  average: 'Average org',
  fortune1000: 'Fortune-1000-class',
}

/** The tiers in display order. */
export const ORG_SIZE_TIERS: readonly OrgSizeTier[] = ['smb', 'average', 'fortune1000']

/** "Average org (9.3%)". */
export function orgSizeTierLabel(tier: OrgSizeTier): string {
  return `${TIER_NAME[tier]} (${formatPercent(ANNUAL_BREACH_PROBABILITY_PCT[tier])})`
}

/** The picker options: the tier as the value, its label as the text. */
export const ORG_SIZE_TIER_OPTIONS: readonly { value: OrgSizeTier; label: string }[] =
  ORG_SIZE_TIERS.map((tier) => ({ value: tier, label: orgSizeTierLabel(tier) }))

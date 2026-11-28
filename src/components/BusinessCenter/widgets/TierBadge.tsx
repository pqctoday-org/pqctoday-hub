// SPDX-License-Identifier: AGPL-3.0-only
import { Chip } from '@/components/grammar'
import { TIER_LABELS, type StepTierResult } from '../lib/cswp39Tier'

export interface TierBadgeProps {
  result: StepTierResult
}

/** The maturity tier of a zone: one neutral category chip; the reasons are in its hover note. */
export function TierBadge({ result }: TierBadgeProps) {
  const tooltip =
    result.reasons.length > 0
      ? `Tier ${result.tier}: ${TIER_LABELS[result.tier]}\n\n${result.reasons.map((r) => `• ${r}`).join('\n')}`
      : `Tier ${result.tier}: ${TIER_LABELS[result.tier]}`

  return (
    <Chip
      family="category"
      word={`Tier ${result.tier} · ${TIER_LABELS[result.tier]}`}
      title={tooltip}
    />
  )
}

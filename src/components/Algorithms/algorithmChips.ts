// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The chips of an algorithm or a transition row, in the grammar's words. One place for the
 * Transition Guide, the Detailed Comparison and the record viewer.
 */
import type { ChipProps } from '@/components/grammar'
import { isCertifiedTier, tierBadge, type AlgorithmStatusTier } from '@/data/algorithmStatusTier'

/** The status chip of a catalogue tier: Final for a published standard, Draft for a draft, a neutral chip for the rest. */
export function tierChip(tier: AlgorithmStatusTier): ChipProps {
  if (isCertifiedTier(tier)) return { family: 'lifecycle', word: 'Final' }
  const badge = tierBadge(tier)
  if (tier === 'sp-draft' || tier === 'ietf-draft')
    return { family: 'lifecycle', word: 'Draft', title: badge?.tooltip }
  return { family: 'category', word: badge?.label ?? tier, title: badge?.tooltip }
}

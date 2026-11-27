// SPDX-License-Identifier: AGPL-3.0-only
import type { ApplicabilityTier } from '../../../utils/applicabilityEngine'
import { TIER_STYLES } from './tierStyles'
import { Chip } from '@/components/grammar'

/**
 * Compact tier badge: the tier's word as a category chip, used next to an item's title where the
 * tier needs to be visible without a section heading (a framework card in the Executive view).
 * The lists themselves are in ApplicabilityList.tsx.
 */
export function TierBadge({ tier }: { tier: ApplicabilityTier }) {
  // eslint-disable-next-line security/detect-object-injection
  return <Chip family="category" word={TIER_STYLES[tier].label} />
}

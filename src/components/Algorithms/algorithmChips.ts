// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The chips of an algorithm or a transition row, in the grammar's words. One place for the
 * Transition Guide, the Detailed Comparison and the record viewer.
 */
import type { ChipProps } from '@/components/grammar'
import { shownRegion } from './algorithmFilterOptions'
import { isCertifiedTier, tierBadge, type AlgorithmStatusTier } from '@/data/algorithmStatusTier'

/**
 * A 'regional' row is not always a published standard: Korea's competition winners have no
 * Korean Standard yet, and a national recommendation list is not a standard of the algorithm.
 * Only China's SM2 (GB/T 32918) is one.
 */
function regionalChip(region: string): ChipProps {
  // The data's own value, not the shown one: SM2 carries CN, the Chinese competition entries CACR.
  if (region === 'CN') return { family: 'lifecycle', word: 'Final' }
  if (shownRegion(region) === 'KR')
    return {
      family: 'category',
      word: 'Winner; standard pending',
      title:
        "Selected in Korea's KpqC competition (January 2025). No Korean Standard has been published.",
    }
  return {
    family: 'category',
    word: 'Listed in guidance',
    title: 'Listed in a national or regional recommendation. This is not a standard.',
  }
}

/** Why a scheme is out, in one of two words: its submitters withdrew it, or the process did not pick it. */
const WITHDRAWN: ChipProps = {
  family: 'category',
  word: 'Withdrawn',
  title: 'Its own submitters withdrew it. It is not on a path to a standard.',
}
const NOT_SELECTED: ChipProps = {
  family: 'category',
  word: 'Not selected',
  title: 'The selection process ended or moved on without this scheme.',
}

/**
 * The status chip of a row: Final for a published standard, Draft for a draft, a neutral chip for the
 * rest. The words are the ones the status filter and the legend use. `status` is the row's own status
 * text; it says whether a scheme that is out was withdrawn or not selected.
 */
export function tierChip(tier: AlgorithmStatusTier, region: string, status = ''): ChipProps {
  if (tier === 'round4-not-selected' || tier === 'eliminated')
    return /withdrawn/i.test(status) ? WITHDRAWN : NOT_SELECTED
  if (tier === 'regional') return regionalChip(region)
  if (isCertifiedTier(tier)) return { family: 'lifecycle', word: 'Final' }
  const badge = tierBadge(tier)
  if (tier === 'sp-draft' || tier === 'ietf-draft')
    return { family: 'lifecycle', word: 'Draft', title: badge?.tooltip }
  return { family: 'category', word: badge?.label ?? tier, title: badge?.tooltip }
}

/**
 * Korea publishes no table that maps a classical algorithm and key size to a KpqC parameter
 * set, so the pairing shown on those rows is this site's own guide. Null for every other region.
 */
export function pairingNote(region: string): string | null {
  return shownRegion(region) === 'KR'
    ? 'This pairing is indicative. The KpqC specifications do not say which parameter set replaces which classical key size.'
    : null
}

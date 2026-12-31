// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The paths of one Transition Guide row, split by what their status allows a reader to conclude: an
 * algorithm that was not selected, did not advance or was withdrawn is never listed beside one that
 * is standardized or selected.
 */
import type { AlgorithmTransition } from '@/data/algorithmsData'
import type { AlgorithmStatusTier } from '@/data/algorithmStatusTier'
import { tierChip } from './algorithmChips'

export const pqcNameOf = (t: Pick<AlgorithmTransition, 'pqc'>) => t.pqc.split(/\s*\(/)[0].trim()

const REJECTED_TIERS: ReadonlySet<AlgorithmStatusTier> = new Set([
  'round4-not-selected',
  'eliminated',
])

/** True when the data says the algorithm is out: not selected, not advanced, withdrawn or broken. */
export const isRejectedPath = (t: Pick<AlgorithmTransition, 'statusTier'>): boolean =>
  REJECTED_TIERS.has(t.statusTier)

/** Most finished first; the rejected ones always last. */
const TIER_ORDER: readonly AlgorithmStatusTier[] = [
  'final',
  'regional',
  'fips-draft',
  'sp-draft',
  'ietf-draft',
  'round2-candidate',
  'non-standardized',
  'placeholder',
  'unverified',
  'round4-not-selected',
  'eliminated',
]

export interface PathGroup {
  /** The words the reader sees ("Final", "Selected; standard pending", "Not selected by NIST"). */
  label: string
  title?: string
  rejected: boolean
  names: string[]
  count: number
}

/** The words for a path's status: a rejected one keeps the data's own reason, without its date note. */
export function pathStatusWords(
  t: Pick<AlgorithmTransition, 'statusTier' | 'status' | 'region'>
): string {
  if (isRejectedPath(t)) return t.status.replace(/\s*\([^)]*\)\s*$/, '').trim() || 'Not selected'
  return String(tierChip(t.statusTier, t.region).word)
}

/** A row's successors grouped by status, standardized first and the rejected ones last. */
export function pathGroups(paths: readonly AlgorithmTransition[]): PathGroup[] {
  const groups = new Map<string, PathGroup & { rank: number }>()
  for (const t of paths) {
    const name = pqcNameOf(t)
    if (!name) continue
    const label = pathStatusWords(t)
    const group = groups.get(label)
    if (group) {
      group.count += 1
      if (!group.names.includes(name)) group.names.push(name)
    } else {
      groups.set(label, {
        label,
        title: isRejectedPath(t) ? t.status : tierChip(t.statusTier, t.region).title,
        rejected: isRejectedPath(t),
        names: [name],
        count: 1,
        rank: TIER_ORDER.indexOf(t.statusTier),
      })
    }
  }
  return [...groups.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(({ label, title, rejected, names, count }) => ({ label, title, rejected, names, count }))
}

/**
 * The successors a one-line summary may name: the most finished group only, so a short line can
 * never put a rejected algorithm beside a standard. Empty when every path was rejected.
 */
export function leadingPathNames(paths: readonly AlgorithmTransition[]): string[] {
  return pathGroups(paths).find((g) => !g.rejected)?.names ?? []
}

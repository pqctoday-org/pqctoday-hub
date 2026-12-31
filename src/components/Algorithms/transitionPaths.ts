// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The paths of one Transition Guide row, split by what their status allows a reader to conclude: an
 * algorithm that was not selected, did not advance or was withdrawn is never listed beside one that
 * is standardized or selected.
 */
import type { AlgorithmTransition } from '@/data/algorithmsData'
import type { AlgorithmStatusTier } from '@/data/algorithmStatusTier'
import { formatDate } from '@/lib/format'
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
/** A warned-against path follows every option without a warning, before the rejected ones. */
const CAUTION_RANK = TIER_ORDER.indexOf('unverified') + 0.5

export interface PathGroup {
  /** The words the reader sees ("Final", "Selected; standard pending", "Not selected"). */
  label: string
  /** The same in a few words, for the narrow Status column's counts. */
  short: string
  title?: string
  rejected: boolean
  /** True when the body that lists the algorithm also advises against choosing it now. */
  cautioned: boolean
  names: string[]
  count: number
}

export interface PathCaution {
  /** Who gives the warning ("BSI"). */
  body: string
  /** "BSI advises against new use since 1 October 2026". */
  sentence: string
}

const ADVISES_AGAINST = /\b([A-Z]{3,}) advises against new use since (\d{4}-\d{2}-\d{2})/

/** The warning the row's own standards note carries against a listed algorithm, or null. */
export function pathCaution(
  t: Pick<AlgorithmTransition, 'standardizationDate'>
): PathCaution | null {
  const m = ADVISES_AGAINST.exec(t.standardizationDate)
  if (!m) return null
  const date = formatDate(m[2], 'day', { relative: false })
  return { body: m[1], sentence: `${m[1]} advises against new use since ${date}` }
}

/** The status word of a path, the same word its own chip shows. */
export function pathStatusWords(
  t: Pick<AlgorithmTransition, 'statusTier' | 'status' | 'region'>
): string {
  return String(tierChip(t.statusTier, t.region, t.status).word)
}

/** A row's successors grouped by status, standardized first and the rejected ones last. */
export function pathGroups(paths: readonly AlgorithmTransition[]): PathGroup[] {
  const groups = new Map<string, PathGroup>()
  const rankOf = new Map<string, number>()
  for (const t of paths) {
    const name = pqcNameOf(t)
    if (!name) continue
    const caution = isRejectedPath(t) ? null : pathCaution(t)
    const word = pathStatusWords(t)
    const label = caution ? `${word}, but ${caution.sentence}` : word
    const group = groups.get(label)
    if (group) {
      group.count += 1
      if (!group.names.includes(name)) group.names.push(name)
    } else {
      groups.set(label, {
        label,
        short: caution ? `Listed; ${caution.body} advises against` : word,
        title: isRejectedPath(t) ? t.status : tierChip(t.statusTier, t.region, t.status).title,
        rejected: isRejectedPath(t),
        cautioned: caution !== null,
        names: [name],
        count: 1,
      })
      rankOf.set(label, caution ? CAUTION_RANK : TIER_ORDER.indexOf(t.statusTier))
    }
  }
  return [...groups.values()].sort(
    (a, b) => (rankOf.get(a.label) ?? 0) - (rankOf.get(b.label) ?? 0)
  )
}

/**
 * The successors a one-line summary may name: the most finished group only, so a short line can
 * never put a rejected algorithm beside a standard. Empty when every path was rejected.
 */
export function leadingPathNames(paths: readonly AlgorithmTransition[]): string[] {
  return pathGroups(paths).find((g) => !g.rejected)?.names ?? []
}

/** The path a closed row speaks for in its dates and source: the first of its most finished group. */
export function leadingPath<T extends AlgorithmTransition>(paths: readonly T[]): T {
  const lead = leadingPathNames(paths)[0]
  return paths.find((t) => !isRejectedPath(t) && pqcNameOf(t) === lead) ?? paths[0]
}

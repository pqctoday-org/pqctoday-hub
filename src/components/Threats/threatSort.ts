// SPDX-License-Identifier: AGPL-3.0-only
import { evidenceStrength, type ThreatItem } from '@/data/threatsData'
import { criticalityRank } from '@/data/threatRowRules'

// Ordering of the evidence field: since ruling R2 (2026-09-24) it is lineage only — source
// confirmed, claims the cited document states, trusted-source id (see `evidenceStrength`).
export type SortField = 'industry' | 'threatId' | 'criticality' | 'evidence' | 'newest'
export type SortDirection = 'asc' | 'desc'

const SORT_FIELDS: readonly SortField[] = [
  'industry',
  'threatId',
  'criticality',
  'evidence',
  'newest',
]

/** The page's own order: most urgent first (severity), as the list is read (owner decision 54). */
export const DEFAULT_SORT: { field: SortField; dir: SortDirection } = {
  field: 'criticality',
  dir: 'desc',
}

/** `?sort=` → a known sort field, else the default (severity). */
export function threatSortFieldParam(value: string | null): SortField {
  return (SORT_FIELDS as readonly string[]).includes(value ?? '')
    ? (value as SortField)
    : DEFAULT_SORT.field
}

/**
 * `?dir=` → asc unless it says desc. With neither `?sort=` nor `?dir=` the list is in the default
 * order (severity, most urgent first); a link that names a sort keeps its older meaning (asc).
 */
export function threatSortDirParam(value: string | null, sortValue?: string | null): SortDirection {
  if (value === 'desc') return 'desc'
  if (value === 'asc') return 'asc'
  // "Newest first" is an order of its own: a link that names it means just that.
  if (sortValue === 'newest') return 'desc'
  return sortValue ? 'asc' : DEFAULT_SORT.dir
}

/** New in the latest data update, then changed in it, then the rest. */
const changeRank = (t: ThreatItem) => (t.status === 'New' ? 2 : t.status === 'Updated' ? 1 : 0)

/**
 * The page's one ordering of threats, shared by the desktop table/cards and
 * the phone list. Industry sorts by name, then most critical first; unrated
 * sorts below Low — "we don't know" never outranks "we checked".
 */
export function compareThreats(
  a: ThreatItem,
  b: ThreatItem,
  field: SortField,
  dir: SortDirection
): number {
  if (field === 'industry') {
    if (a.industry !== b.industry) {
      return dir === 'asc'
        ? a.industry.localeCompare(b.industry)
        : b.industry.localeCompare(a.industry)
    }
    return criticalityRank(b.criticality) - criticalityRank(a.criticality)
  }
  if (field === 'newest') {
    const later =
      changeRank(b) - changeRank(a) ||
      (b.lastVerified ?? '').localeCompare(a.lastVerified ?? '') ||
      criticalityRank(b.criticality) - criticalityRank(a.criticality)
    // The same rank: the ID, whichever way the list runs.
    return (dir === 'asc' ? -later : later) || a.threatId.localeCompare(b.threatId)
  }
  let valA: string | number = ''
  let valB: string | number = ''
  if (field === 'threatId') {
    valA = a.threatId
    valB = b.threatId
  } else if (field === 'criticality') {
    valA = criticalityRank(a.criticality)
    valB = criticalityRank(b.criticality)
  } else if (field === 'evidence') {
    valA = evidenceStrength(a)
    valB = evidenceStrength(b)
  }
  if (valA < valB) return dir === 'asc' ? -1 : 1
  if (valA > valB) return dir === 'asc' ? 1 : -1
  // Equal rank (the same severity): the ID, so the order never depends on how the file is laid out.
  return a.threatId.localeCompare(b.threatId)
}

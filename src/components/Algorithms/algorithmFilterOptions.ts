// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The values the Algorithms page's filter dropdowns offer (and its URL accepts
 * as `?family=`, `?fn=`, `?region=`, `?status=` and `?level=`).
 *
 * Kept in a plain module, with no UI imports, so the PQC Assistant can name
 * these exact values in its link grammar without loading the filter component.
 * `AlgorithmFilters.tsx` re-exports everything here, so existing importers are
 * unchanged.
 */

export const CRYPTO_FAMILY_ITEMS = [
  { id: 'All', label: 'All Families' },
  { id: 'Lattice', label: 'Lattice' },
  { id: 'Code-based', label: 'Code-based' },
  // FAEST and AIMer rest on symmetric ciphers, not on a hash tree; NIST lists FAEST as symmetric-based.
  { id: 'Hash-based', label: 'Hash- or symmetric-based' },
  // P2.1 (2026-05-22): renamed from 'Hybrid' to 'Composite (math)' to
  // disambiguate from protocol-level "hybrid signature". The loader maps
  // legacy CSV 'Hybrid' → 'Composite' so this id matches the data.
  { id: 'Composite', label: 'Composite (math)' },
  { id: 'Multivariate', label: 'Multivariate' },
  { id: 'Isogeny', label: 'Isogeny' },
  { id: 'Classical', label: 'Classical' },
]

export const FUNCTION_ITEMS = [
  { id: 'All', label: 'All Functions' },
  // Display text only — the id stays 'KEM' so existing ?fn=KEM links work.
  // Key agreement rows (ECDH, DH) are included: they are key establishment too.
  { id: 'KEM', label: 'KEM (key establishment)' },
  { id: 'Signature', label: 'Signature' },
]

/**
 * Region values that name a competition or an association instead of the country. The two data
 * files use both forms for one country, so the page shows, filters and counts them as one region.
 * The data keeps its own value; only what the reader sees goes through this map.
 */
export const REGION_ALIASES: ReadonlyMap<string, string> = new Map([
  ['KpqC', 'KR'],
  ['CACR', 'CN'],
])

/** The region a data value (or an older `?region=` link) is shown and filtered under. */
export function shownRegion(region: string): string {
  return REGION_ALIASES.get(region) ?? region
}

/** The joint guidance of two agencies, listed under each of them. */
const JOINT_REGIONS: ReadonlyMap<string, readonly string[]> = new Map([
  ['BSI/ANSSI', ['BSI', 'ANSSI']],
])

/** The regions a row is listed and counted under: a joint BSI/ANSSI row is in both. */
export function listedRegions(region: string): readonly string[] {
  const shown = shownRegion(region)
  return JOINT_REGIONS.get(shown) ?? [shown]
}

/** True when a row of `region` belongs to the region a reader (or a link) filters by. */
export function regionMatches(region: string, filter: string): boolean {
  return shownRegion(region) === shownRegion(filter) || listedRegions(region).includes(filter)
}

// One entry per shown region: every distinct region of the two files behind the page (the
// Transition Guide's and the Detailed Comparison's), after REGION_ALIASES. The drift guard test
// fails when a value in either file has no entry here, or an entry has no row.
export const REGION_ITEMS = [
  { id: 'All', label: 'All Regions' },
  { id: 'NIST', label: 'NIST (US)' },
  { id: 'IETF', label: 'IETF (global)' },
  { id: 'ETSI', label: 'ETSI (Europe)' },
  { id: 'BSI', label: 'BSI (Germany)' },
  { id: 'ANSSI', label: 'ANSSI (France)' },
  { id: 'BSI/ANSSI', label: 'BSI and ANSSI (Germany and France)' },
  { id: 'ECCG', label: 'ECCG (EU)' },
  { id: 'ASD', label: 'ASD (Australia)' },
  { id: 'CRYPTREC', label: 'CRYPTREC (Japan)' },
  { id: 'ACN', label: 'ACN (Italy)' },
  { id: 'CCN', label: 'CCN (Spain)' },
  { id: 'KR', label: 'South Korea' },
  { id: 'CN', label: 'China' },
  { id: 'Global', label: 'Not tied to one region' },
]

// The words are the ones the row chips (`tierChip`) and the legend use. The ids stay: links carry them.
export const STATUS_ITEMS = [
  { id: 'All', label: 'All Statuses' },
  { id: 'published-standard', label: 'Final' },
  { id: 'selected-for-standardization', label: 'Selected; standard pending' },
  { id: 'standards-draft', label: 'Draft' },
  { id: 'candidate', label: 'Candidate' },
  { id: 'regional-standard', label: 'Listed in guidance, or national winner' },
  { id: 'not-selected', label: 'Not selected or withdrawn' },
  { id: 'non-standardized', label: 'Outside a standards track' },
  { id: 'unverified', label: 'Not verified' },
]

export const LEVEL_ITEMS = [
  { id: 'All', label: 'All Levels' },
  { id: '1', label: 'Level 1' },
  { id: '2', label: 'Level 2' },
  { id: '3', label: 'Level 3' },
  { id: '4', label: 'Level 4' },
  { id: '5', label: 'Level 5' },
]

/** The URL filter keys these lists serve (same as personaConfig's AlgorithmFilterKey). */
export type FilterKey = 'family' | 'fn' | 'level' | 'region' | 'status'

/** The dropdown's own label for a filter value (falls back to the raw value). */
export function filterValueLabel(key: FilterKey, value: string): string {
  const items =
    key === 'family'
      ? CRYPTO_FAMILY_ITEMS
      : key === 'fn'
        ? FUNCTION_ITEMS
        : key === 'region'
          ? REGION_ITEMS
          : key === 'status'
            ? STATUS_ITEMS
            : null
  if (value === 'All') return 'All'
  if (key === 'level') return `Level ${value}`
  const id = key === 'region' ? shownRegion(value) : value
  return items?.find((i) => i.id === id)?.label ?? value
}

/** A region in two parts for a narrow cell: the agency and the country it speaks for. */
export function regionWords(region: string): { name: string; place?: string } {
  const label = filterValueLabel('region', region)
  const at = label.indexOf(' (')
  return at === -1 ? { name: label } : { name: label.slice(0, at), place: label.slice(at + 2, -1) }
}

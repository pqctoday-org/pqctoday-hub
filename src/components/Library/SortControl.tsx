// SPDX-License-Identifier: AGPL-3.0-only
/** The Library's sort choices. The control itself is the shared `SortControl` of the grammar. */
export type SortOption =
  | 'roleRelevance'
  | 'relevance'
  | 'newest'
  | 'published'
  | 'name'
  | 'referenceId'
  | 'urgency'
  | 'mostCited'

export function roleRelevanceSortLabel(roleLabel: string): string {
  return `Most relevant to ${roleLabel}, then newest`
}

export const LIBRARY_SORT_OPTIONS: { id: SortOption; label: string }[] = [
  // 'newest' orders by catalog activity (when we last touched the record);
  // 'published' orders by the document's own publication date, which is what a
  // reader means by "newest" — see newestFirstMs vs publishedMs.
  { id: 'published', label: 'Publication date' },
  { id: 'newest', label: 'Recent catalog activity' },
  { id: 'name', label: 'Name A-Z' },
  { id: 'referenceId', label: 'Reference ID' },
  { id: 'urgency', label: 'Urgency' },
  { id: 'mostCited', label: 'Most referenced in this catalog' },
]

/** The menu while a search is active: "Best match" leads, the rest as usual.
 *  'relevance' is only offered with a query — without one it has nothing to rank. */
export const LIBRARY_SEARCH_SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Best match' },
  ...LIBRARY_SORT_OPTIONS,
]

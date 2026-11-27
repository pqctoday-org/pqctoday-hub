// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The chips of a Library document in the grammar's words: one place, used by the list rows, the
 * table and the record viewer, so a document shows the same status everywhere.
 */
import type { ChipProps } from '@/components/grammar'
import type { LibraryItem } from '@/data/libraryData'

/** The lifecycle chip of a document (family 2); a label the registry has no word for stays a neutral category chip. */
export function libraryLifecycleChip(item: Pick<LibraryItem, 'lifecycleLabel'>): ChipProps {
  switch (item.lifecycleLabel) {
    case 'Released':
      return { family: 'lifecycle', word: 'Final' }
    case 'Draft':
      return { family: 'lifecycle', word: 'Draft' }
    case 'Expired':
      return { family: 'lifecycle', word: 'Expired' }
    case 'Historical':
      return { family: 'lifecycle', word: 'Superseded' }
    default:
      return { family: 'category', word: item.lifecycleLabel }
  }
}

/** "New" or "Updated" (family 4) for a document the catalogue marks as recent. */
export function libraryFreshnessChip(item: Pick<LibraryItem, 'status'>): ChipProps | null {
  if (item.status === 'New') return { family: 'freshness', word: 'New' }
  if (item.status === 'Updated') return { family: 'freshness', word: 'Updated' }
  return null
}

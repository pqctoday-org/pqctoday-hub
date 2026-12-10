// SPDX-License-Identifier: AGPL-3.0-only
// Library documents moved to the AI list or the Quantum list. A document lives in one collection
// only, so the Crypto library list leaves these out. They keep their reference ids, so citations
// elsewhere still resolve. Read from the two collections' own CSVs (origin "library").
// Until the move retires their Library rows, this is what keeps them out of the Library list.
import type { LibraryItem } from './libraryData'
import { AI_DOCUMENTS } from './aiReferencesData'
import { QUANTUM_DOCUMENTS } from './quantumReferencesData'

export const MOVED_FROM_LIBRARY: ReadonlySet<string> = new Set(
  [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS]
    .filter((d) => d.origin === 'library')
    .map((d) => d.referenceId)
)

/** The list without moved documents, at every level of the dependency tree. */
export function withoutMovedDocs(items: LibraryItem[]): LibraryItem[] {
  return items
    .filter((it) => !MOVED_FROM_LIBRARY.has(it.referenceId))
    .map((it) => (it.children?.length ? { ...it, children: withoutMovedDocs(it.children) } : it))
}

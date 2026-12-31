// SPDX-License-Identifier: AGPL-3.0-only
// A record of the site by its own title and publisher, for the City's links.
// A record's id is what the address needs; a reader is shown the document's name instead.
import { libraryHref, resolveLibraryRef } from '@/components/Algorithms/libraryRef'
import { libraryData, type LibraryItem } from '@/data/libraryData'

export interface NamedRecord {
  title: string
  /** Who published the document. */
  publisher?: string
  href: string
}

const LIBRARY = new Map<string, LibraryItem>()
const addItem = (item: LibraryItem): void => {
  LIBRARY.set(item.referenceId, item)
  item.children?.forEach(addItem)
}
libraryData.forEach(addItem)

/** A document the Library holds, or undefined: nothing is named that the Library does not name. */
export function libraryRecord(ref: string): NamedRecord | undefined {
  const item = LIBRARY.get(resolveLibraryRef(ref) ?? ref)
  if (!item?.documentTitle) return undefined
  return {
    title: item.documentTitle,
    publisher: item.authorsOrOrganization || undefined,
    href: libraryHref(ref),
  }
}

/** "NIST" as it is; a list of authors by the first of them, without their employers in brackets. */
export function publisherInWords(publisher: string): string {
  const names = publisher
    .split(/\s*;\s*/)
    .map((name) => name.replace(/\s*\(.*$/, ''))
    .filter(Boolean)
  if (!names.length) return publisher
  const list = names.length > 1 ? names : names[0].length > 60 ? names[0].split(/\s*,\s*/) : names
  if (list.length > 2) return `${list[0]} and others`
  return list.join(' and ')
}

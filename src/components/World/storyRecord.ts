// SPDX-License-Identifier: AGPL-3.0-only
// The record a City story is based on, by its own title and publisher. A record's id is what the
// address needs; a reader is shown the document's name instead.
import { libraryHref, resolveLibraryRef } from '@/components/Algorithms/libraryRef'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { collectionLink } from '@/data/referenceCollections'
import { retiredThreats, threatsData } from '@/data/threatsData'
import { threatHeadline } from './cityThreats'

export interface StoryRecord {
  title: string
  /** Who published the document, and where the site keeps it: "NIST, in the Library". */
  from: string
  href: string
}

const LIBRARY = new Map<string, LibraryItem>()
const addItem = (item: LibraryItem): void => {
  LIBRARY.set(item.referenceId, item)
  item.children?.forEach(addItem)
}
libraryData.forEach(addItem)
const THREATS = new Map(threatsData.map((t) => [t.threatId, t]))
const AI_DOCS = new Map(AI_DOCUMENTS.map((d) => [d.referenceId, d]))

/** "NIST" as it is; a list of authors by the first of them, without their employers in brackets. */
function publisherInWords(publisher: string): string {
  const names = publisher
    .replace(/\s*\(.*$/, '')
    .split(/\s*;\s*/)
    .filter(Boolean)
  const only = names[0] ?? ''
  const list = names.length === 1 && only.length > 60 ? only.split(/\s*,\s*/) : names
  return list.length > 2 ? `${list[0]} and others` : list.join(' and ')
}

const from = (publisher: string | undefined, collection: string) =>
  [publisher && publisherInWords(publisher), `in the ${collection}`].filter(Boolean).join(', ')

export function storyRecord(recordId: string): StoryRecord {
  const href = `/threats?open=${encodeURIComponent(recordId)}`
  const threat = THREATS.get(recordId)
  if (threat) return { title: threatHeadline(threat), from: 'on the Threats page', href }
  // A record retired since keeps its address: the Threats page says what happened to it.
  if (retiredThreats.has(recordId))
    return { title: 'A record since withdrawn', from: 'on the Threats page', href }
  const doc = AI_DOCS.get(recordId)
  if (doc)
    return {
      title: doc.title,
      from: from(doc.publisher, 'AI library'),
      href: collectionLink('ai', recordId),
    }
  const item = LIBRARY.get(resolveLibraryRef(recordId) ?? recordId)
  return {
    title: item?.documentTitle || 'Search the Library for this document',
    from: from(item?.authorsOrOrganization, 'Library'),
    href: libraryHref(recordId),
  }
}

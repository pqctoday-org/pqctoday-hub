// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The reference collections outside the Library: the AI list, the Quantum list, and
 * the product and vendor pages of Migrate.
 *
 * A document lives in one collection only. One that moved out of the Library keeps its reference
 * id, so a citation written as a Library id still resolves: it now opens the document on its own
 * page. Every reader that resolves a cited id asks here first.
 */
import { AI_DOCUMENTS } from './aiReferencesData'
import { QUANTUM_DOCUMENTS } from './quantumReferencesData'
import { PRODUCT_DOCUMENTS, productDocumentLink } from './productDocumentsData'

export type ReferenceCollection = 'ai' | 'quantum' | 'migrate'

export interface CollectionReference {
  id: string
  collection: ReferenceCollection
  title: string
  url: string
  publisher: string
  date: string
  kind: string
  summary: string
  moduleIds: string[]
  /** The document on its collection's page. */
  pageLink: string
}

export const COLLECTION_LABEL: Record<ReferenceCollection, string> = {
  ai: 'AI references',
  quantum: 'Quantum references',
  migrate: 'Migrate catalog',
}

/** The page link of a document in a collection. */
export const collectionLink = (collection: ReferenceCollection, id: string): string =>
  collection === 'migrate'
    ? (BY_ID.get(id)?.pageLink ?? '/migrate')
    : collection === 'ai'
      ? `/ai?id=${encodeURIComponent(`AI:${id}`)}`
      : `/quantum?id=${encodeURIComponent(`QT:${id}`)}`

const BY_ID = new Map<string, CollectionReference>()
for (const d of AI_DOCUMENTS)
  BY_ID.set(d.referenceId, {
    id: d.referenceId,
    collection: 'ai',
    title: d.title,
    url: d.url,
    publisher: d.publisher,
    date: d.date,
    kind: d.kind,
    summary: d.summary,
    moduleIds: d.moduleIds,
    pageLink: collectionLink('ai', d.referenceId),
  })
for (const d of QUANTUM_DOCUMENTS)
  BY_ID.set(d.referenceId, {
    id: d.referenceId,
    collection: 'quantum',
    title: d.title,
    url: d.url,
    publisher: d.publisher,
    date: d.date,
    kind: d.kind,
    summary: d.summary,
    moduleIds: d.moduleIds,
    pageLink: collectionLink('quantum', d.referenceId),
  })

for (const d of PRODUCT_DOCUMENTS)
  BY_ID.set(d.referenceId, {
    id: d.referenceId,
    collection: 'migrate',
    title: d.title,
    url: d.url,
    publisher: d.publisher,
    date: d.date,
    kind: d.kind,
    summary: d.summary,
    moduleIds: d.moduleIds,
    pageLink: productDocumentLink(d),
  })

/** The document with this id in the AI list, the Quantum list or Migrate; undefined for a Library document. */
export function findCollectionReference(id: string): CollectionReference | undefined {
  return BY_ID.get(id)
}

/** Every document in the collections outside the Library. */
export function allCollectionReferences(): CollectionReference[] {
  return [...BY_ID.values()]
}

/** The documents outside the Library that are references for a Learn module. */
export function collectionReferencesForModule(moduleId: string): CollectionReference[] {
  return [...BY_ID.values()].filter((d) => d.moduleIds.includes(moduleId))
}

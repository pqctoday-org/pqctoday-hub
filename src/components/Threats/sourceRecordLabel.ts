// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The words of a link to our own record of a source: they name the page it opens. A document lives
 * on one page only, the Library or one of the lists beside it.
 */
import { findCollectionReference, type ReferenceCollection } from '@/data/referenceCollections'

const PAGE_NAME: Record<ReferenceCollection, string> = {
  ai: 'AI in cybersecurity',
  quantum: 'Quantum computing and quantum cryptography',
  migrate: 'Migrate',
}

/** The name of the page that holds the document, or null for the Library. */
export function documentPageName(id: string): string | null {
  const other = findCollectionReference(id)?.collection
  // eslint-disable-next-line security/detect-object-injection -- closed union
  return other ? PAGE_NAME[other] : null
}

export function sourceRecordLabel(id: string, title: string): string {
  const page = documentPageName(id)
  return page
    ? `Record of this source on our ${page} page: ${title}`
    : `Library record of this source: ${title}`
}

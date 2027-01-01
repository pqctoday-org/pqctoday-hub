// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Authoritative standards reference registry.
 *
 * Single source of truth for FIPS, RFC, NIST SP/IR, and other standards
 * referenced across learn modules. Each entry maps to a library CSV record.
 *
 * All learn modules should use `getStandard()` to reference standards instead
 * of hardcoding identifiers, titles, or deep links.
 *
 * Data sourced from: src/data/library_*.csv (reference_id, document_title, document_status).
 * A document that moved to the AI list, the Quantum list or Migrate keeps its id and resolves from
 * there, with its deep link on that page.
 */
import { LIBRARY_CSV_SNAPSHOTS } from './generated/librarySnapshots.generated'
import { loadLatestCSV } from './csvUtils'
import { filterActive } from './loaderUtils'
import {
  COLLECTION_LABEL,
  allCollectionReferences,
  findCollectionReference,
  type CollectionReference,
} from './referenceCollections'

export interface StandardRef {
  /** Library reference ID (e.g., 'FIPS 203', 'RFC 9629') */
  id: string
  /** Full document title */
  title: string
  /** Document status (e.g., 'Published', 'Draft', 'Final') */
  status: string
  /** Document type (e.g., 'FIPS Standard', 'RFC', 'Technical Report') */
  type: string
  /** Deep link to the library page for this standard */
  deepLink: string
  /** Primary authoring organization */
  organization: string
  /** The document's own address, when the row gives one */
  url?: string
  /** A row taken off the Library list: old citations still resolve, but nothing new should point at it */
  retired?: boolean
  /** When the document was first published, as precise as its row says: YYYY, YYYY-MM or YYYY-MM-DD */
  published?: string
  /** The document that replaced a retired one, when its row names one */
  supersededBy?: string
}

interface RawLibraryRow {
  reference_id: string
  document_title: string
  document_status: string
  document_type: string
  authors_or_organization: string
  download_url?: string
  status?: string
  initial_publication_date?: string
  superseded_by?: string
}

// Load the current snapshot; reuse the bounded imports shared by Library consumers.
const modules = LIBRARY_CSV_SNAPSHOTS

const { data: libraryRecords } = loadLatestCSV<RawLibraryRow, StandardRef>(
  modules,
  /library_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (row) => ({
    id: row.reference_id,
    title: row.document_title,
    status: row.document_status ?? '',
    type: row.document_type ?? '',
    organization: row.authors_or_organization ?? '',
    deepLink: `/library?ref=${encodeURIComponent(row.reference_id)}`,
    url: row.download_url || undefined,
    retired: filterActive([row]).length === 0 || undefined,
    published: row.initial_publication_date?.trim() || undefined,
    supersededBy: row.superseded_by?.trim() || undefined,
  })
)

function fromCollection(ref: CollectionReference): StandardRef {
  return {
    id: ref.id,
    title: ref.title,
    status: COLLECTION_LABEL[ref.collection],
    type: ref.kind,
    organization: ref.publisher,
    deepLink: ref.pageLink,
    url: ref.url || undefined,
  }
}

// Build lookup map
const STANDARDS_MAP = new Map<string, StandardRef>()
for (const rec of libraryRecords) {
  if (!rec.id) continue
  const moved = findCollectionReference(rec.id)
  STANDARDS_MAP.set(rec.id, moved ? fromCollection(moved) : rec)
}
// A document added to another collection directly has no Library row at all.
for (const ref of allCollectionReferences()) {
  if (!STANDARDS_MAP.has(ref.id)) STANDARDS_MAP.set(ref.id, fromCollection(ref))
}

/** Total number of standards in the registry */
export const standardsCount = STANDARDS_MAP.size

/**
 * Look up a standard by its library reference ID.
 * Throws if the standard is not found — this is intentional:
 * a build-time error is better than a silent broken reference.
 */
export function getStandard(id: string): StandardRef {
  const std = STANDARDS_MAP.get(id)
  if (!std) {
    throw new Error(
      `[standardsRegistry] Unknown standard: "${id}". ` +
        'Add it to the library CSV (reference_id column).'
    )
  }
  return std
}

/**
 * Safe lookup — returns undefined instead of throwing.
 * Use when the standard may legitimately not exist (e.g., conditional rendering).
 */
export function findStandard(id: string): StandardRef | undefined {
  return STANDARDS_MAP.get(id)
}

/** Every document a reader can open: the Library and the other collections, without retired rows. */
export function openStandards(): StandardRef[] {
  return [...STANDARDS_MAP.values()].filter((s) => !s.retired)
}

/** Rows taken off the Library list: an old citation may still name one of them. */
export function retiredStandards(): StandardRef[] {
  return [...STANDARDS_MAP.values()].filter((s) => s.retired)
}

/** Check if a standard exists in the registry */
export function hasStandard(id: string): boolean {
  return STANDARDS_MAP.has(id)
}

/** Get all standards matching a document type (e.g., 'RFC', 'FIPS Standard') */
export function getStandardsByType(type: string): StandardRef[] {
  return libraryRecords.filter((s) => s.type.toLowerCase().includes(type.toLowerCase()))
}

// SPDX-License-Identifier: AGPL-3.0-only
// A record of the site by its own title and publisher, for the City's source lines and links.
// A record's id is what the address needs; a reader is shown the document's name instead.
import { libraryHref, resolveLibraryRef } from '@/components/Algorithms/libraryRef'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { findCollectionReference, type ReferenceCollection } from '@/data/referenceCollections'
import { retiredThreats, threatsData } from '@/data/threatsData'
import { threatHeadline } from './cityThreats'

export interface NamedRecord {
  title: string
  /** Who published the document; absent for the site's own Threats records. */
  publisher?: string
  href: string
  /** Where the site keeps the record: "in the Library". */
  place: string
  /** Our Library has not checked this record against the document yet: said beside its name. */
  unverified?: boolean
  /** For a Threats record: the document it rests on, by its own name, where it is published. */
  document?: { title: string; url: string }
}

const LIBRARY = new Map<string, LibraryItem>()
const addItem = (item: LibraryItem): void => {
  LIBRARY.set(item.referenceId, item)
  item.children?.forEach(addItem)
}
libraryData.forEach(addItem)
const THREATS = new Map(threatsData.map((t) => [t.threatId, t]))
const COLLECTION_PLACE: Record<ReferenceCollection, string> = {
  ai: 'in the AI library',
  quantum: 'among the quantum references',
  migrate: 'in the product catalog',
}

/** Who published a document whose Library record does not say yet, read from the document itself. */
const PUBLISHER_FROM_DOCUMENT: Readonly<Record<string, string>> = {
  'INCD-Alert-1855-PQC-2025': 'Israel National Cyber Directorate',
  'CISA-Insight-PQC-Critical-Infrastructure-2022':
    'US Cybersecurity and Infrastructure Security Agency',
  'ETSI-TR-119-476': 'ETSI',
  'TRAKS-ERTMS-Key-Management-ACSAC-2017': 'University of Birmingham',
  'The-Discontinuation-of-TradeLens-and-What-Can-Be-Learned-Cry': 'German Aerospace Center',
  'Secure-Satellite-Software-Defined-Payloads-with-High-Assuran': 'Cryspen and Parsimoni',
  'ZIP-302-Standardized-Memo-Field-Format': 'Zcash Improvement Proposals',
  'Verifiable-Credential-Forgery-Defense-v1-0': 'W3C draft specification',
  'E-Skimming-Skimming-Online-Customer-Payment-Data-From-Websit':
    'US Cybersecurity and Infrastructure Security Agency',
  'Bangladesh-Bank-Cyber-Heist-Incident-Analysis': 'Georgia Institute of Technology',
  'FAA-Request-for-Information-Post-Quantum-Cryptography-Suppor':
    'US Federal Aviation Administration',
}

/** Publishers our records name by a short form, a document number or a legal entity. */
const PUBLISHER_IN_FULL: Readonly<Record<string, string>> = {
  cloudsa: 'Cloud Security Alliance',
  'NIST SP 800-63B-4': 'NIST',
  'Uptane Community; Joint Development Foundation Projects, LLC, Uptane Series': 'Uptane',
  'U.S. Department of Homeland Security, Science and Technology Directorate':
    'US Department of Homeland Security',
  'Cybersecurity and Infrastructure Security Agency CISA':
    'Cybersecurity and Infrastructure Security Agency',
}

/** Threats records that name their document by a whole citation: the document's own title, used only
 *  while the record still names that document. */
const DOCUMENT_TITLE: Readonly<Record<string, string>> = {
  'CI-007':
    'Evaluating cryptographic vulnerabilities created by quantum computing in industrial control systems',
  'CROSS-010': 'How can RPKI be made quantum-safe?',
}

const documentTitleOf = (threatId: string, mainSource: string): string => {
  const title = Object.hasOwn(DOCUMENT_TITLE, threatId) ? DOCUMENT_TITLE[threatId] : undefined
  return title && mainSource.includes(title) ? title : mainSource
}

/** A document the Library holds, or undefined: nothing is named that the Library does not name. */
export function libraryRecord(ref: string): NamedRecord | undefined {
  const item = LIBRARY.get(resolveLibraryRef(ref) ?? ref)
  if (!item?.documentTitle) return undefined
  return {
    title: item.documentTitle,
    publisher: item.authorsOrOrganization || PUBLISHER_FROM_DOCUMENT[item.referenceId],
    href: libraryHref(ref),
    place: 'in the Library',
    unverified: /^unverified/i.test(item.documentStatus),
  }
}

/** A cited document wherever the site keeps it: many moved from the Library to the AI, quantum or product pages. */
export function documentRecord(ref: string): NamedRecord | undefined {
  const moved = findCollectionReference(ref)
  if (!moved) return libraryRecord(ref)
  return {
    title: moved.title,
    publisher: moved.publisher || undefined,
    href: moved.pageLink,

    place: COLLECTION_PLACE[moved.collection],
  }
}

/** "NIST" as it is; a list of authors by the first of them, without their employers in brackets. */
export function publisherInWords(publisher: string): string {
  const full = PUBLISHER_IN_FULL[publisher]
  if (full) return full
  // The brackets go first: what they hold may itself be a list.
  const names = publisher
    .replace(/\s*\([^()]*\)/g, '')
    .split(/\s*;\s*/)
    .map((name) => name.replace(/\s*\(.*$/, ''))
    .filter(Boolean)
    // Groups of authors, each a list of its own.
    .flatMap((name, _, all) => (all.length > 1 ? name.split(/\s*,\s*/) : [name]))
  if (!names.length) return publisher
  const list = names.length > 1 ? names : names[0].length > 60 ? names[0].split(/\s*,\s*/) : names
  if (list.length > 2) return `${list[0]} and others`
  return list.join(' and ')
}

/** The record a story is based on: a threat, a document of the AI library or one of the Library. */
export function storyRecord(recordId: string): NamedRecord {
  const href = `/threats?open=${encodeURIComponent(recordId)}`
  const threat = THREATS.get(recordId)
  if (threat)
    return {
      title: threatHeadline(threat),
      href,
      place: 'on the Threats page',
      document: { title: documentTitleOf(recordId, threat.mainSource), url: threat.sourceUrl },
    }
  // A record retired since keeps its address: the Threats page says what happened to it.
  if (retiredThreats.has(recordId))
    return { title: 'A record since withdrawn', href, place: 'on the Threats page' }
  return (
    documentRecord(recordId) ?? {
      title: 'Search the Library for this document',
      href: libraryHref(recordId),
      place: 'in the Library',
    }
  )
}

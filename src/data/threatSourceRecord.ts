// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Library record of the document a threat cites, and what kind of document it is.
 *
 * The record is found in this order: a reviewed link of the threat (`related_standards`,
 * `secondary_source_ref`) that has the threat's own source address; any open document with that
 * address; an open document whose full title is written in the threat's source line (the same
 * document kept at another address). When the only copy is a retired one that names its successor,
 * the successor is offered as the newer version. A threat with none has no Library record, and none
 * is guessed.
 */
import {
  findStandard,
  openStandards,
  retiredStandards,
  type StandardRef,
} from './standardsRegistry'
import { getTrustedSource, type TrustedSource } from './trustedSourcesData'
import type { ThreatItem } from './threatsData'

/** An address without what does not change the document: scheme, `www.`, last slash, fragment. */
export function sameDocumentKey(address: string | undefined): string | null {
  if (!address?.trim()) return null
  try {
    const u = new URL(address.trim())
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    let path = u.pathname
    try {
      path = decodeURIComponent(path)
    } catch {
      // A path that is not valid percent-encoding is compared as it is written.
    }
    return `${host}${path.replace(/\/{2,}/g, '/').replace(/\/$/, '')}${u.search}`
  } catch {
    return null
  }
}

const words = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** A shorter title ("Post-Quantum Cryptography") names a subject, not one document. */
const MIN_TITLE_WORDS = 5

export interface ThreatSourceRecord {
  record: StandardRef
  /** `newer`: the Library holds a later version of the cited document. */
  matchedBy: 'address' | 'title' | 'newer'
}

export function findSourceRecord(
  threat: Pick<ThreatItem, 'mainSource' | 'sourceUrl' | 'relatedStandards' | 'secondarySources'>,
  documents: readonly StandardRef[],
  byId: (id: string) => StandardRef | undefined,
  retired: readonly StandardRef[] = []
): ThreatSourceRecord | null {
  const key = sameDocumentKey(threat.sourceUrl)
  if (key) {
    const reviewed = [
      ...(threat.relatedStandards ?? []),
      ...(threat.secondarySources ?? []).map((s) => s.ref),
    ].flatMap((id) => byId(id) ?? [])
    const record = [...reviewed, ...documents].find(
      (d) => !d.retired && sameDocumentKey(d.url) === key
    )
    if (record) return { record, matchedBy: 'address' }
  }
  const line = ` ${words(threat.mainSource)} `
  const titled = documents.filter((d) => {
    const title = words(d.title)
    return title.split(' ').length >= MIN_TITLE_WORDS && line.includes(` ${title} `)
  })
  // Two documents with the title: which one is cited is not known, so neither is claimed.
  if (titled.length === 1) return { record: titled[0], matchedBy: 'title' }
  const replaced = key ? retired.find((d) => sameDocumentKey(d.url) === key) : undefined
  const newer = replaced?.supersededBy ? byId(replaced.supersededBy) : undefined
  return newer && !newer.retired ? { record: newer, matchedBy: 'newer' } : null
}

let documents: StandardRef[] | null = null
let retiredDocuments: StandardRef[] | null = null

/** `findSourceRecord` against the Library and the other collections. */
export function threatSourceRecord(threat: ThreatItem): ThreatSourceRecord | null {
  documents ??= openStandards()
  retiredDocuments ??= retiredStandards()
  return findSourceRecord(threat, documents, findStandard, retiredDocuments)
}

/** Whether a document id names the very document the threat cites. */
export function isOwnSource(threat: ThreatItem, ref: string): boolean {
  const own = threatSourceRecord(threat)
  const other = findStandard(ref)
  if (!other) return false
  if (own && own.matchedBy !== 'newer' && own.record.id === other.id) return true
  const key = sameDocumentKey(threat.sourceUrl)
  return key !== null && sameDocumentKey(other.url) === key
}

const ISSUER: Record<TrustedSource['sourceType'], string> = {
  Government: 'a government or public body',
  Standards_Body: 'a standards or international body',
  Industry_Workgroup: 'an industry group',
  Academic: 'a research organization',
  Industry_Analyst: 'a company or research firm',
  Vendor: 'a vendor',
  Open_Source_Project: 'an open-source project',
}

const hostOf = (address: string): string => {
  try {
    return new URL(address).hostname.toLowerCase()
  } catch {
    return ''
  }
}
/** A government's own address: nsa.gov, defense.gov, army.mil, cyber.gov.au, ncsc.gov.uk, moda.gov.tw. */
const isGovernmentHost = (host: string) => /(^|\.)(gov|mil)(\.[a-z]{2})?$/.test(host)
/** A blog, by its address. A post there may be a guest's: it is not the publisher's formal document. */
const isBlog = (address: string) =>
  /^blogs?\./.test(hostOf(address)) || /^https?:\/\/[^/]+\/(?:[^/]+\/)?blogs?\//i.test(address)

/**
 * What kind of document the source is, in words, or null when nothing says. The document's own
 * description (a thesis, a draft) wins, then its type in the Library, then who issued it: a document
 * on a government's own address is a government document, whatever the registry says. How good
 * the ADDRESS is (`source_url_quality`) says nothing about the document, so it is not used.
 */
export function sourceKindText(
  threat: Pick<ThreatItem, 'mainSource' | 'sourceUrl' | 'peerReviewed'>,
  documentType: string | undefined,
  issuerType: TrustedSource['sourceType'] | undefined
): string | null {
  const line = threat.mainSource
  if (/\b(ph\.?d\.?|doctoral|master'?s?)\b.*\bthesis\b|\bdissertation\b/i.test(line))
    return 'university thesis'
  if (documentType === 'Internet-Draft' || /\/doc\/(html\/)?draft-|\/draft-/.test(threat.sourceUrl))
    return 'Internet-Draft (work in progress, not a standard)'
  // Before the Library type: a technical report is filed under Standard there, and is not one.
  if (/\bETSI TR \d/.test(line)) return 'technical report from a standards body'
  if (documentType === 'RFC') return 'IETF RFC'
  if (documentType === 'Standard') return 'published standard or specification'
  if (documentType === 'Regulation') return 'law or regulation'
  if (
    documentType === 'Research Paper' ||
    (issuerType === 'Academic' && (!documentType || threat.peerReviewed === 'yes'))
  )
    return threat.peerReviewed === 'yes'
      ? 'peer-reviewed research paper'
      : 'research paper (not marked as peer reviewed)'
  // eslint-disable-next-line security/detect-object-injection -- closed union
  const issuer = isGovernmentHost(hostOf(threat.sourceUrl))
    ? ISSUER.Government
    : issuerType && ISSUER[issuerType]
  if (isBlog(threat.sourceUrl))
    return issuer ? `blog article on the website of ${issuer}` : 'blog article'
  if (documentType === 'Article') return issuer ? `web article from ${issuer}` : 'web article'
  // Filed as a reference and not a file to download: a page of the issuer's website.
  if (documentType === 'Reference' && !/pdf|\.docx?$/i.test(threat.sourceUrl))
    return issuer ? `web page from ${issuer}` : 'web page'
  return issuer ? `document from ${issuer}` : null
}

/** "Source type: university thesis" for a threat, or null when nothing says what the source is. */
export function threatSourceKindLine(threat: ThreatItem): string | null {
  const kind = sourceKindText(
    threat,
    threatSourceRecord(threat)?.record.type,
    threat.trustedSourceId ? getTrustedSource(threat.trustedSourceId)?.sourceType : undefined
  )
  return kind ? `Source type: ${kind}` : null
}

// SPDX-License-Identifier: AGPL-3.0-only
import Papa from 'papaparse'
import { changedFields, compareDatasets, type ItemStatus } from '../utils/dataComparison'
import { loadLatestCSV, splitPipe, parseIntSafe } from './csvUtils'
import { getThreatLineage } from './threatClaimStatus'
import { parseCountry } from './dimensionColumns'
import {
  canonicalThreatIndustry,
  isPublishedThreatStatus,
  isRetiredThreatStatus,
  parseThreatClass,
  UNRATED_CRITICALITY,
  type ReviewedThreatClass,
} from './threatRowRules'
import { parseThreatRecordType, type ThreatRecordType } from './threatRecordTypes'

export interface ThreatData {
  industry: string
  threatId: string
  /** A short readable title (at most 8 words) from the `title` column. Absent until the column is
   *  filled: the record viewer then shows the tag and says the title is taken from the summary. */
  title?: string
  /** The country the threat's own source names, one name per country (D13), from the `country` column. Absent
   *  until the column is filled: the record viewer then says "Not mapped" once any threat has one. */
  country?: string
  description: string
  /** 'Unrated' when the CSV cell is blank — shown as such, never guessed. */
  criticality: 'Critical' | 'High' | 'Medium' | 'Medium-High' | 'Low' | 'Unrated'
  cryptoAtRisk: string
  pqcReplacement: string
  mainSource: string
  sourceUrl: string
  accuracyPct?: number
  relatedModules: string[]
  /** Library reference ids from `related_standards` (';'-joined). Shown as
   *  Library links only where the Library holds the id (threatStandardLinks). */
  relatedStandards?: string[]
  peerReviewed?: 'yes' | 'no' | 'partial'
  vettingBody?: string[]
  sourceUrlQuality?: string
  /** The trusted-sources registry id backing this record. Present on most
   *  active rows; parsed from the CSV since 2026-08-10 (B+ remediation 4.3) so
   *  `evidenceStrength` can weigh "who says this" rather than only how
   *  confident the extraction was. */
  trustedSourceId?: string
  trustedSourceIdStatus?: string
  dataQualityNotes?: string
  confidenceScore?: number
  applicableIndustriesNormalized?: string[]
  lastVerified?: string
  /** A copy of the cited document is saved, so the record was checked against the document itself. */
  sourceSaved?: boolean
  status?: 'New' | 'Updated'
  /** For an Updated record: which of its fields the latest update changed. */
  changedFields?: string[]
  /** Approved second sources (library referenceIds) and the claim columns
   *  each one states — from `secondary_source_ref` + `secondary_claims`,
   *  written only by an approved second-source review item (2026-09-24). */
  secondarySources?: SecondarySource[]
  /** The reviewed threat class from `threat_class` (ruling R1, 2026-09-24).
   *  Every published row carries one (validator TP-4). */
  threatClass?: ReviewedThreatClass
  /** Publisher of the original document when `source_url` points at a mirror
   *  copy (e.g. "PCI Security Standards Council") — the link says so. */
  sourceMirrorOf?: string
  /** Editorial kind: keeps scenarios, policy signals and evidence from being
   * presented as if they were one comparable severity-ranked population. */
  recordType?: ThreatRecordType
}

export interface SecondarySource {
  /** Library referenceId, e.g. "RFC 7935". */
  ref: string
  /** Claim columns it states: threat_description | crypto_at_risk | pqc_replacement. */
  claims: string[]
  /** Of these, the ones that the row's own cited document does not state. Absent: not known. */
  only?: string[]
}

/**
 * `secondary_claims` is either plain columns ("threat_description") when the
 * row has one second source, or `column@ref` pairs when claims rest on
 * different documents ("crypto_at_risk@RFC 6605;pqc_replacement@draft-x-00").
 * Both are ';'-separated. A pair naming a ref the row does not list is kept
 * out rather than guessed onto another source. `onlyCell` (';'-separated columns) names the claims
 * that the row's own cited document does not state; blank says nothing about it.
 */
export function parseSecondarySources(
  refCell?: string,
  claimsCell?: string,
  onlyCell?: string
): SecondarySource[] {
  const refs = (refCell ?? '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  if (refs.length === 0) return []
  const parts = (claimsCell ?? '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  const byRef = new Map<string, string[]>(refs.map((r) => [r, []]))
  for (const part of parts) {
    const at = part.indexOf('@')
    if (at < 0) {
      if (refs.length === 1) byRef.get(refs[0])?.push(part)
      continue
    }
    byRef.get(part.slice(at + 1).trim())?.push(part.slice(0, at).trim())
  }
  const notInOwn = new Set((onlyCell ?? '').split(';').map((s) => s.trim()))
  return refs.map((ref) => {
    const claims = byRef.get(ref) ?? []
    const only = claims.filter((c) => notInOwn.has(c))
    return only.length ? { ref, claims, only } : { ref, claims }
  })
}

export type ThreatItem = ThreatData

interface RawThreatRow {
  industry: string
  threat_id: string
  /** Added 2026-11-26 (UX grammar D2); absent from older files and blank until filled. */
  title?: string
  /** Added 2026-11-27 (UX grammar D9); absent from older files and blank until filled. */
  country?: string
  threat_description: string
  criticality: string
  crypto_at_risk: string
  pqc_replacement: string
  main_source: string
  source_url: string
  accuracy_pct: string
  related_modules: string
  trusted_source_id: string
  local_file: string
  peer_reviewed: string
  vetting_body: string
  source_url_quality: string
  trusted_source_id_status: string
  data_quality_notes: string
  confidence_score?: string
  last_verified?: string
  applicable_industries_normalized?: string
  status?: string
  deprecated_at?: string
  deprecated_reason?: string
  secondary_source_ref?: string
  related_standards?: string
  secondary_claims?: string
  /** Claims that only a second source states; absent from older files and blank until filled. */
  secondary_only_claims?: string
  threat_class?: string
  source_mirror_of?: string
  record_type?: string
}

export const THREATS_FILE_RE =
  /quantum_threats_hsm_industries_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/

const modules = import.meta.glob('./quantum_threats_hsm_industries_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function transformThreat(row: RawThreatRow): ThreatData | null {
  // Retired (deprecated/obsolete) and not-yet-filled (draft) rows never reach
  // the page — one predicate shared with the RAG corpus generator.
  if (!isPublishedThreatStatus(row.status)) return null
  const pct = parseIntSafe(row.accuracy_pct)
  return {
    industry: canonicalThreatIndustry(row.industry || ''),
    threatId: row.threat_id || '',
    title: row.title?.trim() || undefined,
    country: parseCountry(row.country),
    description: row.threat_description || '',
    criticality: (row.criticality?.trim() as ThreatData['criticality']) || UNRATED_CRITICALITY,
    cryptoAtRisk: row.crypto_at_risk || '',
    pqcReplacement: row.pqc_replacement || '',
    mainSource: row.main_source || '',
    sourceUrl: row.source_url || '',
    accuracyPct: pct || undefined,
    relatedModules: splitPipe(row.related_modules),
    relatedStandards: (row.related_standards ?? '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean),
    peerReviewed: (row.peer_reviewed?.toLowerCase() as ThreatData['peerReviewed']) || undefined,
    vettingBody: row.vetting_body
      ? row.vetting_body
          .split(';')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : undefined,
    sourceUrlQuality: row.source_url_quality || undefined,
    trustedSourceId: row.trusted_source_id || undefined,
    trustedSourceIdStatus: row.trusted_source_id_status || undefined,
    dataQualityNotes: row.data_quality_notes || undefined,
    confidenceScore: row.confidence_score ? Number(row.confidence_score) : undefined,
    lastVerified: row.last_verified || undefined,
    sourceSaved: Boolean(row.local_file?.trim()) || undefined,
    threatClass: parseThreatClass(row.threat_class),
    sourceMirrorOf: row.source_mirror_of?.trim() || undefined,
    recordType: parseThreatRecordType(row.record_type?.trim() ?? null) ?? undefined,
    secondarySources: (() => {
      const found = parseSecondarySources(
        row.secondary_source_ref,
        row.secondary_claims,
        row.secondary_only_claims
      )
      return found.length ? found : undefined
    })(),
    applicableIndustriesNormalized: row.applicable_industries_normalized
      ? row.applicable_industries_normalized
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined,
  }
}

const {
  data: currentItems,
  previousData: previousItems,
  metadata,
} = loadLatestCSV<RawThreatRow, ThreatData>(
  modules,
  THREATS_FILE_RE,
  transformThreat,
  true // withPrevious for status badges
)

// Compute status map
// (`recordType` and `title` are left out: a snapshot made before the column existed has none,
// and adding the column must not mark every row Updated.)
const withoutRecordType = (items: ThreatData[]) =>
  items.map((item) => ({ ...item, recordType: undefined, title: undefined }))
const comparedItems = withoutRecordType(currentItems)
const comparedBefore = withoutRecordType(previousItems ?? [])
const statusMap = previousItems
  ? compareDatasets(comparedItems, comparedBefore, 'threatId')
  : new Map<string, ItemStatus>()
const beforeById = new Map(comparedBefore.map((t) => [t.threatId, t]))
const changedById = new Map(
  comparedItems
    .filter((t) => statusMap.get(t.threatId) === 'Updated')
    .map((t) => [t.threatId, changedFields(t, beforeById.get(t.threatId)!, 'threatId')])
)

// Inject status
export const threatsData: ThreatData[] = currentItems.map((item) => ({
  ...item,
  status: statusMap.get(item.threatId),
  changedFields: changedById.get(item.threatId),
}))

export const threatsMetadata = metadata

/** A retired (deprecated/obsolete) threat: just enough to tell a reader who
 *  follows an old link what happened to it. */
export interface RetiredThreat {
  threatId: string
  deprecatedAt?: string
  deprecatedReason?: string
}

function transformRetired(row: RawThreatRow): RetiredThreat | null {
  if (!isRetiredThreatStatus(row.status) || !row.threat_id) return null
  return {
    threatId: row.threat_id,
    deprecatedAt: row.deprecated_at?.trim() || undefined,
    deprecatedReason: row.deprecated_reason?.trim() || undefined,
  }
}

/** Retired rows of the latest snapshot, by id — so `/threats?id=<retired>`
 *  can say the entry was retired instead of silently showing nothing. */
export const retiredThreats: ReadonlyMap<string, RetiredThreat> = new Map(
  loadLatestCSV<RawThreatRow, RetiredThreat>(modules, THREATS_FILE_RE, transformRetired).data.map(
    (r) => [r.threatId, r]
  )
)

/** A drafted threat: held off the page until a document that states it is
 *  on file (the 2026-09-24 claim check drafted rows whose cited document
 *  never states the quantum risk). Only its sector is exposed — so a sector
 *  whose every threat is awaiting a source stays a KNOWN sector (links to it
 *  are hidden, not broken) rather than vanishing from the vocabulary. */
function transformDraft(row: RawThreatRow): { threatId: string; industry: string } | null {
  if (isPublishedThreatStatus(row.status) || isRetiredThreatStatus(row.status) || !row.threat_id)
    return null
  return { threatId: row.threat_id, industry: canonicalThreatIndustry(row.industry || '') }
}

/** Drafted threats of the latest snapshot: id → sector. */
export const draftThreatIndustries: ReadonlyMap<string, string> = new Map(
  loadLatestCSV<RawThreatRow, { threatId: string; industry: string }>(
    modules,
    THREATS_FILE_RE,
    transformDraft
  ).data.map((r) => [r.threatId, r.industry])
)

/** Every sector the Threats page knows: those with a published threat plus
 *  those whose threats are all drafted (awaiting a source). */
export const knownThreatIndustries: ReadonlySet<string> = new Set([
  ...threatsData.map((t) => t.industry),
  ...draftThreatIndustries.values(),
])

export const THREATS_COUNT = threatsData.length

// Standalone CSV parser for use by tests and RAG corpus generator
export function parseThreatsCSV(csvContent: string): ThreatData[] {
  if (!csvContent.trim()) return []
  const { data } = Papa.parse(csvContent.trim(), {
    header: true,
    skipEmptyLines: true,
  })
  return (data as RawThreatRow[]).map(transformThreat).filter((r): r is ThreatData => r !== null)
}

/**
 * Sort key for "best-evidenced first" (the researcher's evidence sort) —
 * LINEAGE ONLY since ruling R2 (2026-09-24): whether the cited document was
 * confirmed to be the one the row names, how many of the row's three claims it
 * was found to state, and whether a trusted-source id backs the row. The old
 * extraction-confidence and "stated accuracy" components are gone: they were
 * scores about the extraction, not evidence about the claim. A record the
 * ledger has not checked scores zero on those parts — "we don't know" sorts
 * below "we checked", never above it. Used for ordering only; never shown as
 * a number.
 */
export function evidenceStrength(threat: ThreatItem): number {
  const lineage = getThreatLineage(threat.threatId)
  const source = lineage.sourceConfirmed ? 40 : 0
  const claims = lineage.supported * 15
  const sourced = threat.trustedSourceId?.trim() ? 15 : 0
  return source + claims + sourced
}

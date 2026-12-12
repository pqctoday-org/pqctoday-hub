// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Quantum references: their own collection, separate from the Library (owner, 9 Dec 2026).
 * Quantum technology only: quantum computing as a threat to today's cryptography, and quantum
 * technology that protects (QKD, QRNG, quantum networks, quantum-based cryptography). PQC is not
 * quantum technology and stays in the Library.
 *
 * - quantum_documents_MMDDYYYY.csv: one row per document. A document moved from the Library keeps
 *   its reference id (origin "library"); a document lives in one collection only.
 * - quantum_findings_MMDDYYYY.csv: one row per REVIEWED finding, filed by side and direction
 *   (owner, 9 Dec 2026: "track both progress and limitations"), with the milestone figures when
 *   the finding gives them. Proposed findings stay out of the Hub.
 */
import { loadLatestCSV, splitSemicolon } from './csvUtils'
import { filterActive } from './loaderUtils'
import { parseJsonList, splitBar, type ReferenceOrigin } from './aiReferencesData'
import type { QuantumGuidance, QuantumStandard } from './quantumFindingTypes'

export const QUANTUM_SIDES = ['threat', 'protection'] as const
export type QuantumSide = (typeof QUANTUM_SIDES)[number]
export const QUANTUM_TOPICS = [
  'error-correction',
  'algorithms',
  'scalability',
  'qubit-quality',
  'speed',
  'stability',
  'cost',
  'availability',
  'accessibility',
  'timeline',
  'policy',
] as const
export type QuantumTopic = (typeof QUANTUM_TOPICS)[number]
/** The technology a document is about ('overview' for a work covering everything). */
export const QUANTUM_AREAS = [
  'quantum-computing',
  'qkd',
  'qrng',
  'network',
  'quantum-based-cryptography',
  'overview',
] as const
export type QuantumArea = (typeof QUANTUM_AREAS)[number]
export const QUANTUM_DIRECTIONS = ['progress', 'limitation'] as const
export type QuantumDirection = (typeof QUANTUM_DIRECTIONS)[number]

const isIn =
  <T extends string>(list: readonly T[]) =>
  (v: string): v is T =>
    (list as readonly string[]).includes(v)
const isSide = isIn(QUANTUM_SIDES)
const isTopic = isIn(QUANTUM_TOPICS)
const isArea = isIn(QUANTUM_AREAS)
const isDirection = isIn(QUANTUM_DIRECTIONS)

/** Normalize extraction technology labels (e.g. 'quantum-network' -> 'network') to QuantumArea. */
export function normalizeQuantumArea(value: string): QuantumArea | undefined {
  const v = value.trim().toLowerCase()
  if (!v) return undefined
  if (v === 'quantum-network') return 'network'
  return isArea(v) ? v : undefined
}

function parseStandardJson(raw: string | undefined): QuantumStandard | undefined {
  if (!raw?.trim()) return undefined
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
    const specifies = typeof parsed.specifies === 'string' ? parsed.specifies.trim() : ''
    if (!specifies) return undefined
    const rawQuotes = Array.isArray(parsed.quotes)
      ? parsed.quotes
      : Array.isArray(parsed.supporting_sentences)
        ? parsed.supporting_sentences
        : []
    return {
      specifies,
      version: typeof parsed.version === 'string' ? parsed.version.trim() : '',
      status: typeof parsed.status === 'string' ? parsed.status.trim() : '',
      quotes: rawQuotes.filter((q): q is string => typeof q === 'string' && q.trim().length > 0),
    }
  } catch {
    return undefined
  }
}

function parseGuidanceJson(raw: string | undefined): QuantumGuidance[] {
  const list = parseJsonList(raw)
  const out: QuantumGuidance[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const obj = item as Record<string, unknown>
    const whatToDo =
      typeof obj.whatToDo === 'string'
        ? obj.whatToDo.trim()
        : typeof obj.what_to_do === 'string'
          ? obj.what_to_do.trim()
          : ''
    if (!whatToDo) continue
    const rawQuotes = Array.isArray(obj.quotes)
      ? obj.quotes
      : Array.isArray(obj.supporting_sentences)
        ? obj.supporting_sentences
        : []
    out.push({
      issuer: typeof obj.issuer === 'string' ? obj.issuer.trim() : '',
      whatToDo,
      deadline: typeof obj.deadline === 'string' ? obj.deadline.trim() : '',
      quotes: rawQuotes.filter((q): q is string => typeof q === 'string' && q.trim().length > 0),
    })
  }
  return out
}

export interface QuantumDocument {
  referenceId: string
  title: string
  url: string
  publisher: string
  /** YYYY, YYYY-MM or YYYY-MM-DD, as the document gives it. */
  date: string
  kind: string
  sides: QuantumSide[]
  area: QuantumArea
  topics: QuantumTopic[]
  /** The page's reference work, shown first. */
  referenceWork: boolean
  summary: string
  /** The Learn modules this document is a reference for. */
  moduleIds: string[]
  localFile: string
  trustedSourceId: string
  origin: ReferenceOrigin
  status: string
  deprecatedAt: string
  deprecatedReason: string
  /** Optional reviewed standard profile (from standard_json column when present). */
  standard?: QuantumStandard
  /** Optional reviewed defender guidance (from guidance_json column when present). */
  guidance: QuantumGuidance[]
}

export interface QuantumReviewedFinding {
  findingId: string
  referenceId: string
  /** 'general' is a finding on neither side (sensing, funding, strategy). */
  side: QuantumSide | 'general'
  direction: QuantumDirection
  topic: QuantumTopic
  technology: string
  shown: string
  date: string
  organisation: string
  /** demonstrated, simulated, assessment, forecast, roadmap or other. */
  claimStatus: string
  claimSource: string
  physicalQubits: string
  logicalQubits: string
  errorRate: string
  algorithmThreatened: string
  resourcesNeeded: string
  crqcExpected: string
  answers: unknown[]
  quotes: string[]
  reviewedBy: string
  reviewedAt: string
  status: string
}

interface RawDocument {
  reference_id: string
  document_title: string
  download_url: string
  authors_or_organization: string
  initial_publication_date: string
  document_type: string
  quantum_sides: string
  quantum_area: string
  quantum_topics: string
  reference_work: string
  short_description: string
  module_ids: string
  local_file: string
  trusted_source_id: string
  origin: string
  status: string
  deprecated_at: string
  deprecated_reason: string
  standard_json?: string
  guidance_json?: string
}

interface RawFinding {
  finding_id: string
  reference_id: string
  side: string
  direction: string
  topic: string
  technology: string
  what_was_shown: string
  finding_date: string
  organisation: string
  claim_status: string
  claim_source: string
  physical_qubits: string
  logical_qubits: string
  error_rate: string
  algorithm_threatened: string
  resources_needed: string
  crqc_expected: string
  answers_json: string
  supporting_sentences: string
  reviewed_by: string
  reviewed_at: string
  status: string
}

const DOC_HEADERS: (keyof RawDocument)[] = [
  'reference_id',
  'document_title',
  'download_url',
  'authors_or_organization',
  'initial_publication_date',
  'document_type',
  'quantum_sides',
  'quantum_area',
  'quantum_topics',
  'reference_work',
  'short_description',
  'module_ids',
  'local_file',
  'trusted_source_id',
  'origin',
  'status',
  'deprecated_at',
  'deprecated_reason',
  'standard_json',
  'guidance_json',
]

export function toQuantumDocument(r: RawDocument): QuantumDocument | null {
  const referenceId = r.reference_id?.trim()
  const area = r.quantum_area?.trim() ?? ''
  const sides = splitSemicolon(r.quantum_sides).filter(isSide)
  if (!referenceId || !isArea(area) || sides.length === 0) return null
  return {
    referenceId,
    title: r.document_title?.trim() ?? '',
    url: r.download_url?.trim() ?? '',
    publisher: r.authors_or_organization?.trim() ?? '',
    date: r.initial_publication_date?.trim() ?? '',
    kind: r.document_type?.trim() || 'Document',
    sides,
    area,
    topics: splitSemicolon(r.quantum_topics).filter(isTopic),
    referenceWork: r.reference_work?.trim().toLowerCase() === 'yes',
    summary: r.short_description?.trim() ?? '',
    moduleIds: splitSemicolon(r.module_ids),
    localFile: r.local_file?.trim() ?? '',
    trustedSourceId: r.trusted_source_id?.trim() ?? '',
    origin: r.origin?.trim() === 'library' ? 'library' : 'quantum-list',
    status: r.status?.trim() || 'active',
    deprecatedAt: r.deprecated_at?.trim() ?? '',
    deprecatedReason: r.deprecated_reason?.trim() ?? '',
    standard: parseStandardJson(r.standard_json),
    guidance: parseGuidanceJson(r.guidance_json),
  }
}

export function toQuantumFinding(r: RawFinding): QuantumReviewedFinding | null {
  const findingId = r.finding_id?.trim()
  const side = r.side?.trim() ?? ''
  const direction = r.direction?.trim() ?? ''
  const topic = r.topic?.trim() ?? ''
  if (!findingId || !r.reference_id?.trim()) return null
  if (!(isSide(side) || side === 'general') || !isDirection(direction) || !isTopic(topic))
    return null
  return {
    findingId,
    referenceId: r.reference_id.trim(),
    side,
    direction,
    topic,
    technology: normalizeQuantumArea(r.technology ?? '') ?? r.technology?.trim() ?? '',
    shown: r.what_was_shown?.trim() ?? '',
    date: r.finding_date?.trim() ?? '',
    organisation: r.organisation?.trim() ?? '',
    claimStatus: r.claim_status?.trim() ?? '',
    claimSource: r.claim_source?.trim() ?? '',
    physicalQubits: r.physical_qubits?.trim() ?? '',
    logicalQubits: r.logical_qubits?.trim() ?? '',
    errorRate: r.error_rate?.trim() ?? '',
    algorithmThreatened: r.algorithm_threatened?.trim() ?? '',
    resourcesNeeded: r.resources_needed?.trim() ?? '',
    crqcExpected: r.crqc_expected?.trim() ?? '',
    answers: parseJsonList(r.answers_json),
    quotes: splitBar(r.supporting_sentences),
    reviewedBy: r.reviewed_by?.trim() ?? '',
    reviewedAt: r.reviewed_at?.trim() ?? '',
    status: r.status?.trim() || 'active',
  }
}

const docModules = import.meta.glob('./quantum_documents_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const findingModules = import.meta.glob('./quantum_findings_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const docs = loadLatestCSV<RawDocument, QuantumDocument>(
  docModules,
  /quantum_documents_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toQuantumDocument,
  false,
  DOC_HEADERS
)
const findings = loadLatestCSV<RawFinding, QuantumReviewedFinding>(
  findingModules,
  /quantum_findings_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toQuantumFinding
)

/** Every row, retired ones included (for resolving an old citation). */
export const QUANTUM_DOCUMENTS_ALL: QuantumDocument[] = docs.data
/** The Quantum list. */
export const QUANTUM_DOCUMENTS: QuantumDocument[] = filterActive(docs.data)
/** Reviewed findings only. */
export const QUANTUM_REVIEWED_FINDINGS: QuantumReviewedFinding[] = filterActive(findings.data)
export const QUANTUM_DOCUMENTS_FILE = docs.metadata?.filename ?? null

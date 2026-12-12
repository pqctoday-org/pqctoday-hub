// SPDX-License-Identifier: AGPL-3.0-only
/**
 * AI references: their own collection, separate from the Library (owner, 9 Dec 2026).
 *
 * - ai_documents_MMDDYYYY.csv: one row per document. A document moved from the Library keeps its
 *   reference id (origin "library"); a document lives in one collection only.
 * - ai_findings_MMDDYYYY.csv: one row per REVIEWED finding. Proposed findings stay out of the Hub.
 *
 * Both are dated, self-contained CSVs with the status columns, read through filterActive.
 */
import { loadLatestCSV, splitSemicolon } from './csvUtils'
import { filterActive } from './loaderUtils'

export const AI_TAGS = [
  'threat',
  'detection',
  'remediation',
  'protecting-ai',
  'governance',
] as const
export type AiTag = (typeof AI_TAGS)[number]
const isAiTag = (v: string): v is AiTag => (AI_TAGS as readonly string[]).includes(v)

export type ReferenceOrigin = 'library' | 'ai-list' | 'quantum-list'

export interface AiDocument {
  referenceId: string
  title: string
  url: string
  publisher: string
  /** YYYY, YYYY-MM or YYYY-MM-DD, as the document gives it. */
  date: string
  kind: string
  tags: AiTag[]
  summary: string
  /** The Learn modules this document is a reference for. */
  moduleIds: string[]
  /** The saved copy of the document, relative to the evidence store. */
  localFile: string
  trustedSourceId: string
  origin: ReferenceOrigin
  status: string
  deprecatedAt: string
  deprecatedReason: string
}

export interface AiReviewedFinding {
  findingId: string
  referenceId: string
  topic: AiTag
  claimSource: string
  shown: string
  result: string
  conditions: string
  evidenceKind: string
  models: string[]
  /** The answers to the questions, as written at review: [{ question, choice, answer, quotes }]. */
  answers: unknown[]
  /** Optional cryptography rubric object for cryptography findings. */
  rubric: Record<string, string> | null
  /** Optional defender guidance items (Question 22): [{ issuer, whatToDo, deadline, quotes }]. */
  guidance: unknown[]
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
  ai_tags: string
  short_description: string
  module_ids: string
  local_file: string
  trusted_source_id: string
  origin: string
  status: string
  deprecated_at: string
  deprecated_reason: string
}

interface RawFinding {
  finding_id: string
  reference_id: string
  topic: string
  claim_source: string
  what_was_shown: string
  result: string
  conditions: string
  evidence_kind: string
  models: string
  answers_json: string
  rubric_json?: string
  guidance_json?: string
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
  'ai_tags',
  'short_description',
  'module_ids',
  'local_file',
  'trusted_source_id',
  'origin',
  'status',
  'deprecated_at',
  'deprecated_reason',
]

/** Quotes and lists are joined with " | " in one cell. */
export const splitBar = (v: string | undefined) =>
  (v ?? '')
    .split(' | ')
    .map((s) => s.trim())
    .filter(Boolean)

/** A JSON list cell; anything else reads as no answers. */
export function parseJsonList(v: string | undefined): unknown[] {
  if (!v?.trim()) return []
  try {
    const parsed: unknown = JSON.parse(v)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** A JSON object cell of string values; anything else reads as null. */
export function parseJsonObject(v: string | undefined): Record<string, string> | null {
  if (!v?.trim()) return null
  try {
    const parsed: unknown = JSON.parse(v)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const out: Record<string, string> = {}
    for (const [k, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof val === 'string' && val.trim()) out[k] = val.trim()
    }
    return Object.keys(out).length > 0 ? out : null
  } catch {
    return null
  }
}

export function toAiDocument(r: RawDocument): AiDocument | null {
  const referenceId = r.reference_id?.trim()
  if (!referenceId) return null
  return {
    referenceId,
    title: r.document_title?.trim() ?? '',
    url: r.download_url?.trim() ?? '',
    publisher: r.authors_or_organization?.trim() ?? '',
    date: r.initial_publication_date?.trim() ?? '',
    kind: r.document_type?.trim() || 'Document',
    tags: splitSemicolon(r.ai_tags).filter(isAiTag),
    summary: r.short_description?.trim() ?? '',
    moduleIds: splitSemicolon(r.module_ids),
    localFile: r.local_file?.trim() ?? '',
    trustedSourceId: r.trusted_source_id?.trim() ?? '',
    origin: r.origin?.trim() === 'library' ? 'library' : 'ai-list',
    status: r.status?.trim() || 'active',
    deprecatedAt: r.deprecated_at?.trim() ?? '',
    deprecatedReason: r.deprecated_reason?.trim() ?? '',
  }
}

export function toAiFinding(r: RawFinding): AiReviewedFinding | null {
  const findingId = r.finding_id?.trim()
  const topic = r.topic?.trim() ?? ''
  if (!findingId || !r.reference_id?.trim() || !isAiTag(topic)) return null
  return {
    findingId,
    referenceId: r.reference_id.trim(),
    topic,
    claimSource: r.claim_source?.trim() ?? '',
    shown: r.what_was_shown?.trim() ?? '',
    result: r.result?.trim() ?? '',
    conditions: r.conditions?.trim() ?? '',
    evidenceKind: r.evidence_kind?.trim() ?? '',
    models: splitSemicolon(r.models),
    answers: parseJsonList(r.answers_json),
    rubric: parseJsonObject(r.rubric_json),
    guidance: parseJsonList(r.guidance_json),
    quotes: splitBar(r.supporting_sentences),
    reviewedBy: r.reviewed_by?.trim() ?? '',
    reviewedAt: r.reviewed_at?.trim() ?? '',
    status: r.status?.trim() || 'active',
  }
}

const docModules = import.meta.glob('./ai_documents_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const findingModules = import.meta.glob('./ai_findings_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const docs = loadLatestCSV<RawDocument, AiDocument>(
  docModules,
  /ai_documents_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toAiDocument,
  false,
  DOC_HEADERS
)
const findings = loadLatestCSV<RawFinding, AiReviewedFinding>(
  findingModules,
  /ai_findings_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toAiFinding
)

/** Every row, retired ones included (for resolving an old citation). */
export const AI_DOCUMENTS_ALL: AiDocument[] = docs.data
/** The AI list. */
export const AI_DOCUMENTS: AiDocument[] = filterActive(docs.data)
/** Reviewed findings only. */
export const AI_REVIEWED_FINDINGS: AiReviewedFinding[] = filterActive(findings.data)
export const AI_DOCUMENTS_FILE = docs.metadata?.filename ?? null

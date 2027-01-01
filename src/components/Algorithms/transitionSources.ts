// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Which document stands behind a Transition Guide row: one for the date the old algorithm must go,
 * one for the status of its successor. Each opens the document's Library record when the Library
 * holds it, otherwise the page the data cites. A date with no recorded document says so.
 */
import { algorithmsData, type AlgorithmTransition } from '@/data/algorithmsData'
import { resolveLibraryRef } from './libraryRef'
import { symmetricDateRule } from './symmetricDateSources'
import {
  COMBINED_NO_END_DATE,
  hasClassicalPartDate,
  hasNoEndDate,
  transitionDateSource,
} from './transitionGuidance'

export interface RowSource {
  /** The document's own short name: "NIST IR 8547". */
  label: string
  href: string
  /** True for a Library record, false for a page outside the site. */
  inLibrary: boolean
}

const IR_8547_PDF = 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf'

function sourceFor(label: string, url: string): RowSource {
  const ref = resolveLibraryRef(label, url)
  return ref
    ? { label, href: `/library?ref=${encodeURIComponent(ref)}`, inLibrary: true }
    : { label, href: url, inLibrary: false }
}

/**
 * Names for the pages the data cites where the row's status text is a verdict ("Candidate", "Not
 * selected by NIST") and not the name of a document.
 */
const PAGE_NAMES: readonly (readonly [RegExp, string])[] = [
  [/csrc\.nist\.gov\/pubs\/ir\/(\d+)/, 'NIST IR $1'],
  [/csrc\.nist\.gov\/pubs\/sp\/800\/230/, 'NIST SP 800-230 (draft)'],
  [/round-3-additional-signatures/, 'NIST Round 3 additional signatures'],
  [/nist-advances-\d+-candidates/, 'NIST Round 3 announcement'],
  [/nist-selects-hqc/, 'NIST announcement of HQC'],
  [/post-quantum-cryptography-standardization/, 'NIST standardization project'],
  [/datatracker\.ietf\.org\/doc\/(draft-[a-z0-9-]+)/, '$1'],
  [/kpqc\.or\.kr/, 'KpqC competition site'],
  [/pqcrypto\.dev/, 'pqcrypto.dev'],
]

const DOCUMENT_TIERS: ReadonlySet<AlgorithmTransition['statusTier']> = new Set([
  'final',
  'regional',
])

/** The document or page behind the successor's status, or null when the row cites none. */
export function statusSource(
  t: Pick<AlgorithmTransition, 'status' | 'statusUrl' | 'statusTier'>
): RowSource | null {
  const url = t.statusUrl?.trim()
  if (!url) return null
  for (const [pattern, name] of PAGE_NAMES) {
    const m = pattern.exec(url)
    if (m) return sourceFor(name.replace('$1', m[1] ?? ''), url)
  }
  if (DOCUMENT_TIERS.has(t.statusTier)) return sourceFor(t.status, url)
  return sourceFor(new URL(url).hostname.replace(/^www\./, ''), url)
}

/** Dates that carry their own document in the row: a national body's list gives both. */
type DatedRow = Pick<
  AlgorithmTransition,
  | 'classical'
  | 'pqc'
  | 'deprecationDate'
  | 'region'
  | 'function'
  | 'status'
  | 'statusUrl'
  | 'statusTier'
>

export type DateSource =
  | {
      kind: 'document'
      source: RowSource
      /** When the line says more than "Date set by": what each document covers, in order. */
      parts?: { lead: string; source: RowSource }[]
      /** A sentence on the part of the date that no recorded document covers. */
      gap?: string
    }
  /** The row has a date and the data does not record who set it. */
  | { kind: 'not-recorded' }
  /** There is no date to source. */
  | { kind: 'none' }

/** A date that says a programme has not set one yet ("TBD — …"). */
const OPEN_DATE = /^TBD\b/

/**
 * The document that sets the row's transition date. A row whose own link is the successor's standard
 * (FrodoKEM's ISO document) takes the national guidance from a row of the same body with the same date.
 */
export function dateSource(t: DatedRow, rows: readonly DatedRow[] = algorithmsData): DateSource {
  const date = t.deprecationDate.trim()
  if (hasNoEndDate(t) || hasClassicalPartDate(t)) {
    const source = sourceFor('NIST IR 8547', IR_8547_PDF)
    return { kind: 'document', source, parts: [{ lead: 'Source:', source }] }
  }
  if (!date || OPEN_DATE.test(date)) return { kind: 'none' }
  const rule = symmetricDateRule(t)
  if (rule) {
    const parts = rule.parts.map((p) => ({ lead: p.lead, source: sourceFor(p.label, p.url) }))
    if (!rule.gap) return { kind: 'document', source: parts[0].source, parts }
    // The missing document counts once the Library holds it.
    const source = sourceFor(rule.gap.document.label, rule.gap.document.url)
    return source.inLibrary
      ? {
          kind: 'document',
          source: parts[0].source,
          parts: [...parts, { lead: rule.gap.document.lead, source }],
        }
      : { kind: 'document', source: parts[0].source, parts, gap: rule.gap.sentence }
  }
  const nist = transitionDateSource(t.deprecationDate, t.region)
  if (nist === 'nist-ir-8547')
    return { kind: 'document', source: sourceFor('NIST IR 8547', IR_8547_PDF) }
  if (nist === 'not-recorded') return { kind: 'not-recorded' }
  const guidance = [t, ...rows].find(
    (r) =>
      r.region === t.region &&
      r.statusTier === 'regional' &&
      r.deprecationDate.trim() === date &&
      r.statusUrl
  )
  const source = guidance ? statusSource(guidance) : null
  return source ? { kind: 'document', source } : { kind: 'not-recorded' }
}

/** The data's shorthand for "not decided", in words. The rest of the label stays as recorded. */
export function readerDate(label: string): string {
  return label
    .replace(/^TBD\s*[—-]\s*(.+)$/, 'No date set yet ($1)')
    .replace(/\bnational standard TBD\b/, 'national standard not published yet')
    .replace(/~(?=\d{4})/g, 'about ')
}

const NO_DATE = 'No transition date is published'

/** The transition date as the page prints it, with words for a row that has none. */
export function transitionDateWords(
  t: Pick<AlgorithmTransition, 'function' | 'pqc' | 'deprecationDate'>
): string {
  if (hasNoEndDate(t)) return COMBINED_NO_END_DATE
  if (hasClassicalPartDate(t)) return `Classical part: ${readerDate(t.deprecationDate)}`
  return readerDate(t.deprecationDate) || NO_DATE
}

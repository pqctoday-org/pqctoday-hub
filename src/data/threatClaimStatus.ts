// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Per-threat claim verdicts from the private claim ledger
 * (`public/threats/claim-status.json`, written by the data pipeline): for each
 * row, whether the document it cites TODAY states each claim. Verdict words
 * only — no document text, and none of the internal data_quality_notes.
 *
 * The page uses it for two things: the lineage lines of the detail view's
 * Evidence panel (ruling R2, 2026-09-24 — whether the cited document was
 * confirmed to be the document the row names, and how many of the row's
 * claims it was found to state), and the one-line reader caveat when the
 * cited document does not itself state the row's quantum-specific
 * description. Loaded the way trustScoreData loads the evidence manifests
 * (eager import.meta.glob), so a missing file means "not yet confirmed" and
 * "no caveat", never a crash.
 */

import type { SecondarySource, ThreatData } from './threatsData'

export type ClaimVerdict = 'supported' | 'undeterminable' | 'contradicted'

interface ClaimEntry {
  verdict?: string
  decidedAt?: string
  /** "second-source" or "codex-review" (a verdict reached by the Codex claim
   *  check, its quote found verbatim in the document); absent = the pipeline's
   *  own claim check. */
  basis?: string
  codexLog?: string
}

export interface ThreatClaimStatusFile {
  version?: number
  rows?: Record<string, { evidenceSha256?: string; claims?: Record<string, ClaimEntry> }>
}

const claimStatusModules = import.meta.glob('/public/threats/claim-status.json', {
  import: 'default',
  eager: true,
}) as Record<string, ThreatClaimStatusFile>

/** The bundled claim-status file, or null when it is not present. */
export const THREAT_CLAIM_STATUS: ThreatClaimStatusFile | null =
  Object.values(claimStatusModules)[0] ?? null

export const SOURCE_CAVEAT_TEXT =
  "The cited source is the regulation or standard behind this entry. It doesn't itself state the quantum-specific points above — those are our analysis."

export interface SourceCaveat {
  text: string
  /** When the verdict was reached (YYYY-MM-DD), if recorded. */
  checkedAt?: string
}

/**
 * The reader caveat for a threat, or null. Shown when the verdict on the
 * row's `threat_description` is "undeterminable" OR "contradicted" — the two
 * are treated identically on purpose: these are AI verdicts, and at least one
 * "contradicted" (AERO-002) is a naming mix-up (Kyber vs ML-KEM), so the page
 * must never claim the source disagrees. "supported", an absent row, or an
 * absent file → no caveat.
 */
export function sourceCaveatFor(
  threatId: string,
  status: ThreatClaimStatusFile | null,
  secondarySources?: SecondarySource[]
): SourceCaveat | null {
  // An approved second source states the description: the caveat's "our
  // analysis" is no longer true, and the second-source line says who does.
  if (secondarySources?.some((s) => s.claims.includes('threat_description'))) return null
  const entry = status?.rows?.[threatId]?.claims?.threat_description
  const verdict = entry?.verdict?.trim().toLowerCase()
  if (verdict !== 'undeterminable' && verdict !== 'contradicted') return null
  return { text: SOURCE_CAVEAT_TEXT, checkedAt: entry?.decidedAt?.trim() || undefined }
}

/** The claim columns the Evidence panel counts — the three a reader sees. */
export const CHECKED_CLAIM_COLUMNS = [
  'threat_description',
  'crypto_at_risk',
  'pqc_replacement',
] as const

/**
 * What the claim ledger says about a row's source, in the Evidence panel's
 * terms (ruling R2): lineage, never a score. `sourceConfirmed` is true only
 * for a `main_source` verdict of MATCH. `unconfirmed` counts "undeterminable"
 * AND "contradicted" together — the same rule the caveat follows, since these
 * are AI verdicts and the page must never claim the source disagrees.
 */
export interface ThreatLineage {
  sourceConfirmed: boolean
  /** When the source identity was checked (YYYY-MM-DD), if recorded. */
  sourceCheckedAt?: string
  supported: number
  /** Of `supported`, how many an AI second reader (the Codex claim check)
   *  confirmed, rather than the pipeline's own claim check. */
  supportedBySecondReader: number
  unconfirmed: number
  /** Of the three claims a reader sees, how many the ledger holds no verdict
   *  for. Counted so a row checked on two of three claims reads "2 of 3",
   *  never "2 of 2". */
  notChecked: number
}

export function lineageFor(threatId: string, status: ThreatClaimStatusFile | null): ThreatLineage {
  const claims = status?.rows?.[threatId]?.claims
  const main = claims?.main_source
  let supported = 0
  let supportedBySecondReader = 0
  let unconfirmed = 0
  for (const col of CHECKED_CLAIM_COLUMNS) {
    // eslint-disable-next-line security/detect-object-injection -- col is from the fixed list above
    const entry = claims?.[col]
    const verdict = entry?.verdict?.trim().toLowerCase()
    if (verdict === 'supported') {
      supported += 1
      if (entry?.basis === 'codex-review') supportedBySecondReader += 1
    } else if (verdict === 'undeterminable' || verdict === 'contradicted') unconfirmed += 1
  }
  return {
    sourceConfirmed: main?.verdict?.trim().toUpperCase() === 'MATCH',
    sourceCheckedAt: main?.decidedAt?.trim() || undefined,
    supported,
    supportedBySecondReader,
    unconfirmed,
    notChecked: CHECKED_CLAIM_COLUMNS.length - supported - unconfirmed,
  }
}

/** `lineageFor` against the bundled file. */
export function getThreatLineage(threatId: string): ThreatLineage {
  return lineageFor(threatId, THREAT_CLAIM_STATUS)
}

/**
 * What is known about the cited document. Confirmed when the claim check matched it; else the saved
 * copy the record was checked against, with the date. "Not yet confirmed" is only for a record that
 * nobody has checked, so it never stands beside "Reviewed" with a date.
 */
export function sourceIdentityText(
  lineage: ThreatLineage,
  checked: Pick<ThreatData, 'sourceSaved' | 'lastVerified'> = {}
): string {
  if (lineage.sourceConfirmed) return 'Source document: confirmed to be the cited document'
  if (!checked.lastVerified) return 'Source document: not yet confirmed'
  return checked.sourceSaved
    ? `Source document: saved copy checked on ${checked.lastVerified}`
    : 'Source document: checked online; no copy is saved'
}

/** "Claims checked against the cited document: 2 supported (1 by an AI
 *  second reader) · 1 could not be confirmed", or null when no claim has been
 *  checked yet. The second-reader note appears only when it applies: a reader
 *  is told who confirmed a claim, never left to assume a person did. */
export function claimsCheckedText(lineage: ThreatLineage): string | null {
  if (lineage.supported + lineage.unconfirmed === 0) return null
  const bySecond = lineage.supportedBySecondReader
    ? ` (${lineage.supportedBySecondReader} by an AI second reader)`
    : ''
  const notChecked = lineage.notChecked > 0 ? ` · ${lineage.notChecked} not yet checked` : ''
  return `Maintenance-pipeline claims check: ${lineage.supported} supported${bySecond} · ${lineage.unconfirmed} could not be confirmed${notChecked}`
}

/**
 * Plain facts about the cited source for the Evidence panel (ruling R2 as
 * adjusted on the user's review): "Peer reviewed: yes" and "Vetting body:
 * IETF; NIST", each only when the row has a value. Facts, not scores — no
 * number is derived from them. `sourceUrlQuality` grades the ADDRESS, not the
 * document, so it never says what class of source this is (threatSourceRecord
 * does); only an address still under review is told to the reader.
 */
export function sourceFactLines(
  threat: Pick<ThreatData, 'peerReviewed' | 'vettingBody' | 'sourceUrlQuality'>
): { key: 'peer' | 'vetting' | 'quality'; text: string }[] {
  const lines: { key: 'peer' | 'vetting' | 'quality'; text: string }[] = []
  if (threat.sourceUrlQuality === 'url_needs_review')
    lines.push({
      key: 'quality',
      text: 'Source address: under editorial review; a better source may replace it',
    })
  if (threat.peerReviewed)
    lines.push({ key: 'peer', text: `Peer reviewed: ${threat.peerReviewed}` })
  const bodies = (threat.vettingBody ?? []).map((b) => b.trim()).filter(Boolean)
  if (bodies.length > 0) lines.push({ key: 'vetting', text: `Vetting body: ${bodies.join('; ')}` })
  return lines
}

/** `sourceCaveatFor` against the bundled file. */
export function getSourceCaveat(
  threatId: string,
  secondarySources?: SecondarySource[]
): SourceCaveat | null {
  return sourceCaveatFor(threatId, THREAT_CLAIM_STATUS, secondarySources)
}

const CLAIM_WORDS: Record<string, string> = {
  threat_description: 'the threat description',
  crypto_at_risk: 'the cryptography at risk',
  pqc_replacement: 'the replacement',
}

/**
 * "Also stated in RFC 7935: the threat description." — one line per approved
 * second source, naming only the claims it was checked to state. A source
 * with no recognised claim gets no line.
 */
export function secondSourceLines(
  sources: SecondarySource[] | undefined
): { ref: string; text: string }[] {
  return (sources ?? []).flatMap((s) => {
    const words = s.claims.map((c) => CLAIM_WORDS[c]).filter(Boolean)
    if (words.length === 0) return []
    const list =
      words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]
    return [{ ref: s.ref, text: `Also stated in ${s.ref}: ${list}.` }]
  })
}

/** The caveat as one line: the text plus "(checked <date>)" when dated. */
export function formatSourceCaveat(caveat: SourceCaveat): string {
  return caveat.checkedAt ? `${caveat.text} (checked ${caveat.checkedAt})` : caveat.text
}

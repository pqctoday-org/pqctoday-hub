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

import { formatDate } from '@/lib/format'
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
  /** Of `supported`, how many were found in another document than the one the row cites. */
  supportedElsewhere: number
  /** Of `supported`, how many an AI second reader (the Codex claim check)
   *  confirmed, rather than the pipeline's own claim check. */
  supportedBySecondReader: number
  unconfirmed: number
  /** Of the three claims a reader sees, how many the ledger holds no verdict
   *  for. Counted so a row checked on two of three claims reads "2 of 3",
   *  never "2 of 2". */
  notChecked: number
}

/**
 * `statedByOwnSource`: claims the row lists its own cited document for, so a check made on another
 * document does not say that the claim is only there.
 */
export function lineageFor(
  threatId: string,
  status: ThreatClaimStatusFile | null,
  statedByOwnSource: readonly string[] = []
): ThreatLineage {
  const claims = status?.rows?.[threatId]?.claims
  const main = claims?.main_source
  let supported = 0
  let supportedElsewhere = 0
  let supportedBySecondReader = 0
  let unconfirmed = 0
  for (const col of CHECKED_CLAIM_COLUMNS) {
    // eslint-disable-next-line security/detect-object-injection -- col is from the fixed list above
    const entry = claims?.[col]
    const verdict = entry?.verdict?.trim().toLowerCase()
    if (verdict === 'supported') {
      supported += 1
      if (entry?.basis === 'codex-review') supportedBySecondReader += 1
      if (entry?.basis === 'second-source' && !statedByOwnSource.includes(col))
        supportedElsewhere += 1
    } else if (verdict === 'undeterminable' || verdict === 'contradicted') unconfirmed += 1
  }
  return {
    sourceConfirmed: main?.verdict?.trim().toUpperCase() === 'MATCH',
    sourceCheckedAt: main?.decidedAt?.trim() || undefined,
    supported,
    supportedElsewhere,
    supportedBySecondReader,
    unconfirmed,
    notChecked: CHECKED_CLAIM_COLUMNS.length - supported - unconfirmed,
  }
}

/** `lineageFor` against the bundled file. */
export function getThreatLineage(
  threatId: string,
  statedByOwnSource?: readonly string[]
): ThreatLineage {
  return lineageFor(threatId, THREAT_CLAIM_STATUS, statedByOwnSource)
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
  if (lineage.sourceConfirmed) return 'We confirmed that the link opens the document named here.'
  if (!checked.lastVerified) return 'The source document is not yet confirmed.'
  const read = checked.sourceSaved
    ? 'We keep a copy of the source and read the record against it.'
    : 'We read the source online; we keep no copy of it.'
  return `${read} We have not separately confirmed that the link opens the document named here.`
}

/**
 * How many of the three main claims were checked one by one, and with what result. It always says
 * so when some, or all, are not checked yet. The claims are the description, the cryptography at risk and the candidate response. A reader is told
 * when AI did the second reading, never left to assume that a person did.
 *
 * A claim found in another document than the cited one is never counted as found in the source.
 * `othersNamed`: the page names those other documents under this line.
 */
export function claimsCheckedText(lineage: ThreatLineage, othersNamed = true): string {
  const checked = lineage.supported + lineage.unconfirmed
  if (checked === 0)
    return 'Its three main claims are not yet checked one by one against the source.'
  const claims = (n: number) => `${n} claim${n === 1 ? '' : 's'}`
  const elsewhere = lineage.supportedElsewhere
  const inSource = lineage.supported - elsewhere
  const where = othersNamed
    ? 'in the other documents named below'
    : 'in a document other than the source cited here'
  const parts: string[] = []
  if (elsewhere > 0) {
    parts.push(
      inSource === 0
        ? `${claims(elsewhere)} checked and found ${where}`
        : `${claims(lineage.supported)} checked: ${inSource} found in the source, ${elsewhere} ${where}`
    )
    if (lineage.unconfirmed)
      parts.push(
        `${claims(lineage.unconfirmed)} checked and ${lineage.unconfirmed} not found there (our own analysis)`
      )
  } else {
    parts.push(
      `${claims(checked)} checked against the source${lineage.unconfirmed ? '' : ' and found there'}`
    )
    if (lineage.unconfirmed)
      parts.push(
        `${lineage.supported} found there, ${lineage.unconfirmed} not found there (our own analysis)`
      )
  }
  if (lineage.notChecked) parts.push(`${lineage.notChecked} not checked yet`)
  const reader = lineage.supportedBySecondReader ? ' AI helped with the reading.' : ''
  return `${parts.join('; ')}.${reader}`
}

/**
 * Plain facts about the cited source for the Evidence panel (ruling R2 as
 * adjusted on the user's review): "Peer reviewed: yes" and "Vetting body:
 * IETF; NIST", each only when the row has a value. Facts, not scores — no
 * number is derived from them. `sourceUrlQuality` grades the ADDRESS, not the
 * document, so it never says what class of source this is (threatSourceRecord
 * does); that we look for a stronger source is part of the trust line (threatTrustLine).
 */
export function sourceFactLines(threat: Pick<ThreatData, 'peerReviewed' | 'vettingBody'>): {
  key: 'peer' | 'vetting'
  text: string
}[] {
  const lines: { key: 'peer' | 'vetting'; text: string }[] = []
  if (threat.peerReviewed)
    lines.push({
      key: 'peer',
      text: `Peer reviewed: ${threat.peerReviewed === 'partial' ? 'in part' : threat.peerReviewed}`,
    })
  const bodies = (threat.vettingBody ?? []).map((b) => b.trim()).filter(Boolean)
  if (bodies.length > 0)
    lines.push({ key: 'vetting', text: `Reviewed or issued by: ${bodies.join('; ')}` })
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
 * What each approved second source states: "the threat description and the replacement". Only the
 * claims it was checked to state. A source with no recognised claim gets no line. The page writes
 * the line with the document's title, never its id.
 *
 * `only`: the cited document does not state these, so the record owes them to this source. Claims
 * for which that is not known get a line of their own, which does not say that both state them.
 */
export function secondSourceLines(
  sources: SecondarySource[] | undefined
): { ref: string; claims: string; only: boolean }[] {
  return (sources ?? []).flatMap((s) => {
    const line = (claims: string[], only: boolean) => {
      const words = claims.map((c) => CLAIM_WORDS[c]).filter(Boolean)
      if (words.length === 0) return []
      const list =
        words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]
      return [{ ref: s.ref, claims: list, only }]
    }
    const only = s.only ?? []
    return [
      ...line(only, true),
      ...line(
        s.claims.filter((c) => !only.includes(c)),
        false
      ),
    ]
  })
}

/** The caveat as one line: the text plus "(checked <date>)" when dated. */
export function formatSourceCaveat(caveat: SourceCaveat): string {
  return caveat.checkedAt
    ? `${caveat.text} (checked ${formatDate(caveat.checkedAt, 'day', { relative: false })})`
    : caveat.text
}

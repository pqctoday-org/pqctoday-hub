// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The words of a Protocol Support cell. Only a protocol whose post-quantum work runs through the IETF
 * is placed on the IETF 0 to 7 scale and can be "RFC". A protocol specified elsewhere (the TPM by the
 * Trusted Computing Group, PKCS #11 by OASIS) says so, without a number from a scale it is not on.
 */
import {
  DRAFT_STAGE_LEVEL,
  type DimensionStatus,
  type DimensionStatusValue,
  type DraftStage,
  type ProtocolMatrixRow,
} from '@/data/pqcProtocolMatrix'
import { formatDate } from '@/lib/format'

const SPEC_BODIES: readonly (readonly [RegExp, string])[] = [
  [/^TCG\b/, 'TCG'],
  [/^(?:PKCS ?#11|KMIP)\b/, 'OASIS'],
  [/^3GPP\b/, '3GPP'],
  [/^IEEE\b/, 'IEEE'],
  [/^INCITS\b/, 'INCITS'],
]

/** Cited on hybrid signature cells of every protocol as background; it standardizes none of them. */
const BACKGROUND_REFS: ReadonlySet<string> = new Set(['RFC 9955'])

export interface SpecOwner {
  /** False when the protocol's post-quantum work is specified outside the IETF. */
  ietf: boolean
  /** The body that publishes the specification, when it is a standards body this page can name. */
  body: string | null
}

export function specOwner(row: Pick<ProtocolMatrixRow, 'dimensions'>): SpecOwner {
  const refs = Object.values(row.dimensions)
    .flatMap((d: DimensionStatus) => d.refs ?? [])
    .filter((r) => !BACKGROUND_REFS.has(r.id))
  if (refs.length === 0 || refs.some((r) => r.kind !== 'spec')) return { ietf: true, body: null }
  const body = SPEC_BODIES.find(([re]) => refs.some((r) => re.test(r.id)))?.[1] ?? null
  return { ietf: false, body }
}

const STAGE_WORDS: Record<DraftStage, string> = {
  none: 'None',
  na: 'N/A',
  identified: 'Need identified',
  experimental: 'Experimental',
  'individual-draft': 'Individual draft',
  'wg-document': 'Working group draft',
  'wg-last-call': 'Working group last call',
  'iesg-submitted': 'IESG review',
  'ietf-last-call': 'IETF last call',
  'rfc-editor-queue': 'Approved, RFC Editor queue',
  'rfc-published': 'RFC',
}

const COARSE_WORDS: Record<DimensionStatusValue, string> = {
  rfc: 'Final',
  draft: 'Draft',
  experimental: 'Experimental',
  none: 'None',
  na: 'N/A',
}

export interface StageLabel {
  /** The IETF stage, 1 to 7; null when the cell is not on that scale or there is nothing to place. */
  level: number | null
  /** ✗ for no work, — for does not apply; so the mark never rests on colour alone. */
  mark: string | null
  word: string
}

/** The one label of a cell. "None" and "N/A" read the same in every row, whatever the row records beside them. */
export function stageLabel(status: DimensionStatus, owner: SpecOwner): StageLabel {
  if (status.value === 'na') return { level: null, mark: '—', word: 'N/A' }
  if (status.value === 'none') return { level: null, mark: '✗', word: 'None' }
  if (!owner.ietf) {
    // A study item is not an experiment: keep the data's finer word.
    const word = status.stage === 'identified' ? STAGE_WORDS.identified : COARSE_WORDS[status.value]
    return {
      level: null,
      mark: null,
      word: owner.body && status.value !== 'experimental' ? `${word} · ${owner.body}` : word,
    }
  }
  if (!status.stage) return { level: null, mark: null, word: COARSE_WORDS[status.value] }
  return { level: DRAFT_STAGE_LEVEL[status.stage], mark: null, word: STAGE_WORDS[status.stage] }
}

/** The same label as one line of text, for a phone card. */
export function stageText(status: DimensionStatus, owner: SpecOwner): string {
  const { level, mark, word } = stageLabel(status, owner)
  return [level, mark, word].filter((p) => p !== null).join(' ')
}

/** The four kinds of post-quantum work the page tracks for a protocol, in a newcomer's words. */
const DIMENSIONS = [
  {
    key: 'pureKem',
    column: 'Pure KEM',
    label: 'Key exchange, post-quantum only (pure KEM)',
  },
  {
    key: 'hybridKem',
    column: 'Hybrid KEM',
    label: 'Hybrid key exchange (hybrid KEM)',
  },
  {
    key: 'pureSig',
    column: 'Pure signature',
    label: 'Signatures, post-quantum only',
  },
  {
    key: 'hybridSig',
    column: 'Hybrid signature',
    label: 'Hybrid signatures',
  },
] as const

/** The stage of each kind, from the protocol's own row: the words are the ones its row shows. */
export function stageFacts(
  row: Pick<ProtocolMatrixRow, 'dimensions'>
): { key: string; label: string; value: string; full: true }[] {
  const owner = specOwner(row)
  return DIMENSIONS.map(({ key, label }) => {
    // eslint-disable-next-line security/detect-object-injection -- one of four fixed keys
    const { level, word } = stageLabel(row.dimensions[key], owner)
    return {
      key: `stage-${key}`,
      label,
      value: level === null ? word : `${word} (stage ${level} of 7)`,
      full: true as const,
    }
  })
}

/**
 * What was checked and what was not. A protocol with no check date on any of its four stages is not
 * yet reviewed, and the line says so; one with dates names the stages they cover, and no others.
 */
export function protocolReviewNote(row: Pick<ProtocolMatrixRow, 'dimensions'>): string {
  const byDate = new Map<string, string[]>()
  let unchecked = 0
  for (const { key, column } of DIMENSIONS) {
    // eslint-disable-next-line security/detect-object-injection -- one of four fixed keys
    const date = row.dimensions[key].lastReviewed
    if (date) byDate.set(date, [...(byDate.get(date) ?? []), column])
    else unchecked += 1
  }
  if (byDate.size === 0)
    return 'Not yet reviewed: no check date is recorded for this protocol. Follow the linked documents before you rely on a stage.'
  const checked = [...byDate]
    .map(([date, names]) => `${names.join(', ')} (${formatDate(date, 'day', { relative: false })})`)
    .join('; ')
  return `Checked against the cited documents: ${checked}.${
    unchecked > 0 ? ' The other stages have no check date recorded.' : ''
  }`
}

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

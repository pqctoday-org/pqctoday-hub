// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The kinds of attack an AI case can be of, and one line of general advice for each kind.
 *
 * The advice is about the kind, not about the case. It comes from a document that we hold, and says
 * no more than that document. A kind without advice shows none, and a case without a kind shows
 * nothing: no empty filter and no empty block.
 */
export const AI_ATTACK_KINDS = [
  'copied-person',
  'identity-check',
  'false-evidence',
  'hacking',
  'poisoned-software',
  'misled-ai',
  'stolen-ai',
] as const
export type AiAttackKind = (typeof AI_ATTACK_KINDS)[number]

export const AI_ATTACK_KIND_LABEL: Record<AiAttackKind, string> = {
  'copied-person': 'Copied voice or face',
  'identity-check': 'Tricked identity check',
  'false-evidence': 'False picture, recording or record',
  hacking: 'AI-assisted hacking',
  'poisoned-software': 'Poisoned software',
  'misled-ai': 'Misled AI system',
  'stolen-ai': 'Stolen AI or AI access',
}

export interface AiAttackAdvice {
  /** One sentence that says what to do. */
  text: string
  /** Who gives the advice and in which year, in plain words. */
  source: string
  /** The Library (or AI library) record of the document that gives the advice. */
  libraryRecordId: string
}

export type AiAttackAdviceByKind = Partial<Record<AiAttackKind, AiAttackAdvice>>

export const AI_ATTACK_ADVICE: AiAttackAdviceByKind = {}

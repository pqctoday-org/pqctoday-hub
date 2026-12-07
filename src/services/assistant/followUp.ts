// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Deterministic multi-turn follow-up context carryover (4.230 Track 1C, D-4230-4).
 *
 * When a visitor types a short elliptical follow-up ("and for banks?", "what about Europe?",
 * "in healthcare?"), combine it with the previous answered turn's root subject so the deterministic
 * browser engine can narrow or pivot without any runtime language model. Standalone questions
 * reset carryover automatically.
 */

export interface PriorTurnContext {
  question: string
  /** The base subject carried forward when chaining 2+ follow-ups. */
  rootSubject?: string
  /** The named Hub entity from the prior answer (used to resolve pronoun follow-ups like "Who enforces it?"). */
  entity?: string
  state?: string
}

export interface FollowUpResolution {
  /** The query sent to the deterministic engine. */
  effectiveQuestion: string
  /** Human-readable prior subject shown in the context pill, or null when standalone. */
  carriedSubject: string | null
  /** Root subject stored on the resulting turn for potential subsequent follow-ups. */
  rootSubject: string
}

const STANDALONE_LEAD =
  /^\s*(?:what\s+(?:is|are|was|were|does|do|did|replaced|changed|happened)|who\s+(?:created|designed|wrote|made|leads|enforces)|when\s+(?:is|are|does|do|did|will|must)|where\s+(?:is|are|can|do)|why\s+(?:is|are|does|do)|how\s+(?:does|do|did|can|to|is|are|much|many|long)|which\s+\w+|explain|describe|define|list|show|compare|tell\s+me|is\s+there|are\s+there|does\s+\w+|do\s+\w+|can\s+i|should\s+i)\b/i

const FOLLOWUP_LEAD =
  /^\s*(?:and\s+(?:what\s+about|how\s+about|for|in|under|on|with)?|what\s+about|how\s+about|also\s+(?:for|in|under|about)?|same\s+(?:for|in|under)?|now\s+(?:for|in|about)?|for|in|under|with|versus|vs\.?)\b/i

const STRIP_CONNECTOR =
  /^\s*(?:and\s+(?:what\s+about|how\s+about)\s+|what\s+about\s+|how\s+about\s+|and\s+|also\s+|same\s+|now\s+)/i

/** Strips the elliptical lead phrase to confirm a substantive modifier remains. */
const STRIP_LEAD_FOR_CHECK =
  /^\s*(?:and\s+(?:what\s+about|how\s+about|for|in|under|on|with)|what\s+about|how\s+about|also\s+(?:for|in|under|about)|same\s+(?:for|in|under)|now\s+(?:for|in|about)|and|also|same|now|for|in|under|with|versus|vs\.?)(?:\s+|$)/i

const INTERROGATIVE_AFTER_PREP = /^(?:what|which|who|when|where|why|how)\b/i

const MAX_FOLLOWUP_WORDS = 7
const MAX_PRONOUN_WORDS = 10
const DUMMY_IT =
  /\b(?:is it (?:worth|safe|free|possible|mandatory|required|necessary|true|legal|hard|easy|too|time)|does it matter|will it)\b/i
const PRONOUN_RX = /\b(?:its|it)\b/i
const DEFINE_SUBJECT_RX =
  /^(?:what (?:is|are)|define|explain|describe|tell me about|who is)\s+(?:(?:a|an|the)\s+)?(.+)$/i

function extractEntity(prior: PriorTurnContext): string | null {
  if (prior.entity?.trim()) return cleanTrail(prior.entity)
  const base = cleanTrail(prior.rootSubject?.trim() || prior.question)
  const m = DEFINE_SUBJECT_RX.exec(base)
  if (m && m[1] && m[1].trim().split(/\s+/).length <= 5) return cleanTrail(m[1])
  return null
}

function resolvePronounFollowUp(
  question: string,
  prior: PriorTurnContext
): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length < 2 || words.length > MAX_PRONOUN_WORDS) return null
  if (!PRONOUN_RX.test(cleaned) || DUMMY_IT.test(cleaned)) return null
  const entity = extractEntity(prior)
  if (!entity) return null
  const replaced = cleaned
    .replace(/\bits\b/gi, `the ${entity}`)
    .replace(/\bit\b/gi, entity)
    .replace(/\s+/g, ' ')
    .trim()
  if (replaced === cleaned) return null
  return {
    effectiveQuestion: replaced,
    carriedSubject: entity,
    rootSubject: prior.rootSubject?.trim() || prior.question.trim(),
  }
}

function cleanTrail(text: string): string {
  return text
    .trim()
    .replace(/[?!.]+$/, '')
    .trim()
}

export function isEllipticalFollowUp(question: string): boolean {
  const q = question.trim()
  if (!q) return false
  const cleaned = cleanTrail(q)
  if (!cleaned) return false
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length === 0 || words.length > MAX_FOLLOWUP_WORDS) return false
  if (STANDALONE_LEAD.test(cleaned)) return false
  if (!FOLLOWUP_LEAD.test(cleaned)) return false
  const remainder = cleanTrail(cleaned.replace(STRIP_LEAD_FOR_CHECK, ''))
  if (!remainder) return false
  if (STANDALONE_LEAD.test(remainder) || INTERROGATIVE_AFTER_PREP.test(remainder)) return false
  return true
}

export function resolveFollowUp(
  rawQuestion: string,
  prior: PriorTurnContext | null
): FollowUpResolution {
  const question = rawQuestion.trim()
  const baseRoot = cleanTrail(question)
  if (
    !prior ||
    !prior.question.trim() ||
    prior.state === 'not-held' ||
    prior.state === 'data-not-loaded'
  ) {
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  if (!isEllipticalFollowUp(question)) {
    const pronoun = resolvePronounFollowUp(question, prior)
    if (pronoun) return pronoun
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  const priorRoot = prior.rootSubject?.trim() || prior.question.trim()
  const root = cleanTrail(priorRoot)
  const modifier = cleanTrail(question.replace(STRIP_CONNECTOR, ''))
  if (!root || !modifier) {
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  return {
    effectiveQuestion: `${root} ${modifier}`,
    carriedSubject: priorRoot,
    rootSubject: root,
  }
}

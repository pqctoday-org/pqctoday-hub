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

const MAX_FOLLOWUP_WORDS = 7

function cleanTrail(text: string): string {
  return text
    .trim()
    .replace(/[?!.]+$/, '')
    .trim()
}

export function isEllipticalFollowUp(question: string): boolean {
  const q = question.trim()
  if (!q) return false
  const words = q.split(/\s+/).filter(Boolean)
  if (words.length === 0 || words.length > MAX_FOLLOWUP_WORDS) return false
  if (STANDALONE_LEAD.test(q)) return false
  return FOLLOWUP_LEAD.test(q)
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
    prior.state === 'data-not-loaded' ||
    !isEllipticalFollowUp(question)
  ) {
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  const root = cleanTrail(prior.rootSubject || prior.question)
  const modifier = cleanTrail(question.replace(STRIP_CONNECTOR, ''))
  if (!root || !modifier) {
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  return {
    effectiveQuestion: `${root} ${modifier}`,
    carriedSubject: prior.rootSubject || prior.question.trim(),
    rootSubject: root,
  }
}

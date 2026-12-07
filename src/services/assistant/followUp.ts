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
/**
 * "it" that points at nothing. English puts a dummy "it" in front of a judgement about an action or a fact:
 * "Is it possible (for a small bank) to migrate?", "Is it true that ...", "Wouldn't it be better to move now?",
 * "Is it (still) worth it/doing", "Is it time", "Is it too late", "Does/doesn't it matter". Those judgements are a closed
 * set; any other word before "to" is about the thing itself ("Is it vulnerable to ...", "Is it subject to DORA?").
 * "safe", "hard", "difficult", "easy" and "enough" with a plain "to <verb>" describe the thing ("Is it safe to use
 * today?", "Is it enough to resist quantum attacks?"); they are a dummy "it" only before "for <someone> to" or "that".
 * The "for" phrase may be any length ("for a small regional bank to"). "to" counts only in front of a verb: in front
 * of a noun phrase ("important to banks", "to the EU", "to us", "connected to NSS") it names who the judgement is
 * for, and "it" refers back. A bare "Is it mandatory?" refers back to the previous answer.
 */
const DUMMY_PREDICATE =
  '(?:possible|impossible|necessary|unnecessary|mandatory|required|true|false|legal|important|wise|advisable|recommended|better|best|realistic|feasible|worthwhile|too\\s+(?:late|early|soon)|an?\\s+(?:good|bad)\\s+(?:idea|time))'
const THING_PREDICATE = '(?:safe|unsafe|hard|difficult|easy|enough)'
const DUMMY_LEAD =
  "\\b(?:(?:is|was|isn't|wasn't) it(?:\\s+not)?|(?:will|would|could|might|should|can|won't|wouldn't|couldn't|shouldn't|can't) it(?:\\s+not)? be)\\s+(?:(?:still|really|even|more|less|very)\\s+)?"
/** Where a word must end: not followed by a letter, digit or hyphen ("time" is not "time-consuming"). */
const END = '(?![\\w-])'
const FOR_SOMEONE_TO = `for\\s+(?:\\S+\\s+)+?to${END}`
const DUMMY_IT = new RegExp(
  `${DUMMY_LEAD}${DUMMY_PREDICATE}\\s+(?:that|to|${FOR_SOMEONE_TO})${END}` +
    `|${DUMMY_LEAD}${THING_PREDICATE}\\s+(?:that${END}|${FOR_SOMEONE_TO})` +
    `|${DUMMY_LEAD}(?:worth\\s+(?:it|\\S+ing)|time|too\\s+(?:late|early|soon))${END}` +
    `|\\b(?:does|did|will|would|doesn't|didn't|won't|wouldn't) it matter${END}`,
  'gi'
)
/**
 * A word that starts a noun phrase after "to": a determiner or object pronoun, a capitalised name, or a plural
 * (not "-ss"/"-us"/"-is"/"-as" words such as "access", "focus", "alias", nor the adverbs "always"/"sometimes").
 */
const NOUN_PHRASE_START =
  /^(?:(?:the|a|an|this|that|these|those|my|our|your|their|his|her|its|every|each|all|most|some|any|me|us|you|him|them)$|[A-Z]|(?!(?:always|sometimes)$)[a-z]+[^\Wsuia]s$)/

/**
 * A capitalised word is a name unless a verb particle follows it directly, which makes it a verb ("to SSH into the
 * server"). Ordinary prepositions ("to NIST in 2026", "to OpenSSL with TLS"), a possessive or a comma keep it a name.
 */
const PARTICLE = /^(?:into|onto|out|up|off|down|back)$/i

/** True when the words after a "to" start a noun phrase rather than a verb. */
function nounPhraseAfter(rest: string): boolean {
  const first = rest.match(/^\s+([\w-]+)/)
  if (!first || !NOUN_PHRASE_START.test(first[1])) return false
  if (!/^[A-Z]/.test(first[1])) return true
  const second = rest.slice(first[0].length).match(/^\s+([\w-]+)/)
  return !(second && PARTICLE.test(second[1]))
}

/**
 * True when "it" points at nothing: some dummy pattern matches and a "to" it ends on is followed by a verb. When that
 * "to" is followed by a noun phrase, a later "to <verb>" still counts ("for agencies reporting to NIST to migrate").
 */
function hasDummyIt(text: string): boolean {
  for (const m of text.matchAll(DUMMY_IT)) {
    if (!/\bto$/i.test(m[0])) return true
    const rest = text.slice((m.index ?? 0) + m[0].length)
    if (!nounPhraseAfter(rest)) return true
    for (const later of rest.matchAll(/\bto(?=\s)/gi)) {
      if (!nounPhraseAfter(rest.slice((later.index ?? 0) + 2))) return true
    }
  }
  return false
}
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
  if (!PRONOUN_RX.test(cleaned) || hasDummyIt(cleaned)) return null
  const entity = extractEntity(prior)
  if (!entity) return null
  // One pass, so an entity that itself contains "IT" ("German IT Security Act") is never rewritten again.
  const possessive = /^the\s/i.test(entity) ? entity : `the ${entity}`
  const replaced = cleaned
    .replace(/\b(its|it)\b/gi, (w) => (w.toLowerCase() === 'its' ? possessive : entity))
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

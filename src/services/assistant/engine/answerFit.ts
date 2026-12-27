// SPDX-License-Identifier: AGPL-3.0-only
/**
 * When not to show a direct answer. Two general rules, neither of which knows any question or answer:
 * a question about the visitor's own situation, a price for them or the future is not something a reference site can state;
 * and a text that holds too few of the question's words is about something else.
 */

/** The least share of the question's words (weighted by rarity) a quoted text and its record's name must hold. */
export const MIN_FIT = 0.35
/**
 * The least sum of that share and the score with which the question matched a known way of asking. A close match may use
 * other words than its answer; a loose match must share them. Measured on 100 graded direct answers.
 */
export const MIN_MATCHED_FIT = 0.85
/** Shorter values are figures and names read from a field; their words are not expected to repeat the question. */
const QUOTED = 120

const OWN_STATE =
  /^\s*(?:is|are|was|were|has|have|did|does|will|would)\s+(?:our\b|my\s+(?:(?:own|personal)\s+)?(?:data|information|details|company|firm|organi[sz]ation|team|systems?|modules?|network|servers?|account|products?)\b)|\b(?:status|score|results?|progress|state)\s+of\s+(?:our|my)\b|\b(?:our|my)\s+[\w -]{2,40}\s+(?:pass|passed|compliant|approved|accepted|safe right now)\b/i
const OWN_PRICE =
  /\b(?:charge|quote|bill|invoice|cost)\s+(?:us|me)\b|\bhow much\b.{0,40}\bcost\b.{0,40}\b(?:our|my)\b|\bour (?:price|quote|discount|contract)\b/i
const FUTURE =
  /\bexact(?:ly)?\s+(?:day|date|hour|month|moment)\b.{0,60}\b(?:will|break|breaks|broken)\b|\b(?:what|who|which)\b.{0,80}\bwill\b(?!\s+(?:i|we|you)\b).{0,60}\b(?:say|win|announce|decide)\b|\b(?:share|stock)\s+prices?\b/i

/** Asks for something only the visitor, a vendor's offer or the future can tell. */
export function notStatable(question: string): boolean {
  return OWN_STATE.test(question) || OWN_PRICE.test(question) || FUTURE.test(question)
}

export function offTopic(value: string, cover: number, match?: number): boolean {
  if (match !== undefined) return cover + match < MIN_MATCHED_FIT
  return value.length > QUOTED && cover < MIN_FIT
}

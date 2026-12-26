// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Whether a value read from the Hub's records is the whole answer to a question. The Assistant answers a plain lookup (a date,
 * a size, a definition, a product's support, a list); for anything else it offers the questions the Hub answers and the
 * resources. The rules look at what sort of value it is and what the question asks for; they know no question and no answer.
 */
import { kindOf, type FrameKind } from './questionFrame'

interface Rule {
  /** The kinds of question this sort of value answers. */
  kinds?: readonly FrameKind[]
  /** Or the question says it in so many words. */
  says?: RegExp
  /** The value and its record must also hold the question's own words, so a date of the whole is not given for a part. */
  subject?: true
}

const LIST: Rule = { kinds: ['which', 'support', 'howmany'], says: /^\s*(?:list|show|name|find|are there)\b|\blist of\b/i }

/** Text quoted or put together because it shares words with the question. It is listed as a resource, never given as the answer. */
const COMPOSED = new Set([
  'passage',
  'passage_answer',
  'lesson_qa',
  'module_qa',
  'faq',
  'rule',
  'quantum_assessment',
  'requires_pqc',
  'ai_findings',
  'quantum_findings',
])

const RULES: Readonly<Record<string, Rule>> = {
  sizes: { says: /\bsizes?\b|\bbytes?\b|\bhow (?:big|large|long)\b/i, subject: true },
  deadline: { kinds: ['when'], says: /\b(?:dates?|deadlines?|timelines?|milestones?)\b/i, subject: true },
  key_sizes: { says: /\bsizes?\b|\bbytes?\b|\bhow (?:big|large|long)\b/i, subject: true },
  definition: { kinds: ['define'] },
  definitions: { says: /\bdifferences?\b|\bcompare[ds]?\b|\bvs\.?\b|\bversus\b/i },
  comparison: { says: /\bdifferences?\b|\bcompar(?:e|ed|ison)\b|\bvs\.?\b|\bversus\b/i },
  side_by_side: { says: /\bdifferences?\b|\bcompar(?:e|ed|ison)\b|\bvs\.?\b|\bversus\b/i },
  forecast: { kinds: ['when'], says: /\b(?:what|which) year\b/i },
  resource_estimate: { kinds: ['howmany'], says: /\b(?:how (?:big|many)|qubits?)\b/i },
  pqc_support: { kinds: ['support', 'yesno'] },
  protocol_status: { kinds: ['support', 'yesno', 'when'] },
  replacement: { kinds: ['which', 'define', 'other'] },
  standards: { kinds: ['which', 'define', 'when', 'other'] },
  linked_products: { ...LIST, subject: true },
  product_list: LIST,
  linked_records: LIST,
  compliance_certificate: { ...LIST, kinds: ['which', 'support', 'howmany', 'when', 'who', 'yesno', 'define'] },
  scoped_rules: { kinds: ['which', 'require', 'when', 'howmany'] },
}

/** Asks which to take, or what to do: a table of facts is a resource for that, not the answer. */
const ADVICE = /\b(?:should|shall|ought|recommend\w*|better|best|worth|pick|choose|worr(?:y|ied))\b/i
/** A further question in the same sentence: the value answers one part and leaves the other out. */
const SECOND =
  /(?:,|;|\?|\band\b|\bor\b|—|–)\s*(?:and\s+|or\s+)?(?:(?:what|why|how|will|would|should|can|could|do|does|is|are|which|when|who|where)\s+(?:\w+\s+){1,}\w+)/i

/** "What is the exact year ...": a figure is asked for, not what a word means. */
const FIGURE = /\bwhat(?:'s| is| are| was)? (?:the )?(?:\w+ )?(?:year|date|deadline|sizes?|number|price|cost)\b/i

export function isPlainLookup(question: string, field: string | null, covers: () => boolean): boolean {
  // a value with a part marked as not covered answers half of the question
  if (!field) return true
  if (COMPOSED.has(field) || field.endsWith('+partial')) return false
  // eslint-disable-next-line security/detect-object-injection -- a field name of the engine's own readers
  const rule = Object.hasOwn(RULES, field) ? RULES[field] : null
  // one field of one named record
  if (!rule) return true
  if (ADVICE.test(question) || SECOND.test(question)) return false
  if (field.startsWith('definition') && FIGURE.test(question)) return false
  if (!rule.kinds?.includes(kindOf(question)) && !rule.says?.test(question)) return false
  return !rule.subject || covers()
}

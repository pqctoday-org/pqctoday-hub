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
  /** Optional list of named entities from the prior answer (used to resolve plural pronoun follow-ups). */
  entityList?: string[]
  /** Optional intent of the prior answer. */
  intent?: string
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
const PLURAL_PRONOUN_RX = /\b(?:they|them|their)\b/i
const GENERIC_THEY_RX =
  /\b(?:(?:do|did|will|would|might|could|should)\s+they\s+(?:say|claim|think|believe|expect|predict|estimate|call|mean)|they\s+(?:say|claim|think|believe|expect|predict|estimate))\b/i
const NOT_PLURAL_NOUN = new Set([
  'does',
  'was',
  'is',
  'has',
  'this',
  'its',
  'always',
  'sometimes',
  'versus',
  'across',
  'focus',
  'access',
  'alias',
  'status',
  'basis',
  'analysis',
  'consensus',
  'plus',
  'less',
  'unless',
  'enforces',
  'applies',
  'requires',
  'supports',
  'replaces',
  'covers',
  'uses',
  'makes',
  'takes',
  'gives',
  'needs',
  'works',
  'means',
  'helps',
  'shows',
  'lists',
  'compares',
  'affects',
  'protects',
  'specifies',
  'defines',
  'includes',
  'explains',
  'describes',
  'publishes',
  'certifies',
  'recommends',
  'mandates',
  'matters',
  'exists',
  'holds',
  'keeps',
])
const COLLECTIVE_PLURAL = /^(?:people|staff|everyone|anybody|somebody|folks)$/i

const DEFINE_SUBJECT_RX =
  /^(?:what (?:is|are)|define|explain|describe|tell me about|who is)\s+(?:(?:a|an|the)\s+)?(.+)$/i
const WHICH_SUBJECT_RX =
  /^(?:which|what)\s+([A-Za-z0-9][A-Za-z0-9\s-]{1,40}?)\s+(?:are|is|do|does|support|apply|have|use|exist|require|enforce)\b/i
const DOES_SUBJECT_RX =
  /^(?:(?:what|which|when|how)\s+)?(?:does|do|did)\s+([A-Za-z0-9][A-Za-z0-9.+/\s-]{1,40}?)\s+(?:require|mandate|say|recommend|support|replace|cover|certify|publish|do|mean|apply|enforce)\b/i
const AUX_SUBJECT_RX =
  /^(?:is|are|can|will|should)\s+([A-Za-z0-9][A-Za-z0-9.+/\s-]{1,35}?)\s+(?:quantum-safe|safe|vulnerable|broken|deprecated|disallowed|mandatory|required|supported|approved|standardized)\b/i

const DEMO_SINGULAR_NOUN_RX =
  /\b(?:this|that)\s+(?:one|standard|algorithm|module|tool|framework|regulation|directive|policy|protocol|library|product|vendor|document|lesson|workshop|topic|subject|mechanism|scheme|cipher|signature|timeline|deadline|requirement|guide|specification|spec|approach|method|benchmark|profile)\b/gi
const DEMO_PLURAL_NOUN_RX =
  /\b(?:these|those)\s+(?:ones|standards|algorithms|modules|tools|frameworks|regulations|directives|policies|protocols|libraries|products|vendors|documents|lessons|workshops|topics|mechanisms|schemes|ciphers|signatures|timelines|deadlines|requirements|guides|specifications|specs|approaches|methods)\b/gi
const NON_ENTITY_DETERMINER_NOUNS = new Set([
  'year',
  'month',
  'week',
  'day',
  'time',
  'page',
  'site',
  'hub',
  'app',
  'bank',
  'banks',
  'company',
  'companies',
  'organization',
  'organizations',
  'organisation',
  'organisations',
  'country',
  'countries',
  'region',
  'regions',
  'industry',
  'industries',
  'sector',
  'sectors',
  'team',
  'teams',
  'role',
  'roles',
  'person',
  'user',
  'users',
  'system',
  'systems',
  'server',
  'servers',
  'key',
  'keys',
  'certificate',
  'certificates',
  'cert',
  'certs',
  'way',
  'case',
  'point',
  'part',
  'kind',
  'type',
  'sort',
  'list',
  'set',
  'group',
  'number',
  'amount',
  'level',
  'rate',
  'size',
  'cost',
  'price',
  'risk',
  'threat',
  'attack',
  'problem',
  'issue',
  'question',
  'answer',
  'change',
  'update',
  'version',
  'release',
  'file',
  'data',
  'record',
  'table',
  'chart',
  'graph',
  'diagram',
  'report',
  'plan',
  'roadmap',
  'strategy',
  'project',
  'program',
  'budget',
  'audit',
  'check',
  'test',
  'step',
  'stage',
  'phase',
  'task',
  'goal',
  'objective',
  'thing',
])
const BARE_DEMO_END_RX = /\b(this|that|these|those)$/i
const BARE_DEMO_AUX_RX =
  /^((?:is|was|are|were|does|do|did|will|would|can|could|should|has|have|how\s+does|how\s+do|how\s+will|how\s+can|how\s+is|how\s+are|when\s+does|when\s+do|when\s+is|when\s+are|when\s+will|when\s+would|when\s+can|when\s+could|when\s+might|where\s+is|where\s+are|why\s+is|why\s+are|why\s+does|why\s+do)\s+)(this|that|these|those)(\s+)(\S+)/i
const BARE_DEMO_PREP_RX =
  /(\b(?:compare|about|for|with|on|in|from|replace|try|test|use|learn|read|explain|describe)\s+)(this|that|these|those)(?=\s+(?:with|to|for|in|on|vs\.?|versus|today|now|here|locally|hands-on)\b)/i
const THAT_RELATIVE_CLAUSE_RX =
  /\bthat\s+(?:is|are|was|were|has|have|had|requires?|supports?|uses?|applies|apply|covers?|defines?|specifies|enforces?|includes?|protects?|means?|needs?|allows?|enables?|replaces?)\b/i

const EXISTENTIAL_PIVOT_LEAD = /^(?:is\s+there|are\s+there)\s+(?:(?:an?|any|some)\s+)?/i
const BARE_COMPARE_PIVOT = /^compare(?:\s+(?:options|alternatives))?$/i
const STRIP_PIVOT_FILLER = /^(?:(?:is\s+there|are\s+there)\s+)?(?:any|some|an?|the)\s+/i
const IT_SUBJECT_LEAD =
  /^(?:is|was|are|were|does|do|did|will|would|can|could|should|has|have|isn't|wasn't|aren't|doesn't|don't|didn't|won't|wouldn't|can't|couldn't|shouldn't)\s+it\b/i
const INTENT_PIVOT_CUE_RX =
  /\b(?:workshop|workshops|hands-on|handson|lab|labs|practice|try|demo|demos|playground|quiz|quizzes|test\s+my\s+knowledge|deadlines?|timelines?|when|vendors?|products?|hsm|hsms|support|learn|lessons?|modules?|reading|read|go\s+deeper|mandatory|requirements?|enforces?|enforcement|compliance|compare|alternatives?)\b/i
const ALLOWED_PIVOT_ACRONYMS = new Set(['HSM', 'HSMS'])
/**
 * Words that may sit beside the cue word of an intent pivot without adding a topic of their own ("a quiz", "more
 * lessons", "run a lab"). Any other word is a new topic ("learn about lattices"), so the question stands alone.
 */
const PIVOT_FILLER = new Set([
  'a',
  'an',
  'the',
  'any',
  'some',
  'my',
  'more',
  'please',
  'me',
  'it',
  'run',
  'options',
  'on',
  'of',
])

const COMPARE_REF = '(?:it|this(?:\\s+one)?|that(?:\\s+one)?)'
const COMPARISON_FOLLOWUP_PATTERNS: readonly RegExp[] = [
  new RegExp(`^compare\\s+${COMPARE_REF}\\s+(?:with|to|against|and|vs\\.?|versus)\\s+(.+)$`, 'i'),
  new RegExp(
    `^how\\s+does\\s+${COMPARE_REF}\\s+(?:compare|differ|stack\\s+up)\\s+(?:with|to|against|from)\\s+(.+)$`,
    'i'
  ),
  new RegExp(`^how\\s+is\\s+${COMPARE_REF}\\s+different\\s+(?:from|to|than)\\s+(.+)$`, 'i'),
  new RegExp(
    `^what(?:'s|\\s+is)\\s+the\\s+difference\\s+between\\s+${COMPARE_REF}\\s+and\\s+(.+)$`,
    'i'
  ),
  new RegExp(`^${COMPARE_REF}\\s+(?:vs\\.?|versus)\\s+(.+)$`, 'i'),
  /^(?:and\s+)?(?:what|how)\s+about\s+(.+?)\s+instead$/i,
]
const INVALID_COMPARE_TARGET_RX =
  /^(?:it|this|that|these|those|them|they|what|which|who|when|where|why|how)\b/i
const MULTI_ENTITY_CONNECTOR_RX = /\b(?:and|vs\.?|versus)\b/i

function resolveComparisonFollowUp(
  question: string,
  prior: PriorTurnContext
): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  if (!cleaned || hasDummyIt(cleaned)) return null

  const prevEntity = extractEntity(prior)
  if (!prevEntity) return null

  for (const rx of COMPARISON_FOLLOWUP_PATTERNS) {
    const match = rx.exec(cleaned)
    if (!match || !match[1]) continue
    const newEntity = cleanTrail(match[1].replace(/[,;:]+$/, ''))
    if (!newEntity) return null
    if (newEntity.split(/\s+/).length > 5) return null
    if (INVALID_COMPARE_TARGET_RX.test(newEntity)) return null
    if (MULTI_ENTITY_CONNECTOR_RX.test(newEntity)) return null
    if (newEntity.toLowerCase() === prevEntity.toLowerCase()) return null
    return {
      effectiveQuestion: `Compare ${prevEntity} and ${newEntity}`,
      carriedSubject: prevEntity,
      rootSubject: prevEntity,
    }
  }
  return null
}

function extractEntity(prior: PriorTurnContext): string | null {
  if (prior.entity?.trim()) return cleanTrail(prior.entity)
  const base = cleanTrail(prior.rootSubject?.trim() || prior.question)
  if (!base) return null
  const m = DEFINE_SUBJECT_RX.exec(base)
  if (m && m[1] && m[1].trim().split(/\s+/).length <= 5) return cleanTrail(m[1])
  const d = DOES_SUBJECT_RX.exec(base)
  if (d && d[1] && d[1].trim().split(/\s+/).length <= 5) return cleanTrail(d[1])
  const a = AUX_SUBJECT_RX.exec(base)
  if (a && a[1] && a[1].trim().split(/\s+/).length <= 5) return cleanTrail(a[1])
  const w = WHICH_SUBJECT_RX.exec(base)
  if (w && w[1] && w[1].trim().split(/\s+/).length <= 4) return cleanTrail(w[1])
  const whoM =
    /^\s*who\s+(?:makes?|develops?|maintains?|publishes?|enforces?|issued|created|owns?|leads?)\s+(.+)$/i.exec(
      base
    )
  if (whoM && whoM[1] && whoM[1].trim().split(/\s+/).length <= 6) return cleanTrail(whoM[1])
  if (!STANDALONE_LEAD.test(base) && base.split(/\s+/).length <= 5) return base
  return null
}

function extractPluralTarget(prior: PriorTurnContext): string | null {
  if (prior.entityList && prior.entityList.length > 0) {
    const items: string[] = []
    for (const raw of prior.entityList) {
      const c = cleanTrail(raw)
      if (c && !items.includes(c)) items.push(c)
    }
    if (items.length === 1) return items[0]
    if (items.length === 2) return `${items[0]} and ${items[1]}`
    if (items.length >= 3) return items.slice(0, 3).join(', ')
  }
  return extractEntity(prior)
}

function hasLocalPluralSubjectBefore(cleaned: string): boolean {
  const match = PLURAL_PRONOUN_RX.exec(cleaned)
  if (!match || match.index === undefined) return false
  const before = cleaned.slice(0, match.index).trim()
  if (!before) return false
  const tokens = before.split(/\s+/)
  for (const raw of tokens) {
    const word = raw.replace(/[^A-Za-z0-9-]/g, '')
    if (!word) continue
    const lower = word.toLowerCase()
    if (COLLECTIVE_PLURAL.test(lower)) return true
    if (word.length >= 4 && /[a-z]+[^\Wsuia]s$/i.test(lower) && !NOT_PLURAL_NOUN.has(lower)) {
      return true
    }
  }
  return false
}

function hasGenericThey(cleaned: string): boolean {
  return GENERIC_THEY_RX.test(cleaned) || hasLocalPluralSubjectBefore(cleaned)
}

function resolvePronounFollowUp(
  question: string,
  prior: PriorTurnContext
): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length < 2 || words.length > MAX_PRONOUN_WORDS) return null

  if (PRONOUN_RX.test(cleaned) && !hasDummyIt(cleaned)) {
    const entity = extractEntity(prior)
    if (!entity) return null
    // One pass, so an entity that itself contains "IT" ("German IT Security Act") is never rewritten again.
    const possessive = /^the\s/i.test(entity) ? entity : `the ${entity}`
    const replaced = cleaned
      .replace(/\b(its|it)\b/gi, (w) => (w.toLowerCase() === 'its' ? possessive : entity))
      .replace(/\s+/g, ' ')
      .trim()
    if (replaced !== cleaned) {
      return {
        effectiveQuestion: replaced,
        carriedSubject: entity,
        rootSubject: replaced,
      }
    }
  }

  if (PLURAL_PRONOUN_RX.test(cleaned) && !hasGenericThey(cleaned)) {
    const target = extractPluralTarget(prior)
    if (!target) return null
    const possessive = /^the\s/i.test(target) ? target : `the ${target}`
    const replaced = cleaned
      .replace(/\b(they|them|their)\b/gi, (w) =>
        w.toLowerCase() === 'their' ? possessive : target
      )
      .replace(/\s+/g, ' ')
      .trim()
    if (replaced !== cleaned) {
      return {
        effectiveQuestion: replaced,
        carriedSubject: target,
        rootSubject: prior.rootSubject?.trim() || prior.question.trim(),
      }
    }
  }

  return null
}

function resolveDemonstrativeFollowUp(
  question: string,
  prior: PriorTurnContext
): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length < 2 || words.length > MAX_PRONOUN_WORDS) return null
  if (hasDummyIt(cleaned)) return null

  const singular = extractEntity(prior)
  const plural = extractPluralTarget(prior)
  const rootSubject = prior.rootSubject?.trim() || prior.question.trim()

  // 0. Event-timing demonstrative ("When will that happen?", "When could this happen?") after a quantum-break/qubit question
  if (
    /^when\s+(?:will|would|could|might|does|is)\s+(?:that|this)(?:\s+(?:happen|occur|arrive|take\s+place))?$/i.test(
      cleaned
    )
  ) {
    const priorText = `${prior.question} ${rootSubject}`
    if (
      /\b(?:qubits?|quantum|crqc|q-?day|shor)\b/i.test(priorText) &&
      /\b(?:break|crack|factor|decrypt|threat|rsa|ecc|ecdsa)\b/i.test(priorText)
    ) {
      const targetAlg = /\brsa(?:-\d+)?\b/i.exec(priorText)?.[0] ?? singular ?? 'RSA'
      return {
        effectiveQuestion: `When will quantum computers break ${targetAlg}?`,
        carriedSubject: targetAlg,
        rootSubject: `When will quantum computers break ${targetAlg}`,
      }
    }
  }

  // 1. Demonstrative + generic back-reference noun ("that standard", "this topic", "those algorithms")
  if (singular && DEMO_SINGULAR_NOUN_RX.test(cleaned)) {
    DEMO_SINGULAR_NOUN_RX.lastIndex = 0
    const replaced = cleaned.replace(DEMO_SINGULAR_NOUN_RX, singular).replace(/\s+/g, ' ').trim()
    if (replaced !== cleaned) {
      return { effectiveQuestion: replaced, carriedSubject: singular, rootSubject }
    }
  }
  DEMO_SINGULAR_NOUN_RX.lastIndex = 0

  if (plural && DEMO_PLURAL_NOUN_RX.test(cleaned)) {
    DEMO_PLURAL_NOUN_RX.lastIndex = 0
    const replaced = cleaned.replace(DEMO_PLURAL_NOUN_RX, plural).replace(/\s+/g, ' ').trim()
    if (replaced !== cleaned) {
      return { effectiveQuestion: replaced, carriedSubject: plural, rootSubject }
    }
  }
  DEMO_PLURAL_NOUN_RX.lastIndex = 0

  // 2. Bare referential demonstrative in safe syntactic positions
  const auxMatch = BARE_DEMO_AUX_RX.exec(cleaned)
  if (auxMatch) {
    const demo = auxMatch[2].toLowerCase()
    const nextWord = auxMatch[4].replace(/[^A-Za-z0-9-]/g, '').toLowerCase()
    if (!NON_ENTITY_DETERMINER_NOUNS.has(nextWord)) {
      const target = demo === 'these' || demo === 'those' ? plural : singular
      if (target) {
        const replaced = cleaned
          .replace(BARE_DEMO_AUX_RX, `$1${target}$3$4`)
          .replace(/\s+/g, ' ')
          .trim()
        if (replaced !== cleaned) {
          return { effectiveQuestion: replaced, carriedSubject: target, rootSubject }
        }
      }
    }
  }

  // Reject relative/complementizer clauses like "tools that require..." or "something that is..."
  if (THAT_RELATIVE_CLAUSE_RX.test(cleaned)) return null

  const prepMatch = BARE_DEMO_PREP_RX.exec(cleaned)
  if (prepMatch) {
    const demo = prepMatch[2].toLowerCase()
    const target = demo === 'these' || demo === 'those' ? plural : singular
    if (target) {
      const replaced = cleaned.replace(BARE_DEMO_PREP_RX, `$1${target}`).replace(/\s+/g, ' ').trim()
      if (replaced !== cleaned) {
        return { effectiveQuestion: replaced, carriedSubject: target, rootSubject }
      }
    }
  }

  const endMatch = BARE_DEMO_END_RX.exec(cleaned)
  if (endMatch) {
    const demo = endMatch[1].toLowerCase()
    const target = demo === 'these' || demo === 'those' ? plural : singular
    if (target) {
      const replaced = cleaned.replace(BARE_DEMO_END_RX, target).replace(/\s+/g, ' ').trim()
      if (replaced !== cleaned) {
        return { effectiveQuestion: replaced, carriedSubject: target, rootSubject }
      }
    }
  }

  return null
}

function hasNewNamedEntity(cleaned: string): boolean {
  const tokens = cleaned.split(/\s+/).filter(Boolean)
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].replace(/^[(["']+|[,;:)\]"']+$/g, '')
    if (!token) continue
    const upper = token.toUpperCase()
    if (ALLOWED_PIVOT_ACRONYMS.has(upper)) continue
    // All-caps acronym (e.g. FIPS, DORA, CBOM, RSA, TLS, EU, US)
    if (/^[A-Z]{2,}s?$/.test(token)) return true
    // Alphanumeric code or hyphenated uppercase identifier (e.g. ML-KEM, NIS2, FIPS-203, RSA-2048, SPHINCS+)
    if (/[A-Z].*[-+\d]|^\d+\.\d+$|^\d{3,}$/.test(token)) return true
    // CamelCase / mixed-case tech name anywhere (e.g. OpenSSL, BoringSSL, liboqs? wait: OpenSSL)
    if (/^[A-Z][a-z]+[A-Z]/.test(token)) return true
    // Mid-sentence capitalized proper noun (e.g. Europe, Japan, Kyber, Java)
    if (i > 0 && /^[A-Z][a-z]/.test(token)) return true
  }
  return false
}

function resolveIntentPivotFollowUp(
  question: string,
  prior: PriorTurnContext
): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  if (!cleaned) return null
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length === 0 || words.length > MAX_FOLLOWUP_WORDS) return null
  if (hasDummyIt(cleaned) || IT_SUBJECT_LEAD.test(cleaned)) return null
  if (words.length > 1 && INTERROGATIVE_AFTER_PREP.test(cleaned)) return null
  if (THAT_RELATIVE_CLAUSE_RX.test(cleaned)) return null

  const isExistential = EXISTENTIAL_PIVOT_LEAD.test(cleaned)
  const isAllowedLead = isExistential || BARE_COMPARE_PIVOT.test(cleaned)
  if (STANDALONE_LEAD.test(cleaned) && !isAllowedLead) return null
  if (!INTENT_PIVOT_CUE_RX.test(cleaned)) return null
  if (hasNewNamedEntity(cleaned)) return null
  const leftover = cleaned
    .toLowerCase()
    .replace(EXISTENTIAL_PIVOT_LEAD, ' ')
    .replace(new RegExp(INTENT_PIVOT_CUE_RX.source, 'gi'), ' ')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !PIVOT_FILLER.has(w))
  if (leftover.length) return null

  const stripped = cleanTrail(cleaned.replace(STRIP_PIVOT_FILLER, ''))
  if (!stripped) return null
  if (isExistential && stripped.split(/\s+/).length > 2) return null

  const entity = extractEntity(prior)
  const priorRoot = cleanTrail(prior.rootSubject?.trim() || prior.question)
  const subject = entity || priorRoot
  if (!subject) return null

  return {
    effectiveQuestion: `${subject} ${stripped}`,
    carriedSubject: subject,
    rootSubject: entity || priorRoot,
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

const COMPARE_PAIR_RX =
  /^compare\s+(?:them|those\s+two|these\s+two|the\s+two|both(?:\s+of\s+them)?)$/i
const WHICH_PAIR_RX =
  /^which(?:\s+one)?\s+(is|are|has|have|offers?|uses?|supports?|gives?)\s+(.+)$/i
const AMBIGUOUS_PAIR_ITS_RX =
  /^(?:(?:and\s+)?(?:what|how)\s+about|what(?:'s|\s+is|\s+are))\s+its\s+(.+)$/i

/**
 * Resolves follow-ups against a two-record (or multi-record) prior turn (`prior.entityList`):
 * - "Compare them" / "Compare those two" -> "Compare A and B"
 * - "Which one is faster?" / "Which is bigger?" -> "Which is faster, A or B?"
 * - "What about its key size?" (ambiguous singular pronoun after a pair) -> "What is the key size of A and B?"
 */
function resolvePairFollowUp(question: string, prior: PriorTurnContext): FollowUpResolution | null {
  const cleaned = cleanTrail(question)
  if (!cleaned || hasDummyIt(cleaned)) return null

  const items: string[] = []
  for (const raw of prior.entityList ?? []) {
    const c = cleanTrail(raw)
    if (c && !items.includes(c)) items.push(c)
  }
  if (items.length < 2) return null

  const pair = items.slice(0, 2)
  const joined = `${pair[0]} and ${pair[1]}`

  if (COMPARE_PAIR_RX.test(cleaned)) {
    return {
      effectiveQuestion: `Compare ${joined}`,
      carriedSubject: joined,
      rootSubject: joined,
    }
  }

  const whichMatch = WHICH_PAIR_RX.exec(cleaned)
  if (whichMatch && whichMatch[1] && whichMatch[2]) {
    const verb = whichMatch[1].toLowerCase()
    const rest = cleanTrail(whichMatch[2])
    if (rest && !hasNewNamedEntity(rest)) {
      return {
        effectiveQuestion: `Which ${verb} ${rest}, ${pair[0]} or ${pair[1]}?`,
        carriedSubject: joined,
        rootSubject: joined,
      }
    }
  }

  const itsMatch = AMBIGUOUS_PAIR_ITS_RX.exec(cleaned)
  if (itsMatch && itsMatch[1]) {
    const attr = cleanTrail(itsMatch[1])
    if (attr) {
      return {
        effectiveQuestion: `What is the ${attr} of ${joined}?`,
        carriedSubject: joined,
        rootSubject: joined,
      }
    }
  }

  return null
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

  const comparison = resolveComparisonFollowUp(question, prior)
  if (comparison) return comparison

  const pairFollowUp = resolvePairFollowUp(question, prior)
  if (pairFollowUp) return pairFollowUp

  if (!isEllipticalFollowUp(question)) {
    const pronoun = resolvePronounFollowUp(question, prior)
    if (pronoun) return pronoun
    const demonstrative = resolveDemonstrativeFollowUp(question, prior)
    if (demonstrative) return demonstrative
    const pivot = resolveIntentPivotFollowUp(question, prior)
    if (pivot) return pivot
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  const priorRoot = prior.rootSubject?.trim() || prior.question.trim()
  const root = cleanTrail(priorRoot)
  const modifier = cleanTrail(question.replace(STRIP_CONNECTOR, ''))
  if (!root || !modifier) {
    return { effectiveQuestion: question, carriedSubject: null, rootSubject: baseRoot }
  }

  // Jurisdiction / regional-mandate pivot ("And in the EU?", "What about in Germany / the UK / Japan?")
  // after a country/agency-specific compliance framework question ("When is the CNSA 2.0 deadline?"):
  // replace the prior country's mandate with PQC compliance deadlines/requirements in the new jurisdiction
  // instead of producing an oxymoron like "When is the CNSA 2.0 deadline in the EU".
  const regionPivotMatch =
    /^(?:in|for|across)\s+((?:the\s+)?(?:eu|europe|european\s+union|uk|united\s+kingdom|us|usa|united\s+states|germany|france|japan|south\s+korea|korea|india|canada|australia|singapore|china|federal\s+agencies))$/i.exec(
      modifier
    )
  const REGIONAL_MANDATE_IN_ROOT_RX =
    /\b(?:the\s+)?(?:cnsa(?:\s*2(?:\.0)?)?|omb\s+m-\d+-\d+|nist\s+ir\s*8547|bsi|anssi|ncsc|kpqc|cryptrec|oscca|asd)\b/i
  if (regionPivotMatch?.[1] && REGIONAL_MANDATE_IN_ROOT_RX.test(root)) {
    const targetRegion = regionPivotMatch[1].trim()
    const asksDeadline = /\b(?:when|deadlines?|timelines?|dates?|by\s+when|schedule)\b/i.test(root)
    const pivoted = asksDeadline
      ? `What are the PQC migration deadlines and roadmap in ${targetRegion}?`
      : `What are the PQC compliance requirements in ${targetRegion}?`
    return {
      effectiveQuestion: pivoted,
      carriedSubject: targetRegion,
      rootSubject: pivoted,
    }
  }

  // Entity-substitution pivot on chained attribute turns:
  // e.g. Turn 2: "What is the ML-KEM-768 ciphertext size" -> Turn 3: "And ML-DSA-65?"
  const hasLeadingPrep = /^(?:in|for|under|with|on|by|from|to|at|vs\.?|versus)\b/i.test(modifier)
  const rawPrevEntity = extractEntity(prior)
  const prevEntity = rawPrevEntity
    ?.replace(/^the\s+/i, '')
    .replace(
      /\s+(?:(?:public|private|secret|shared)[\s-]+(?:key|secret)|key|ciphertext|signature|output|block|digest)(?:\s+or\s+(?:ciphertext|signature))?\s+sizes?$/i,
      ''
    )
    .trim()
  if (!hasLeadingPrep && STANDALONE_LEAD.test(root) && prevEntity && hasNewNamedEntity(modifier)) {
    const esc = prevEntity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const entityRx = new RegExp(`\\b${esc}(?![\\w-])`, 'i')
    if (entityRx.test(root) && modifier.toLowerCase() !== prevEntity.toLowerCase()) {
      const substituted = root.replace(entityRx, modifier).replace(/\s+/g, ' ').trim()
      return {
        effectiveQuestion: substituted,
        carriedSubject: root,
        rootSubject: substituted,
      }
    }
  }

  return {
    effectiveQuestion: `${root} ${modifier}`,
    carriedSubject: priorRoot,
    rootSubject: root,
  }
}

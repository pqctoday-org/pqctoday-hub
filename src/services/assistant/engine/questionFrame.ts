// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a question asks, and about what: its kind (a check, a problem, a comparison ...), the product or standard it names, and
 * the other things it is about. A visitor's question and a question the Hub holds are read by the same rules, so "one router
 * supports it and the other does not" and "only one gateway supports it" are seen to be the same question. The rules are
 * English and the subject's own vocabulary; they know no lesson and no answer.
 */
import { actOf, folded, type Folder } from './hubText'
import { parseQuestion } from './parseQuestion'

export type FrameKind =
  | 'scenario'
  | 'check'
  | 'need'
  | 'require'
  | 'howto'
  | 'why'
  | 'when'
  | 'howmany'
  | 'who'
  | 'compare'
  | 'define'
  | 'works'
  | 'support'
  | 'safe'
  | 'worth'
  | 'yesno'
  | 'which'
  | 'other'

/** The first that fits is taken; where none does, the parser's own reading of the question decides. */
const CUES: readonly [FrameKind, RegExp][] = [
  ['compare', /\bvs\.?\b|\bversus\b|\bdifferences? between\b|\b(?:should|shall|do|can) (?:we|i|you|they|one)\b[^?]*\b(?:use|choose|pick|deploy|take|go with)\b[^?]*\bor\b/],
  ['check', /\bhow (?:can|do|could|would|should|to) (?:(?:i|we|you|one|an? \w+) )?(?:actually |really )?(?:check|verify|know|tell|see|confirm|prove|make sure|be sure|test (?:if|that|whether))\b|\b(?:is there|any) (?:a |any )?way to (?:check|verify|see|tell|confirm|know)\b/],
  ['scenario', /\bwhat (?:happens|happen|will happen|would happen|if)\b|\bwhat (?:usually |can |could |typically |might )*(?:goes?|breaks?|fails?) (?:wrong)?\b|\bwhat .*\bwhen (?:only )?one\b/],
  ['worth', /\bworth\b|\boverkill\b|\bpointless\b|\bany (?:point|sense|benefit)\b|\bmakes? sense\b|\bdo(?:es)? (?:i|we|\w+) (?:even|really|actually) need\b/],
  ['require', /\bwhat (?:do|does|is|are)\b.*\b(?:requires?|required|requirements?|mandated?)\b|\brequirements? (?:of|for)\b|\bwhat must\b/],
  ['need', /\b(?:do|does|must|should|will)\b.*\b(?:have to|need to|needs to|must|be (?:replaced|changed|regenerated|reissued|updated))\b/],
]
const COMPATIBLE: Partial<Record<FrameKind, readonly FrameKind[]>> = {
  need: ['yesno', 'why'],
  yesno: ['need', 'safe', 'support', 'worth'],
  safe: ['yesno', 'worth'],
  support: ['yesno', 'which'],
  which: ['support'],
  worth: ['yesno', 'safe'],
  scenario: ['yesno'],
  require: ['need'],
  howto: ['other'],
  other: ['howto'],
}
/** Broader equivalence for `sameSort` (used when the trained QuestionMatcher already matched the question). */
const SORT_COMPATIBLE: Partial<Record<FrameKind, readonly FrameKind[]>> = {
  ...COMPATIBLE,
  which: ['support', 'require'],
  howto: ['other', 'works'],
  works: ['howto', 'other'],
  why: ['yesno', 'need', 'works', 'compare', 'other'],
  compare: ['why', 'works', 'which', 'other'],
  other: ['howto', 'works'],
}

/** Different words for one thing in this subject. The first word stands for the row. */
const ONE_THING: readonly string[][] = [
  ['gateway', 'router', 'firewall', 'peer', 'endpoint', 'side', 'appliance', 'concentrator'],
  ['tunnel', 'connection', 'session', 'link', 'traffic'],
  ['renew', 'renewal', 'rotate', 'rotation', 'rekey', 'refresh', 'expiry', 'lifetime', 'frequent', 'often', 'shorter', 'change'],
  ['problem', 'fail', 'failure', 'wrong', 'drop', 'trouble', 'error'],
  ['negotiate', 'enable', 'active'],
  ['file', 'disk'],
  ['pqc', 'quantum', 'mlkem', 'kyber'],
  ['vpn', 'ipsec', 'ikev2'],
  ['psk', 'presharedkey', 'ppk'],
]
const HEAD = new Map(ONE_THING.flatMap(([head, ...rest]) => rest.map((w) => [folded(w), folded(head)] as const)))
/** What nearly every question here is about: missing from one of two questions, it does not make them different. */
const CONTEXT = new Set(
  ['pqc', 'vpn', 'tunnel', 'crypto', 'algorithm', 'computer', 'safe', 'support', 'happen', 'check', 'verify', 'confirm', 'negotiate', 'help', 'against', 'enough', 'work', 'uses'].map(folded)
)
/** "Attack", "risk" and "decrypt" are folded to one word: a subject of its own, but a light one. */
const ATTACK = folded('attack')
/** Where it takes place. A question of context words alone is the same as another only in the same setting. */
const SETTING = ['vpn', 'tunnel', 'gateway'].map(folded)

export interface QuestionFrame {
  kind: FrameKind
  /** What it is about, one word for each thing. */
  things: Set<string>
}

export function kindOf(question: string): FrameKind {
  // of two questions in one, the first says what is asked
  const q = question
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/\s+/g, ' ')
    .split(/,? and (?=(?:what|how|who|which|when|where|why)\b)/)[0]
  for (const [kind, cue] of CUES) if (cue.test(q)) return kind
  const act = actOf(question)
  if (act === 'why' || act === 'when' || act === 'howmany' || act === 'who' || act === 'compare' || act === 'which' || act === 'howto') return act
  const read = parseQuestion(question, []).act
  if (read === 'yes_no_safety') return 'safe'
  if (read === 'yes_no_capability' || read === 'version_support') return 'support'
  if (read === 'definition') return 'define'
  if (read === 'mechanism' || act === 'how') return 'works'
  return act === 'yesno' ? 'yesno' : 'other'
}

/** Kinds that ask for one particular sort of answer: another sort does not answer them. */
const STRICT = new Set<FrameKind>(['howto', 'which', 'when', 'howmany', 'who', 'why', 'compare'])
const CLOSED = new Set<FrameKind>(['yesno', 'safe', 'support', 'worth', 'need'])
/** Asks only what a word means, with no second question about using or judging it. */
const MEANING_ONLY = /^what (?:do|does|did) (?![^?]*\band (?:how|what|why|when|which)\b)[^?,]*\bmeans?\b[^?,]*\??$/i
/** The visitor asks how to check a thing, and the stored question only what a word means: explaining it is no answer. */
export const onlyExplains = (asked: string, stored: string): boolean =>
  kindOf(asked) === 'check' && (kindOf(stored) === 'define' || MEANING_ONLY.test(stored.trim()))
/** Whether the answer to a stored question is the sort of answer the visitor asks for. */
export function sameSort(asked: string, stored: string): boolean {
  const a = kindOf(asked)
  const b = kindOf(stored)
  if (a === b || SORT_COMPATIBLE[a]?.includes(b)) return true
  if (onlyExplains(asked, stored)) return false
  // how to do it, how it works or why is not yet a yes or a no
  return !STRICT.has(a) && !(CLOSED.has(a) && STRICT.has(b))
}

const thing = (t: string) => HEAD.get(t) ?? t
export const thingsOf = (tokens: Iterable<string>): Set<string> => new Set([...tokens].map(thing))

export function frameOf(question: string, folder: Folder): QuestionFrame {
  // one key under several spellings: pre-shared key, PresharedKey, pre-shared post-quantum key
  const text = question.replace(/\bpre-?\s?shared(?:[- ]post-quantum)?\s?keys?\b/gi, 'PSK')
  return { kind: kindOf(question), things: thingsOf(folder.tokens(text, true)) }
}

/** The names of a question that a stored question and its answer do not hold, whatever word stands for them. */
export const missingNames = (names: readonly string[], asked: QuestionFrame, held: ReadonlySet<string>): string[] =>
  names.filter((n) => asked.things.has(thing(n)) && !held.has(thing(n)))

/**
 * Whether two questions ask the same: the same kind of question, everything the stored one is about is in the visitor's, and
 * little of the visitor's is left over. `said` holds what the stored answer and its section speak of.
 */
export function sameQuestion(
  asked: QuestionFrame,
  stored: QuestionFrame,
  said: ReadonlySet<string>,
  weightOf: (t: string) => number
): boolean {
  if (asked.kind !== stored.kind && !COMPATIBLE[asked.kind]?.includes(stored.kind)) return false
  const sum = (s: Iterable<string>, keep: (t: string) => boolean) => {
    let n = 0
    for (const t of s) if (keep(t)) n += weightOf(t) * (CONTEXT.has(t) || t === ATTACK ? 0.35 : 1)
    return n
  }
  const own = [...stored.things].filter((t) => !CONTEXT.has(t))
  const shared = own.filter((t) => asked.things.has(t))
  const inSetting = SETTING.some((t) => asked.things.has(t)) && SETTING.some((t) => stored.things.has(t))
  if (own.length ? !shared.length : asked.kind !== stored.kind || !inSetting) return false
  const covered = own.length ? sum(shared, () => true) / sum(own, () => true) : 1
  const left = sum(asked.things, (t) => !stored.things.has(t) && !said.has(t)) / sum(asked.things, () => true)
  return covered >= 0.75 && left <= 0.25
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The words of a question and of a Hub text, folded to one spelling so they can be compared. Only general English and the
 * subject's own name ("post-quantum", "quantum-safe") are folded here; every other synonym (an acronym and its long form)
 * is read from the Hub's records.
 */

const STOP = new Set(
  `a an the and or of for to in on at by with from as is are was were be been being am do does did doing have has had having
  it its this that these those there their they them he she we us our you your i me my mine if then than so such
  can could will would shall should may might must about into over under up down out off just also very really actually
  please tell explain describe show give know want like get got any some all each every more most much many
  what which who whom whose when where why how not no but because while during between both per via etc vs versus
  exactly basically currently now today right still already yet ever even only own same other another else thing things
  mean meaning simple simply terms term plain english word words work use used using one
  matter matters care worry worried important importance concern concerned make makes making take takes long people person
  good well themselves itself considered consider stay issue issues general purpose after before company companies organization
  organizations organisation organisations business businesses enterprise enterprises says said saying
  hello hi hey thanks ok okay let lets go going`.split(/\s+/)
)

/** General English words that ask the same thing. Keys and values are stems. */
const SAME: Record<string, string> = Object.fromEntries(
  (
    [
      ['start', 'begin', 'begun', 'kick', 'first', 'step', 'phase'],
      ['safe', 'secur', 'resist', 'resistant', 'proof', 'protect', 'surviv', 'immun'],
      ['break', 'broken', 'broke', 'crack', 'defeat', 'decrypt', 'vulner', 'threaten', 'threat', 'risk', 'attack'],
      ['replac', 'substitut', 'successor', 'swap', 'altern', 'instead'],
      ['differ', 'diff', 'differenc', 'compar', 'distinguish'],
      ['readi', 'readines', 'prepar', 'prepared'],
      ['configur', 'setup', 'enabl', 'deploi', 'deploy', 'instal', 'activ'],
      ['cost', 'price', 'expens', 'budget', 'money', 'spend'],
      ['size', 'big', 'length', 'larg', 'byte', 'bigger', 'larger', 'smaller', 'small'],
      ['requir', 'need', 'mandat', 'mandatori', 'compulsori', 'oblig'],
      ['recommend', 'suggest', 'advis', 'advic', 'guidanc', 'guidelin'],
      ['speed', 'fast', 'slow', 'faster', 'slower', 'perform', 'latenc'],
      ['deadlin', 'date', 'timelin', 'year'],
      ['migrat', 'transit', 'move', 'upgrad', 'switch'],
      ['support', 'implement', 'offer', 'avail', 'adopt'],
      ['certif', 'cert'],
      ['standard', 'standardis', 'standardiz', 'finalis', 'finaliz', 'final'],
      ['inventori', 'discoveri', 'discov'],
      ['comput', 'machin'],
      ['bitcoin', 'cryptocurr', 'blockchain'],
      ['bank', 'financi', 'financ'],
      ['choos', 'pick', 'select', 'chosen', 'prefer', 'best'],
      ['trust', 'trustworthi', 'reliabl', 'proven', 'confid'],
      ['vendor', 'suppli', 'supplier', 'provid'],
      ['board', 'execut', 'leadership', 'ceo', 'ciso', 'director'],
      ['affect', 'impact', 'influenc'],
      ['govern', 'feder', 'agenc'],
    ] as string[][]
  ).flatMap(([head, ...rest]) => rest.map((w) => [w, head]))
)

const SUFFIX = ['ations', 'ation', 'ating', 'ated', 'ates', 'ate', 'ators', 'ator', 'ments', 'ment', 'ities', 'ity', 'ings', 'ing', 'able', 'ably', 'ance', 'ence', 'ions', 'ion', 'ies', 'ied', 'ers', 'er', 'ed', 'es', 'ly', 'al', 's', 'y', 'e']

export function stem(w: string): string {
  if (/\d/.test(w) || w.length < 5) return w.length === 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w
  if (/^crypt(?:o$|ograph)/.test(w)) return 'crypto'
  for (const s of SUFFIX) {
    if (w.endsWith(s) && w.length - s.length >= 4) {
      const base = w.slice(0, -s.length)
      return s === 'ies' || s === 'ied' || s === 'y' ? `${base}i` : base
    }
  }
  return w
}
/** A word as every comparison here writes it. */
export const folded = (w: string) => {
  const s = stem(w)
  // Own entries only: "constructors" is a word too, and every object answers to that name.
  if (Object.hasOwn(SAME, s)) return SAME[s]
  return Object.hasOwn(SAME, w) ? SAME[w] : s
}

const SUBJECT =
  /\b(?:post[- ]quantum(?: (?:cryptography|crypto|encryption|algorithms?))?|quantum[- ](?:safe|resistant|resistance|proof|secure|ready|readiness)(?: (?:cryptography|crypto|encryption|algorithms?))?|pqc?)\b/g

const SMALL = new Set('a an the and or of for to in on at by with from as is are was were be been am do does did it its this that i me my we us our you your there then than so'.split(' '))

/** One spelling for names: "ML-KEM", "ml kem" and "MLKEM" agree, and so do "RSA-2048" and "rsa2048". */
export function clean(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/\b(what|where|who|when|how|that|it)'s\b/g, '$1 is')
    .replace(/n't\b/g, ' not')
    .replace(/'s\b/g, '')
    .replace(SUBJECT, ' pqc ')
    .replace(
      /\bx25519[-_]?ml[-_]?kem[-_]?768\b|\bml[-_]?kem[-_]?768[-_]?x25519(?:[-_]?sha256)?\b/g,
      ' x25519mlkem768 x25519 mlkem 768 '
    )
    .replace(
      /\b(?:secp256r1|p-?256)[-_]?ml[-_]?kem[-_]?768\b/g,
      ' secp256r1mlkem768 secp256r1 p256 mlkem 768 '
    )
    .replace(
      /\b(?:secp384r1|p-?384)[-_]?ml[-_]?kem[-_]?1024\b/g,
      ' secp384r1mlkem1024 secp384r1 p384 mlkem 1024 '
    )
    .replace(/\bsntrup761[-_]?x25519(?:[-_]?sha512)?\b/g, ' sntrup761x25519 sntrup 761 x25519 ')
    .replace(/\bml[-_]?dsa[-_]?65[-_]?ed25519\b/g, ' mldsa65ed25519 mldsa 65 ed25519 ')
    .replace(/\bs\/mime\b/g, ' smime ')
    .replace(/\be-?sims?\b/g, ' esim ')
    .replace(/\be-?uiccs?\b/g, ' euicc ')
    .replace(/\bwi-?fi\b/g, ' wifi ')
    .replace(/\bx\.509\b/g, ' x509 ')
    .replace(/\b([a-z]{2,3})-([a-z]{3,4})\b(?=$|[^a-z])/g, '$1$2')
    .replace(/\b([a-z]{2,})-?(\d{3,})\b/g, '$1 $2')
    .replace(/(\d)\.(\d)/g, '$1_$2')
    .replace(/[^a-z0-9_+#]+/g, ' ')
    .trim()
}

/** Long forms read from the Hub's records, each with the short form both are folded to. */
export class Folder {
  private readonly long = new Map<string, { words: string[]; short: string }[]>()
  private readonly joined = new Set<string>()

  add(longForm: string, shortForm: string): void {
    const words = clean(longForm).split(' ').filter(Boolean)
    const short = clean(shortForm).replace(/ /g, '')
    if (words.length < 2 || !short || words.join('') === short) return
    const key = folded(words[0])
    const list = this.long.get(key) ?? []
    list.push({ words: words.map(folded), short })
    list.sort((a, b) => b.words.length - a.words.length)
    this.long.set(key, list)
  }
  longOf(short: string): string[] | null {
    for (const l of this.long.values()) for (const x of l) if (x.short === short) return x.words
    return null
  }
  /** A name the Hub writes as one word ("mlkem"), so "ml kem" is read as it. */
  addName(name: string): void {
    for (const w of clean(name).split(' ')) if (w.length >= 4 && w.length <= 8) this.joined.add(w)
  }
  /** Nearly every word of a question, for comparing it with other ways to ask: "why", "wait" and "how long" count here. */
  asked(text: string): string[] {
    const words = clean(text).split(' ').filter((w) => w && !SMALL.has(w))
    const fold = words.map(folded)
    const out: string[] = []
    for (let i = 0; i < fold.length; i++) {
      const two = fold[i].length <= 3 && i + 1 < fold.length ? words[i] + words[i + 1] : ''
      const hit = (this.long.get(fold[i]) ?? []).find((l) => l.words.every((w, k) => fold[i + k] === w))
      if (hit) {
        out.push(hit.short)
        i += hit.words.length - 1
      } else if (two && this.joined.has(two)) {
        out.push(two)
        i++
      } else out.push(fold[i])
    }
    return out
  }
  /** `names`: keep a small word written with a capital inside the sentence ("Does Go support ..."): it is a name there. */
  tokens(text: string, names = false): string[] {
    const kept = new Set(
      names ? [...text.matchAll(/(?<=[a-z,]\s)[A-Z][a-z]+\b/g)].map((m) => m[0].toLowerCase()) : []
    )
    const raw = clean(text).split(' ').filter(Boolean)
    const words: string[] = []
    for (let i = 0; i < raw.length; i++) {
      const two = raw[i].length <= 3 && i + 1 < raw.length ? raw[i] + raw[i + 1] : ''
      if (two && !STOP.has(raw[i]) && this.joined.has(two)) {
        words.push(two)
        i++
      } else words.push(raw[i])
    }
    const fold = words.map(folded)
    const out: string[] = []
    for (let i = 0; i < words.length; i++) {
      const hit = (this.long.get(fold[i]) ?? []).find((l) =>
        l.words.every((w, k) => fold[i + k] === w)
      )
      if (hit) {
        out.push(hit.short)
        i += hit.words.length - 1
      } else if (!STOP.has(words[i]) || kept.has(words[i])) out.push(fold[i])
    }
    return out
  }
}

export type Act = 'when' | 'howmany' | 'who' | 'why' | 'howto' | 'how' | 'compare' | 'yesno' | 'which' | 'what'

/** What kind of answer a question asks for. */
export function actOf(question: string): Act {
  const q = question.toLowerCase().trim()
  if (/\bhow (?:many|much)\b|\bwhat (?:size|number)\b|\bhow (?:big|large|powerful)\b/.test(q)) return 'howmany'
  if (/\bdifferences?\b|\bvs\.?\b|\bversus\b|\bcompare[ds]?\b|\bbetter than\b|\bor\b.*\bwhich\b|\bwhich\b.*\bor\b/.test(q)) return 'compare'
  const conditionalWhen =
    /\bwhen (?:does|do|is|are|should|would|can)\b[^?]*\b(?:make(?:s)? (?:more )?sense|better|appropriate|prefer\w*|worth|choose|use)\b/.test(
      q
    )
  if (
    /\bhow (?:soon|long|close|far)\b|\bwhat year\b|\bdeadlines?\b|\bby what (?:date|year)\b|\btimelines?\b|\b(?:until|by|since) when\b/.test(
      q
    ) ||
    (!conditionalWhen &&
      (/^(?:so |but |and |ok |about )?when (?:is|are|was|were|will|would|did|do|does|can|should|must)\b/.test(
        q
      ) ||
        /(?:[?;:—–]|,\s+and)\s*when (?:will|did|is|are|do|does|should|must)\b/.test(q)))
  )
    return 'when'
  if (/\bwhy\b|\bwhat makes\b|\breasons?\b/.test(q)) return 'why'
  if (/\bwho\b/.test(q)) return 'who'
  if (/\bhow (?:do|can|should|would|could|might) (?:i|we|you|my|our|an?|the|organi[sz]ations?|compan|business|enterprise|bank|team|small)|\bhow to\b|\bsteps?\b|\bwhere (?:do|should|to|can)\b.*\b(?:start|begin)\b|\bget started\b|\bchecklist\b/.test(q)) return 'howto'
  if (/\bhow\b/.test(q)) return 'how'
  if (/\bwhich\b/.test(q)) return 'which'
  if (/^(?:so |but |and |ok |wait )*(?:is|are|was|were|does|do|did|can|could|will|would|should|has|have|must|am)\b/.test(q)) return 'yesno'
  return 'what'
}

export const sentences = (text: string): string[] =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])(?<!\b(?:e\.g|i\.e|vs|No|U\.S|approx|Dr|et al)\.)\s+(?=[A-Z0-9"“])/)
    .filter(Boolean)

/** A sentence that only says where something is on this site: the resources under the answer already say that. */
const SITE_ONLY =
  /\b(?:the [A-Z][\w&/ -]* (?:module|workshop|page|dashboard|tracker|catalog|view|library|simulator|playground|table)\b|(?:module|workshop|page|tracker|dashboard|view) (?:covers|provides|includes|shows|lists|tracks|compares|walks|lets|plots|catalogs)|PQC Today|this (?:module|workshop|page)|the module\b)/i
/** The sentences of a text that answer by themselves, without the ones that only point at a page. */
export function substance(text: string): string {
  const all = sentences(text)
  // when the opening sentence is one of them the rest leans on it, so the text is kept whole
  return (all.length && SITE_ONLY.test(all[0]) ? all : all.filter((s) => !SITE_ONLY.test(s))).join(' ')
}

/** The first whole sentences of a text, up to `limit` characters (always at least one). */
export function lead(text: string, limit = 520): string {
  let out = ''
  for (const s of sentences(text)) {
    if (out.length > 120 && out.length + s.length + 1 > limit) break
    out += (out ? ' ' : '') + s
  }
  return out
}

const ENTITY: Record<string, string> = { apos: "'", '#39': "'", quot: '"', amp: '&', lt: '<', gt: '>', nbsp: ' ', mdash: '—', ndash: '–', rarr: '→' }
/** The same words without the marks that only style a page (bold, code, character codes), for showing to a reader. */
export function readable(text: string): string {
  return text
    .replace(/\*\*|`/g, '')
    .replace(/&(#?\w+);/g, (whole, name: string) => new Map(Object.entries(ENTITY)).get(name) ?? whole)
}

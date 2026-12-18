// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The answer engine, whole: question in, AnswerModel out.
 * It reads the Hub through a `Catalogue` (resources, passages, curriculum, dimensions, role paths) and the strict reader's model;
 * both are what the Hub's knowledge-file reader supplies. Rules, orders, notes and weights come from `data.generated.json`.
 */
import { answerFromAiFindings, buildAiFindingsResult, isAiFindingsQuestion } from './aiFindingsReader'
import { buildQuantumFindingsResult, isQuantumFindingsQuestion } from './quantumFindingsReader'
import { buildVocab, Engine, fixTypo, normName, type Data, type Reading } from './engine'
import { parseQuestion } from './parseQuestion'
import { Strict, type Model, type Rec, type Result } from './strict'

export interface Resource { link: string; title: string; type: string; group: string; extract: string; record_ids: string[]; passages: number[] }
export interface Passage { link: string; title: string; text: string; source: string }
export interface Catalogue {
  resources: Resource[]
  passages: Passage[]
  curriculum: { modules: Record<string, any>; stages: Record<string, string> } | null
  paid?: string[]                                                    // library documents marked as paid standards: linked, never quoted
  rolePaths?: Record<string, { first: string[]; rest: string[] }>   // the core's `PATH:<role>` records: the lessons of the path and those under "more"
  dims: Record<string, { industry: string[]; place: string[]; nice?: string[]; role?: string[]; prof?: string[] }>
  inputs: string[]            // the data files the model was read from (for the evidence line)
  filePrefix: Record<string, string | null>
}
type Item = Record<string, any>
const GROUPS = ['Learn', 'Tools', 'References', 'Data pages']
const PER_GROUP = 3
const STRONG = 0.75
/** A row the plain text match adds beside the finders' rows must hold this many different words of the question: one rare word alone ("ok", "new") is not a match. */
const PLAIN_MIN_WORDS = 2
/** The reader's confidence when it recognised nothing in the question (no name, no shape): the reading is broad by default, not because the question is. */
const UNREAD = 0.1
const INTRODUCTION = 'post-quantum cryptography introduction basics' // what a request with no topic of its own is searched by
/** A single word that stands in more than this share of the resources' titles is the subject of the whole Hub ("quantum" is in about one title in ten; "security" in one in twenty; "5g" in three in a thousand). */
const WHOLE_SUBJECT_SHARE = 0.075
const STOP = new Set('the a an of to in on for and or is are was were be what which who whom how does do did can could would should i me my we our you your it its this that these those with by from about tell show give please there any some as at into if when where why'.split(' '))
const ASK = new Set('list show find tell explain describe learn lesson lessons module modules section sections tool tools tutorial course page pages information info resource resources material materials guide guides example examples understand know want need looking look use using work works available offer offers provide get give help site hub app'.split(' '))
const GENERIC = ['handshake', 'overview', 'basics', 'fundamentals', 'protocol', 'standard', 'algorithm', 'concept', 'concepts', 'model', 'framework', 'principles']
const tokens = (t: string): string[] => String(t).toLowerCase().match(/[a-z0-9]+/g) ?? []
/** A whole number the data file keeps as a float ("1184.0") is said "1184"; other text is left alone. */
const plainValue = (t: string) => t.split('; ').map((p) => (/^-?\d+\.0+$/.test(p.trim()) ? p.trim().replace(/\.0+$/, '') : p)).join('; ')
/** How a retired record is named in "X was replaced by Y": its key with its title, unless the title already carries the key. */
const retiredName = (rec: Rec): string => {
  const key = String(rec.key ?? ''), label = String(rec.label ?? '')
  if (!key || label.toLowerCase().includes(key.toLowerCase()) || key.length > 40) return label || key
  return `${key} (${label})`
}
/** The strict reader's "what replaced X" answer: every link of the chain carried a supporting statement it may state. */
const provenSuccessor = (res: Result): boolean => String(res.read_as ?? '').startsWith('successor:') && !!(res.chain ?? []).length && (res.evidence ?? []).length === res.chain.length
/** At most `n` characters of a source passage, cut at word boundaries and marked where it is cut; a mention of the retired record beyond
 *  the first `n` characters moves the start of the excerpt to just before it. */
const excerpt = (raw: string, key: string, n: number, fromSource = true): string => {
  const text = String(raw).split(/\s+/).filter(Boolean).join(' ')
  let start = 0
  if (text.length > n && key) {
    const i = text.toLowerCase().indexOf(key.toLowerCase())
    if (i >= 0 && i + key.length > n) start = Math.max(0, i - 100)
  }
  let lead = false
  if (start > 0) { const sp = text.indexOf(' ', start); start = sp >= 0 ? sp + 1 : start; lead = true }
  else if (fromSource && /^\p{Ll}/u.test(text) && text.includes(' ')) { start = text.indexOf(' ') + 1; lead = true }
  let win = text.slice(start, start + n)
  const tail = start + n < text.length
  if (tail && win.includes(' ')) win = win.slice(0, win.lastIndexOf(' '))
  return (lead ? '…' : '') + win.trim() + (tail ? '…' : '')
}
const round = (x: number, d: number) => { const f = 10 ** d; return Math.round(x * f) / f }
const titleCase = (s: string) => s.replace(/[A-Za-z]+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
const pageOf = (l: string) => l.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/'
const escRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const cmpStr = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
const cmpTuple = (a: (number | string)[], b: (number | string)[]) => { for (let i = 0; i < a.length; i++) { if (a[i] === b[i]) continue; return a[i] < b[i] ? -1 : 1 } return 0 }
/** The character codes a page's source writes for punctuation, by name. A code this table does not hold is left as it is. */
const CODES: Record<string, string> = { quot: '"', amp: '&', apos: "'", lt: '<', gt: '>', nbsp: ' ', thinsp: ' ', shy: '', mdash: '—', ndash: '–', minus: '−', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', bull: '•', middot: '·', sect: '§', times: '×', prime: '′', rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔', ge: '≥', le: '≤', ne: '≠', sup1: '¹', sup2: '²', sup3: '³', alpha: 'α', beta: 'β', deg: '°', plusmn: '±', copy: '©', reg: '®', trade: '™' }
/** Text with its character codes ("&quot;", "&mdash;", "&#8217;", "&#x2019;") written as the characters a reader sees. One pass: "&amp;quot;" becomes "&quot;". */
export function decodeCodes(text: string): string {
  const s = String(text ?? '')
  if (!s.includes('&')) return s
  return s.replace(/&(#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,8});/g, (m: string, c: string) => {
    if (c[0] === '#') {
      const n = c[1] === 'x' || c[1] === 'X' ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10)
      return n >= 32 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m
    }
    return Object.prototype.hasOwnProperty.call(CODES, c) ? CODES[c] : m
  })
}
/** A line of a record's text that only places the record in the Hub's own lists ("Index: 0", "List: workshop_steps", "Paths: developer", "Module: tls-basics"): never shown. */
export const STRUCTURE = /^(?:Index: [0-9]+|List: [a-z0-9_]+|Paths: [a-z0-9_,; -]+|Module: [a-z0-9]+(?:-[a-z0-9]+)*)$/
const HEADER = /^(?:Module|Component|Term|Reference|Title|Learning Module|Document|Section|Category):\s*/i
/** A line that gives one field of a record ("Status: Final"): searched, never shown as a sentence. */
const FIELD = /^[A-Z][A-Za-z0-9 /&()'-]{0,40}: /
/** Where one sentence ends and the next begins, in text whose spaces are single. */
const SENTENCE = /(?<=[.!?]) (?=[A-Z0-9"“(\[])/
/** The fewest words a sentence must have to open an extract: a heading or a label is not a sentence. */
const SENTENCE_MIN_WORDS = 5
/** A sentence ends as one: a table cell, a label or a line cut short is searched, never shown as a sentence. */
const SENTENCE_END = /[.!?]["”')\]]?$/
/** A sentence starts as one: the first words of a passage cut from a longer text may not, and are never shown. */
const SENTENCE_START = /^[A-Z0-9"“‘'(\[]/
/** A matched sentence replaces a record's own first lines only when it holds at least this share of the question's words, by weight. */
const MATCH_SHARE = 0.5
/** The sources of passages whose text is never shown as an extract: a known-answer test, and the passages kept from a document's own text. */
const NOT_SHOWN = ['known-answer test', 'library']
const JS_EXPR = /\$\{[^}\r\n]+\}/g
const cleanExpr = (text: string): string => (text.includes('${') ? text.replace(JS_EXPR, '') : text)
/** The sentences of a passage that may be shown, in order: its lines without titles, headings, structure and field lines, cut into sentences that start and end as one. */
function sentencesOf(text: string): string[] {
  const out: string[] = []
  for (const raw of String(text || '').split(/\r?\n/)) {
    if (raw.includes('${')) continue
    let line = raw.replace(/\s+/g, ' ').trim()
    if (!line || line[0] === '#' || STRUCTURE.test(line) || HEADER.test(line) || FIELD.test(line)) continue
    line = line.replace(/^[-*•] /, '').replace(/\*\*/g, '').trim()
    for (const s of line.split(SENTENCE)) if (SENTENCE_START.test(s) && SENTENCE_END.test(s) && !FIELD.test(s)) out.push(s)
  }
  return out
}
/**
 * The part of a passage that says most about the question: it starts at the sentence that holds the most of the question's words by weight
 * (the first such sentence) and runs on, at most `limit` characters, cut at a word. `weights` gives each word of the question and its
 * weight, in a fixed order; `held` is the weight that sentence holds. Null when no sentence holds a word of the question.
 */
export function matchedExtract(text: string, weights: [string, number][], limit = 240): { text: string; held: number } | null {
  const sents = sentencesOf(text)
  let best = -1, held = 0
  sents.forEach((s, i) => {
    const toks = new Set(tokens(s))
    if (toks.size < SENTENCE_MIN_WORDS) return
    let n = 0
    for (const [w, x] of weights) if (toks.has(w)) n += x
    if (n > held) { held = n; best = i }
  })
  if (best < 0) return null
  let out = ''
  for (let i = best; i < sents.length && Array.from(out).length <= limit; i++) out += (out ? ' ' : '') + sents[i]
  const chars = Array.from(out)
  if (chars.length > limit) { const cut = chars.slice(0, limit).join(''); const i = cut.lastIndexOf(' '); out = (i >= 0 ? cut.slice(0, i) : cut) + '…' }
  return { text: out, held }
}
const extractOf = (raw: string, limit = 240): string => {
  const text = cleanExpr(decodeCodes(raw))
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !STRUCTURE.test(l))
  const body = lines.filter((l) => !HEADER.test(l))
  const out = (body.length ? body : lines.map((l) => l.replace(HEADER, ''))).join(' ').replace(/\s+/g, ' ').trim()
  if (out.length > limit) { const cut = out.slice(0, limit); const i = cut.lastIndexOf(' '); return (i >= 0 ? cut.slice(0, i) : cut) + '…' }
  return out
}

class Search {
  post = new Map<string, [number, number][]>()
  vocab: Map<string, number>
  len: number[] = []
  n: number
  avg: number
  private passages: Passage[]
  private k1: number
  private b: number
  constructor(passages: Passage[], k1 = 1.2, b = 0.75) {
    this.passages = passages
    this.k1 = k1
    this.b = b
    passages.forEach((p, i) => {
      const tf = new Map<string, number>()
      for (const w of [...tokens(p.title), ...tokens(p.title), ...tokens(p.text)]) tf.set(w, (tf.get(w) ?? 0) + 1)
      let total = 0
      for (const [w, f] of tf) { total += f; const a = this.post.get(w); if (a) a.push([i, f]); else this.post.set(w, [[i, f]]) }
      this.len.push(total)
    })
    this.n = this.len.length
    this.avg = this.n ? this.len.reduce((a, c) => a + c, 0) / this.n : 1
    this.vocab = buildVocab([...this.post.entries()].map(([w, pl]) => [w, pl.length]))
  }
  fix(w: string): string { return this.post.has(w) ? w : fixTypo(w, this.vocab) }
  /** The passages that match the question's words, best first. With `minWords`, a passage must hold at least that many different words of the question (or every word the index knows, when the question has fewer), or one of the `enough` words. */
  hits(question: string, k = 200, minWords = 1, enough: string[] = []): [number, number][] {
    const score = new Map<number, number>()
    const held = new Map<number, number>()
    const alone = new Set(enough)
    const kept = new Set<number>()
    let known = 0
    const qWords = [...new Set(tokens(question).filter((t) => !STOP.has(t)).map((t) => this.fix(t)))].sort()
    for (const w of qWords) {
      const plist = this.post.get(w)
      if (!plist) continue
      known++
      const idf = Math.log(1 + (this.n - plist.length + 0.5) / (plist.length + 0.5))
      for (const [i, f] of plist) { score.set(i, (score.get(i) ?? 0) + (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * this.len[i]) / this.avg))); held.set(i, (held.get(i) ?? 0) + 1); if (alone.has(w)) kept.add(i) }
    }
    const need = qWords.length >= 3 && minWords >= 2 ? minWords : Math.min(minWords, known)
    return [...score.entries()].filter(([i]) => (held.get(i) ?? 0) >= need || kept.has(i)).map(([i, s]) => [s, i] as [number, number]).sort((x, y) => y[0] - x[0] || x[1] - y[1]).slice(0, k)
  }
  resources(question: string, k = 60, minWords = 1, enough: string[] = []): { link: string; score: number; passage: number }[] {
    const out: { link: string; score: number; passage: number }[] = []
    const seen = new Set<string>()
    for (const [s, i] of this.hits(question, 200, minWords, enough)) {
      const link = this.passages[i].link
      if (seen.has(link)) continue
      seen.add(link)
      out.push({ link, score: round(s, 3), passage: i })
      if (out.length >= k) break
    }
    return out
  }
}

class ResIndex {
  post = new Map<string, [number, number][]>()
  vocab: Map<string, number>
  /** In how many resources' titles each word stands. */
  inTitles = new Map<string, number>()
  len: number[] = []
  links: string[]
  n: number
  avg: number
  private k1: number
  private b: number
  constructor(res: Resource[], k1 = 1.2, b = 0.5) {
    this.k1 = k1
    this.b = b
    this.links = res.map((r) => r.link)
    res.forEach((r, i) => {
      const tf = new Map<string, number>()
      for (const w of [...tokens(r.title), ...tokens(r.title), ...tokens(r.title), ...tokens(r.extract)]) tf.set(w, (tf.get(w) ?? 0) + 1)
      for (const w of new Set(tokens(r.title))) this.inTitles.set(w, (this.inTitles.get(w) ?? 0) + 1)
      let total = 0
      for (const [w, f] of tf) { total += f; const a = this.post.get(w); if (a) a.push([i, f]); else this.post.set(w, [[i, f]]) }
      this.len.push(total)
    })
    this.n = this.links.length
    this.avg = this.len.reduce((a, c) => a + c, 0) / Math.max(1, this.n)
    this.vocab = buildVocab([...this.post.entries()].map(([w, pl]) => [w, pl.length]))
  }
  fix(w: string): string { return this.post.has(w) ? w : fixTypo(w, this.vocab) }
  /** The share of the resources whose title holds the word. */
  titleShare(w: string): number { return (this.inTitles.get(w) ?? 0) / Math.max(1, this.n) }
  idf(w: string): number { const n = this.post.get(this.fix(w))?.length ?? 0; return Math.log(1 + (this.n - n + 0.5) / (n + 0.5)) }
  scores(words: string[]): Map<string, number> {
    const out = new Map<string, number>()
    for (const w of [...new Set(words.map((x) => this.fix(x)))].sort()) {
      const plist = this.post.get(w)
      if (!plist) continue
      const idf = this.idf(w)
      for (const [i, f] of plist) out.set(this.links[i], (out.get(this.links[i]) ?? 0) + (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * this.len[i]) / this.avg)))
    }
    return out
  }
}

/** A status that does not retire a record: no status at all (undefined or null), an empty one, or "active". */
export function isActiveStatus(s: string | null | undefined): boolean { return s === undefined || s === null || s === '' || s === 'active' }

/** The link with its path in lower case and without a trailing slash (a link to another site is left as it is). */
function pagePath(link: string): string {
  if (!link.startsWith('/')) return link
  const q = link.indexOf('?')
  const head = q < 0 ? link : link.slice(0, q)
  const tail = q < 0 ? '' : link.slice(q)
  const h = head.indexOf('#')
  const path = h < 0 ? head : head.slice(0, h)
  const frag = h < 0 ? '' : head.slice(h)
  return (path.replace(/\/+$/, '') || '/').toLowerCase() + frag + tail
}

/** The link with its path normalised (`pagePath`) and every alias parameter written as its canonical one, so that two spellings the Hub opens as one page compare equal (the id wins when both are present). */
export function canonicalLink(raw: string, aliases: { path: string; alias: string; canonical: string }[]): string {
  const link = pagePath(raw)
  const q = link.indexOf('?')
  if (q < 0) return link
  const base = link.slice(0, q)
  let rest = link.slice(q + 1)
  const path = base.split('#')[0].replace(/\/+$/, '') || '/'
  for (const al of aliases) {
    if (path !== al.path) continue
    const h = rest.indexOf('#')
    const query = h < 0 ? rest : rest.slice(0, h)
    const frag = h < 0 ? '' : rest.slice(h)
    const parts = query.split('&')
    const hasCanon = parts.some((p) => p.startsWith(al.canonical + '=') && p !== al.canonical + '=')
    const hasAlias = parts.some((p) => p.startsWith(al.alias + '='))
    const out: string[] = []
    for (let p of parts) {
      if (hasAlias && p === al.canonical + '=') continue
      if (p.startsWith(al.alias + '=')) { if (hasCanon) continue; p = al.canonical + p.slice(al.alias.length) }
      out.push(p)
    }
    rest = out.join('&') + frag
  }
  return base + '?' + rest
}

export class Answerer {
  strict: Strict
  engine: Engine
  search: Search
  res: ResIndex
  resByLink = new Map<string, Resource>()
  recOfLink = new Map<string, string[]>()
  recOfKey = new Map<string, string[]>()
  linkOfRec = new Map<string, string>()
  private raw = new Map<string, Result>()
  private personaPaths: Map<string, string[]> | null = null
  private near: Map<string, Set<string>> | null = null
  private paid: Set<string>
  private data: any
  private cat: Catalogue
  private model: Model
  private pageVocab: Map<string, number>
  private scopeRx: RegExp | null
  private offTopicRx: RegExp | null
  private refusedRx: RegExp | null
  private weakNames: Set<string>
  constructor(data: any, cat: Catalogue, model: Model, strictPatterns: any, statements: any, docHashes: any) {
    this.data = data
    this.cat = cat
    this.paid = new Set(cat.paid ?? [])
    const faqEntries = (data.faq_qa?.entries ?? []) as NonNullable<Model['qa']>
    if (faqEntries.length && !(model.qa ?? []).some((q) => q.source === 'hub_faq')) {
      model = { ...model, qa: [...(model.qa ?? []), ...faqEntries] }
    }
    this.model = model
    this.strict = new Strict(model, strictPatterns, statements, docHashes)
    const names = { aliases: model.aliases, types: Object.fromEntries(model.records.map((r) => [r.id, r.type])) }
    this.engine = new Engine(data as Data, names)
    this.search = new Search(cat.passages)
    this.res = new ResIndex(cat.resources)
    this.pageVocab = buildVocab(Object.values((data.finders?.page_words ?? {}) as Record<string, string[]>).flatMap((ws) => ws.map((w) => [w, 1] as [string, number])))
    this.scopeRx = data.rules?.scope_rx ? new RegExp(String(data.rules.scope_rx), 'i') : null
    this.offTopicRx = data.rules?.off_topic_rx ? new RegExp(String(data.rules.off_topic_rx), 'i') : null
    this.refusedRx = data.rules?.refused_rx ? new RegExp(String(data.rules.refused_rx), 'i') : null
    this.weakNames = new Set<string>((data.rules?.weak_single_names ?? []) as string[])
    for (const r of cat.resources) this.resByLink.set(r.link, r)
    for (const r of model.records) if (r.link) { this.linkOfRec.set(r.id, r.link); const a = this.recOfLink.get(r.link); if (a) a.push(r.id); else this.recOfLink.set(r.link, [r.id]) }
    // a page record of the link comes first (as in the catalogue); the sort is stable
    for (const ids of this.recOfLink.values()) ids.sort((a, b) => Number(this.strict.records.get(a)!.type !== 'page') - Number(this.strict.records.get(b)!.type !== 'page'))
    for (const [link, ids] of this.recOfLink) { const k = this.linkKey(link); const a = this.recOfKey.get(k); if (a) a.push(...ids); else this.recOfKey.set(k, [...ids]) }
  }
  /** The key a link is looked up by in the records that own it: its canonical spelling without a fragment. */
  linkKey(link: string): string { return canonicalLink(link, this.data.link_aliases ?? []).split('#')[0] }
  recordsOfLink(link: string): string[] { return this.recOfKey.get(this.linkKey(link)) ?? [] }
  rec(id: string): Rec { return this.strict.records.get(id)! }
  answerRaw(q: string): Result { let r = this.raw.get(q); if (!r) { r = this.strict.answer(q); this.raw.set(q, r) } return r }
  tagOf(id: string): string { const r = this.strict.records.get(id); return r && r.type === 'tool' && !id.startsWith('TOOL:') && r.link ? 'TOOL:' + r.link.replace(/\/+$/, '').split('/').pop() : id }
  tagForLink(link: string): string {
    const ids = this.recOfLink.get(link) ?? this.resByLink.get(link)?.record_ids ?? []
    if (ids.length) return this.tagOf(ids[0])
    return 'PAGE:' + link.replace(/^\/+/, '').replace(/\//g, '-')
  }
  revisionOf(family: string): string {
    const prefix = this.cat.filePrefix[family]
    if (!prefix) return ''
    let best = ''
    for (const key of this.cat.inputs) {
      const base = key.split('/').pop()!
      if (base.startsWith(prefix + '_') && /^\d{8}/.test(base.slice(prefix.length + 1))) best = base.replace(/\.(csv|json)$/, '')
    }
    return best
  }
  private onlyLinks = new Map<string, string[]>()
  /** The links of every resource that a restricted group of the intent allows (cached per intent). */
  restricted(intent: string, cfg: any): string[] {
    let out = this.onlyLinks.get(intent)
    if (!out) {
      out = this.cat.resources.filter((r) => (cfg.only[r.group] ?? []).length && this.allowed({ type: r.type, link: r.link }, cfg.only[r.group])).map((r) => r.link)
      this.onlyLinks.set(intent, out)
    }
    return out
  }
  statusOk(r: Resource): boolean {
    const ids = r.record_ids.length ? r.record_ids : this.recordsOfLink(r.link)
    if (!ids.length) return true
    return ids.some((i) => isActiveStatus(this.strict.records.get(i)?.status))
  }

  // ------------------------------------------------------------ finders
  cfg(intent: string): any {
    const row = this.data.finders.intents[intent] ?? {}
    const d = this.data.finders.default
    const dp = (d.prior ?? {}) as Record<string, Record<string, number>>
    const rp = (row.prior ?? {}) as Record<string, Record<string, number>>
    const prior: Record<string, Record<string, number>> = {}
    for (const g of new Set([...Object.keys(dp), ...Object.keys(rp)])) prior[g] = { ...(dp[g] ?? {}), ...(rp[g] ?? {}) }
    return { w: { ...d.w, ...(row.w ?? {}) }, prior, only: row.only ?? {}, follow: row.follow ?? d.follow, journey: row.journey ?? d.journey, pin: row.pin ?? {}, filter: !!row.filter, field_bonus: row.field_bonus ?? {}, name_types: row.name_types ?? [], follow_fields: row.follow_fields ?? [], lead: row.lead ?? '', first_turn: row.first_turn ?? d.first_turn ?? '' }
  }
  /** True when a group other than Learn and the answer's lead group waits (`first_turn: strong`, the default): Learn is always shown
   *  first, the lead group (the one holding the closest source) is the answer, and this group's first row is not a strong match (named by the question, `strong_title` of the question's words in its title,
   *  chosen by curriculum journey `why`, linked from a named record `follow >= 0.8`, or a threat on a risk question). */
  lateGroup(intent: string, head: Item | undefined): boolean {
    if (this.cfg(intent).first_turn !== 'strong') return false
    if (!head) return true
    if (head.named || (head.title_overlap ?? 0.0) >= (this.data.finders.strong_title as number) || Boolean(head.why) || (head.follow ?? 0.0) >= 0.8 || (intent === 'risk' && head.type === 'threat') || Boolean(head.patent_hit)) return false
    return true
  }
  contentWords(reading: Reading): string[] {
    const namesToks = new Set(reading.names.flatMap((n) => tokens(n.text)))
    const base = new Set(tokens(reading.clean).filter((t) => !STOP.has(t)))
    const drop = new Set([...base].filter((t) => ASK.has(t) && !namesToks.has(t)))
    return [...base].filter((t) => !drop.has(t))
  }
  namedLinks(reading: Reading): Map<string, number> { const o = new Map<string, number>(); for (const id of reading.named_ids) { const l = this.linkOfRec.get(id); if (l) o.set(l, 1) } return o }
  readerLinks(question: string): Map<string, number> {
    const res = this.answerRaw(question)
    const o = new Map<string, number>()
    if (res.kind === 'answer') { for (const x of [res.record, res.answer, ...(res.records ?? [])]) if (x && x.link) o.set(x.link, 1) }
    else if (res.kind === 'clarify') for (const x of res.candidates ?? []) if (x.link) o.set(x.link, 0.5)
    return o
  }
  followed(reading: Reading, cfg: any): Map<string, number> {
    const o = new Map<string, number>()
    for (const rid of reading.named_ids) {
      for (const f of cfg.follow) {
        const tgt = f.dir === 'forward' ? this.strict.forward.get(rid + '\u0000' + f.rel) ?? [] : this.strict.inverse.get(rid + '\u0000' + f.rel) ?? []
        for (const t of tgt.slice(0, 12)) { const l = this.linkOfRec.get(t); if (l && isActiveStatus(this.rec(t).status)) o.set(l, Math.max(o.get(l) ?? 0, f.w)) }
      }
      // a record field that lists other records by id is a typed link too (an algorithm's `products`)
      for (const f of cfg.follow_fields) {
        const raw = (this.rec(rid).fields ?? {})[f.field] || []          // an empty string, 0 and null list nothing
        const vals: unknown[] = Array.isArray(raw) ? raw : [raw]
        // the more records a field lists, the less each link says (every listed id counts, active or not), unless the intent asks for exactly those records (`undivided`)
        const w = f.undivided ? f.w : f.w / Math.sqrt(Math.max(1, vals.length))
        for (const v of vals) { const t = this.strict.records.get(f.prefix + String(v)); const l = t ? this.linkOfRec.get(t.id) : undefined; if (l && t && isActiveStatus(t.status)) o.set(l, Math.max(o.get(l) ?? 0, w)) }
      }
    }
    return o
  }
  prior(item: Item, spec: any): number {
    let best = 0
    for (const [key, bonus] of Object.entries(spec[item.group] ?? {}) as [string, number][]) {
      const i = key.indexOf(':'); const kind = key.slice(0, i), val = key.slice(i + 1)
      if ((kind === 'type' && item.type === val) || (kind === 'path' && item.link.startsWith(val))) best = Math.max(best, bonus)
    }
    return best
  }
  allowed(item: Item, only: string[] | undefined): boolean {
    if (!only || !only.length) return true
    return only.some((key) => { const i = key.indexOf(':'); const kind = key.slice(0, i), val = key.slice(i + 1); return (kind === 'type' && item.type === val) || (kind === 'path' && item.link.startsWith(val)) })
  }
  pool(reading: Reading & { question: string }, intent: string, extra = 80): Map<string, Item> {
    const cfg = this.cfg(intent)
    const words = this.contentWords(reading)
    const nameWords = [...new Set(reading.names.flatMap((n) => tokens(n.text)))]
    const hits = this.search.resources(reading.clean, extra)
    const top = hits.length ? hits[0].score : 1.0
    const resScores = this.res.scores(words)
    const rtop = resScores.size ? Math.max(...resScores.values()) : 1.0
    const named = this.namedLinks(reading)
    const follow = this.followed(reading, cfg)
    const readers = cfg.w.reader ? this.readerLinks(reading.question) : new Map<string, number>()
    const links = new Map<string, number>()
    const via = new Map<string, number>()          // the passage each link was found through (its best one)
    const sw = [...new Set(words.map((w) => this.res.fix(w)))].sort()
    const nameWordSet = new Set(nameWords.map((w) => this.res.fix(w)))
    const isSingleWordTermNoise = (ln: string) => {
      if (sw.length < PLAIN_MIN_WORDS || named.has(ln)) return false
      const cand = this.resByLink.get(ln)
      if (!cand || cand.type !== 'term') return false
      const candToks = new Set([...tokens(cand.title), ...tokens(cand.extract)].map((w) => this.res.fix(w)))
      const matched = sw.filter((w) => candToks.has(w))
      return matched.length < PLAIN_MIN_WORDS && !matched.some((w) => nameWordSet.has(w))
    }
    for (const h of hits) if (!links.has(h.link) && !isSingleWordTermNoise(h.link)) { links.set(h.link, h.score / top); via.set(h.link, h.passage) }
    for (const [ln] of [...resScores.entries()].sort((a, b) => b[1] - a[1]).slice(0, extra)) {
      if (links.has(ln) || isSingleWordTermNoise(ln)) continue
      links.set(ln, 0)
    }
    for (const ln of [...named.keys(), ...follow.keys(), ...readers.keys(), ...(Object.values(cfg.pin) as string[][]).flat()]) if (!links.has(ln)) links.set(ln, 0)
    // a group the intent restricts to a small set of pages (`only`): every page of that set that shares a word with the question is a
    // candidate, not only those among the best matches of the whole Hub
    for (const ln of this.restricted(intent, cfg)) if ((resScores.get(ln) ?? 0) > 0 && !links.has(ln)) links.set(ln, 0)
    // a question about the site itself: a page of the site is a candidate when the question holds a word visitors use for it, and
    // is scored by the share of the question's words that are such words
    const asked = cfg.w.asked ? this.askedPages(reading.clean) : new Map<string, number>()
    for (const [ln, share] of asked) if (share > 0 && !links.has(ln)) links.set(ln, 0)
    const pool = new Map<string, Item>()
    const denom = Math.max(1e-9, sw.reduce((a, w) => a + this.res.idf(w), 0))
    for (const [ln, found] of links) {
      const r = this.resByLink.get(ln)
      if (!r || !this.statusOk(r) || (ln.startsWith('http') && !named.has(ln))) continue
      const text = found * this.about(r, via.get(ln), sw, named.has(ln))
      const tw = new Set(tokens(r.title))
      const overlap = sw.length ? sw.filter((w) => tw.has(w)).reduce((a, w) => a + this.res.idf(w), 0) / denom : 0
      pool.set(ln, { link: ln, title: r.title, type: r.type, group: r.group, extract: r.extract, record_ids: r.record_ids, text, res: (resScores.get(ln) ?? 0) / rtop, title_overlap: overlap, named: named.has(ln), follow: follow.get(ln) ?? 0, reader: readers.get(ln) ?? 0, passage: via.get(ln) ?? null, asked: asked.get(ln) ?? 0 })
    }
    return pool
  }
  /** What the text match of a whole lesson is multiplied by (`whole_lesson` in the finder settings): 1 for anything that is not a whole lesson (or is one the question names), else floor + (top - floor) x the share (by rarity) of the question's words that stand in the lesson's title, summary or the subjects the curriculum says it explains. */
  about(r: Resource, passage: number | null | undefined, sw: string[], named: boolean): number {
    const wl = this.data.finders.whole_lesson
    if (!wl || named || !sw.length || typeof passage !== 'number' || !(wl.types ?? []).includes(r.type) || (wl.inner.length > 0 && !wl.inner.includes(this.cat.passages[passage].source))) return 1.0
    const m = this.cat.curriculum?.modules[r.link.slice('/learn/'.length).split('?')[0].split('#')[0].replace(/^\/+|\/+$/g, '')]
    const own = new Set([...tokens(r.title), ...tokens(r.extract), ...((m?.explains ?? []) as string[]).flatMap((e) => tokens(e))])
    const share = sw.filter((w) => own.has(w)).reduce((a, w) => a + this.res.idf(w), 0) / Math.max(1e-9, sw.reduce((a, w) => a + this.res.idf(w), 0))
    return wl.floor + ((wl.top ?? 1) - wl.floor) * share
  }
  /** For each page of the site that has words of its own: the share of the question's words that are among them. */
  askedPages(clean: string): Map<string, number> {
    const toks = [...new Set(tokens(clean).filter((t) => !STOP.has(t)).map((t) => fixTypo(t, this.pageVocab)))].sort()
    const out = new Map<string, number>()
    for (const [ln, pageWords] of Object.entries((this.data.finders.page_words ?? {}) as Record<string, string[]>)) {
      if (this.resByLink.has(ln)) out.set(ln, toks.filter((t) => pageWords.includes(t)).length / Math.max(1, toks.length))
    }
    return out
  }
  score(item: Item, cfg: any, filt: Map<string, number> | null): number {
    const w = cfg.w
    let v = w.text * item.text + w.res * item.res + w.title * item.title_overlap + w.name * (item.named && (!cfg.name_types.length || cfg.name_types.includes(item.type)) ? 1.0 : 0.0) + w.link * item.follow + w.prior * this.prior(item, cfg.prior) + (w.reader ?? 0.0) * (item.reader ?? 0.0) + (w.asked ?? 0.0) * (item.asked ?? 0.0)
    if (filt !== null) v += filt.get(item.link) ?? 0.0
    return v
  }
  filterBonus(reading: Reading, pool: Map<string, Item>, fb: any): Map<string, number> {
    const f = reading.filters
    const out = new Map<string, number>()
    if (!(f.industries.length || f.places.length)) return out
    for (const rec of this.model.records) {
      if (!['guidance', 'framework', 'threat', 'country'].includes(rec.type) || !isActiveStatus(rec.status)) continue
      const d = this.cat.dims[rec.id]
      if (!rec.link || !d) continue
      let bonus = 0.0
      for (const [field, table] of Object.entries(fb ?? {}) as [string, Record<string, number>][]) bonus += table[String((rec.fields ?? {})[field] || '').toLowerCase()] ?? 0.0
      if (f.industries.length && f.industries.some((x) => x.match.some((m) => d.industry.includes(m)))) bonus += 1.5
      if (f.places.length) {
        if (f.places.some((x) => x.match.some((m) => d.place.includes(m)))) bonus += 2.0
        else if (d.place.includes(this.data.filters.global_place)) bonus += 0.7 // scoped worldwide (the place filter's global name)
      }
      if (bonus) {
        out.set(rec.link, bonus)
        const r = this.resByLink.get(rec.link)
        if (!pool.has(rec.link) && r) pool.set(rec.link, { link: rec.link, title: r.title, type: r.type, group: r.group, extract: r.extract, record_ids: r.record_ids, text: 0.0, res: 0.0, title_overlap: 0.0, named: false, follow: 0.0, reader: 0.0 })
      }
    }
    return out
  }
  find(reading: Reading & { question: string; forced?: boolean }, perGroup = 3, more = 3): Record<string, Item[]> {
    const merged: Record<string, Map<string, number>> = Object.fromEntries(GROUPS.map((g) => [g, new Map<string, number>()]))
    const items = new Map<string, Item>()
    let intents = reading.intents.filter((i) => !['name', 'broad', 'not_fact'].includes(i))
    if (!intents.length) intents = [reading.intents[0]]
    const asksPatents = /\bpatents?\b/i.test(reading.clean)
    intents.forEach((intent, rank) => {
      const cfg = this.cfg(intent)
      const pool = this.pool(reading, intent)
      if (asksPatents) {
        for (const [ln, r] of this.resByLink) {
          if (r.type === 'patent' && !pool.has(ln) && this.statusOk(r)) {
            pool.set(ln, { link: ln, title: r.title, type: r.type, group: r.group, extract: r.extract, record_ids: r.record_ids, text: 0.0, res: 0.0, title_overlap: 0.0, named: false, follow: 0.0, reader: 0.0, passage: undefined, asked: 0.0 })
          }
        }
        const patentLinks = [...pool.entries()].filter(([, it]) => it.type === 'patent').map(([ln]) => ln)
        if (patentLinks.length > 24) {
          const pScores = this.res.scores(this.contentWords(reading))
          const keepP = new Set(patentLinks.sort((a, b) => (pool.get(b)!.text - pool.get(a)!.text) || ((pScores.get(b) ?? 0) - (pScores.get(a) ?? 0)) || cmpStr(a, b)).slice(0, 24))
          for (const ln of patentLinks) if (!keepP.has(ln)) pool.delete(ln)
        }
      }
      const filt = cfg.filter ? this.filterBonus(reading, pool, cfg.field_bonus) : null
      for (const [ln, it] of pool) {
        // a question that asks about patents shows patent records even where its intent allows only pages ("Does the site track patents?")
        if (!this.allowed(it, cfg.only[it.group]) && !(asksPatents && it.type === 'patent')) continue
        let sc = this.score(it, cfg, filt)
        if (asksPatents) {
          if (it.type === 'patent') { sc += 8.5 - Math.min(0.0, this.prior(it, cfg.prior)); it.patent_hit = true }
          else if (ln.startsWith('/patents')) sc += 2.0
        } else if (it.type === 'patent') {
          sc *= 0.45
        }
        sc *= rank === 0 ? 1.0 : 0.6
        merged[it.group].set(ln, Math.max(merged[it.group].get(ln) ?? 0.0, sc))
        if (!items.has(ln)) items.set(ln, it)
      }
    })
    const out: Record<string, Item[]> = {}
    const lead = intents[0]
    const cfg0 = this.cfg(lead)
    const refNamed = this.namedLinks(reading)
    const isRefNamed = (ln: string, it?: Item) => Boolean(it?.named) || refNamed.has(ln)
    const hasNamedBtool = [...items.entries()].some(([ln, it]) => Boolean(it.named) && ln.startsWith('/business/tools'))
    const dateYear = (it: Item): number => {
      const matches = `${it.title ?? ''} ${it.extract ?? ''}`.match(/\b(202[4-9]|203\d|204\d)\b/g)
      return matches ? Math.min(...matches.map(Number)) : 9999
    }
    for (const g of GROUPS) {
      const ranked = [...merged[g].entries()].sort((a, b) => {
        if (g === 'References') {
          const namedDiff = Number(isRefNamed(b[0], items.get(b[0]))) - Number(isRefNamed(a[0], items.get(a[0])))
          if (namedDiff !== 0) return namedDiff
        }
        if (g === 'Data pages' && lead === 'risk') {
          const namedProdA = Boolean(items.get(a[0])?.named && items.get(a[0])?.type === 'product')
          const namedProdB = Boolean(items.get(b[0])?.named && items.get(b[0])?.type === 'product')
          if (namedProdA !== namedProdB) return Number(namedProdB) - Number(namedProdA)
        }
        if (lead === 'dates' && g === 'Data pages') {
          const rb = round(b[1], 1) - round(a[1], 1)
          if (rb !== 0) return rb
          const yd = dateYear(items.get(a[0])!) - dateYear(items.get(b[0])!)
          if (yd !== 0) return yd
        }
        return b[1] - a[1] || cmpStr(a[0], b[0])
      })
      const pins = lead === 'planning' && g === 'Tools' && hasNamedBtool ? [] : ((cfg0.pin[g] ?? []) as string[])
      pins.forEach((ln, k) => {
        const idx = ranked.findIndex((x) => x[0] === ln)
        if (idx >= 0) { const [hit] = ranked.splice(idx, 1); ranked.splice(k, 0, [hit[0], hit[1] + 100]) }
      })
      out[g] = ranked.slice(0, perGroup + more).map(([ln, sc]) => ({ ...items.get(ln)!, score: round(sc, 4) }))
    }
    let bestLeadGroup: string | null = null
    if (cfg0.lead === 'best') {
      // the group whose first row scores highest leads (read before the plain matches are mixed in: their scores are another scale)
      // When the question does not ask about patents, never let a patent row win the lead group if a non-patent group has results.
      for (const g of GROUPS) {
        if (!out[g].length) continue
        if (!asksPatents && out[g][0].type === 'patent') continue
        if (bestLeadGroup === null || out[g][0].score > out[bestLeadGroup][0].score) bestLeadGroup = g
      }
      if (bestLeadGroup === null) {
        for (const g of GROUPS) if (out[g].length && (bestLeadGroup === null || out[g][0].score > out[bestLeadGroup][0].score)) bestLeadGroup = g
      }
      if (bestLeadGroup !== null) out[bestLeadGroup][0].leads = true
    }
    if (cfg0.journey && reading.names.length) this.journey(reading, out, perGroup)
    if ((reading.confidence ?? 1.0) < STRONG && !reading.forced) {
      const refNamedOrder = new Map(out.References.filter((x) => isRefNamed(x.link, x)).map((x, i) => [x.link, i]))
      this.withFallback(reading, out, perGroup + more, cfg0.only, cfg0.pin)
      // Within References, keep records the question names ahead of unnamed fallback rows, in their ranked order.
      const refPins = new Set<string>((cfg0.pin?.References ?? []) as string[])
      const isNamedRef = (x: Item) => !refPins.has(x.link) && isRefNamed(x.link, x)
      const pinnedRefs = out.References.filter((x) => refPins.has(x.link))
      const namedRefs = out.References.filter(isNamedRef).sort((a, b) => (refNamedOrder.get(a.link) ?? Infinity) - (refNamedOrder.get(b.link) ?? Infinity))
      const otherRefs = out.References.filter((x) => !refPins.has(x.link) && !isNamedRef(x))
      out.References = [...pinnedRefs, ...namedRefs, ...otherRefs]
      if (bestLeadGroup === 'References' && out.References.length) {
        for (const row of out.References) delete row.leads
        out.References[0].leads = true
      }
    }
    // quizzes follow the lessons and sections; nothing is added or removed
    const after = this.data.finders.learn_after as string[]
    const quiz = (x: Item) => after.some((p) => String(x.link).startsWith(p))
    out.Learn = [...out.Learn.filter((x) => !quiz(x)), ...out.Learn.filter(quiz)]
    return out
  }
  withFallback(reading: Reading & { question: string }, out: Record<string, Item[]>, size: number, only: Record<string, string[]> = {}, pin: Record<string, string[]> = {}): void {
    const plain: Record<string, Item[]> = Object.fromEntries(GROUPS.map((g) => [g, []]))
    // a word of a name the question was read to hold ("sphincs" in "who created sphincs+") is enough on its own
    const nameWords = [...new Set(reading.names.flatMap((n) => tokens(n.text)))]
    const sw = [...this.contentWords(reading)].sort(); const named = this.namedLinks(reading)
    for (const h of this.search.resources(reading.clean, 80, PLAIN_MIN_WORDS, nameWords)) {
      const r = this.resByLink.get(h.link)
      if (!r || !this.statusOk(r) || r.link.startsWith('http')) continue
      if (!this.allowed({ type: r.type, link: r.link }, only[r.group])) continue
      plain[r.group].push({ link: r.link, title: r.title, type: r.type, group: r.group, extract: r.extract, record_ids: r.record_ids, score: round(h.score * this.about(r, h.passage, sw, named.has(r.link)), 4), text: 1.0, res: 0.0, title_overlap: 0.0, named: false, follow: 0.0, reader: 0.0, passage: h.passage })
    }
    for (const g of GROUPS) {
      plain[g].sort((x, y) => y.score - x.score)          // a scaled lesson takes its new place; equal scores keep their order
      // Keep intent pins and both named subjects of a comparison ahead of plain matches.
      const pinned = new Set(pin[g] ?? [])
      const comparison = reading.intents.includes('compare')
      const certain = out[g].filter((x) => pinned.has(x.link) || (comparison && x.named)).slice(0, size)
      const mine = out[g].filter((x) => !certain.includes(x)); const theirs = plain[g]
      const seen = new Set(certain.map((x) => x.link)); const merged: Item[] = [...certain]
      let i = 0, j = 0
      while (merged.length < size && (i < mine.length || j < theirs.length)) {
        for (const which of ['i', 'j']) {
          const lst = which === 'i' ? mine : theirs
          let idx = which === 'i' ? i : j
          while (idx < lst.length && seen.has(lst[idx].link)) idx++
          if (idx < lst.length) { merged.push(lst[idx]); seen.add(lst[idx].link); idx++ }
          if (which === 'i') i = idx; else j = idx
        }
      }
      out[g] = merged.slice(0, size)
    }
  }
  journey(reading: Reading & { question: string }, out: Record<string, Item[]>, perGroup: number): void {
    const cur = this.cat.curriculum
    if (!cur) return
    // only a name that means a concept (a term, algorithm, standard or protocol) leads to the concept's lessons; a name that is only a vendor,
    // a page or a tool ("post quantum", "algorithms") does not
    const concept = ['term', 'algorithm', 'standard', 'protocol']
    const nameToks = new Set(reading.names.flatMap((n) => tokens(n.text)))
    const other = this.contentWords(reading).filter((w) => !nameToks.has(w))
    // a name for the whole subject of the Hub ("pqc") does not lead the journey when the question asks about something more specific
    const generic = other.length ? new Set((this.data.finders.generic_names as string[]).map((x) => x.toLowerCase())) : new Set<string>()
    const labels = new Set(reading.names.filter((n) => !generic.has(n.text.toLowerCase()) && n.ids.some((i) => concept.includes(this.rec(i).type))).map((n) => n.text))
    for (const rid of reading.named_ids) { const r = this.rec(rid); if (concept.includes(r.type) && !generic.has(r.label.toLowerCase())) labels.add(r.label) }
    const scores = new Map(this.search.resources(reading.clean, 60).map((h) => [h.link, h.score]))
    const picks = this.learnForConcept([...labels].sort(), cur, scores, Math.max(1, perGroup - 1))
    if (!picks.length) return
    const chosen = new Set(picks.map((p) => p.link))
    const rest = out.Learn.filter((x) => !chosen.has(x.link))
    out.Learn = [...picks.map((p, i) => ({ ...p, group: 'Learn', record_ids: this.resByLink.get(p.link)!.record_ids, score: 50.0 - i * 0.1 })), ...rest.slice(0, perGroup + 3 - picks.length)]
  }
  nameRx(name: string): RegExp | null {
    const parts = tokens(name)
    if (!parts.length || parts.join('').length < 3) return null
    return new RegExp('(?<![A-Za-z0-9])' + parts.map(escRx).join('[-\\s/.]?') + '(?![A-Za-z0-9])', 'i')
  }
  learnForConcept(names: string[], cur: NonNullable<Catalogue['curriculum']>, scores: Map<string, number>, limit: number): Item[] {
    const rxs = names.map((n) => this.nameRx(n)).filter((x): x is RegExp => !!x)
    if (!rxs.length) return []
    const named = new Set(names.map((n) => tokens(n).join('')))
    const explainsOf = (phrase: string) => { const t = tokens(phrase); const joined = t.join(''); return named.has(joined) || (t.length > 1 && GENERIC.includes(t[t.length - 1]) && named.has(t.slice(0, -1).join(''))) }
    const found: { key: (number | string)[]; item: Item }[] = []
    for (const r of this.cat.resources) {
      if (r.group !== 'Learn' || !r.link.startsWith('/learn/')) continue
      const mid = pageOf(r.link).slice('/learn/'.length)
      const m = cur.modules[mid]
      if (!m) continue
      const isModule = r.link === `/learn/${mid}`
      const titleHit = rxs.some((rx) => rx.test(r.title))
      let tier: number, why: string
      if (isModule) {
        const explains = (m.explains ?? []).some(explainsOf)
        const scope = r.passages.filter((i) => this.cat.passages[i].source === 'module-topic-summaries').map((i) => this.cat.passages[i].text.split('Out of scope')[0]).join(' ')
        if (!(explains || titleHit || rxs.some((rx) => rx.test(scope)))) continue
        ;[tier, why] = explains || titleHit ? [0, 'explains it'] : [1, 'covers it']
      } else if (titleHit && ['section', 'step'].includes(r.type)) [tier, why] = [2, 'a part about it']
      else continue
      const general = String(m.breadth ?? '').startsWith('general') && m.track !== 'Role Guides' ? 0 : 1
      const stageName = cur.stages && String(m.stage) in cur.stages ? cur.stages[String(m.stage)] : ''
      found.push({ key: [tier, general, m.stage, m.track === 'Foundations' ? 0 : 1, -(scores.get(r.link) ?? 0.0), r.title], item: { link: r.link, title: r.title, type: r.type, extract: r.extract, why: `${why}; stage ${m.stage} ${stageName}`.trim(), score: scores.get(r.link) ?? 0.0, stage: m.stage, tier } })
    }
    found.sort((a, b) => cmpTuple(a.key, b.key))
    return found.slice(0, limit).map((x) => x.item)
  }

  // ------------------------------------------------------------ direct answer
  /** The strict reader answered a question about the members of one of the relations that get a direct answer (`direct_links`). */
  private linkedAnswer(res: Result): boolean {
    return res.kind === 'answer' && (this.data.rules.direct_links.relations as string[]).includes(res.relation) && (res.records ?? []).length > 0
  }
  /** The records a link reaches, in the order they are named: by name (A to Z, letter case ignored), then by tag. */
  private linkedMembers(res: Result): Rec[] {
    return (res.records as { id: string }[]).map((r) => this.rec(r.id)).sort((a, b) => cmpTuple([String(a.label).toLowerCase(), a.id], [String(b.label).toLowerCase(), b.id]))
  }
  /** The records a link reaches, by name (A to Z, letter case ignored, then tag): the first `cap` named, the rest counted. */
  private linkedText(res: Result): string {
    const recs = this.linkedMembers(res)
    const cap: number = this.data.rules.direct_links.cap
    const names = recs.slice(0, cap).map((r) => String(r.label))
    if (recs.length > cap) names.push(this.data.notes.links.more.replace('{n}', String(recs.length - cap)))
    return names.join('; ')
  }
  direct(question: string, reading: Reading, groups?: Record<string, Item[]>): Result | null {
    let intent = reading.intent
    // "What replaced X?" whose name carries a word that tips the question toward another intent ("... Roadmap-2026", "... pdf ...") is
    // still a successor question when currency is among the close readings and the reader holds a proven chain.
    const successor = reading.intents.includes('currency') && provenSuccessor(this.answerRaw(question))
    if (successor) intent = 'currency'
    const spec = this.data.intents.intents[intent]
    const res = this.answerRaw(question)
    const linked = this.linkedAnswer(res)
    if (
      !linked &&
      !['learning', 'name', 'site', 'people', 'planning', 'business_tool'].includes(intent) &&
      isAiFindingsQuestion(question)
    ) {
      const aiRes = buildAiFindingsResult(
        question,
        this.cat,
        this.strict.records,
        this.paid,
        (ev) => this.fmt(this.data.notes.evidence, ev)
      )
      if (aiRes !== null) return aiRes
    }
    if (
      !linked &&
      !['learning', 'name', 'site', 'people', 'planning', 'business_tool'].includes(intent) &&
      isQuantumFindingsQuestion(question)
    ) {
      const qtRes = buildQuantumFindingsResult(
        question,
        this.cat,
        this.strict.records,
        this.paid,
        (ev) => this.fmt(this.data.notes.evidence, ev)
      )
      if (qtRes !== null) return qtRes
    }
    if ((intent === 'concept' || intent === 'risk') && !linked) {
      const g = this.glossaryAnswer(reading)
      if (g !== null) return g
    }
    if (intent !== 'not_fact' && res.kind === 'answer' && res.qa_source === 'hub_faq' && res.eligibility === 'reviewed' && String(res.text ?? '').trim()) {
      const ev = { kind: 'Page', title: 'Frequently Asked Questions', tag: 'PAGE:faq', revision: 'Source document checked' }
      return { value: String(res.text).trim(), field: 'faq', evidence: ev, tag: 'PAGE:faq', record_id: 'PAGE:faq', evidence_line: this.fmt(this.data.notes.evidence, ev) }
    }
    const strictResult = this.strictDirect(reading, intent, spec, res, linked, successor)
    if (strictResult !== null) {
      // If the user explicitly asked for 2+ size metrics (e.g. "public key and ciphertext"),
      // let the structured size reader combine all requested byte sizes instead of returning only one number.
      const multiSizeMetric =
        strictResult.field === 'public_key_bytes' &&
        /\b(?:ciphertext|signature|private\s+key)\b/i.test(reading.clean)
      if (!multiSizeMetric) return strictResult
    }
    return this.structuredDirectAnswer(question, reading, intent, res, groups)
  }
  private strictDirect(reading: Reading, intent: string, spec: any, res: Result, linked: boolean, successor: boolean): Result | null {
    if (!spec.direct && !linked) return null
    if (intent === 'concept' && !linked) return null
    if (intent === 'source_document' && !linked) {
      const doc = this.documentAnswer(reading)
      if (doc !== null) return doc
      if (!(res.kind === 'answer' && res.field === 'fips_standard')) return null
    }
    if (res.kind !== 'answer' || res.tier === 2 || res.from_fields) return null
    const rec = this.strict.records.get((res.record ?? {}).id ?? '')
    // A retired record answers one question only: what replaced it, and only when the link is proven (the reader's chain).
    if (!rec || (!isActiveStatus(rec.status) && !successor)) return null
    if ((res.records ?? []).length > 1 && !linked) return null
    let value = res.value
    if (linked) value = this.linkedText(res)
    if ((value === null || value === undefined || value === '') && res.values && res.values.length) value = res.values.map(String).join('; ')
    if ((value === null || value === undefined || value === '') && intent === 'people' && String(res.text || '').split(/\s+/).filter(Boolean).length >= 5 && ['person', 'vendor', 'source'].includes(rec.type)) value = res.text
    if ((value === null || value === undefined || value === '') && intent === 'currency' && res.answer) value = res.answer.label || res.answer.key
    if (value === null || value === undefined || value === '') return null
    if (res.field === 'requires_pqc' && !/^(?:yes|no)$/i.test(String(value).trim())) return null
    if (res.field === 'deadline' && !/\d/.test(String(value))) return null
    if (spec.direct_field_rx && !linked && (!res.field || !new RegExp(spec.direct_field_rx.replace(/^\(\?i\)/, ''), spec.direct_field_rx.startsWith('(?i)') ? 'i' : '').test(String(res.field)))) return null
    if (spec.one_of_kind && !linked && reading.names.length && reading.names[0].ids.filter((i) => spec.one_of_kind.includes(this.rec(i).type)).length > 1) return null
    for (const n of reading.names.slice(0, 1)) {
      // a link answer is about the record the name reaches in its family: a document and a standard of one Library title are twins
      const twins = n.ids.filter((i) => this.rec(i).family === rec.family && (linked || this.rec(i).type === rec.type) && isActiveStatus(this.rec(i).status))
      if (twins.length > 1 && (linked || !(res.records && res.records.length > 1))) return null
    }
    let ev = this.evidence(rec, res)
    if (ev === null) return null
    let shown = rec
    if (intent === 'currency' && res.answer && this.strict.records.has(res.answer.id)) { shown = this.rec(res.answer.id); ev = this.evidence(shown, res) ?? ev }
    if (successor) {
      const { text, proof } = this.successorText(rec, res)
      return { value: text, field: res.field ?? null, evidence: ev, tag: this.tagOf(shown.id), record_id: shown.id, evidence_line: this.fmt(this.data.notes.successor.evidence, ev).replace('{proof}', () => proof) }
    }
    const out: Result = { value: plainValue(String(value)), field: res.field ?? null, evidence: ev, tag: this.tagOf(shown.id), record_id: shown.id, evidence_line: this.fmt(this.data.notes.evidence, ev) }
    // the records the answer names, which the resources then lead with
    if (linked) out.members = this.linkedMembers(res).map((r) => r.id)
    return out
  }
  /**
   * Schema-driven direct answer from verified fields of explicitly named active records,
   * backed by grammatical parsing (`parseQuestion`), strict slot-coverage, and answerability gates.
   * Never invents text, never quotes paid standards, never substitutes a different entity
   * for the bound subject, and cites every underlying Hub record used.
   */
  private structuredDirectAnswer(_question: string, reading: Reading, intent: string, res: Result, groups?: Record<string, Item[]>): Result | null {
    if (['not_fact', 'broad', 'name', 'site', 'people', 'planning', 'list', 'business_tool'].includes(intent)) return null
    // Preserve explicit strict-reader refusals ("not held", retired-record, or clarify) without overriding them.
    if (res.kind === 'clarify') return null
    if (res.kind === 'unanswered' && /not held|retired|withdrawn|superseded|ambiguous/i.test(String(res.reason ?? ''))) return null

    // If any named span in the question resolves ONLY to retired/superseded records (no active twin), do not synthesize a direct answer.
    const hasOnlyRetiredSpan = reading.names.some((n) => {
      const recs = n.ids.map((id) => this.strict.records.get(id)).filter((r): r is Rec => Boolean(r))
      return recs.length > 0 && recs.every((r) => !isActiveStatus(r.status))
    })
    if (hasOnlyRetiredSpan) return null

    // Derive umbrella-ness dynamically from corpus IDF (no hardcoded umbrella IDs).
    const isUmbrellaSpan = (span: { text: string; ids: string[] }): boolean => {
      const toks = tokens(span.text).map((w) => this.res.fix(w))
      if (!toks.length) return false
      const avgIdf = toks.reduce((a, w) => a + this.res.idf(w), 0) / toks.length
      return avgIdf < 2.1
    }

    const parsed = parseQuestion(reading.clean, reading.names, isUmbrellaSpan)
    // Only allow `currency` intent to proceed if the parsed primary clause is NOT a successor/event question
    // (e.g. "What is ML-KEM and how does it replace RSA?" where "replace" triggered upstream currency).
    if (intent === 'currency' && parsed.act !== 'definition') return null
    if (['event', 'recommendation'].includes(parsed.act)) return null

    const activeRecsFor = (ids: string[]): Rec[] =>
      [...new Set(ids)]
        .map((id) => this.strict.records.get(id))
        .filter((r): r is Rec => Boolean(r && (!r.status || isActiveStatus(r.status)) && !this.paid.has(r.id)))

    // Per-span subject resolution: every bound subject span must independently resolve to at least one
    // qualifying record (zero silent drops, and a single span matching 2 records never blocks a valid answer).
    const resolvePerSpan = (
      spans: { text: string; ids: string[] }[],
      filterFn: (r: Rec) => boolean,
      rankFn?: (r: Rec) => number
    ): Rec[] | null => {
      if (!spans.length) return null
      const picked: Rec[] = []
      const seen = new Set<string>()
      for (const sp of spans) {
        const cands = activeRecsFor(sp.ids).filter(filterFn)
        if (!cands.length) return null
        if (rankFn) cands.sort((a, b) => rankFn(a) - rankFn(b) || cmpStr(a.id, b.id))
        const best = cands[0]
        if (!seen.has(best.id)) {
          seen.add(best.id)
          picked.push(best)
        }
      }
      return picked
    }

    const cleanDef = (r: Rec, maxLen = 260): string => {
      const raw = String(r.definition ?? '').replace(/\s+/g, ' ').trim()
      if (raw.length < 20) return ''
      if (raw.length <= maxLen) return raw
      const cut = raw.slice(0, maxLen)
      const sentEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
      if (sentEnd >= 60) return cut.slice(0, sentEnd + 1).trim()
      const sp = cut.lastIndexOf(' ')
      return (sp >= 60 ? cut.slice(0, sp) : cut).trim() + '…'
    }
    const firstSent = (r: Rec, maxLen = 170): string => {
      const raw = String(r.definition ?? '').replace(/\s+/g, ' ').trim()
      if (raw.length < 15) return ''
      const m = /^.+?[.!?](?=\s|$)/.exec(raw)
      const s = m ? m[0] : raw
      if (s.length <= maxLen) return s
      const sp = s.slice(0, maxLen).lastIndexOf(' ')
      return (sp >= 40 ? s.slice(0, sp) : s.slice(0, maxLen)).trim() + '…'
    }
    const verdictSent = (r: Rec, rx: RegExp, maxLen = 220): string => {
      const raw = String(r.definition ?? '').replace(/\s+/g, ' ').trim()
      if (raw.length < 15) return ''
      const hit = sentencesOf(raw).find((s) => rx.test(s))
      const s = hit ?? firstSent(r, maxLen)
      if (s.length <= maxLen) return s
      const sp = s.slice(0, maxLen).lastIndexOf(' ')
      return (sp >= 40 ? s.slice(0, sp) : s.slice(0, maxLen)).trim() + '…'
    }
    const evidenceFor = (rec: Rec, fromLearning = false): Item | null => {
      const ev = this.evidence(rec, {})
      if (ev) return ev
      if (rec.type === 'term') {
        return { kind: this.kindChip(rec), title: rec.label, tag: this.tagOf(rec.id), revision: 'Source document checked' }
      }
      if (fromLearning && (rec.type === 'module' || rec.type === 'section')) {
        return { kind: this.kindChip(rec), title: rec.label, tag: this.tagOf(rec.id), revision: 'Hub learning content' }
      }
      return null
    }
    const build = (rec: Rec, value: string, field: string, fromLearning = false, extraRecs: Rec[] = []): Result | null => {
      const text = value.replace(/\s+/g, ' ').trim()
      if (text.length < 15) return null
      let ev = evidenceFor(rec, fromLearning)
      if (!ev) return null
      // Verify every secondary cited record also has verifiable evidence.
      const verifiedExtra: Rec[] = []
      const seenExtra = new Set<string>([rec.id])
      for (const er of extraRecs) {
        if (seenExtra.has(er.id)) continue
        if (!evidenceFor(er, fromLearning)) return null
        seenExtra.add(er.id)
        verifiedExtra.push(er)
      }
      if (verifiedExtra.length) {
        const extraNames = verifiedExtra.map((r) => `${r.label} [${this.tagOf(r.id)}]`).join(', ')
        ev = { ...ev, title: `${ev.title} (+ ${extraNames})` }
      }
      return { value: text, field, evidence: ev, tag: this.tagOf(rec.id), record_id: rec.id, evidence_line: this.fmt(this.data.notes.evidence, ev) }
    }

    const fmtBytes = (raw: unknown): string => {
      const s = String(raw ?? '').trim().replace(/\.0$/, '')
      if (!s) return ''
      return /\b(?:b|bytes?|kb|mb)\b/i.test(s) ? s : `${s} B`
    }

    type ClauseAnswer = { result: Result; citedRecs: Rec[] }
    const DEADLINE_LINK_RELS = new Set(['equivalent', 'part_of_series', 'subset_of'])
    const CLAUSE_NEG_RE = /\b(?:not|no|none|without|planned|roadmap|upcoming|not\s+yet|unsupported|unavailable|does\s+not|do\s+not|removed|dropped|before|prior\s+to)\b/i
    const NON_PROD_RE = /\b(?:preview|experimental|beta|alpha|opt[- ]in|behind\s+(?:a|the)\s+flag|planned|roadmap|testing\s+only|early\s+access)\b/i
    const NON_NATIVE_RE = /\b(?:via\s+(?:a\s+)?(?:plugin|provider)|third[- ]party|external\s+(?:provider|module)|wrapper|planned|not\s+native)\b/i

    const answerClause = (cl: typeof parsed.clauses[number]): ClauseAnswer | null => {
      if (cl.isProceduralHowTo || intent === 'learning') return null
      if (cl.isFuturePrediction) return null
      const singleFallback = parsed.clauses.length === 1 && cl.act === 'other'

      // 1. Algorithm key/signature size reader: per-span bound subject ALG:* records, projecting requested metrics.
      if (cl.act === 'size_metric') {
        const uniq = resolvePerSpan(
          cl.subject,
          (r) => r.type === 'algorithm' && Boolean(r.fields?.public_key_bytes || r.fields?.signature_ciphertext_bytes)
        )
        if (uniq && uniq.length >= 1 && uniq.length <= 3) {
          const req = cl.metricsRequested
          const parts = uniq.map((r) => {
            const fam = String(r.fields?.algorithm_family ?? '').toLowerCase()
            const isKem = fam.includes('kem')
            const isSig = fam.includes('sig') || fam.includes('dsa')
            const scLabel = isKem ? 'ciphertext' : isSig ? 'signature' : 'sig/ciphertext'
            const wantPk = !req.length || req.includes('pk')
            const wantSc = !req.length || (isKem ? req.includes('ct') : isSig ? req.includes('sig') : req.includes('ct') || req.includes('sig'))
            const wantSk = !req.length || req.includes('sk')
            const pk = wantPk && r.fields?.public_key_bytes ? `public key ${fmtBytes(r.fields.public_key_bytes)}` : ''
            const sc = wantSc && r.fields?.signature_ciphertext_bytes ? `${scLabel} ${fmtBytes(r.fields.signature_ciphertext_bytes)}` : ''
            const sk = wantSk && r.fields?.private_key_bytes ? `private key ${fmtBytes(r.fields.private_key_bytes)}` : ''
            const items = [pk, sc, sk].filter(Boolean)
            if (!items.length) return ''
            return `${r.label}: ${items.join(', ')}`
          })
          if (parts.every(Boolean)) {
            const built = build(uniq[0], parts.join(' · '), 'key_sizes', false, uniq.slice(1))
            if (built) return { result: built, citedRecs: uniq }
          }
        }
      }

      // 2. Compliance deadlines: per-span bound subject CMP:* (or 1-hop allowlisted equivalent/series CMP:* from LIB:*).
      if (cl.act === 'deadline' || (singleFallback && intent === 'dates')) {
        const resolveDeadlineSpan = (sp: { text: string; ids: string[] }): Rec | null => {
          const recs = activeRecsFor(sp.ids)
          const direct = recs.find((r) => r.id.startsWith('CMP:') && /\d/.test(String(r.fields?.deadline ?? '')))
          if (direct) return direct
          const libIds = new Set(recs.filter((r) => r.id.startsWith('LIB:')).map((r) => r.id))
          if (libIds.size) {
            for (const l of this.model.links) {
              if (!DEADLINE_LINK_RELS.has(l.rel)) continue
              const other = libIds.has(l.from) ? l.to : libIds.has(l.to) ? l.from : null
              if (!other || !other.startsWith('CMP:')) continue
              const rec = this.strict.records.get(other)
              if (rec && isActiveStatus(rec.status) && !this.paid.has(rec.id) && /\d/.test(String(rec.fields?.deadline ?? ''))) {
                return rec
              }
            }
          }
          return null
        }
        const cmps: Rec[] = []
        let allMatched = cl.subject.length > 0
        for (const sp of cl.subject) {
          const c = resolveDeadlineSpan(sp)
          if (!c) { allMatched = false; break }
          if (!cmps.some((x) => x.id === c.id)) cmps.push(c)
        }
        if (allMatched && cmps.length >= 1 && cmps.length <= 2) {
          const parts = cmps.map((r) => {
            const dl = plainValue(String(r.fields?.deadline ?? ''))
            const body = plainValue(String(r.fields?.enforcement_body ?? ''))
            const bodyTag = body && !r.label.toLowerCase().includes(body.toLowerCase()) ? ` (${body})` : ''
            return `${r.label}${bodyTag}: ${dl}`
          })
          const built = build(cmps[0], parts.join(' · '), 'deadline', false, cmps.slice(1))
          if (built) return { result: built, citedRecs: cmps }
        }
      }

      // 3. Capability / PQC support: per-span strict `pqc_support` field check, clause-level polarity,
      //    version boundary check, `since_version` check, and full constraint enforcement (fips/by_default/native/production).
      if (!cl.negated && (cl.act === 'version_support' || cl.act === 'yes_no_capability' || (singleFallback && intent === 'products'))) {
        const uniq = resolvePerSpan(
          cl.subject,
          (r) => String(r.fields?.pqc_support ?? '').trim().length >= 3,
          (r) => (r.type === 'product' ? 0 : 1)
        )
        if (uniq && uniq.length >= 1 && uniq.length <= 2) {
          const queriedVer = cl.qualifiers.version
          const verRx = queriedVer ? new RegExp(`(?<![\\d.])${escRx(queriedVer)}(?![\\d.])`) : null
          const queriedObjectGroups = cl.objects
            .filter((o) => !isUmbrellaSpan(o))
            .map((o) => {
              const variants = new Set<string>([normName(o.text)])
              const recs = activeRecsFor(o.ids).filter((r) =>
                ['algorithm', 'algorithmfamily', 'protocol', 'standard', 'term'].includes(r.type)
              )
              for (const r of recs) {
                variants.add(normName(r.label))
                if (r.key) variants.add(normName(r.key))
              }
              return [...variants].filter((v) => v.length >= 2)
            })
            .filter((g) => g.length > 0)

          // P0-1: Split on semicolons and sentence-ending periods ONLY, never inside dotted versions like "3.5" or "1.1.1".
          const splitClauses = (s: string): string[] =>
            s.split(/;|(?<!\d)\.(?!\d)/).map((c) => c.trim()).filter(Boolean)

          const clauseAssertsGroup = (clauseText: string, group: string[]): boolean => {
            if (CLAUSE_NEG_RE.test(clauseText)) return false
            const normC = ` ${normName(clauseText)} `
            return group.some((v) => normC.includes(` ${v} `))
          }

          const passesGate = (p: Rec): boolean => {
            const supRaw = String(p.fields?.pqc_support ?? '')
            const verRaw = String(p.fields?.latest_version ?? '')
            const fipsRaw = String(p.fields?.fips_validated ?? '')
            const supClauses = splitClauses(supRaw)

            // For `version_support` ("Which version of X supports Y?"), require an explicit version mention in `pqc_support`
            // derived dynamically from dotted versions, `since/from/v <n>`, or `<record label> <n>` (zero hardcoded products — P1-6).
            if (cl.act === 'version_support') {
              const labelVerRx = new RegExp(`\\b${escRx(p.label)}\\s+\\d{1,3}\\b`, 'i')
              const hasVerInSup = /\b\d+\.\d+(?:\.\d+)?\b|\b(?:since|from|version|v)\s*\d+\b/i.test(supRaw) || labelVerRx.test(supRaw)
              if (!hasVerInSup) return false
            }

            if (verRx) {
              const verHitInSup = supClauses.some((c) => verRx.test(c) && !CLAUSE_NEG_RE.test(c))
              const verHitInLatest = verRx.test(verRaw) && !/^\s*no\b/i.test(supRaw)
              if (!verHitInSup && !verHitInLatest) return false
            }

            const matchedClauses: string[] = []
            if (queriedObjectGroups.length) {
              if (/^\s*no\b/i.test(supRaw)) return false
              const verMatchesLatest = Boolean(verRx && verRx.test(verRaw))
              for (const group of queriedObjectGroups) {
                // P1-1: When a specific version is queried, require the version and object to co-occur in the SAME clause
                // (unless the queried version is the product's `latest_version`).
                const hit = verRx && !verMatchesLatest
                  ? supClauses.find((c) => verRx.test(c) && clauseAssertsGroup(c, group))
                  : supClauses.find((c) => clauseAssertsGroup(c, group))
                if (!hit) return false
                matchedClauses.push(hit)
              }
            }
            const scopeText = matchedClauses.length ? matchedClauses.join('; ') : supRaw

            if (cl.constraints.includes('fips')) {
              if (!/^yes\b/i.test(fipsRaw)) return false
              if (/\blists\s+no\b|\bno\s+pqc\b|\bwithout\s+pqc\b|\bnot\s+yet\b|\bclassical\s+only\b/i.test(fipsRaw)) return false
              if (!/\b(?:ml-kem|ml-dsa|slh-dsa|fn-dsa|pqc|lms|xmss|cavp)\b/i.test(fipsRaw)) return false
              if (queriedObjectGroups.length) {
                const fipsClauses = splitClauses(fipsRaw)
                if (!queriedObjectGroups.every((g) => fipsClauses.some((c) => clauseAssertsGroup(c, g)))) return false
              }
            }
            if (cl.constraints.includes('by_default')) {
              const defClauses = splitClauses(`${supRaw}. ${p.definition ?? ''}`)
              const positiveDefault = defClauses.some(
                (c) =>
                  /\bdefault\b/i.test(c) &&
                  !/\b(?:not|never|no|disabled|off|opt[- ]in)\b[^.;]*\bdefault\b/i.test(c) &&
                  !/\bdefault\b[^.;]*\b(?:off|disabled|no)\b/i.test(c)
              )
              if (!positiveDefault) return false
            }
            if (cl.constraints.includes('production')) {
              if (NON_PROD_RE.test(scopeText) || /^\s*(?:planned|preview|experimental|no)\b/i.test(supRaw)) return false
            }
            if (cl.constraints.includes('native')) {
              if (NON_NATIVE_RE.test(scopeText)) return false
            }
            return true
          }

          if (uniq.every(passesGate)) {
            const fmtCap = (p: Rec): string => {
              const sup = plainValue(String(p.fields?.pqc_support ?? ''))
              const ver = plainValue(String(p.fields?.latest_version ?? ''))
              const leadVerdict = /^\s*(yes|no|partial|planned|preview)\b/i.exec(sup)?.[1]
              let body = leadVerdict ? sup.replace(/^\s*(?:yes|no|partial|planned|preview)\s*(?:[—–:-]\s*)?/i, '').trim() : sup
              if (body.startsWith('(') && body.endsWith(')')) body = body.slice(1, -1).trim()
              const verdictPrefix = leadVerdict ? `${titleCase(leadVerdict)} — ` : ''
              const verSuffix = ver && cl.act !== 'version_support' ? ` (latest ${ver})` : ver ? ` (latest version ${ver})` : ''
              return `${verdictPrefix}${p.label}${verSuffix}: ${body || sup}`
            }
            if (uniq.length === 1) {
              const built = build(uniq[0], fmtCap(uniq[0]), 'pqc_support')
              if (built) return { result: built, citedRecs: uniq }
            } else {
              const parts = uniq.map(fmtCap)
              const built = build(uniq[0], parts.join(' · '), 'pqc_support', false, uniq.slice(1))
              if (built) return { result: built, citedRecs: uniq }
            }
          }
        }
      }

      // 4. Quantum safety / vulnerability: per-span verdict-first extraction requiring quantum context in the same sentence (P1-3).
      if (!cl.negated && (cl.act === 'yes_no_safety' || (singleFallback && intent === 'risk'))) {
        const VERDICT_PREDICATE_RE =
          /\b(?:broken|vulnerable|quantum[- ]safe|quantum[- ]resistant|resilient|deprecated|disallowed|secure|remains\s+secure|not\s+affected|unaffected|sufficient|resistant|128-bit|halves\s+effective|quadratic\s+speedup)\b/i
        const QUANTUM_CTX_RE = /\b(?:quantum|shor|grover|crqc|post[- ]quantum|pqc)\b/i
        const hasQuantumVerdictSent = (r: Rec): boolean =>
          sentencesOf(String(r.definition ?? '')).some((s) => VERDICT_PREDICATE_RE.test(s) && QUANTUM_CTX_RE.test(s))
        const isSafeAnswered = (r: Rec): boolean => {
          if (!r.id.startsWith('assessment:') && !['algorithm', 'algorithmfamily', 'term'].includes(r.type)) return false
          return hasQuantumVerdictSent(r)
        }
        const safetyRank = (r: Rec): number =>
          r.id.startsWith('assessment:') ? 0 : r.type === 'algorithm' || r.type === 'algorithmfamily' ? 1 : 2
        const uniq = resolvePerSpan(cl.subject, isSafeAnswered, safetyRank)
        if (uniq && uniq.length >= 1 && uniq.length <= 2) {
          const pickQuantumVerdict = (r: Rec, maxLen: number): string => {
            const raw = String(r.definition ?? '').replace(/\s+/g, ' ').trim()
            const hit = sentencesOf(raw).find((s) => VERDICT_PREDICATE_RE.test(s) && QUANTUM_CTX_RE.test(s))
            const s = hit ?? verdictSent(r, VERDICT_PREDICATE_RE, maxLen)
            if (s.length <= maxLen) return s
            const sp = s.slice(0, maxLen).lastIndexOf(' ')
            return (sp >= 40 ? s.slice(0, sp) : s.slice(0, maxLen)).trim() + '…'
          }
          const text = uniq.length === 1
            ? pickQuantumVerdict(uniq[0], 260)
            : uniq.map((r) => `${r.label}: ${pickQuantumVerdict(r, 160)}`).join(' · ')
          const built = build(uniq[0], text, 'quantum_assessment', false, uniq.slice(1))
          if (built) return { result: built, citedRecs: uniq }
        }
      }

      // 5. Status lookup: verified `document_status`, `fips_standard`, or `pqc_support` fields.
      if (cl.act === 'status') {
        const hasStatus = (r: Rec): boolean =>
          Boolean(
            String(r.fields?.document_status ?? '').trim() ||
            String(r.fields?.fips_standard ?? '').trim() ||
            String(r.fields?.pqc_support ?? '').trim()
          )
        const statusRank = (r: Rec): number =>
          r.type === 'standard' || r.type === 'document' ? 0 : r.type === 'algorithmfamily' ? 1 : r.type === 'algorithm' ? 2 : 3
        const uniq = resolvePerSpan(cl.subject, hasStatus, statusRank)
        if (uniq && uniq.length >= 1 && uniq.length <= 2) {
          const parts = uniq.map((r) => {
            const ds = plainValue(String(r.fields?.document_status ?? ''))
            const fips = plainValue(String(r.fields?.fips_standard ?? ''))
            const pub = plainValue(String(r.fields?.initial_publication_date ?? ''))
            const sup = plainValue(String(r.fields?.pqc_support ?? ''))
            if (ds) return `${r.label}: ${ds}${pub ? ` (published ${pub})` : ''}`
            if (fips) {
              const fam = [r.fields?.algorithm_family, r.fields?.cryptographic_family].filter(Boolean).join(', ')
              return `${r.label}: ${fips}${fam ? ` (${fam})` : ''}`
            }
            return `${r.label}: ${sup}`
          })
          const built = build(uniq[0], parts.join(' · '), 'status', false, uniq.slice(1))
          if (built) return { result: built, citedRecs: uniq }
        }
      }

      // 6. Definition: per-span active definition record (never silently repeat a definition as a "mechanism" in a compound question — P1-6).
      if (cl.act === 'definition') {
        const isDefType = (r: Rec) =>
          (r.type === 'term' || r.type === 'algorithm' || r.type === 'algorithmfamily' || r.type === 'protocol' || r.type === 'section' || r.type === 'standard' || r.type === 'document') &&
          cleanDef(r).length >= 20
        const defRank = (r: Rec): number =>
          r.type === 'term' ? 0 : r.type === 'algorithmfamily' || r.type === 'algorithm' ? 1 : r.type === 'standard' ? 2 : 3
        const uniq = resolvePerSpan(cl.subject, isDefType, defRank)
        if (uniq && uniq.length >= 1 && uniq.length <= 3) {
          const text = uniq.length === 1
            ? cleanDef(uniq[0], 300)
            : uniq.map((r) => `${r.label}: ${firstSent(r, uniq.length <= 2 ? 150 : 110)}`).join(' · ')
          const built = build(uniq[0], text, 'definition', false, uniq.slice(1))
          if (built) return { result: built, citedRecs: uniq }
        }
      }

      return null
    }

    // Evaluate per clause: single-clause returns directly; 2-clause merges both (preserving ALL citations),
    // or emits an honest partial answer when one clause is grounded and the other is an open/unverified elaboration.
    if (parsed.clauses.length === 1) {
      const ans = answerClause(parsed.clauses[0])
      if (ans) return ans.result
    } else if (parsed.clauses.length === 2) {
      const a1 = answerClause(parsed.clauses[0])
      const a2 = answerClause(parsed.clauses[1])
      if (a1 && a2) {
        const allRecs = [...a1.citedRecs, ...a2.citedRecs]
        const primary = allRecs[0]
        if (primary) {
          const sameValue = a1.result.value === a2.result.value && a1.result.field === a2.result.field
          const combined = sameValue ? a1.result.value : `${a1.result.value} · ${a2.result.value}`
          const field = sameValue ? a1.result.field : `${a1.result.field}+${a2.result.field}`
          const out = build(primary, combined, field, false, allRecs.slice(1))
          if (out) return out
        }
      } else if (a1 || a2) {
        const answered = (a1 ?? a2)!
        const unansweredCl = a1 ? parsed.clauses[1] : parsed.clauses[0]
        const safePartial =
          !unansweredCl.negated &&
          !unansweredCl.isFuturePrediction &&
          !unansweredCl.constraints.length &&
          !['yes_no_capability', 'yes_no_safety', 'version_support'].includes(unansweredCl.act)
        if (safePartial && answered.citedRecs.length) {
          const primary = answered.citedRecs[0]
          const note = ` (Not covered by a verified field: "${unansweredCl.text}" — see resources below.)`
          const out = build(primary, `${answered.result.value}${note}`, `${answered.result.field}+partial`, false, answered.citedRecs.slice(1))
          if (out) return out
        }
      }
    }

    // 6. Grounded `module-qa` & passage-sentence extractor for single-clause open conceptual questions ONLY.
    //    P0-2/P1-4/P1-5: NEVER run for multi-clause compounds, `yes_no_capability`, `yes_no_safety`, `version_support`,
    //    or any constrained/versioned/year-bounded query.
    const hasGatedClause = parsed.clauses.some(
      (c) =>
        c.constraints.length > 0 ||
        Boolean(c.qualifiers.version) ||
        Boolean(c.qualifiers.year) ||
        ['yes_no_capability', 'yes_no_safety', 'version_support'].includes(c.act)
    )
    if (
      groups &&
      parsed.clauses.length === 1 &&
      !parsed.negated &&
      !parsed.isFuturePrediction &&
      !hasGatedClause &&
      ['impact', 'why_reason', 'how_to', 'comparison', 'definition'].includes(parsed.act)
    ) {
      const ANAPHORA_RE = /^(?:It|Its|This|That|These|Those|They|Their|However|Instead|Therefore|Thus|Moreover|Furthermore|Also|For example|In addition|Similarly|Conversely)\b/
      const words = this.contentWords(reading).map((w) => this.res.fix(w))
      const uniqWords = [...new Set(words)]
      const entityToks = new Set(reading.names.flatMap((n) => tokens(n.text).map((w) => this.res.fix(w))))
      const nonEntityWords = uniqWords.filter((w) => !entityToks.has(w))
      const predWeights = (nonEntityWords.length ? nonEntityWords : uniqWords).map((w): [string, number] => [w, this.res.idf(w)])
      const predTotalW = predWeights.reduce((a, [, x]) => a + x, 0)
      const subjectSpanTokenGroups = parsed.subject
        .map((s) => tokens(s.text).map((w) => this.res.fix(w)))
        .filter((g) => g.length > 0)
      // P1-3: Require a non-empty anchored subject span (never allow a vacuous match when no subject was parsed).
      const matchesSubjectSpan = (tokSet: Set<string>): boolean =>
        subjectSpanTokenGroups.length > 0 && subjectSpanTokenGroups.some((grp) => grp.every((t) => tokSet.has(t)))

      if (uniqWords.length >= 2) {
        const candItems: Item[] = [
          ...(groups.Learn ?? []).slice(0, 5),
          ...(groups.References ?? []).slice(0, 3),
          ...(groups['Data pages'] ?? []).slice(0, 3),
        ]

        const pickActiveRec = (ids: string[] | undefined): Rec | null => {
          for (const id of ids ?? []) {
            if (this.paid.has(id)) continue
            const r = this.strict.records.get(id)
            if (r && (!r.status || isActiveStatus(r.status))) return r
          }
          return null
        }

        const qaScored: { score: number; share: number; sent: string; rec: Rec }[] = []
        for (const it of candItems) {
          const rec = pickActiveRec(it.record_ids)
          if (!rec) continue
          const resObj = this.resByLink.get(it.link)
          if (!resObj) continue
          for (const pi of resObj.passages) {
            const p = this.cat.passages[pi]
            if (!p || p.source !== 'module-qa' || !p.text.includes('\n')) continue
            const nl = p.text.indexOf('\n')
            const qLine = p.text.slice(0, nl)
            const aBody = p.text.slice(nl + 1)
            const qToks = new Set(tokens(qLine).map((w) => this.res.fix(w)))
            if (!matchesSubjectSpan(qToks)) continue
            let predMatchedW = 0
            let predMatchedCount = 0
            for (const [w, idf] of predWeights) {
              if (qToks.has(w)) { predMatchedW += idf; predMatchedCount++ }
            }
            if (predMatchedCount < 1) continue
            const share = predMatchedW / Math.max(1e-9, predTotalW)
            if (share < 0.35) continue
            const firstAns = sentencesOf(aBody).find((s) => s.length >= 40 && s.length <= 280 && !s.endsWith('?') && !ANAPHORA_RE.test(s))
            if (!firstAns) continue
            qaScored.push({ score: share, share, sent: firstAns, rec })
          }
        }
        qaScored.sort((a, b) => b.score - a.score)
        if (qaScored.length) {
          const top = qaScored[0]
          const second = qaScored.find((x) => x.sent !== top.sent)
          if (!second || top.score >= 1.15 * second.score || top.share >= 0.55) {
            const out = build(top.rec, top.sent, 'module_qa', true)
            if (out) return out
          }
        }

        const scored: { score: number; share: number; sent: string; rec: Rec }[] = []
        for (const it of candItems) {
          const rec = pickActiveRec(it.record_ids)
          if (!rec) continue
          const resObj = this.resByLink.get(it.link)
          if (!resObj) continue
          for (const pi of resObj.passages) {
            const p = this.cat.passages[pi]
            if (!p || NOT_SHOWN.includes(p.source)) continue
            const body = p.source === 'module-qa' && p.text.includes('\n') ? p.text.slice(p.text.indexOf('\n') + 1) : p.text
            for (const s of sentencesOf(body)) {
              if (s.length < 45 || s.length > 280 || s.endsWith('?') || ANAPHORA_RE.test(s)) continue
              const sToks = new Set(tokens(s).map((w) => this.res.fix(w)))
              if (!matchesSubjectSpan(sToks)) continue
              let predMatchedW = 0
              let predMatchedCount = 0
              for (const [w, idf] of predWeights) {
                if (sToks.has(w)) { predMatchedW += idf; predMatchedCount++ }
              }
              if (predMatchedCount < 2) continue
              const share = predMatchedW / Math.max(1e-9, predTotalW)
              if (share < 0.4) continue
              const score = share / (1 + 0.002 * s.length)
              scored.push({ score, share, sent: s, rec })
            }
          }
        }
        scored.sort((a, b) => b.score - a.score)
        if (scored.length) {
          const top = scored[0]
          const second = scored.find((x) => x.sent !== top.sent)
          if (!second || top.score >= 1.2 * second.score || top.share >= 0.6) {
            const out = build(top.rec, top.sent, 'passage_answer', true)
            if (out) return out
          }
        }
      }
    }

    return null
  }
  /** The sentence "X was replaced by Y" and the proof line, from the reader's chain and the passages it cited. */
  private successorText(rec: Rec, res: Result): { text: string; proof: string } {
    const sp = this.data.notes.successor
    const sub = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_m, k: string) => v[k])
    const chain: Item[] = res.chain
    const names = [retiredName(rec), ...chain.map((l) => retiredName(this.rec(l.id)))]
    const same: boolean[] = chain.map((_l, i) => sp.same_kinds.includes(res.evidence[i].kind))
    // a link between two rows of one document is said as that, one sentence per link
    const text = !same.some(Boolean)
      ? sub(sp.value, { old: names[0], new: names[1] }) + names.slice(2).map((n) => sub(sp.value_next, { new: n })).join('')
      : same.map((s, i) => sub(s ? sp.same : sp.value, { old: names[i], new: names[i + 1] })).join('; ')
    const proof: string[] = []
    let prev = rec
    chain.forEach((link, i) => {
      const quoted = ['explicit', 'chain'].includes(res.evidence[i].kind)
      const to = this.rec(link.id)
      const cited = res.evidence[i]
      const passage = excerpt(cited.passage ?? '', prev.key, sp.clip, quoted)
      let part = !passage ? sp.names : quoted ? sub(sp.quote, { passage }) : sub(sp.basis, { passage: passage.replace(/\.+$/, '') })
      if (cited.source_url) part += ' ' + sub(sp.source, { url: cited.source_url })
      proof.push((chain.length > 1 ? sub(sp.step, { old: prev.key, new: to.key }) : '') + part)
      prev = to
    })
    return { text, proof: proof.join(' ') }
  }
  private fmt(t: string, ev: Item) { return t.replace('{kind}', ev.kind).replace('{title}', ev.title).replace('{tag}', ev.tag).replace('{revision}', ev.revision) }
  kindChip(rec: Rec): string { return this.data.rows.kind_chip[rec.type] ?? titleCase(rec.type) }
  evidence(rec: Rec, res: Result): Item | null {
    // The evidence line never names a data file or its revision: it says what the answer
    // was checked against ("Source document checked"), with no date.
    const file = this.revisionOf(rec.family)
    const lv = rec.family === 'library' ? rec.last_verified : ''
    if (!file && !lv && !(res.evidence && res.evidence.length)) return null
    return { kind: this.kindChip(rec), title: rec.label, tag: this.tagOf(rec.id), revision: 'Source document checked' } // no file, revision or check date is shown
  }
  documentAnswer(reading: Reading): Result | null {
    const shape = (this.data.rules.direct_shape.source_document as string[]).map((r) => new RegExp(r, 'i'))
    let rest = reading.clean
    for (const n of reading.names) rest = rest.replace(new RegExp(escRx(n.text), 'gi'), ' ')
    if (!shape.some((rx) => rx.test(rest)) || ['answer', 'clarify'].includes(this.answerRaw(reading.question).kind)) return null
    const ids = new Set(reading.named_ids.filter((i) => ['document', 'standard'].includes(this.rec(i).type) && isActiveStatus(this.rec(i).status)))
    if (ids.size !== 1 || reading.names.length !== 1) return null
    const rec = this.rec([...ids][0])
    const ev = this.evidence(rec, {})
    if (ev === null) return null
    return { value: `${rec.label}. It opens in the Library.`, field: 'document', evidence: ev, tag: this.tagOf(rec.id), record_id: rec.id, evidence_line: this.fmt(this.data.notes.evidence, ev) }
  }
  glossaryAnswer(reading: Reading): Result | null {
    const shape = ((this.data.rules.direct_shape.concept ?? []) as string[]).map((r) => new RegExp(r, 'i'))
    if (!shape.some((rx) => rx.test(reading.clean))) return null
    const subj = reading.clean.replace(/^(?:what (?:is|are)|define|explain|describe|what does)\s+(?:(?:a|an|the)\s+)?/i, '').replace(/\s+mean$/i, '').trim()
    if (!subj) return null
    const candIds =
      // the alias key folds case, accents and punctuation ("Rényi" is "renyi"): the same key, and the same resolver, as the names
      reading.names.length === 1 && normName(subj) === normName(reading.names[0].text)
        ? reading.names[0].ids
        : this.strict.resolve(subj)
    const ids = candIds.filter((i) => {
      const r = this.rec(i)
      return r.type === 'term' && isActiveStatus(r.status) && String(r.definition ?? '').trim().length >= 20
    })
    if (ids.length !== 1) return null
    const rec = this.rec(ids[0])
    const ev = this.evidence(rec, {}) ?? { kind: this.kindChip(rec), title: rec.label, tag: this.tagOf(rec.id), revision: 'Source document checked' }
    const defn = String(rec.definition ?? '').replace(/\s+/g, ' ').trim()
    return { value: defn, field: 'definition', evidence: ev, tag: this.tagOf(rec.id), record_id: rec.id, evidence_line: this.fmt(this.data.notes.evidence, ev) }
  }

  // ------------------------------------------------------------ rows and the answer
  stageOf(link: string): number | null { const cur = this.cat.curriculum; if (!cur || !link.startsWith('/learn/')) return null; const m = cur.modules[link.slice('/learn/'.length).split('?')[0].split('#')[0].replace(/^\/+|\/+$/g, '')]; return m ? m.stage : null }
  dimsLine(rec: Rec | null, link: string): string | null {
    if (link.startsWith('/learn/') && this.cat.curriculum) { const st = this.stageOf(link); return st ? `Stage: ${this.cat.curriculum.stages[String(st)]}` : null }
    const d = rec ? this.cat.dims[rec.id] : undefined
    if (!d) return null
    const parts: string[] = []
    if (d.industry.length) parts.push('Industries: ' + [...d.industry].sort().slice(0, 3).join('; '))
    if (d.place.length) parts.push('Place: ' + [...d.place].sort().slice(0, 3).join('; '))
    return parts.join(' · ') || null
  }
  /**
   * What a row shows under its title: the record's own first lines, or, when the row was found through a passage with a sentence that
   * holds at least half of the question's words (by weight) and more of them than those lines do, that part of the passage.
   */
  shownExtract(item: Item, words: string[]): string {
    const own = String(item.extract ?? '')
    const p = typeof item.passage === 'number' ? this.cat.passages[item.passage] : undefined
    if (!p || !words.length || NOT_SHOWN.includes(p.source)) return own
    const weights: [string, number][] = [...words].sort().map((w) => [w, this.res.idf(w)])
    const m = matchedExtract(p.text, weights)
    if (!m) return own
    const total = weights.reduce((a, [, x]) => a + x, 0)
    const mine = new Set(tokens(own))
    let ownHeld = 0
    for (const [w, x] of weights) if (mine.has(w)) ownHeld += x
    return m.held >= MATCH_SHARE * total && m.held > ownHeld ? m.text : own
  }
  row(item: Item, words: string[] = []): Item {
    const rows = this.data.rows
    const ids: string[] = item.record_ids ?? []
    const rec = ids.length ? this.strict.records.get(ids[0]) ?? null : null
    const link = item.link
    let rtype = rec ? rec.type : item.type || 'page'
    if (!rec && this.resByLink.has(link) && !ids.length) rtype = 'page'
    const kind = rows.kind_chip[rtype] ?? titleCase(String(rtype))
    const tag = rec ? this.tagOf(rec.id) : this.tagForLink(link)
    let origin: string | null = null, status: string | null = null, dims: string | null = null
    if (rec) {
      origin = rows.source_by_family[rec.family ?? ''] ?? null
      if (rec.family === 'library') {
        const org = String((rec.fields ?? {}).authors_or_organization || '')
        for (const o of rows.library_origin) if (org.toLowerCase().includes(o.match.toLowerCase())) { origin = o.origin; break }
        status = (rec.fields ?? {}).document_status || null
      }
      dims = this.dimsLine(rec, link)
    } else if (item.group === 'Learn' && this.cat.curriculum) dims = this.dimsLine(null, link)
    const action = rows.action_by_type[rtype] || rows.action_by_group[item.group]
    const paid = !!rec && this.paid.has(rec.id)
    return { kind, tag, type: rtype, title: item.title, source: origin, status, dims, extract: paid ? '' : this.shownExtract(item, words), paidReferenceOnly: paid, action, link, group: item.group }
  }
  persona(): Map<string, string[]> {
    if (!this.personaPaths) {
      const out = new Map<string, string[]>()
      for (const [k, srcs] of this.strict.inverse) {
        const [to, rel] = k.split('\u0000')
        if (rel === 'on_path_of' && to.startsWith('persona:')) { const p = to.split(':')[1]; out.set(p, [...(out.get(p) ?? []), ...srcs.filter((s) => this.strict.records.get(s)?.type === 'module')]) }
      }
      this.personaPaths = new Map([...out].map(([k, v]) => [k, [...new Set(v)].sort()]))
    }
    return this.personaPaths
  }
  rolePathRow(role: string): Item | null {
    const stored = (this.cat.rolePaths?.[role]?.first ?? []).filter((m) => this.strict.records.has(m))
    let first = stored
    if (!stored.length) {
      const mine = this.persona().get(role)
      if (!mine) return null
      const share = new Map(mine.map((m) => [m, [...this.persona().values()].filter((p) => p.includes(m)).length]))
      const ranked = [...mine].sort((a, b) => share.get(a)! - share.get(b)! || cmpStr(a, b))
      const stage = (m: string) => this.cat.curriculum?.modules[this.rec(m).key]?.stage ?? 9
      first = ranked.slice(0, 10).sort((a, b) => stage(a) - stage(b) || share.get(a)! - share.get(b)! || cmpStr(a, b))
    }
    const title = titleCase(role.replace(/-/g, ' ')) + ' path'
    return { kind: this.data.rows.kind_chip.path, tag: `PATH:${role}`, title, source: 'Hub curriculum', status: null, dims: null, extract: `The ${first.length} modules most specific to the ${titleCase(role.replace(/-/g, ' '))} role, in stage order: ${first.map((m) => this.rec(m).label).join(', ')}. The rest are under "more for this role".`, paidReferenceOnly: false, action: 'Open path', link: `/go/PATH:${role}`, group: 'Learn' }
  }
  linksOf(recs: Rec[]): Item {
    const taught: Item[] = [], tried: Item[] = []
    for (const r of recs) {
      for (const t of (this.strict.forward.get(r.id + '\u0000taught_in') ?? []).slice(0, 2)) { const x = this.strict.records.get(t); if (x && !taught.some((y) => y.tag === this.tagOf(t))) taught.push({ title: x.label, tag: this.tagOf(t) }) }
      for (const t of (this.strict.forward.get(r.id + '\u0000practised_with') ?? []).slice(0, 2)) { const x = this.strict.records.get(t); if (x && !tried.some((y) => y.tag === this.tagOf(t))) tried.push({ title: x.label, tag: this.tagOf(t) }) }
    }
    return { taughtIn: taught.slice(0, 2), tryIn: tried.slice(0, 2) }
  }
  entities(ids: string[]): Item[] {
    const recs = ids.map((i) => this.rec(i))
    const chip = (r: Rec) => this.data.rows.kind_chip[r.type] ?? titleCase(r.type)
    const single = (r: Rec): Item => ({ kind: chip(r), title: r.label, tag: this.tagOf(r.id), link: r.link || '', ids: [r.id], extract: extractOf(r.definition || ''), ...this.linksOf([r]) })
    const fams = recs.filter((r) => r.type === 'algorithmfamily')
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (fams.length) {
      const f = fams[0]
      const joined = recs.filter((r) => r === f || (r.type === 'term' && norm(r.label) === norm(f.label)) || r.type === 'algorithm')
      const ent: Item = { kind: 'Algorithm', title: f.label, tag: this.tagOf(f.id), link: f.link || '', ids: joined.map((r) => r.id), extract: extractOf((joined.find((r) => r.type === 'term' && r.definition)?.definition) ?? f.definition ?? ''), ...this.linksOf(joined) }
      return [ent, ...recs.filter((r) => !joined.includes(r)).map(single)]
    }
    const algs = recs.filter((r) => r.type === 'algorithm'), terms = recs.filter((r) => r.type === 'term'), others = recs.filter((r) => r.type !== 'algorithm' && r.type !== 'term')
    const out: Item[] = []
    const sameFam = (new Set(algs.map((r) => r.family)).size === 1)
    if (algs.length > 1 || (algs.length && terms.length && sameFam && algs.every((a) => norm(a.label).startsWith(norm(terms[0].label))))) {
      const base = terms.length ? terms[0].label : algs[0].label.replace(/[-\s]*\d+.*$/, '')
      out.push({ kind: 'Algorithm', title: base, tag: 'ALG:' + base, link: algs[0].link, ids: [...algs, ...terms].map((r) => r.id), extract: (terms.length ? terms[0].definition : algs[0].definition) || '', ...this.linksOf([...terms, ...algs]) })
    }
    void others
    for (const r of out.length ? others : recs) { if (out.length && [...algs, ...terms].includes(r)) continue; out.push(single(r)) }
    return out
  }
  groupOrder(intent: string, role: string | null): string[] { return this.engine.groupOrder(intent, role) }
  /** Every record joined to `id` by a link of the model, in either direction. */
  private neighbours(id: string): Set<string> {
    if (!this.near) {
      const near = new Map<string, Set<string>>()
      const add = (a: string, b: string) => { const s = near.get(a); if (s) s.add(b); else near.set(a, new Set([b])) }
      for (const e of this.model.links) { add(e.from, e.to); add(e.to, e.from) }
      this.near = near
    }
    return this.near.get(id) ?? new Set<string>()
  }
  /** The records a part belongs to by its tag: `LM-008/s:intro` belongs to `LM-008`. */
  private ancestors(id: string): Set<string> {
    const parts = id.split('/')
    const out = new Set<string>()
    for (let i = 1; i < parts.length; i++) out.add(parts.slice(0, i).join('/'))
    return out
  }
  /** 0 when the item is the page itself, 1 when it is directly linked to it (a link of the model, or a lesson and its sections), else 2. */
  pageRank(item: Item, page: string): number {
    const ids: string[] = item.record_ids ?? []
    const own = this.linkOfRec.get(page)
    if (ids.includes(page) || (own && this.linkKey(String(item.link)) === this.linkKey(own))) return 0
    const near = this.neighbours(page)
    const up = this.ancestors(page)
    for (const i of ids) if (near.has(i) || up.has(i) || this.ancestors(i).has(page)) return 1
    return 2
  }
  /**
   * Moves the rows that belong to the page earlier within their group: the page itself first, then what is linked to it. The rows are the
   * ones already chosen for the answer and the split between shown and more keeps its sizes, so nothing is added or removed and the answer
   * type is untouched. A row the intent pins (its first places) stays ahead, and quizzes stay after the lessons.
   *
   * The card shows only the shown rows, so a row linked to the page moves within its own part (shown or more) and never changes which
   * resources the card holds. The one exception is the page itself: held among the more rows, it takes the first place of the shown rows,
   * and the last shown row makes room for it.
   */
  orderByPage(group: string, reading: Reading & { question: string }, items: Item[], rows: Item[], shown: Item[], more: Item[], page: string): [Item[], Item[]] {
    const rank = new Map<Item, number>()
    rows.forEach((r, i) => rank.set(r, this.pageRank(items[i], page)))
    const lead = reading.intents.filter((i) => !['name', 'broad', 'not_fact'].includes(i))[0] ?? reading.intents[0]
    const pinned = new Set<string>(((this.cfg(lead).pin[group] ?? []) as string[]))
    const after: string[] = group === 'Learn' ? (this.data.finders.learn_after as string[]) : []
    const key = (r: Item): number[] =>
      pinned.has(r.link) ? [0, 0, 0] : [1, after.length && after.some((p) => String(r.link).startsWith(p)) ? 1 : 0, rank.get(r) ?? 2] // the pinned rows keep their own order, ahead of everything the page moves
    const sortIn = (list: Item[]): Item[] =>
      list
        .map((r, i) => ({ r, i, k: key(r) }))
        .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2] || a.i - b.i)
        .map((x) => x.r)
    const own = more.filter((r) => rank.get(r) === 0)
    const front = sortIn([...shown, ...own])
    const pushed = front.slice(shown.length)
    return [front.slice(0, shown.length), [...pushed, ...sortIn(more.filter((r) => !own.includes(r)))]]
  }
  isOffTopic(reading: Reading & { forced?: boolean }): boolean {
    if (reading.forced || !this.scopeRx) return false
    if (this.refusedRx && this.refusedRx.test(reading.clean)) return true
    const intent = reading.intent
    if (intent === 'name' || intent === 'site' || (intent === 'broad' && (reading.confidence ?? 0) >= 0.8)) return false
    const nonStop = tokens(reading.clean).filter((t) => !STOP.has(t))
    const minWords = intent === 'broad' && !reading.filters.places.length ? 3 : 2
    if (nonStop.length < minWords) return false
    const fixed = nonStop.map((t) => this.res.fix(t)).join(' ')
    const inScope = this.scopeRx.test(reading.clean) || this.scopeRx.test(fixed)
    if (inScope) return false
    if (this.offTopicRx && this.offTopicRx.test(reading.clean)) return true
    if (reading.filters.industries.length) return false
    if (reading.names.some((n) => !this.weakNames.has(n.text) && n.ids.some((i) => this.rec(i).type !== 'country'))) return false
    if (isAiFindingsQuestion(reading.clean) && answerFromAiFindings(reading.clean, this.cat, this.strict.records, this.paid) !== null) return false
    if (isQuantumFindingsQuestion(reading.clean) && buildQuantumFindingsResult(reading.clean, this.cat, this.strict.records, this.paid, () => '') !== null) return false
    return true
  }
  orderByObjective(group: string, reading: Reading & { question: string }, shown: Item[], more: Item[], objective: string): [Item[], Item[]] {
    const generic = new Set(['pqc', 'post', 'quantum', 'cryptography', 'crypto', 'migration', 'migrate', 'plan', 'planning', 'start', 'prepare'])
    const objToks = new Set(tokens(objective).filter((t) => !STOP.has(t) && !generic.has(t) && t.length >= 3))
    if (!objToks.size) return [shown, more]
    const lead = reading.intents.filter((i) => !['name', 'broad', 'not_fact'].includes(i))[0] ?? reading.intents[0]
    const pinned = new Set<string>(((this.cfg(lead).pin[group] ?? []) as string[]))
    const after: string[] = group === 'Learn' ? (this.data.finders.learn_after as string[]) : []
    const hits = (r: Item): number => {
      const rtoks = new Set(tokens(`${r.title ?? ''} ${r.extract ?? ''}`))
      let n = 0
      for (const t of objToks) if (rtoks.has(t)) n++
      return n
    }
    const key = (r: Item): number[] =>
      pinned.has(r.link) ? [0, 0, 0] : [1, after.length && after.some((p) => String(r.link).startsWith(p)) ? 1 : 0, -hits(r)]
    const sortIn = (list: Item[]): Item[] =>
      list
        .map((r, i) => ({ r, i, k: key(r) }))
        .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2] || a.i - b.i)
        .map((x) => x.r)
    return [sortIn(shown), sortIn(more)]
  }
  ask(question: string, role: string | null = null, forceIntent: string | null = null, page: string | null = null, objective: string | null = null): Item {
    let reading: Reading & { question: string; forced?: boolean } = this.engine.read(question) as any
    if (forceIntent) reading = { ...reading, intent: forceIntent, intents: [forceIntent], forced: true }
    if (reading.intent === 'name' && reading.name_match) {
      // a retired record is never a name card or a choice: the name keeps the records that are live; when none is, the question is read as a named thing alone and answered by the finders
      const live = reading.name_match.filter((i) => isActiveStatus(this.rec(i).status))
      reading = live.length ? { ...reading, name_match: live } : { ...reading, intent: 'concept', intents: ['concept'], name_match: null, confidence: 0.3 }
    }
    let intent = reading.intent
    let spec = this.data.intents.intents[intent]
    const N = this.data.notes
    const model: Item = { question, intent, intents: reading.intents, role, answerText: N.answer_text.default, note: '', direct: null, source: null, nameCard: null, choices: null, groups: [], reading: { names: reading.names.map((n) => n.text), scores: reading.scores, filters: reading.filters } }
    if (intent === 'name') {
      if (this.glossaryAnswer(reading) !== null) {
        reading = { ...reading, intent: 'concept', intents: ['concept'], name_match: null }
        intent = 'concept'
        spec = this.data.intents.intents[intent]
        model.intent = intent
        model.intents = reading.intents
      } else {
        return this.nameAnswer(model, reading, role, page)
      }
    }
    if (this.isOffTopic(reading)) {
      model.note = intent === 'broad' ? N.note.broad : intent === 'not_fact' ? N.note.not_fact : N.note.no_direct.replace('{label}', spec.label)
      return model
    }
    let findReading = reading
    if (intent === 'broad' || intent === 'not_fact') {
      // a question nothing was recognised in, but which has words of its own ("5g", "quantum"), is searched by those words;
      // only a request with no topic at all ("hello", "tell me something") gets the introduction
      // a single word that stands in the titles of very many records ("quantum") names the subject of the whole Hub, not a topic: it gets the introduction too
      const own = this.contentWords(reading)
      const ownWords = intent === 'broad' && (reading.confidence ?? 0) <= UNREAD && own.length > 0 && !(own.length === 1 && this.res.titleShare(own[0]) > WHOLE_SUBJECT_SHARE)
      findReading = { ...reading, intents: [reading.names.length ? 'concept' : 'risk'], intent: reading.names.length ? 'concept' : 'risk', clean: reading.clean && (reading.intent !== 'broad' || ownWords) ? reading.clean : INTRODUCTION }
    }
    let groups = this.find(findReading, PER_GROUP, PER_GROUP)
    if (intent === 'broad' && findReading.clean !== INTRODUCTION && !Object.values(groups).some((g) => g.length)) {
      // words the Hub holds nothing on ("qwertyzzxx blorp") are answered like a request with no topic: the introduction
      findReading = { ...findReading, clean: INTRODUCTION }
      groups = this.find(findReading, PER_GROUP, PER_GROUP)
    }
    const order = this.groupOrder(intent, role) // fixed: the best row never moves its group ahead of Learn
    // The source line still names the closest source: the first row of the group the finder marked as leading, else of
    // the group this kind of question ranks first.
    const words = findReading.clean === reading.clean ? this.contentWords(findReading) : [] // the introduction is shown in its own words
    const d =
      (intent !== 'broad' && intent !== 'not_fact') ||
      isAiFindingsQuestion(question) ||
      isQuantumFindingsQuestion(question)
        ? this.direct(question, reading, groups)
        : null
    model.direct = d ? { value: d.value, evidence_line: d.evidence_line, tag: d.tag, field: d.field, evidence: d.evidence } : null
    if (d && d.members) groups = this.membersFirst(groups, d.members)
    // read after the named members join their groups, so a group they fill counts
    const ranked = this.engine.sourceOrder(intent, role).filter((g) => (groups[g] ?? []).length)
    const leadGroup = ranked.find((g) => groups[g][0].leads) ?? ranked[0]
    const outGroups: Item[] = []
    let first: Item | null = null
    for (const g of order) {
      const items = groups[g] ?? []
      if (!items.length) continue
      const rows = items.map((x) => this.row(x, words))
      let shown = rows.slice(0, PER_GROUP), more = rows.slice(PER_GROUP)
      if (shown.length && g === leadGroup) first = shown[0] // the closest source is read before the page moves anything: the page never changes it
      // a question that asks for one kind of resource: another group takes its turn among the first rows only when its first row is a strong match;
      // like the closest source, this is read before the page moves anything, so the page the question is asked from never hides a group
      const head = shown.length ? items[0] : undefined
      // both sorts are stable and keep pinned rows and quizzes in place: the objective orders the rows first, then the page
      // moves its own rows ahead, so the objective still decides among the rows the page has nothing to do with
      if (objective) [shown, more] = this.orderByObjective(g, findReading, shown, more, objective)
      if (page) [shown, more] = this.orderByPage(g, findReading, items, rows, shown, more, page)
      // Learn (always shown first) and the group holding the closest source (the answer) never wait; any other group is shown
      // among the first rows only when its first row is a strong match
      const late = g !== 'Learn' && g !== leadGroup && this.lateGroup(intent, head)
      outGroups.push(late ? { name: g, rows: shown, more, late: true } : { name: g, rows: shown, more })
    }
    model.groups = outGroups
    const label = spec.label
    if (d) { model.note = N.note.direct.replace('{label}', label); model.source = { label: N.source_line.direct, ...d.evidence, tag: d.tag } }
    else if (intent === 'broad') model.note = N.note.broad
    else if (intent === 'not_fact') model.note = N.note.not_fact
    else { model.note = N.note.no_direct.replace('{label}', label); if (first) model.source = { label: N.source_line.no_direct, kind: first.kind, title: first.title, tag: first.tag } }
    return model
  }
  /** The records a link answer names lead their group (in the order they are named), so the rest of them are the card's resources. The group keeps its size: the records that were not named make room. */
  private membersFirst(groups: Record<string, Item[]>, members: string[]): Record<string, Item[]> {
    const lead: Record<string, Item[]> = {}
    for (const id of members) {
      const link = this.rec(id).link
      const item = link ? this.resByLink.get(link) : undefined
      if (item && item.group in groups && !(lead[item.group] ?? []).some((x) => x.link === item.link)) (lead[item.group] ??= []).push({ ...(item as unknown as Item), named: true }) // named by the answer: a strong match
    }
    const out: Record<string, Item[]> = Object.fromEntries(Object.entries(groups).map(([g, items]) => [g, [...items]]))
    const size = PER_GROUP * 2
    for (const [g, first] of Object.entries(lead)) {
      const head = first.slice(0, size)
      const have = new Set(head.map((x) => x.link))
      out[g] = [...head, ...out[g].filter((x) => !have.has(x.link))].slice(0, size)
    }
    return out
  }
  nameAnswer(model: Item, reading: Reading & { question: string }, role: string | null, page: string | null = null): Item {
    const N = this.data.notes
    const ents = this.entities(reading.name_match!)
    if (ents.length > 1) { model.answerText = N.answer_text.name_several; model.choices = ents.map((e) => ({ kind: e.kind, title: e.title, tag: e.tag })); model.note = ''; return model }
    const e = ents[0]
    model.answerText = N.answer_text.name
    model.nameCard = { kind: e.kind, title: e.title, tag: e.tag, link: e.link, taughtIn: e.taughtIn, tryIn: e.tryIn, extract: e.extract }
    model.note = N.note.name
    const sub = { ...reading, named_ids: e.ids, intents: ['name'], intent: 'name' }
    const groups = this.find(sub, PER_GROUP, PER_GROUP)
    const words = this.contentWords(sub)
    const has = (g: string) => (groups[g] ?? []).some((x) => x.link !== e.link)
    const leadGroup = this.engine.sourceOrder('name', role).find(has) // the kind of record a name question ranks first never waits
    for (const g of this.groupOrder('name', role)) {
      const items = (groups[g] ?? []).filter((x) => x.link !== e.link)
      if (items.length) {
        const rows = items.map((x) => this.row(x, words))
        let shown = rows.slice(0, PER_GROUP), more = rows.slice(PER_GROUP)
        const head = shown.length ? items[0] : undefined // read before the page moves anything (see `ask`)
        if (page) [shown, more] = this.orderByPage(g, sub as any, items, rows, shown, more, page)
        const late = g !== 'Learn' && g !== leadGroup && this.lateGroup('concept', head) // as in `ask`
        model.groups.push(late ? { name: g, rows: shown, more, late: true } : { name: g, rows: shown, more })
      }
    }
    return model
  }
}
void normName

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The single statements of the Hub that are closest to a question: a sentence of a lesson, a definition, a rule or a page, or
 * one takeaway from a document's summary. They are shown with the listed resources, so a visitor sees what a resource says
 * about the question and not only what it is. A statement is quoted as it is held; nothing is written here.
 *
 * A statement from a document summary was drawn from the document and has not been compared with its text word for word. It
 * always carries UNCHECKED, so it cannot be mistaken for a checked fact.
 */
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { sentences, type Folder } from './hubText'

export const UNCHECKED = 'From the document summary, not yet checked: '

export interface Statement {
  id: string
  text: string
  /** Taken from a document summary, not yet checked. */
  summary: boolean
  /** The share of the question's words, weighted by rarity, that the statement and its record's name hold. */
  cover: number
  /** The same for the statement alone. */
  own: number
  score: number
}

/** The summary fields that state something; the others are lists of names, file details or site features. */
const SAYS: Record<string, 'split' | 'whole'> = {
  'Main Topic': 'whole',
  'Key Takeaways': 'split',
  'Implementation Prerequisites': 'whole',
  'Deployment & Migration Complexity': 'whole',
  'Performance & Size Considerations': 'whole',
  'Security Levels & Parameters': 'whole',
  'Testing & Validation Methods': 'whole',
  'Migration Timeline Info': 'whole',
  'Compliance & Deadlines': 'whole',
}
const EMPTY = /^(?:none\b|not\s|n\/a|unknown|no\b\s*(?:information|specific|details)?\.?$|carry-forward)/i
/** Kinds whose own text is read sentence by sentence. */
const READ = new Set([
  'term', 'section', 'module', 'guidance', 'framework', 'usecase', 'threat', 'event', 'product', 'algorithmfamily',
  'algorithm', 'page', 'lesson', 'protocol', 'transition', 'implattack', 'step', 'exercise', 'practice', 'tool', 'country',
])
const FIELD_LINE = /^[A-Z][A-Za-z0-9 /&()'-]{1,40}:\s/
/** Lines that list search words or a catalogue value, and state nothing. */
const LISTS =
  /^(?:sub-topics keywords|keywords|tags|index|category|learning objective|fips validated|license|latest version|algorithm type|parameter sets)\b/i
const MARKUP = /```|=>|[{}]|\bconst\b|className|^\s*[|#$]/
const K1 = 1.2

interface Unit {
  id: string
  text: string
  summary: boolean
  toks: Set<string>
}

export class Statements {
  private readonly folder: Folder
  private readonly units: Unit[] = []
  private readonly post = new Map<string, number[]>()
  private readonly titles = new Map<string, Set<string>>()
  private readonly products = new Set<string>()

  constructor(records: Iterable<KnowledgeRecord>, text: KnowledgeTextFile, faq: readonly { question: string; answer: string }[], folder: Folder) {
    this.folder = folder
    const entries = text.entries ?? {}
    for (const r of records) {
      const e = entries[r.id]
      if (!e) continue
      if (r.type === 'product') this.products.add(r.id)
      this.titles.set(r.id, new Set(folder.tokens(r.label)))
      if (READ.has(r.type))
        for (const body of [e.full, e.summary, e.topic, e.curious, e.manual]) if (body) this.read(r.id, String(body))
      if (e.analysis) this.readSummary(r.id, String(e.analysis))
    }
    for (const f of faq) for (const s of sentences(f.answer)) this.add('PAGE:faq', s, false)
  }

  private read(id: string, body: string): void {
    const seen = new Set<string>()
    for (const line of body.split(/\r?\n/)) {
      if (MARKUP.test(line) && !/^#+\s/.test(line)) continue
      const plain = line.replace(/^[#>\s*-]+/, '').replace(/\*\*|`/g, '').replace(FIELD_LINE, (m) => (m.length > 28 ? '' : m))
      for (const s of sentences(plain)) if (!seen.has(s)) { seen.add(s); this.add(id, s, false) }
    }
  }
  private readSummary(id: string, analysis: string): void {
    for (const line of analysis.split('\n')) {
      const m = /^([A-Z][^:]{2,60}): (.+)$/.exec(line)
      const how = m ? SAYS[m[1]] : undefined
      if (!m || !how || EMPTY.test(m[2])) continue
      if (how === 'split') for (const s of m[2].split(/;\s+/)) this.add(id, s, true)
      else this.add(id, m[2], true, `${m[1]}: `)
    }
  }
  private add(id: string, raw: string, summary: boolean, lead = ''): void {
    const text = raw
      .replace(/&[lr]dquo;|&quot;/g, '"')
      .replace(/&[lr]squo;|&apos;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .trim()
      .replace(/,$/, '')
    if (LISTS.test(text) || text.length < 35 || text.length > 600 || !/\s\S+\s\S+\s/.test(text)) return
    const toks = new Set(this.folder.tokens(text, true))
    if (toks.size < 3) return
    const i = this.units.length
    this.units.push({ id, text: lead + text, summary, toks })
    for (const t of new Set([...toks, ...(this.titles.get(id) ?? [])])) {
      const p = this.post.get(t)
      if (p) p.push(i)
      else this.post.set(t, [i])
    }
  }
  get size(): number {
    return this.units.length
  }
  private idf(t: string): number {
    const n = this.post.get(t)?.length ?? 0
    return Math.log(1 + (this.units.length - n + 0.5) / (n + 0.5))
  }

  coverOf(toks: readonly string[], text: string): number {
    const held = new Set(this.folder.tokens(text, true))
    const w = (t: string) => this.idf(t)
    // a word the Hub never uses (often a typing error) says nothing about the fit
    const all = [...new Set(toks)].filter((t) => this.post.has(t))
    const total = all.reduce((a, t) => a + w(t), 0)
    return total ? all.filter((t) => held.has(t)).reduce((a, t) => a + w(t), 0) / total : 0
  }

  /**
   * The closest statements, best first, at most `each` per record. `names`: words that must stand in the statement or in its
   * record's name (a product, a country, an algorithm the question names).
   */
  closest(toks: readonly string[], names: readonly string[], limit: number, each = 1): Statement[] {
    const asked = [...new Set(toks)].filter((t) => this.post.has(t))
    const missing = [...new Set(toks)].filter((t) => !this.post.has(t)).length
    if (!asked.length) return []
    const w = new Map(asked.map((t) => [t, this.idf(t)]))
    const total = [...w.values()].reduce((a, b) => a + b, 0) + missing * Math.log(1 + this.units.length)
    // only units that hold one of the rarer words are read
    const rare = [...asked].sort((a, b) => w.get(b)! - w.get(a)!).slice(0, 4)
    const pool = new Set(rare.flatMap((t) => (this.post.get(t)!.length <= 6000 ? this.post.get(t)! : [])))
    const out: Statement[] = []
    for (const i of pool) {
      const u = this.units[i]
      const title = this.titles.get(u.id)
      if (names.some((n) => !u.toks.has(n) && !title?.has(n))) continue
      let own = 0, cover = 0
      for (const t of asked) {
        if (u.toks.has(t)) { own += w.get(t)!; cover += w.get(t)! }
        else if (title?.has(t)) cover += w.get(t)!
      }
      const long = K1 * (0.6 + (0.4 * u.toks.size) / 18)
      const score = (0.65 * own + 0.35 * cover) / total / (0.75 + 0.25 * Math.max(1, long)) 
      // one product's page answers for that product: it comes after general records unless the question names it
      const aside = this.products.has(u.id) && ![...(title ?? [])].some((t) => w.has(t) && w.get(t)! > 5) ? 0.8 : 1
      out.push({ id: u.id, text: u.text, summary: u.summary, cover: cover / total, own: own / total, score: score * aside })
    }
    out.sort((a, b) => b.score - a.score)
    const n = new Map<string, number>()
    const picked: Statement[] = []
    for (const s of out) {
      if (picked.length >= limit) break
      const had = n.get(s.id) ?? 0
      if (had >= each || picked.some((p) => p.text === s.text)) continue
      n.set(s.id, had + 1)
      picked.push(s)
    }
    return picked
  }
}

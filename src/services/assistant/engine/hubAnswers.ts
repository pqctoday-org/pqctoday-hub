// SPDX-License-Identifier: AGPL-3.0-only
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import type { AssistantComparison } from '../contract'
import { actOf, clean, Folder, lead, sentences, substance, type Act } from './hubText'
import { notStatable } from './answerFit'
import { HybridNeedMatcher, type NeedVectorData } from './needMatcher'
import { LessonAnswers, type LessonAnswer } from './lessonAnswerReader'
import { onlyExplains, sameSort } from './questionFrame'
import {
  isSure,
  offers,
  pillOffers,
  QuestionMatcher,
  readingsOf,
  type QuestionMatch,
  type QuestionMatcherData,
  type QuestionReading,
} from './questionMatcher'
import { asQuestion, asShown, QuestionOptions, type StoredQuestion } from './questionOptions'
import { Statements, type Statement } from './statementReader'

/**
 * Answers built from Hub records when the question is asked. Nothing here holds an answer, a product name or an algorithm
 * name: code decides which record answers a question, and neutral labels say what the record is. Change the record and the
 * answer changes; remove it and the answer is gone.
 *
 * An answer is given only when the record is about the thing the question names (every named thing must be in it) and holds
 * the kind of fact asked for. Estimates, forecasts and planned items keep the label that says so.
 */

export interface HubFaq {
  question: string
  answer: string
}
/**
 * One thing people want to know, the ways they ask it, and where the Hub says it. Built ahead of time and checked against the
 * Hub's text; `quotes` point at sentences and are shown only while those sentences still stand in their record.
 */
export interface HubNeed {
  need: string
  ask: string[]
  answerable: boolean
  quotes: { id: string; question?: string; text: string }[]
  read: { id: string; question?: string }[]
}
export interface HubResourceEstimate {
  study: string
  year: number
  physicalQubits: number
  runtime: string
  hardware: string
}
export interface HubDatedEstimate {
  source: string
  kind: 'arrival-forecast' | 'migration-deadline' | 'planning-guidance' | 'site-derived-scenario'
  kindLabel: string
  notes: string
  years: string
  survey?: { within10: string; within15: string; experts: number; name: string }
}
export interface HubClaim {
  claim: string
  madeBy: string
  state: string
  reason: string
}
/** What the pages show about quantum computers: the same files the Threats page and the Quantum Threats lesson read. */
export interface HubQuantumData {
  target: string
  estimates: HubResourceEstimate[]
  dated: HubDatedEstimate[]
  claims: HubClaim[]
}
export interface HubAnswer {
  value: string
  field: string
  /** The record the answer was read from. */
  id: string
  /** Additional record IDs cited by this answer (e.g. second quote in a two-part question or compared records). */
  extraIds?: string[]
  /** Optional structured comparison table for side-by-side comparisons. */
  comparison?: AssistantComparison
  /** Which reader answered, for tests. */
  reader: string
  /** The reviewed question asks about nothing the visitor did not name. */
  exact?: boolean
  score?: number
}

/**
 * The least score at which a reviewed question the visitor did not quote exactly is shown as the answer. Measured over the
 * Hub's FAQ questions, the fixed regression and held-out questions and 40 product and library questions (322 in all): from
 * 0.74 to 0.80 it keeps every answer; 0.70 adds a generic FIPS 140-3 answer to a question about products; 0.80 and above
 * loses the FIPS 140-3 and ML-KEM answer.
 */
const FAQ_MIN_SCORE = 0.74

const isActive = (r: KnowledgeRecord) =>
  (r.status ?? 'active') === 'active' && r.active !== false && !r.paid
const list = (v: string | string[] | undefined): string[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v]
const str = (v: string | string[] | undefined) => list(v).join('; ').trim()
const uniq = <T>(a: T[]): T[] => [...new Set(a)]
const num = (n: number) => n.toLocaleString('en-US')
const bytes = (v: string | string[] | undefined) => {
  const n = Number(str(v))
  return Number.isFinite(n) && n > 0 ? `${num(n)} bytes` : ''
}
const joinNames = (a: string[]) =>
  a.length < 2 ? (a[0] ?? '') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`
const stop = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`)

export interface HubSource {
  id: string
  extract: string
}

interface Unit {
  id: string
  kind: 'faq' | 'qa' | 'text'
  title: string
  body: string
  titleToks: Set<string>
  bodyToks: Set<string>
  act: Act
}
interface Named {
  rec: KnowledgeRecord
  toks: string[]
}

export class HubAnswers {
  private readonly folder = new Folder()
  private readonly units: Unit[] = []
  private readonly post = new Map<string, Set<number>>()
  private readonly df = new Map<string, number>()
  private docs = 0
  private readonly familyWords = new Set<string>()
  private readonly byId = new Map<string, KnowledgeRecord>()
  private readonly terms: Named[] = []
  private readonly products: Named[] = []
  private readonly rules: Named[] = []
  private readonly algorithms: Named[] = []
  private readonly families: Named[] = []
  private readonly protocols: Named[] = []
  private readonly transitions: KnowledgeRecord[] = []
  private readonly full: (id: string) => string
  private readonly quantum: HubQuantumData | null
  private readonly needs: readonly HubNeed[]
  private readonly faq: readonly HubFaq[]
  private readonly siteFaqs: { question: string; answer: string; toks: Set<string> }[] = []
  private readonly qaOf: (id: string, question: string) => string
  private readonly ways: { need: HubNeed; toks: Set<string>; act: Act }[] = []
  private readonly wayDf = new Map<string, number>()
  private readonly nameWords = new Set<string>()
  private readonly hybrid: HybridNeedMatcher | null

  private statements: Statements | null = null
  private lessons: LessonAnswers | null = null
  private options: QuestionOptions | null = null
  private readonly matcher: QuestionMatcher | null
  private readonly lessonQuestions = new Map<string, StoredQuestion>()
  private readonly text: KnowledgeTextFile

  constructor(
    core: KnowledgeCore,
    text: KnowledgeTextFile,
    faq: readonly HubFaq[],
    quantum: HubQuantumData | null = null,
    needs: readonly HubNeed[] = [],
    vecData?: NeedVectorData | null,
    matcherData?: QuestionMatcherData | null
  ) {
    this.quantum = quantum
    this.text = text
    const entries = text.entries ?? {}
    this.needs = needs
    this.hybrid =
      vecData && needs.length > 0 && vecData.words.length > 0
        ? new HybridNeedMatcher(needs, vecData)
        : null
    this.faq = faq
    this.qaOf = (id, q) => (entries[id]?.qa ?? []).find((x) => squash(x.question) === squash(q))?.answer ?? ''
    this.full = (id) => entries[id]?.full ?? ''
    const records = core.records.filter(isActive)
    for (const r of records) this.byId.set(r.id, r)
    this.learnNames(core, records)
    this.matcher = matcherData
      ? new QuestionMatcher(matcherData, (t) => ({
          tokens: this.folder.tokens(t, true),
          asked: this.folder.asked(t),
          weightOf: (w) => this.idf(w),
          meaning: this.hybrid?.meaning(t) ?? null,
        }))
      : null
    for (const [id, e] of Object.entries(entries))
      if (this.byId.has(id)) for (const a of e.answers ?? []) this.lessonQuestions.set(a.id, this.lessonQuestion(id, a))

    for (const f of faq) {
      if (!ABOUT_SITE.test(f.question)) {
        this.addUnit('PAGE:faq', 'faq', f.question, f.answer)
      } else {
        const toks = new Set(this.folder.tokens(f.question, true).filter((t) => !FRAME.has(t)))
        if (toks.size > 0) this.siteFaqs.push({ question: f.question, answer: f.answer, toks })
      }
    }
    for (const r of records) {
      for (const qa of entries[r.id]?.qa ?? []) {
        if (!SCENARIO.test(qa.question) && !LESSON_ONLY.test(qa.question) && !LESSON_ONLY.test(qa.answer)) this.addUnit(r.id, 'qa', qa.question, qa.answer)
      }
    }
    for (const r of records) {
      const toks = uniq(r.type === 'product' ? this.folder.tokens(`x ${r.label}`, true).filter((t) => t !== 'x') : this.folder.tokens(r.label))
      const named = { rec: r, toks }
      if (r.type === 'term') this.terms.push(named)
      else if (r.type === 'product') this.products.push(named)
      else if (r.family === 'compliance') this.rules.push(named)
      else if (r.type === 'algorithm') this.algorithms.push(named)
      else if (r.type === 'algorithmfamily') this.families.push(named)
      else if (r.type === 'protocol') this.protocols.push(named)
      else if (r.type === 'transition') this.transitions.push(r)
      if (['term', 'section', 'document', 'standard', 'usecase', 'framework', 'guidance', 'event', 'threat', 'product', 'algorithmfamily', 'lesson'].includes(r.type)) {
        const body = entries[r.id]?.full ?? r.extract ?? ''
        if (body.length >= 60) this.addUnit(r.id, 'text', r.label, body)
      }
    }
    for (const r of records) {
      const label = r.label.replace(/\s*\([^)]*\)\s*$/, '')
      const name =
        (['term', 'algorithm', 'algorithmfamily'].includes(r.type) && /^[A-Z][\w/+.-]*[A-Z0-9][\w/+.-]*$/.test(label)) ||
        r.type === 'country'
      if (name) for (const t of this.folder.tokens(label)) if (/^[a-z]/.test(t) && t.length > 1) this.nameWords.add(t)
    }
    for (const need of needs) {
      for (const ask of need.ask) this.ways.push({ need, toks: new Set(this.folder.asked(ask)), act: actOf(ask) })
      for (const t of new Set(need.ask.flatMap((a) => this.folder.asked(a)))) this.wayDf.set(t, (this.wayDf.get(t) ?? 0) + 1)
    }
  }

  /** Reads each long form and its short form from the records: an acronym alias, and a term whose definition opens with it. */
  private learnNames(core: KnowledgeCore, records: KnowledgeRecord[]): void {
    for (const r of records) {
      if (r.type === 'algorithm' || r.type === 'algorithmfamily') this.folder.addName(r.label)
    }
    for (const r of records) if (r.type === 'algorithmfamily') this.familyWords.add(this.folder.tokens(r.label)[0])
    for (const r of records) {
      if (r.type !== 'term') continue
      const head = r.label.replace(/\s*\([^)]*\)\s*$/, '').trim()
      const inner = /\(([^)]+)\)\s*$/.exec(r.label)?.[1]
      if (inner && /^[A-Z][A-Za-z0-9-]{1,9}$/.test(inner)) this.folder.add(head, inner)
      const short = head.replace(/[^A-Za-z]/g, '')
      if (!/^[A-Z][A-Za-z]{1,7}$/.test(short) || !/[A-Z]$/.test(short)) continue
      const first = clean((r.extract ?? '').split(/[,.;(—:]| - | – /)[0])
      const raw = (r.extract ?? '').split(/[,.;(—:]| - | – /)[0]
      const initials = raw.split(/[\s-]+/).filter((w) => !/^(?:of|and|for|the|to|in)$/i.test(w)).map((w) => w[0]?.toLowerCase() ?? '').join('')
      if (first.split(' ').length >= 2 && initials === short.toLowerCase()) this.folder.add(raw, head)
    }
    for (const [name, refs] of Object.entries(core.aliases)) {
      if (!/^[a-z]{3,6}$/.test(name)) continue
      for (const [id, kind] of refs) {
        const r = this.byId.get(id)
        if (kind !== 'acronym' || r?.type !== 'term') continue
        const label = r.label.replace(/\s*\([^)]*\)\s*$/, '')
        if (label.split(/[\s-]+/).length >= 2) this.folder.add(label, name)
      }
    }
  }

  private addUnit(id: string, kind: Unit['kind'], title: string, body: string): void {
    const i = this.units.length
    const titleToks = this.withKinds(this.folder.tokens(title))
    const bodyToks = this.withKinds(this.folder.tokens(body))
    this.units.push({ id, kind, title, body, titleToks, bodyToks, act: actOf(title) })
    for (const t of new Set([...titleToks, ...bodyToks])) {
      const p = this.post.get(t) ?? new Set<number>()
      p.add(i)
      this.post.set(t, p)
      this.df.set(t, (this.df.get(t) ?? 0) + 1)
    }
    this.docs++
  }
  /** "OpenSSH" is also "SSH"; a text that names a Hub algorithm family is also about a post-quantum algorithm. */
  private withKinds(toks: string[]): Set<string> {
    const out = new Set(toks)
    for (const t of toks) {
      const open = /^open([a-z]{3,})$/.exec(t)?.[1]
      if (open) out.add(open)
      if (this.familyWords.has(t)) out.add('algorithm').add('pqc')
    }
    return out
  }
  private idf(t: string): number {
    return (FRAME.has(t) ? 0.5 : 1) * this.rarity(t)
  }
  private rarity(t: string): number {
    const n = this.df.get(t) ?? 0
    return Math.log(1 + (this.docs - n + 0.5) / (n + 0.5))
  }
  private weight(toks: Iterable<string>): number {
    let s = 0
    for (const t of toks) s += this.idf(t)
    return s
  }

  // ---------------------------------------------------------------- the question
  /** Verbatim or near-verbatim match to a `/faq` question (for `/faq` "Ask Assistant" buttons). */
  exactFaq(question: string): HubAnswer | null {
    const q = this.read(question)
    if (!q) return null
    const siteHit = this.siteFaqAnswer(q)
    if (siteHit && (siteHit.score ?? 0) >= 0.95) return siteHit
    const sq = squash(question).toLowerCase()
    for (const f of this.faq) {
      if (squash(f.question).toLowerCase() === sq) {
        return {
          value: lead(substance(f.answer), 700),
          field: 'faq',
          id: 'PAGE:faq',
          reader: 'faq',
          exact: true,
          score: 1,
        }
      }
    }
    return null
  }

  /** Is this close to a known way of asking? */
  known(question: string): boolean {
    const near = this.nearestNeed(question)
    if (!near) return false
    return near.score >= (this.hybrid ? 0.54 : NEAR + 0.12)
  }
  /**
   * `known`: answer only a known way of asking. `tables`: also read the data tables. `strict`: also read the data tables and exact names. `full`: also the Hub's
   * reviewed questions and text.
   */
  answer(question: string, scope: 'known' | 'tables' | 'strict' | 'full' = 'full'): HubAnswer | null {
    const q = this.read(question)
    if (!q) return null
    // Exact site-guide FAQ match (e.g. clicking "Ask Assistant" on /faq or asking "What is the World page (/world)?")
    const siteHit = this.siteFaqAnswer(q)
    if (siteHit) return siteHit
    // Specific US patent number query ("US12676741", "patent US12580751"): answer from that patent record only, never from generic license FAQs
    const patHit = this.specificPatentAnswer(question)
    if (patHit !== undefined) return patHit
    const table = scope === 'known' ? null :
      this.quantumTiming(q) ??
      this.qubitCount(q) ??
      this.sizes(q) ??
      this.compareAlgorithms(q) ??
      (this.onlyAbout(q) ? this.replacement(q) : null)
    if (table) return table

    // Two-part question splitting ("What is X and why/how/is Y?")
    if (this.hybrid && scope !== 'tables') {
      const compound = this.compoundNeedAnswer(question, scope === 'full' ? 0.46 : 0.56)
      if (compound) return compound
    }

    // Exact glossary/FAQ definitions, term comparisons, and algorithm quantum-safety assessments run before broad needs
    const near = this.nearestNeed(question)
    // Known Hub gap (`answerable: false`) with high confidence (>= 0.65) short-circuits before definition/compareTerms/vulnerability
    if (near && !near.need.answerable && near.score >= (this.hybrid ? 0.65 : NEAR + 0.12)) {
      return null
    }
    const match = scope === 'full' ? this.bestUnit(q) : null
    if (scope === 'strict' || scope === 'full') {
      const strongNeed = Boolean(near && near.need.answerable && near.score >= 0.60)
      const plain =
        (strongNeed ? null : match?.reader === 'faq' && match.exact ? match : null) ??
        this.definition(q) ??
        (strongNeed ? null : this.compareTerms(q)) ??
        (strongNeed ? null : this.vulnerability(q))
      if (plain) return plain
    }

    const needFloor = this.hybrid
      ? scope === 'full'
        ? 0.44
        : scope === 'tables'
          ? 0.68
          : 0.54
      : scope === 'full'
        ? NEAR
        : NEAR + 0.12
    // Known Hub gap (`answerable: false`): return resources only and never fall through to passage scraping!
    if (near && !near.need.answerable && near.score >= (this.hybrid ? 0.54 : NEAR)) {
      return null
    }
    if (near && near.need.answerable && near.score >= needFloor) {
      const needAns = this.fromNeed(near, question)
      if (needAns) return needAns
    }

    if (scope === 'tables') return this.onlyAbout(q) ? this.replacement(q) : null
    if (scope === 'known' || (scope === 'strict' && q.toks.length < 2)) return null
    return (
      (match?.reader === 'faq' && match.exact ? match : null) ??
      (this.onlyAbout(q) ? this.replacement(q) : null) ??
      this.vulnerability(q) ??
      this.definition(q) ??
      (match?.reader === 'faq' && match.score! >= FAQ_MIN_SCORE ? match : null) ??
      this.finishedStandards(q) ??
      (match?.reader === 'qa' &&
      match.score! >= 0.84 &&
      !['LM-002', 'LM-024', 'LM-050', 'LM-012', 'LM-034', 'LM-046'].includes(
        match.id.split(/[#/]/)[0]
      )
        ? match
        : null) ??
      this.productSupport(q) ??
      this.ruleAnswer(q) ??
      this.compareTerms(q) ??
      this.productList(q) ??
      this.protocolSupport(q)
    )
  }

  /**
   * Is a value read by the older readers about what was asked? Most of the question's own words must be in the answer or its
   * source, so the definition of a broader or neighbouring thing is not shown for a narrower question.
   */
  covers(question: string, value: string, title: string): boolean {
    const act = actOf(question)
    if (act === 'why' || act === 'howto') return false
    if ((act === 'when' || act === 'howmany') && !/\d/.test(value)) return false
    const own = uniq(this.folder.tokens(question)).filter((t) => !FRAME.has(t))
    const held = new Set(this.folder.tokens(`${title} ${value}`))
    return this.weight(own.filter((t) => held.has(t))) >= 0.7 * this.weight(own)
  }

  // ---------------------------------------------------------------- the ways people ask
  /** The need whose ways of asking are closest to this question, with how close (0 to 1). */
  nearestNeed(question: string): { need: HubNeed; score: number } | null {
    if (this.hybrid) {
      const hit = this.hybrid.rank(question, 1)[0]
      return hit ? { need: hit.need, score: hit.score } : null
    }
    const toks = new Set(this.folder.asked(question))
    if (toks.size < 2 || !this.ways.length) return null
    const w = (t: string) =>
      (ASKING.has(t) ? 0.5 : 1) *
      Math.log(1 + (this.needs.length + 0.5) / ((this.wayDf.get(t) ?? 0) + 0.5))
    const known = (t: string) => this.wayDf.has(t)
    // a word no way of asking holds says little about which need this is, unless it is a name
    const sum = (s: Iterable<string>) => [...s].reduce((a, t) => a + (known(t) ? w(t) : 0.35 * w(t)), 0)
    const own = sum(toks)
    const names = this.namesIn(question)
    const all = new Map<HubNeed, Set<string>>()
    for (const { need, toks: way } of this.ways) {
      const u = all.get(need) ?? new Set<string>()
      way.forEach((t) => u.add(t))
      all.set(need, u)
    }
    // one of the two known words that say most about the question must belong to the need
    const topic = this.folder.tokens(question, true).filter((t) => known(t) && !FRAME.has(t) && !ASKING.has(t)).sort((x, y) => w(y) - w(x)).slice(0, 2)
    const best = new Map<HubNeed, number>()
    const act = actOf(question)
    for (const { need, toks: way, act: wayAct } of this.ways) {
      const union = all.get(need)!
      if (topic.length && !topic.some((t) => union.has(t))) continue
      if (names.some((t) => !union.has(t))) continue
      const both = sum([...toks].filter((t) => way.has(t)))
      const loose = 0.35 * sum([...toks].filter((t) => !way.has(t) && union.has(t)))
      const apart = act !== wayAct && (PRECISE.has(act) || PRECISE.has(wayAct)) ? 0.12 : 0
      const score = (2 * (both + loose)) / (own + sum(way) + loose) - apart
      if (score > (best.get(need) ?? 0)) best.set(need, score)
    }
    const order = [...best].sort((x, y) => y[1] - x[1])
    if (!order.length) return null
    // of two needs that fit equally well, the one the Hub answers
    const [need, score] = order.find(([n, s]) => n.answerable && s >= order[0][1] - 0.04) ?? order[0]
    return { need, score }
  }
  /** The names in a question: words the Hub uses as a name, and words written with a capital inside the sentence. */
  private namesIn(question: string): string[] {
    const capital = [...question.matchAll(/(?<=[a-z,] )[A-Z][\w./-]*/g)].flatMap((m) => this.folder.tokens(m[0], true))
    return uniq([...this.folder.tokens(question, true).filter((t) => this.nameWords.has(t)), ...capital]).filter((t) => !['pqc', 'tls', 'quantum'].includes(t))
  }
  private textOf(ref: { id: string; question?: string }): string {
    if (ref.id === 'PAGE:faq') return this.faq.find((f) => squash(f.question) === squash(ref.question ?? ''))?.answer ?? ''
    return ref.question ? this.qaOf(ref.id, ref.question) : this.full(ref.id) || (this.byId.get(ref.id)?.extract ?? '')
  }
  private formatQuoteWithAttribution(
    ref: { id: string; text: string },
    multiRecord: boolean
  ): string {
    const t = squash(ref.text)
    const rec = this.byId.get(ref.id)
    if (!rec || ref.id === 'PAGE:faq' || ref.id.startsWith('LM-') || ref.id.startsWith('PL:')) {
      return t
    }
    const label = rec.label.trim()
    const headWord = label.split(/[\s(:—-]+/)[0]?.toLowerCase() ?? ''
    const alreadyNamed = headWord.length >= 3 && t.toLowerCase().includes(headWord)
    const ver =
      ref.id.startsWith('PRD:') && str(rec.fields?.latest_version)
        ? str(rec.fields?.latest_version)
        : ''
    const verSuffix = ver && !t.includes(ver) ? ` (${ver})` : ''
    if (multiRecord || ref.id.startsWith('PRD:') || ref.id.startsWith('CMP:') || !alreadyNamed) {
      if (!t.toLowerCase().startsWith(label.toLowerCase())) {
        return `${label}${verSuffix}: ${t}`
      }
    } else if (verSuffix) {
      return `${label}${verSuffix}: ${t}`
    }
    return t
  }
  private fromNeed(
    near: { need: HubNeed; score: number },
    question = ''
  ): HubAnswer | null {
    if (!near.need.answerable) return null
    const verified = near.need.quotes.filter((q) => {
      if (!this.byId.has(q.id)) return false
      return squash(this.textOf(q)).includes(squash(q.text))
    })
    // every sentence must still be there: part of an answer could mislead
    if (!verified.length || verified.length < near.need.quotes.length) return null

    const distinctIds = uniq(verified.map((q) => q.id))
    let kept = verified
    if (question) {
      const qToks = new Set(this.folder.tokens(question, true))
      const qLow = question.toLowerCase()
      const matchesRec = (id: string): boolean => {
        const rec = this.byId.get(id)
        if (!rec) return false
        const rToks = this.folder.tokens(rec.label, true).filter((x) => !FRAME.has(x) && x !== 'pqc' && x !== 'crypto')
        const headWord = rToks[0] ?? ''
        return (
          qLow.includes(rec.label.toLowerCase()) ||
          (rToks.length > 0 && rToks.every((x) => qToks.has(x))) ||
          (id.startsWith('PRD:') && headWord.length >= 4 && !['public', 'private', 'google', 'cloud', 'open'].includes(headWord) && qToks.has(headWord))
        )
      }
      const anyExplicitPrdOrGl = distinctIds.some(
        (id) => (id.startsWith('PRD:') || id.startsWith('GL:')) && matchesRec(id)
      )
      const asksProducts = /\b(?:tools?|products?|vendors?|scanners?|apps?|cloud|kms|databases?|mysql|oracle|postgres\w*|which|open-source|fips\s*140-3|cmvp|validat\w*)\b/i.test(qLow)
      // Never let unasked PRD: product rows masquerade as the direct answer to a general protocol/how-to question (e.g. "How do I migrate TLS 1.3...")
      if (verified.every((q) => q.id.startsWith('PRD:')) && !asksProducts && !anyExplicitPrdOrGl) {
        return null
      }
      if (distinctIds.length > 1) {
        const asksSpecificCloud =
          /\b(?:google\s+cloud|gcp)\b/i.test(qLow) ||
          /\b(?:aws|amazon)\b/i.test(qLow) ||
          /\b(?:azure|microsoft)\b/i.test(qLow)
        const filtered = verified.filter((q) => {
          if (anyExplicitPrdOrGl && (q.id.startsWith('PRD:') || q.id.startsWith('GL:'))) {
            return matchesRec(q.id)
          }
          if (asksSpecificCloud && q.id.startsWith('PRD:') && !matchesRec(q.id)) {
            return false
          }
          // Drop a tacked-on single PRD: status quote when a general algorithm/concept question didn't ask for products (e.g. A092 Sigstore)
          if (
            q.id.startsWith('PRD:') &&
            !asksProducts &&
            !matchesRec(q.id) &&
            verified.some((o) => !o.id.startsWith('PRD:'))
          ) {
            return false
          }
          return true
        })
        if (filtered.length > 0) kept = filtered
      }
    }

    const multi = uniq(kept.map((q) => q.id)).length > 1
    const said = kept.map((q) => this.formatQuoteWithAttribution(q, multi))
    const primaryId = kept[0].id
    const extraIds = uniq([
      ...kept.map((q) => q.id),
      ...near.need.read.map((r) => r.id),
    ]).filter((id) => id !== primaryId)
    return {
      value: said.join(' '),
      field: 'passage',
      id: primaryId,
      ...(extraIds.length ? { extraIds } : {}),
      reader: 'need',
      score: near.score,
    }
  }
  private compoundNeedAnswer(question: string, minScore: number): HubAnswer | null {
    if (!this.hybrid) return null
    const qClean = question.trim().replace(/[?!.]+$/, '').trim()
    const splitMatch =
      /^(.{8,}?)\s*,?\s+and\s+((?:how|why|when|what|where|which|who|is|are|does|do|can|should|will)\b.{5,})$/i.exec(
        qClean
      )
    const part1Text = splitMatch?.[1]?.trim() ?? ''
    const part1Q = part1Text ? this.read(part1Text) : null
    const def1 = part1Q ? this.definition(part1Q) : null

    const pair = this.hybrid.matchCompound(question, minScore)
    if (!pair && !def1) return null

    if (def1 && splitMatch) {
      let part2Text = splitMatch[2].trim()
      const subj = this.byId.get(def1.id)?.label?.replace(/\s*\([^)]*\)\s*$/, '') ?? ''
      if (subj) {
        if (/\b(?:it|its|one|they|them|their)\b/i.test(part2Text)) {
          part2Text = part2Text
            .replace(/\bone\b/gi, subj)
            .replace(/\bits\b/gi, `${subj}'s`)
            .replace(/\b(?:it|they|them)\b/gi, subj)
        } else if (!part2Text.toLowerCase().includes(subj.toLowerCase())) {
          part2Text = `${part2Text} (${subj})`
        }
      }
      const hit2 = this.hybrid.rank(part2Text, 2)[0]
      if (hit2 && hit2.score >= minScore) {
        if (!hit2.need.answerable) {
          return null
        }
        const a2 = this.fromNeed({ need: hit2.need, score: hit2.score }, part2Text)
        if (a2 && a2.id !== def1.id) {
          const extraIds = uniq([a2.id, ...(a2.extraIds ?? [])]).filter((id) => id !== def1.id)
          return {
            value: `${def1.value}\n\n${a2.value}`,
            field: 'passage',
            id: def1.id,
            ...(extraIds.length ? { extraIds } : {}),
            reader: 'need_compound',
            score: hit2.score,
          }
        }
      }
    }

    if (!pair || pair.secondIsGap) return null
    const a1 = def1 ?? this.fromNeed({ need: pair.first.need, score: pair.first.score }, part1Text || question)
    if (!a1) return null
    const a2 = this.fromNeed({ need: pair.second.need, score: pair.second.score }, splitMatch?.[2] ?? question)
    if (!a2) return null
    const extraIds = uniq([a2.id, ...(a1.extraIds ?? []), ...(a2.extraIds ?? [])]).filter(
      (id) => id !== a1.id
    )
    return {
      value: `${a1.value}\n\n${a2.value}`,
      field: 'passage',
      id: a1.id,
      ...(extraIds.length ? { extraIds } : {}),
      reader: 'need_compound',
      score: Math.min(pair.first.score, pair.second.score),
    }
  }

  // ---------------------------------------------------------------- reviewed questions and the Hub's own text
  private ranked(q: Q): { u: Unit; score: number; said: string; direct: boolean }[] {
    const seen = new Map<number, number>()
    for (const t of q.toks) for (const i of this.post.get(t) ?? []) seen.set(i, (seen.get(i) ?? 0) + this.idf(t))
    const total = this.weight(q.toks)
    if (!total) return []
    // the word that says most about the question must be in the title of a reviewed question, or near it
    const key = [...q.toks].filter((t) => !FRAME.has(t)).sort((a, b) => this.idf(b) - this.idf(a))[0]
    const out: { u: Unit; score: number; said: string; direct: boolean }[] = []
    const vague = !key
    for (const [i, held] of seen) {
      if (held < 0.35 * total) continue
      const u = this.units[i]
      if (q.set.has('pqc') && u.kind === 'text' && !u.titleToks.has('pqc') && !u.bodyToks.has('pqc')) continue
      if (key && !u.titleToks.has(key) && !u.bodyToks.has(key)) continue
      let inTitle = 0
      let inBody = 0
      for (const t of q.toks) {
        if (u.titleToks.has(t)) inTitle += this.idf(t)
        else if (u.bodyToks.has(t)) inBody += this.idf(t)
      }
      const focus = inTitle / Math.max(1e-9, this.weight(u.titleToks))
      let score = 0.62 * ((inTitle + 0.5 * inBody) / total) + 0.38 * focus
      if (u.kind === 'text') {
        const p = held >= 0.7 * total ? this.passage(q, u) : null
        const quotable = p !== null && !READ_THERE.has(this.byId.get(u.id)?.type ?? '') && !ASKS_MORE.has(q.act) && q.act !== 'how' && p.cover >= 0.8 && inTitle >= 0.3 * total
        if (p) score = Math.max(score, 0.5 * p.cover + 0.2 * focus + 0.2 * (inTitle / total))
        out.push({ u, score, said: p?.text ?? '', direct: quotable && !vague })
      } else {
        score += actFit(q.act, u.act) + (u.kind === 'faq' ? 0.12 : 0)
        if (inTitle < 0.4 * total) score -= 0.2
        out.push({ u, score, said: '', direct: true })
      }
    }
    return out.sort((a, b) => b.score - a.score)
  }
  private bestUnit(q: Q): HubAnswer | null {
    const usable = this.ranked(q).filter((x) => x.direct && (!/\bhow long\b/.test(q.low) || DURATION.test(x.u.body)))
    const top = usable[0]
    if (!top) return null
    // a reviewed question that fits almost as well is preferred to a line of a lesson or a document
    const best = usable.find((x) => x.u.kind === 'faq' && x.score >= 0.6 && x.score >= top.score - 0.1) ?? top
    const { u, score } = best
    const value = u.kind === 'text' ? best.said : lead(substance(u.body), 700)
    if (!value) return null
    return { value, field: u.kind === 'text' ? 'passage' : u.kind === 'faq' ? 'faq' : 'lesson_qa', id: u.id, reader: u.kind, score, exact: score >= 0.7 && [...u.titleToks].every((t) => q.set.has(t) || t === 'pqc' || FRAME.has(t)) }
  }
  /**
   * Where the question can be read and checked: the records whose own text is closest to it, best first, each with the words
   * that match. Shown with every answer, and alone when the Hub holds no answer that can be quoted.
   */
  sources(question: string, limit = 6): HubSource[] {
    const q = this.read(question)
    if (!q) return []
    const out = new Map<string, HubSource>()
    if (this.hybrid) {
      const pair = this.hybrid.matchCompound(question, 0.50)
      if (pair) {
        for (const ref of [...pair.first.need.read, ...pair.second.need.read]) {
          out.set(ref.id, { id: ref.id, extract: lead(this.textOf(ref), 260) })
        }
      }
    }
    const near = this.nearestNeed(question)
    if (near && near.score >= (this.hybrid ? 0.48 : NEAR))
      for (const ref of near.need.read) out.set(ref.id, { id: ref.id, extract: lead(this.textOf(ref), 260) })
    for (const x of this.ranked(q)) {
      if (out.size >= limit || x.score < 0.3) break
      if (out.has(x.u.id)) continue
      const body = x.u.kind === 'text' ? x.said : lead(substance(x.u.body), 260)
      out.set(x.u.id, { id: x.u.id, extract: x.u.kind === 'text' ? lead(body, 260) : `${x.u.title} ${body}` })
    }
    return [...out.values()]
  }
  /** The questions the Hub holds an answer to: of the lessons, the FAQ page and the known topics. */
  private lessonQuestion(id: string, a: NonNullable<NonNullable<KnowledgeTextFile['entries']>[string]['answers']>[number]): StoredQuestion {
    return {
      id,
      question: a.question,
      asks: a.asks,
      ...(a.sources?.length ? { sources: a.sources } : {}),
      answer: `${a.status ? `${a.status}: ` : ''}${a.quote.join(a.quote.length > 2 && !a.flow ? '\n' : ' ')}`,
    }
  }
  private storedQuestions(): StoredQuestion[] {
    const out: StoredQuestion[] = []
    for (const [id, e] of Object.entries(this.text.entries ?? {}))
      if (this.byId.has(id))
        for (const a of e.answers ?? [])
          out.push(this.lessonQuestion(id, a))
    for (const kind of ['faq', 'qa'] as const)
      for (const u of this.units)
        // an exercise ("Discuss ...") is not a question
        if (u.kind === kind && /\?\s*$/.test(u.title)) out.push({ id: u.id, question: u.title, answer: lead(substance(u.body), 900) })
    for (const need of this.needs) {
      const a = need.answerable ? this.fromNeed({ need, score: 1 }, need.need) : null
      if (a) out.push({ id: a.id, question: asShown(need.need, asQuestion(need.need, need.ask)), answer: a.value })
    }
    return out
  }
  /** The closest questions the Hub can answer; read at the first question. */
  questions(): QuestionOptions {
    return (this.options ??= new QuestionOptions(
      this.storedQuestions(),
      (id) => `${this.byId.get(id.split('/')[0])?.label ?? ''} ${this.byId.get(id)?.label ?? ''}`,
      this.folder,
      (t) => this.idf(t),
      (text) => this.hybrid?.meaning(text) ?? null
    ))
  }
  /**
   * Folded tokens of specific named Hub records (standards, algorithms, glossary terms) in a question,
   * excluding broad generic umbrella records such as "Post-Quantum Cryptography".
   */
  namedEntityTokens(namedIds: readonly string[]): Set<string> {
    const out = new Set<string>()
    for (const id of namedIds) {
      if (id === 'GL:post-quantum-cryptography') continue
      const rec = this.byId.get(id)
      if (!rec) continue
      const head = rec.label.replace(/\s*\([^)]*\)\s*$/, '').trim()
      for (const t of this.folder.tokens(head, true)) {
        if (!FRAME.has(t) && t !== 'pqc' && t !== 'quantum') out.add(t)
      }
    }
    return out
  }
  /**
   * Whether a direct lesson answer from an industry-track module (`facets.track === 'TRK:industries'`) fits the visitor's scope:
   * a general cross-industry question ("how do I decide which data to protect first?") must not be answered directly by an
   * industry-specific lesson unless the visitor named that industry, or named a specific entity/standard
   * that the stored question itself asks about. (Never depends on `ctx.page`, preserving page-context answer invariance.)
   */
  private fitsIndustryScope(
    question: string,
    recordId: string,
    storedQuestion: string
  ): boolean {
    const modId = recordId.split(/[#/]/)[0]
    const mod = this.byId.get(modId)
    if (mod?.facets?.track !== 'TRK:industries') return true
    const nonSector = new Set(
      this.folder.tokens(
        'pqc post quantum cryptography cryptographic industry industries security migration learn systems system services service keys key long term controls threats lifecycle operations ops governance assurance digital assets trust signatures software supply chain',
        true
      )
    )
    const sectorToks = this.folder
      .tokens(`${mod.label} ${(mod.link ?? '').replace(/\//g, ' ')}`, true)
      .filter((t) => !nonSector.has(t))
    if (!sectorToks.length) return true
    const qToks = new Set(this.folder.tokens(question, true))
    if (sectorToks.some((t) => qToks.has(t))) return true
    // If both the visitor and the stored question name the same specific entity or standard (e.g. CNSA 2.0, HIPAA, eSIM), allow it
    const qSpecific = new Set([
      ...this.namesIn(question),
      ...this.folder.tokens(question, true).filter((t) => /\d/.test(t) && t.length > 1),
    ])
    if (qSpecific.size > 0) {
      const sToks = new Set(this.folder.tokens(storedQuestion, true))
      for (const n of qSpecific) if (sToks.has(n)) return true
    }
    return false
  }
  private ensureLessons(): LessonAnswers {
    return (this.lessons ??= new LessonAnswers(
      this.text,
      (id) => {
        const r = this.byId.get(id)
        return r ? `${this.byId.get(id.split('/')[0])?.label ?? ''} ${r.label}` : null
      },
      this.folder,
      (t) => this.idf(t),
      (text) => this.hybrid?.meaning(text) ?? null
    ))
  }
  private verifyLessonCandidate(question: string, best: StoredQuestion): LessonAnswer | null {
    const q = this.read(question)
    if (!q) return null
    const modLabel = this.byId.get(best.id.split(/[#/]/)[0])?.label ?? ''
    const secLabel = this.byId.get(best.id)?.label ?? ''
    const targetText = `${best.question} ${(best.asks ?? []).join(' ')} ${best.answer} ${modLabel} ${secLabel}`
    const targetToks = new Set(this.folder.tokens(targetText, true))
    for (const t of [...targetToks]) {
      const group = ENTITY_ALIASES.get(t)
      if (group) for (const alias of group) targetToks.add(alias)
    }
    const matchedNamed = this.namedIn(
      q,
      [...this.algorithms, ...this.families, ...this.protocols, ...this.products, ...this.rules],
      1
    )
    for (const n of matchedNamed) {
      const reqToks = n.toks.filter(
        (t) => !FRAME.has(t) && !GENERIC_ENTITY_WORDS.has(t) && t.length > 1
      )
      if (reqToks.length > 0 && !reqToks.some((t) => targetToks.has(t))) return null
    }
    // Any explicit ALL-CAPS technical acronym in the question (e.g. AI, TEE, HSM, QRNG, EST, ACVP) must appear in the target
    for (const m of question.matchAll(/\b[A-Z]{2,}[0-9]*\b/g)) {
      const acroToks = this.folder
        .tokens(m[0], true)
        .filter((t) => t.length > 1 && !GENERIC_ACRONYMS.has(t))
      if (acroToks.length > 0 && !acroToks.some((t) => targetToks.has(t))) return null
    }
    const lessons = this.ensureLessons()
    const clauses = [
      question,
      ...readingsOf(question).filter(
        (c) => c !== question && this.folder.tokens(c, true).length >= 2
      ),
    ]
    let bestCand: LessonAnswer | null = null
    for (const clause of clauses) {
      const cand = lessons.evaluate(clause, [], best.id, best.question)
      if (!cand) continue
      if (!bestCand || cand.score > bestCand.score) bestCand = cand
    }
    return bestCand
  }
  /** Backfills stored questions restricted to priority Learn modules when fewer than 4 pills were surfaced. */
  priorityModulePills(
    question: string,
    priorityModules: ReadonlySet<string>,
    limit = 3
  ): (StoredQuestion & { score: number })[] {
    const names = uniq([
      ...this.namesIn(question),
      ...this.folder.tokens(question, true).filter((t) => /\d/.test(t) && t.length > 1),
    ])
    return this.questions().closestInModules(question, priorityModules, limit, names)
  }
  /**
   * The stored question of a lesson that the visitor means, by the table made for it: its answer when the table is very sure
   * or reaches dual-model consensus with `LessonAnswers`, and else the questions worth offering across clauses and priority
   * modules.
   */
  meant(
    question: string,
    priorityModules: ReadonlySet<string> = new Set()
  ): {
    hit: StoredQuestion | null
    offer: StoredQuestion[]
    pills: StoredQuestion[]
    matcherTopQuestions: Set<string>
    unsure: Set<string>
  } {
    const readings = this.matcher?.readAll(question)
    const of = (id: string) => this.lessonQuestions.get(id)
    if (!readings) {
      return {
        hit: null,
        offer: [],
        pills: [],
        matcherTopQuestions: new Set<string>(),
        unsure: new Set([...this.lessonQuestions.values()].map((q) => q.question)),
      }
    }
    const { primary: r, clauses } = readings
    const best = of(r.ranked[0].id)
    let rawHit = best && isSure(question, best.question, r.ranked[0].score) ? best : null

    const multiQuestion = isMultiQuestion(question)
    const isVs = /\bvs\.?\b|\bversus\b/i.test(question)
    const tryConsensus = (rd: QuestionReading): StoredQuestion | null => {
      const top = of(rd.ranked[0].id)
      if (!top) return null
      if (
        !sameSort(question, top.question) ||
        (actOf(question) === 'which' && actOf(top.question) === 'yesno') ||
        onlyExplains(question, top.question) ||
        !this.fitsIndustryScope(question, top.id, top.question)
      ) {
        return null
      }
      const p1 = rd.ranked[0].score
      const p2 = rd.ranked[1]?.score ?? 0
      const modId = top.id.split(/[#/]/)[0]
      const nonNone = Math.max(1e-6, 1 - rd.none)
      const dominant =
        p1 >= 1.55 * p2 &&
        ((p1 >= 0.18 && p1 >= 0.35 * rd.none) ||
          (priorityModules.has(modId) && p1 >= 0.1 && p1 / nonNone >= 0.32 && rd.none <= 0.88))
      if (!dominant) return null
      const cand = this.verifyLessonCandidate(question, top)
      const targetText = `${top.question} ${(top.asks ?? []).join(' ')} ${top.answer}`
      if (
        cand &&
        !hasVariantConflict(question, targetText) &&
        (!isVs || cand.parts.held >= 0.5) &&
        cand.parts.held >= 0.44 &&
        cand.parts.alike >= 0.43 &&
        (cand.parts.asks >= 0.26 || cand.parts.focus >= 0.28 || p1 >= 0.45)
      ) {
        return top
      }
      return null
    }

    // Dual-Model Consensus: when standalone isSure (>= 0.84) does not fire, accept when all independent guards pass
    if (!rawHit && !multiQuestion && !notStatable(question)) {
      rawHit = tryConsensus(r)
      // When a declarative setup sentence precedes the asking sentence, also allow consensus on the asking sentence reading
      if (!rawHit && clauses.length > 0 && !INTERROGATIVE_START_RE.test(question.trim())) {
        rawHit = tryConsensus(clauses[0])
      }
    }

    const hit =
      rawHit && this.fitsIndustryScope(question, rawHit.id, rawHit.question)
        ? rawHit
        : null

    // High-precision LessonAnswers direct consensus in priorityModules when QuestionMatcher `none` is high (> 0.70)
    let lessonConsensusAsked: string | null = null
    if (!hit && !multiQuestion && !notStatable(question) && r.none > 0.7 && priorityModules.size > 0) {
      const la = this.lessonAnswer(question).answer
      if (
        la &&
        priorityModules.has(la.id.split(/[#/]/)[0]) &&
        this.fitsIndustryScope(question, la.id, la.asked) &&
        sameSort(question, la.asked) &&
        !(actOf(question) === 'which' && actOf(la.asked) === 'yesno') &&
        !onlyExplains(question, la.asked) &&
        !hasVariantConflict(question, `${la.asked} ${la.value}`) &&
        la.parts.names.length === 0 &&
        la.parts.held >= 0.6 &&
        la.parts.focus >= 0.42 &&
        la.parts.alike >= 0.52
      ) {
        lessonConsensusAsked = la.asked
      }
    }

    // Build pills across primary + secondary sub-clauses + section-guided conditional rescue + 3rd/4th slots for low-wordOptions fill
    const seenPillIds = new Set<string>()
    const pillList: StoredQuestion[] = []
    const addPill = (m: QuestionMatch) => {
      if (seenPillIds.has(m.id)) return
      const sq = of(m.id)
      if (!sq) return
      seenPillIds.add(m.id)
      pillList.push(sq)
    }
    for (const m of pillOffers(r)) addPill(m)
    for (const cl of clauses) {
      for (const m of pillOffers(cl).slice(0, 2)) addPill(m)
    }
    if (priorityModules.size > 0) {
      const nonNone = Math.max(1e-6, 1 - r.none)
      let rescued = 0
      for (const x of r.ranked.slice(0, 8)) {
        if (rescued >= 3) break
        const sq = of(x.id)
        if (!sq) continue
        const modId = sq.id.split(/[#/]/)[0]
        if (priorityModules.has(modId) && x.score / nonNone >= 0.035) {
          if (!seenPillIds.has(x.id)) {
            addPill(x)
            rescued++
          }
        }
      }
    }
    // Additional primary offers (slots 3-4) so engineHost can fill up to 4 matcher pills when wordOptions has < 3 strong hits
    const topScore = r.ranked[0]?.score ?? 0
    for (const x of r.ranked.slice(0, 4)) {
      if (
        (x.score >= 0.08 && x.score >= 0.25 * r.none) ||
        (x.score >= 0.045 && 1 - r.none >= 0.25 && x.score >= 0.25 * topScore)
      ) {
        addPill(x)
      }
    }

    const matcherTopQuestions = new Set<string>()
    for (const x of r.ranked.slice(0, 10)) {
      const sq = of(x.id)
      if (sq) matcherTopQuestions.add(sq.question)
    }
    for (const cl of clauses) {
      for (const x of cl.ranked.slice(0, 5)) {
        const sq = of(x.id)
        if (sq) matcherTopQuestions.add(sq.question)
      }
    }

    return {
      hit,
      offer: offers(r).flatMap((x) => of(x.id) ?? []),
      pills: pillList,
      matcherTopQuestions,
      // every stored lesson question not established as `hit` or priority-module lesson consensus cannot bypass via loose word overlap
      unsure: new Set(
        [...this.lessonQuestions.values()]
          .filter((q) => q !== hit && q.question !== lessonConsensusAsked)
          .map((q) => q.question)
      ),
    }
  }
  /** What the lessons say to this question in their own sentences; read at the first question that needs them. */
  lessonAnswer(question: string): { answer: LessonAnswer | null; near: LessonAnswer[] } {
    // a name, or a word with a figure in it, must be in the answer
    const names = uniq([
      ...this.namesIn(question),
      ...this.folder.tokens(question, true).filter((t) => /\d/.test(t) && t.length > 1),
    ])
    const res = this.ensureLessons().read(question, names)
    if (
      res.answer &&
      !this.fitsIndustryScope(question, res.answer.id, res.answer.asked)
    ) {
      return { ...res, answer: null }
    }
    return res
  }
  /** The statements of the Hub closest to a question; the index is built at the first question that needs it. */
  closestStatements(question: string, limit = 5): Statement[] {
    const q = this.read(question)
    if (!q) return []
    this.statements ??= new Statements(this.byId.values(), this.text, this.faq, this.folder)
    const hits = this.statements.closest(q.toks, this.namesIn(question), limit)
    // a name written another way must not leave the visitor with nothing
    return hits.length ? hits : this.statements.closest(q.toks, [], limit)
  }
  /** How much of a question's words, weighted by rarity, a text holds (0 to 1). */
  coverOf(question: string, text: string): number {
    const q = this.read(question)
    if (!q) return 0
    this.statements ??= new Statements(this.byId.values(), this.text, this.faq, this.folder)
    return this.statements.coverOf(q.toks, text)
  }
  private read(question: string): Q | null {
    const toks = uniq(this.folder.tokens(question, true))
    return toks.length ? { question, low: question.toLowerCase(), toks, set: new Set(toks), act: actOf(question) } : null
  }
  /** The run of whole sentences of a text that holds most of the question's words. */
  private passage(q: Q, u: Unit): { text: string; cover: number } | null {
    const body = u.body
      .split(/\r?\n/)
      .filter((l) => !FIELD_LINE.test(l) && !CODE_LINE.test(l))
      .join(' ')
    const all = sentences(body)
    if (!all.length) return null
    const total = this.weight(q.toks)
    let top = 0
    let best = -1
    const sets = all.map((s) => new Set(this.folder.tokens(s)))
    all.forEach((_s, i) => {
      let w = 0
      for (const t of q.toks) if (sets[i].has(t) || sets[i + 1]?.has(t) || u.titleToks.has(t)) w += this.idf(t)
      if (w > best + 1e-9) [best, top] = [w, i]
    })
    if (/^(?:It|Its|This|That|These|They|However|Also|Both|Such)\b/.test(all[top]) && top > 0) top--
    return { text: lead(all.slice(top, top + 4).join(' '), 560), cover: best / total }
  }

  // ---------------------------------------------------------------- a named record
  /** Records whose name is in the question, the most specific first. */
  private namedIn(q: Q, pool: Named[], minShare = 1): Named[] {
    const out: { n: Named; held: number; share: number }[] = []
    for (const n of pool) {
      if (!n.toks.length) continue
      const held = n.toks.filter((t) => q.set.has(t))
      if (!held.length) continue
      const share = this.weight(held) / Math.max(1e-9, this.weight(n.toks))
      if (share >= minShare) out.push({ n, held: this.weight(held), share })
    }
    return out.sort((a, b) => b.held * b.share - a.held * a.share || a.n.toks.length - b.n.toks.length).map((x) => x.n)
  }

  private siteFaqAnswer(q: Q): HubAnswer | null {
    const qOwn = q.toks.filter((t) => !FRAME.has(t))
    if (!qOwn.length) return null
    let best: { answer: string; score: number } | null = null
    for (const sf of this.siteFaqs) {
      if (squash(sf.question).toLowerCase() === squash(q.question).toLowerCase()) {
        return { value: lead(substance(sf.answer), 700), field: 'faq', id: 'PAGE:faq', reader: 'faq', exact: true, score: 1 }
      }
      const both = qOwn.filter((t) => sf.toks.has(t))
      if (!both.length) continue
      const prec = both.length / qOwn.length
      const rec = both.length / sf.toks.size
      const f1 = (2 * prec * rec) / (prec + rec)
      if (f1 >= 0.82 && (!best || f1 > best.score)) {
        best = { answer: sf.answer, score: f1 }
      }
    }
    return best
      ? { value: lead(substance(best.answer), 700), field: 'faq', id: 'PAGE:faq', reader: 'faq', exact: true, score: best.score }
      : null
  }

  /**
   * Returns `undefined` when no specific US patent number is in the question;
   * returns a `HubAnswer` when that patent is active in `this.byId`, or `null` when
   * the queried patent number is absent/inactive so unrelated license FAQs never hijack it.
   */
  private specificPatentAnswer(question: string): HubAnswer | null | undefined {
    const NUMBER = '(\\d{1,3}(?:,\\d{3}){2}|\\d{7,11})'
    const m =
      new RegExp(`\\bUS\\s*${NUMBER}\\b`, 'i').exec(question) ??
      new RegExp(`\\bpatent\\s+(?:number\\s+|#)?${NUMBER}\\b`, 'i').exec(question)
    if (!m?.[1]) return undefined
    const digits = m[1].replace(/,/g, '')
    const rec = this.byId.get(`PAT:${digits}`) ?? this.byId.get(`PAT:US${digits}`)
    if (!rec) {
      // Not held (or no longer active): say so and point to the Patents page, never answer from an unrelated reader
      const page = ['PAGE:patents-search', 'PAGE:patents'].find((id) => this.byId.has(id))
      return page
        ? {
            value: `The Hub holds no active record for patent US${digits}. Its Patents page lists the post-quantum patents it does track, searchable by number, assignee or inventor.`,
            field: 'patent_not_held',
            id: page,
            reader: 'definition',
          }
        : null
    }
    const fullLines = this.full(rec.id)
      .split(/\r?\n/)
      .filter((l) => l.trim() && !FIELD_LINE.test(l))
    const summary = lead(fullLines[0] || (rec.extract ?? ''), 520)
    if (!summary) return null
    const assignee = str(rec.fields?.assignee)
    const prefix = `US${digits} — ${rec.label.trim()}${assignee ? ` (${assignee})` : ''}`
    const value = summary.toLowerCase().startsWith(rec.label.trim().toLowerCase())
      ? `US${digits}${assignee ? ` (${assignee})` : ''} — ${summary}`
      : `${prefix}: ${summary}`
    return { value, field: 'definition', id: rec.id, reader: 'definition' }
  }

  private definition(q: Q): HubAnswer | null {
    const asks =
      /^(?:so |ok |hi |hey )*(?:what(?:'s| is| are| does)|define|explain|describe|eli5|meaning of|tell me about|can you explain)\b/.test(
        q.low
      ) || /\b(?:stand for|mean|in simple terms|in plain (?:english|terms))\s*\?*$/.test(q.low)
    if (!asks && (q.act !== 'what' || q.toks.length > 3)) return null
    if (['howmany', 'when', 'compare', 'who', 'howto', 'why', 'yesno'].includes(q.act) || (!asks && q.toks.length < 2)) return null
    if (/\b(?:slower|faster|larger|smaller|bigger|better|vs\.?|versus|support|supports|supported|and\s+(?:how|why|when|is|are))\b/.test(q.low)) return null
    if (ABOUT_POSITION.test(q.low)) return null
    const pool = [
      ...this.terms,
      ...this.families,
      ...[...this.byId.values()]
        .filter((r) => (r.type === 'standard' || r.type === 'document') && /\d/.test(r.label) && r.label.split(/\s+/).length <= 7)
        .map((rec) => ({ rec, toks: uniq(this.folder.tokens(rec.label)) })),
    ]
    const hit = this.namedIn(q, pool, 0.99)[0]
    if (!hit) return null
    const extraAllowed = new Set([
      'simple',
      'term',
      'plain',
      'english',
      'mean',
      'meaning',
      'two',
      'minute',
      'brief',
      'briefly',
      'short',
      'quick',
      'quickly',
      'summary',
      'beginner',
      'layman',
    ])
    const rest = q.toks.filter((t) => !hit.toks.includes(t) && !FRAME.has(t) && !extraAllowed.has(t))
    if (this.weight(rest) > 0.12 * this.weight(q.toks)) return null
    const fullFirst = this.full(hit.rec.id).split('\n')[0] || ''
    const rawDef =
      hit.rec.extract?.endsWith('…') || fullFirst.length > (hit.rec.extract?.length ?? 0)
        ? lead(fullFirst, 560)
        : (hit.rec.extract ?? '')
    if (rawDef.length < 20) return null
    const label = hit.rec.label.trim()
    const value = rawDef.toLowerCase().startsWith(label.split(/\s*\(/)[0].toLowerCase())
      ? rawDef
      : `${label}: ${rawDef}`
    return { value, field: 'definition', id: hit.rec.id, reader: 'definition' }
  }

  // ---------------------------------------------------------------- algorithms
  private algorithmsIn(q: Q): KnowledgeRecord[] {
    const sets = this.namedIn(q, this.algorithms)
    const exact = sets.filter((n) => n.toks.some((t) => /^\d/.test(t)) || n.toks.length > 1 || n.toks.length === 1)
    const taken = new Set(exact.map((n) => n.toks[0]))
    const families = this.namedIn(q, this.families).filter((n) => !taken.has(n.toks[0]))
    return uniq([...exact, ...families].map((n) => n.rec))
  }
  /** Records in the order the question names them. */
  private inOrder(q: Q, recs: KnowledgeRecord[]): KnowledgeRecord[] {
    const at = (r: KnowledgeRecord) => Math.max(...this.folder.tokens(r.label).map((t) => q.toks.indexOf(t)))
    return [...recs].sort((a, b) => at(a) - at(b))
  }
  private setsOf(rec: KnowledgeRecord): KnowledgeRecord[] {
    if (rec.type === 'algorithm') return [rec]
    const name = this.folder.tokens(rec.label)[0]
    const all = this.algorithms.filter((a) => a.rec.parent === rec.id || a.toks[0] === name).map((a) => a.rec).filter((r) => bytes(r.fields?.public_key_bytes))
    // the family's own parameter sets in a finished standard come before drafts and combinations
    const done = all.filter((r) => standardTier(str(r.fields?.fips_standard)) === 0)
    const own = done.length ? done : all.filter((r) => /^(?:FIPS|SP) /.test(str(r.fields?.fips_standard)))
    const size = (r: KnowledgeRecord) => Number(str(r.fields?.public_key_bytes)) + Number(str(r.fields?.signature_ciphertext_bytes) || 0)
    return (own.length ? own : all).sort((a, b) => size(a) - size(b))
  }
  private sizeLine(r: KnowledgeRecord, includeSharedSecret = false): string {
    const f = r.fields ?? {}
    const out = outputName(f.algorithm_family)
    const ss =
      includeSharedSecret && out === 'ciphertext'
        ? bytes(f.shared_secret_bytes) || (/\bml-kem\b/i.test(r.label) ? '32 bytes' : '')
        : ''
    return [
      `public key ${bytes(f.public_key_bytes)}`,
      bytes(f.signature_ciphertext_bytes) && `${out} ${bytes(f.signature_ciphertext_bytes)}`,
      ss && `shared secret ${ss}`,
    ]
      .filter((x) => x && !x.endsWith(' '))
      .join(', ')
  }
  private sizes(q: Q): HubAnswer | null {
    if (!/\b(?:sizes?|bytes?|big|bigger|large|larger|small|smaller|length)\b/.test(q.low) || /\bqubits?\b/.test(q.low)) return null
    if (!/\b(?:keys?|signatures?|ciphertexts?|sizes?|bytes?|how big)\b/.test(q.low) || q.act === 'why') return null
    if (/\b(?:instead\s+of|keep\s+using|protect|defend|enough\s+to\s+stop|quantum\s+safe)\b/i.test(q.low)) return null
    const recs = this.inOrder(q, this.algorithmsIn(q).slice(0, 3))
    if (
      recs.length > 0 &&
      /\b(?:pqc|post-quantum|quantum-safe)\b/i.test(q.low) &&
      recs.every((r) => /classical/i.test(str(this.setsOf(r)[0]?.fields?.algorithm_family ?? r.fields?.algorithm_family)))
    ) {
      const mldsa = this.families.find((f) => f.rec.label.startsWith('ML-DSA'))?.rec
      const mlkem = this.families.find((f) => f.rec.label.startsWith('ML-KEM'))?.rec
      if (mlkem) recs.unshift(mlkem)
      if (mldsa && /\bsignatures?\b/i.test(q.low)) recs.unshift(mldsa)
    }
    if (!recs.length) return null
    const parts: string[] = []
    const asksSig = /\bsignatures?\b/.test(q.low)
    const asksCt = /\bciphertexts?\b/.test(q.low)
    const asksSs = /\bshared\s+secrets?\b/.test(q.low)
    let used: KnowledgeRecord | null = null
    for (const rec of recs) {
      const sets = this.setsOf(rec)
      if (!sets.length) continue
      used ??= rec
      const kind = outputName(sets[0].fields?.algorithm_family)
      if (recs.length === 1 && ((asksSig && !asksCt && kind === 'ciphertext') || (asksCt && !asksSig && kind === 'signature')))
        parts.push(`${rec.label} has no ${asksSig ? 'signature' : 'ciphertext'}: the Hub records it as ${kind === 'ciphertext' ? 'a key encapsulation mechanism (KEM)' : 'a signature scheme'}.`)
      parts.push(`${sets.slice(0, 6).map((s) => `${s.label}: ${this.sizeLine(s, asksSs)}`).join('; ')}.`)
    }
    return used && parts.length ? { value: parts.join(' '), field: 'sizes', id: used.id, reader: 'sizes' } : null
  }
  private compareAlgorithms(q: Q): HubAnswer | null {
    if (q.act !== 'compare' && !/\bwhich\b/.test(q.low)) return null
    // Speed/performance comparisons or product/vendor support lists are not algorithm parameter comparisons.
    if (/\b(?:faster|fastest|slower|slowest|speed|latency|throughput|performance|cpu|cycles)\b/i.test(q.low)) return null
    if (/\b(?:hsms?|browsers?|vendors?|products?|tools?|libraries|servers?|clouds?|kms|languages?|operating\s+systems?|support|supports|implement|offer|offers)\b/i.test(q.low)) return null
    const recs = this.algorithmsIn(q)
    const pick = this.inOrder(q, uniq(recs.map((r) => r.id)).slice(0, 3).map((id) => this.byId.get(id)!))
    if (pick.length < 2) return null
    const line = (r: KnowledgeRecord) => {
      const sets = this.setsOf(r)
      const f = { ...(sets[0]?.fields ?? {}), ...(r.fields ?? {}) }
      const bits = [
        [str(f.cryptographic_family), str(f.algorithm_family)].filter(Boolean).join(' '),
        (r.type === 'algorithm' ? '' : this.standardOf(r)) || str(f.fips_standard),
        r.type === 'algorithm' && str(f.nist_security_level) ? `NIST level ${parseInt(str(f.nist_security_level), 10)}` : '',
        r.type === 'algorithm' ? this.sizeLine(r) : sets.length ? `sizes from ${this.sizeLine(sets[0])} (${sets[0].label}) to ${this.sizeLine(sets[sets.length - 1])} (${sets[sets.length - 1].label})` : '',
      ].filter(Boolean)
      return `${r.label}: ${bits.join('; ')}.`
    }
    let comparison: AssistantComparison | undefined
    if (pick.every((r) => r.type === 'algorithm')) {
      const rowDefs: { label: string; get: (r: KnowledgeRecord) => string }[] = [
        { label: 'Type', get: (r) => str(r.fields?.algorithm_family) },
        { label: 'Family', get: (r) => str(r.fields?.cryptographic_family) },
        { label: 'Standard', get: (r) => str(r.fields?.fips_standard) },
        {
          label: 'NIST security level',
          get: (r) =>
            str(r.fields?.nist_security_level)
              ? `Level ${parseInt(str(r.fields?.nist_security_level), 10)}`
              : '',
        },
        { label: 'Public key', get: (r) => bytes(r.fields?.public_key_bytes) },
        { label: 'Private key', get: (r) => bytes(r.fields?.private_key_bytes) },
        {
          label: pick.every((r) => outputName(r.fields?.algorithm_family) === 'ciphertext')
            ? 'Ciphertext'
            : pick.every((r) => outputName(r.fields?.algorithm_family) === 'signature')
              ? 'Signature'
              : 'Ciphertext / signature',
          get: (r) => bytes(r.fields?.signature_ciphertext_bytes),
        },
      ]
      const rows = rowDefs
        .map((def) => {
          const vals = pick.map((r) => def.get(r))
          if (vals.every((v) => !v)) return null
          return {
            label: def.label,
            cells: pick.map((r, idx) => ({
              value: vals[idx] || 'Not recorded in the Hub',
              source: r.id,
            })),
          }
        })
        .filter((r): r is NonNullable<typeof r> => r !== null)
      if (rows.length > 0) {
        comparison = { columns: pick.map((r) => r.label), rows }
      }
    }
    let baseValue = pick.map(line).join(' ')
    // When the visitor also asks which parameter set to choose/pick, append the reviewed selection guidance if held
    if (/\b(?:which|pick|choose|should i use|recommend)\b/i.test(q.low)) {
      const pickQuery = /\b(?:pick|choose|should i use|recommend)\b/i.test(q.low)
        ? q.question
        : `${q.question} which parameter set to choose`
      const candidates = this.hybrid ? this.hybrid.rank(pickQuery, 3) : []
      const chooseHit =
        candidates.find(
          (c) =>
            c.need.answerable &&
            c.score >= 0.48 &&
            /\b(?:choose|pick|which|use|select|default|recommend)\b/i.test(c.need.need) &&
            !/\bwhat the numbers\b/i.test(c.need.need)
        ) ?? (candidates[0]?.need.answerable && candidates[0].score >= 0.48 ? candidates[0] : null)
      const near = chooseHit
        ? { need: chooseHit.need, score: chooseHit.score }
        : this.nearestNeed(q.question)
      if (near && near.need.answerable && near.score >= 0.48) {
        const guidance = this.fromNeed(near, q.question)
        if (guidance) baseValue = `${baseValue}\n\n${guidance.value}`
      }
    }
    return {
      value: baseValue,
      field: 'comparison',
      id: pick[0].id,
      extraIds: pick.slice(1).map((r) => r.id),
      ...(comparison ? { comparison } : {}),
      reader: 'compare',
    }
  }

  /** "What replaces X?": every transition record of that algorithm, finished standards first. */
  private replacement(q: Q): HubAnswer | null {
    if (!/\breplac|\binstead of\b|\balternatives?\b|\bsuccessor|\bsubstitut|\bmigrat\w* (?:from|off|away)|\bmove (?:from|off|away)|\bswitch (?:from|off|away)/.test(q.low)) return null
    if (/\bwhy\b|\bhow long\b/.test(q.low)) return null
    const heads = this.transitions.filter((t) => {
      if (/[+]|^any\b/i.test(t.label)) return false
      const names = this.folder.tokens(t.label.split(/\s+for\s+/)[0]).filter((x) => /^[a-z]/.test(x) && x !== 'bit' && x !== 'classic')
      return names.length > 0 && names.length <= 4 && names.some((n) => q.toks.some((x) => x === n || (n.startsWith(x) && x.length >= 3) || this.sameFamilyOfNames(x, n)))
    })
    if (!heads.length) return null
    const sizesAsked = q.toks.filter((t) => /^\d{3,5}$/.test(t))
    const rows = sizesAsked.length ? heads.filter((t) => sizesAsked.some((s) => this.folder.tokens(t.label).includes(s))) : heads
    const byUse = new Map<string, Map<string, number>>()
    for (const t of rows.length ? rows : heads) {
      const use = /\bfor\s+(.+)$/.exec(t.label)?.[1] ?? ''
      const group = /signature/i.test(use) ? 'signatures' : /kem|key agreement|encryption/i.test(use) ? 'key establishment' : /hash/i.test(use) ? 'hashing' : 'encryption'
      if (/composite|hybrid/i.test(use)) continue
      const names = byUse.get(group) ?? new Map<string, number>()
      for (const x of list(t.fields?.pqc_replacement)) {
        const fam = this.familyOf(x)
        const signs = /sign/i.test(str(fam?.fields?.algorithm_family))
        const done = fam && this.standardOf(fam)
        // only what NIST has finished or has said it is finishing: other countries' schemes and dropped candidates are not its replacements
        if (fam && (group === 'signatures') === signs && (done || NIST_COMING.test(str(fam.fields?.fips_standard)))) names.set(fam.label, done ? 0 : 1)
      }
      byUse.set(group, names)
    }
    const parts: string[] = []
    const wantsSig = /\bsign|\bcertificates?\b|\bpki\b/.test(q.low)
    const wantsKem = /\bkey (?:exchange|agreement|establish|transport|wrap)|\bencrypt|\bkem\b/.test(q.low)
    const asked = wantsSig && wantsKem ? '' : wantsSig ? 'signatures' : wantsKem ? 'key establishment' : ''
    for (const [group, names] of byUse) {
      if (asked && byUse.get(asked)?.size && group !== asked) continue
      const done = [...names].filter(([, t]) => t === 0).map(([n]) => n).sort()
      const other = [...names].filter(([, t]) => t === 1).map(([n]) => n).sort()
      if (!done.length && !other.length) continue
      const std = done.map((n) => {
        const s = this.standardOf(this.families.find((f) => f.rec.label === n)!.rec)
        return s ? `${n} (${s})` : n
      })
      parts.push(`For ${group}: ${std.length ? `${joinNames(std)}` : ''}${other.length ? `${std.length ? '. Chosen by NIST, standard not finished: ' : 'chosen by NIST, standard not finished: '}${joinNames(other.slice(0, 5))}` : ''}.`)
    }
    if (!parts.length) return null
    const dates = uniq((rows.length ? rows : heads).filter((t) => str(t.fields?.Region).includes('NIST')).flatMap((t) => list(t.fields?.Deprecation_Date_Label)).filter((d) => /\d{4}/.test(d)))
    if (dates.length) parts.push(`NIST transition dates recorded: ${dates[0]}.`)
    const first = (rows.length ? rows : heads).find((t) => t.fields?.pqc_replacement) ?? heads[0]
    return { value: parts.join(' '), field: 'replacement', id: first.id, reader: 'replacement' }
  }
  /** Nothing but an algorithm and the question of its replacement is named: no protocol, device, PKI certificate or use. */
  private onlyAbout(q: Q): boolean {
    const plain = new Set(['replac', 'pqc', 'quantum', 'safe', 'key', 'exchang', 'encrypt', 'signatur', 'sign', 'digit', 'asymmetric', 'public', 'classic', 'tradit', 'standard', 'current', 'today', 'break', 'comput', 'crypto', 'migr'])
    const rest = q.toks.filter((t) => !FRAME.has(t) && !plain.has(t) && !this.isAlgorithmWord(t) && !/^\d+$/.test(t) && !this.families.some((f) => this.sameFamilyOfNames(t, f.toks[0])))
    return this.weight(rest) <= 0.15 * this.weight(q.toks) || rest.length === 0 || rest.every((t) => this.classicalIn(q).includes(t))
  }
  /** "ECC" names the family "ECDH" and "ECDSA" belong to when their long forms open with the same two words. */
  private sameFamilyOfNames(a: string, b: string): boolean {
    const x = this.folder.longOf(a)
    const y = this.folder.longOf(b)
    return Boolean(x && y && a !== b && x.length <= y.length && x[0] === y[0] && x[1] === y[1])
  }
  /** The finished NIST standard of a family, read from the family or any of its parameter sets. */
  private standardOf(fam: KnowledgeRecord): string | null {
    for (const r of [fam, ...this.algorithms.filter((a) => a.rec.parent === fam.id || a.toks[0] === this.folder.tokens(fam.label)[0]).map((a) => a.rec)]) {
      const s = str(r.fields?.fips_standard)
      if (standardTier(s) === 0) return /\b(?:FIPS|SP) [\d-]+/.exec(s)?.[0] ?? null
    }
    return null
  }
  /** "Which algorithms did NIST standardize?": every family with a finished NIST standard, and those the Hub marks as coming. */
  private finishedStandards(q: Q): HubAnswer | null {
    if (!/\balgorithms?\b|\bstandards?\b/.test(q.low) || !/\bnist\b|\bfips\b/.test(q.low) || !/\bhow many\b|\bwhich\b|\bwhat\b|\blist\b/.test(q.low)) return null
    if (!/\bstandardi[sz]ed?\b|\bapproved?\b|\bfinali[sz]ed?\b|\bpublished?\b|\bselected\b|\bchosen\b|\bfips\b.*\b(?:pqc|post-quantum)|\b(?:pqc|post-quantum)\b.*\bfips\b/.test(q.low)) return null
    if (q.toks.some((t) => this.isAlgorithmWord(t))) return null
    const done = this.families.map((f) => ({ f, s: this.standardOf(f.rec) })).filter((x) => x.s)
    if (!done.length) return null
    const coming = this.families.filter((f) => !this.standardOf(f.rec) && /FIPS|NIST.*(?:draft|selected|planned)/i.test(str(f.rec.fields?.fips_standard)) && !/not |withdrawn|did not/i.test(str(f.rec.fields?.fips_standard)))
    const main = done.filter((x) => x.s!.startsWith('FIPS')).sort((a, b) => a.s!.localeCompare(b.s!))
    const rest = done.filter((x) => !x.s!.startsWith('FIPS'))
    const name = (x: { f: Named; s: string | null }) => `${x.f.rec.label} (${x.s}, ${str(x.f.rec.fields?.algorithm_family) || 'scheme'})`
    return {
      value: `The Hub records ${main.length} post-quantum algorithms with a finished FIPS standard: ${joinNames(main.map(name))}.${rest.length ? ` NIST also approved ${joinNames(rest.map(name))}.` : ''}${coming.length ? ` Not finished: ${coming.map((c) => `${c.rec.label} (${str(c.rec.fields?.fips_standard)})`).join('; ')}.` : ''}`,
      field: 'standards', id: main[0]?.f.rec.id ?? done[0].f.rec.id, reader: 'standards',
    }
  }
  /** "X vs Y" of two named terms: what the glossary says about each. */
  private compareTerms(q: Q): HubAnswer | null {
    if (q.act !== 'compare' && !/\bsame\b/.test(q.low)) return null
    const hits = this.namedIn(q, [...this.terms, ...this.families], 0.99)
    const used = new Set<string>()
    const pick: Named[] = []
    for (const n of hits) {
      if (n.toks.every((t) => used.has(t))) continue
      n.toks.forEach((t) => used.add(t))
      pick.push(n)
    }
    const compareFrame = new Set(['differ', 'differenc', 'between', 'compar', 'impact', 'affect', 'effect', 'crypto', 'cryptograph'])
    const rest = q.toks.filter((t) => !used.has(t) && !FRAME.has(t) && !compareFrame.has(t))
    if (pick.length < 2 || this.weight(rest) > 0.25 * this.weight(q.toks)) return null
    const ordered = pick.slice(0, 3).sort((a, b) => q.toks.indexOf(a.toks[0]) - q.toks.indexOf(b.toks[0]))
    return { value: ordered.map((n) => `${n.rec.label}: ${lead(this.full(n.rec.id).split('\n')[0] || (n.rec.extract ?? ''), 300)}`).join(' '), field: 'definitions', id: ordered[0].rec.id, reader: 'compareTerms' }
  }
  /** "What tools ...?": products of the category the question names, those with recorded support first. */
  private productList(q: Q): HubAnswer | null {
    if (!/\b(?:what|which|any|list|are there)\b.*\b(?:tools?|products?|vendors?|librar(?:y|ies)|software|solutions?|browsers?|hsms?|vpns?|apps?|servers?)\b/.test(q.low)) return null
    // a question that names one product ("What is Nuvoton Cryptographic Library 3.0?") asks about it, not about its category
    const spaced = (t: string) => ` ${t.toLowerCase().replace(/[^a-z0-9.+]+/g, ' ').trim()} `
    const asked = spaced(q.question.replace(/[?!.]+\s*$/, ''))
    const names = (p: Named) => spaced(p.rec.label.replace(/\([^)]*\)/g, ' '))
    if (this.products.some((p) => names(p).trim().split(' ').length >= 3 && asked.includes(names(p)))) return null
    const cats = new Map<string, Named[]>()
    for (const p of this.products) {
      const c = str(p.rec.fields?.category_name)
      if (c) cats.set(c, [...(cats.get(c) ?? []), p])
    }
    const words = new Set(this.folder.tokens(q.low.replace(/\bscan\w*|\bfind\w*|\bdetect\w*|\binventor\w*/g, 'discovery')))
    const scored = [...cats].map(([c, ps]) => {
      const t = uniq(this.folder.tokens(c)).filter((x) => !FRAME.has(x))
      return { c, ps, held: this.weight(t.filter((x) => words.has(x))) / Math.max(1e-9, this.weight(t)) }
    }).sort((a, b) => b.held - a.held)
    const top = scored[0]
    if (!top || top.held < 0.45 || q.toks.some((t) => this.isAlgorithmWord(t) || ['cert', 'certific', 'signatur'].includes(t))) return null
    const yes = top.ps.filter((p) => /^yes/i.test(str(p.rec.fields?.pqc_support))).sort((a, b) => a.rec.label.localeCompare(b.rec.label))
    if (!yes.length) return null
    return { value: `The Hub's catalogue lists ${top.ps.length} products under ${top.c}; ${yes.length} have recorded post-quantum support. Examples, in alphabetical order and not a recommendation: ${yes.slice(0, 6).map((p) => p.rec.label).join('; ')}.`, field: 'product_list', id: yes[0].rec.id, reader: 'productList' }
  }
  private familyOf(name: string): KnowledgeRecord | null {
    const t = this.folder.tokens(name)[0]
    return this.families.find((f) => f.toks[0] === t)?.rec ?? null
  }
  private vulnerability(q: Q): HubAnswer | null {
    if (!q.set.has('break') && !q.set.has('safe') && !q.set.has('pqc')) return null
    if (!['yesno', 'what'].includes(q.act)) return null
    const pool = [...this.byId.values()].filter((r) => r.type === 'assessment' && /\d|^[A-Z][A-Za-z0-9/^-]*$|\(.*\)/.test(r.label) && this.isAlgorithmRecord(r))
    const named = pool.map((rec) => ({ rec, toks: this.folder.tokens(rec.label.replace(/\([^)]*\)/g, ' ')) }))
    const direct = named.filter((n) => n.toks.length && n.toks.every((t) => q.set.has(t))).sort((a, b) => b.toks.length - a.toks.length)
    const taken = new Set<string>()
    const hits = direct.filter((n) => !n.toks.every((t) => taken.has(t)) && n.toks.forEach((t) => taken.add(t)) === undefined)
    if (!hits.length) {
      const kin = named.filter((n) => n.toks.length === 1 && q.toks.some((t) => this.sameFamilyOfNames(t, n.toks[0])))
      kin.forEach((n) => q.toks.filter((t) => this.sameFamilyOfNames(t, n.toks[0])).forEach((t) => taken.add(t)))
      hits.push(...kin)
    }
    if (!hits.length) return null
    const extra = q.toks.filter((t) => !taken.has(t) && !FRAME.has(t) && !['break', 'safe', 'pqc', 'quantum', 'comput'].includes(t))
    if (this.weight(extra) > 0.2 * this.weight(q.toks)) return null
    const say = ({ rec, toks }: Named) => {
      const said = (this.full(rec.id) || (rec.extract ?? '')).split('\n')[0]
      const moves = this.transitions.filter((t) => str(t.fields?.Region).includes('NIST') && toks.every((x) => this.folder.tokens(t.label).includes(x)))
      const dated = uniq(moves.flatMap((t) => list(t.fields?.Deprecation_Date_Label)))[0]
      return `${rec.label}: ${stop(said)}${dated ? ` Transition record (NIST): ${stop(dated)}` : ''}`
    }
    return { value: hits.slice(0, 3).map(say).join(' '), field: 'quantum_assessment', id: hits[0].rec.id, reader: 'vulnerability' }
  }

  // ---------------------------------------------------------------- products and protocols
  private productSupport(q: Q): HubAnswer | null {
    const asks = /\b(?:support|supports|supported|enable[ds]?|ship|ships|use|uses|using|have|has|ready|version|default|offer|offers|compatible|available|work with|implement)\b/.test(q.low)
    if (!asks || ['why', 'howto', 'howmany', 'compare'].includes(q.act)) return null
    const subject = q.toks.filter((t) => !FRAME.has(t) && !['pqc', 'support', 'version', 'default', 'tls', 'quantum', 'safe', 'key', 'exchang', 'encrypt', 'crypto', 'signatur', 'cert', 'algorithm', 'nativ', 'readi', 'hybrid'].includes(t) && !this.isAlgorithmWord(t))
    if (!subject.length) return null
    const scored = this.products.map((n) => {
      const held = subject.filter((t) => n.toks.includes(t))
      const ask = this.weight(held) / Math.max(1e-9, this.weight(subject))
      const own = this.weight(n.toks.filter((t) => q.set.has(t))) / Math.max(1e-9, this.weight(n.toks))
      const alias = this.folder.tokens(/\(([^)]+)\)/.exec(n.rec.label)?.[1] ?? '')
      const makers = this.folder.tokens(str(n.rec.fields?.vendor_name ?? n.rec.fields?.vendor))
      const acronym = /\(([A-Z]{2,6})\)/.test(n.rec.label)
      if (acronym && alias.length === 1 && !makers.includes(alias[0]) && !/^[a-z]/.test(n.rec.label) && subject.length === 1 && alias[0] === subject[0]) return { n, ask: 1, own: 0.9 }
      const maker = this.folder.tokens(str(n.rec.fields?.vendor_name ?? n.rec.fields?.vendor)).some((t) => held.includes(t))
      return { n, ask, own: maker ? own + 0.1 : own }
    }).filter((x) => x.ask >= 0.7 && x.own >= 0.65 && str(x.n.rec.fields?.pqc_support))
    if (!scored.length) return null
    scored.sort((a, b) => b.ask + b.own - a.ask - a.own || a.n.toks.length - b.n.toks.length)
    const top = scored[0]
    const same = top.own >= 0.95 ? [top] : scored.filter((x) => x.ask >= top.ask - 0.01 && x.own >= top.own - 0.25).slice(0, 3)
    const said = same.map(({ n }) => {
      const f = n.rec.fields ?? {}
      const parts = [`${n.rec.label}: ${stop(str(f.pqc_support))}`]
      const wanted = q.toks.filter((t) => this.isAlgorithmWord(t))
      const held = this.folder.tokens(`${str(f.pqc_support)} ${str(f.fips_validated)}`)
      const missing = wanted.filter((t) => !held.includes(t) && !held.some((h) => h.includes(t)))
      if (missing.length && same.length === 1) parts.push(`The Hub's record does not mention ${joinNames(this.namesAsWritten(q.question, missing))}.`)
      if (/\bversion\b/.test(q.low) && str(f.latest_version)) parts.push(`Latest version recorded: ${str(f.latest_version)}.`)
      if (/\bfips\b|\bvalidated\b|\bcertified\b/.test(q.low) && str(f.fips_validated)) parts.push(`FIPS status recorded: ${stop(str(f.fips_validated))}`)
      return parts.join(' ')
    })
    return { value: said.join(' '), field: 'pqc_support', id: same[0].n.rec.id, reader: 'product' }
  }
  private isAlgorithmWord(t: string): boolean {
    return this.families.some((f) => f.toks[0] === t)
  }
  private isAlgorithmRecord(r: KnowledgeRecord): boolean {
    return /\b(?:shor|grover|fips|quantum|rfc|sp 800|preimage|collision)\b/i.test(`${r.extract ?? ''}`)
  }
  private namesAsWritten(question: string, toks: string[]): string[] {
    return uniq(question.split(/[\s,/?]+/).filter((w) => this.folder.tokens(w).some((t) => toks.includes(t))))
  }
  private protocolSupport(q: Q): HubAnswer | null {
    if (!['yesno', 'what', 'how', 'which'].includes(q.act)) return null
    if (!q.set.has('pqc') && !q.toks.some((t) => this.isAlgorithmWord(t)) && !q.set.has('quantum')) return null
    const hit = this.namedIn(q, this.protocols)[0]
    if (!hit) return null
    const extra = q.toks.filter((t) => !hit.toks.includes(t) && !FRAME.has(t) && !['pqc', 'quantum', 'safe', 'support', 'key', 'exchang', 'break', 'hybrid', 'signatur'].includes(t) && !this.isAlgorithmWord(t))
    if (this.weight(extra) > 0.25 * this.weight(q.toks)) return null
    const f = hit.rec.fields ?? {}
    const row = (k: string, label: string) => (STATUS_WORDS[str(f[k])] ? `${label}: ${STATUS_WORDS[str(f[k])]}` : '')
    const rows = [row('hybridKem', 'hybrid key exchange'), row('pureKem', 'post-quantum-only key exchange'), row('hybridSig', 'hybrid signatures'), row('pureSig', 'post-quantum-only signatures')].filter(Boolean)
    if (!rows.length) return null
    return { value: `${hit.rec.label}, standardization status recorded in the Hub: ${rows.join('; ')}. ${stop(this.full(hit.rec.id).split('\n')[0])}`, field: 'protocol_status', id: hit.rec.id, reader: 'protocol' }
  }

  // ---------------------------------------------------------------- rules and guidance
  private ruleAnswer(q: Q): HubAnswer | null {
    if (!/\brequire|\bmandat|\bdeadline|\bwhen\b|\bsay|\bsays\b|\bguidance\b|\brecommend|\bposition\b|\broadmap\b|\btimeline\b|\bcomply|\bcompliance\b|\bapply\b|\bneed\b/.test(q.low)) return null
    const hits = this.namedIn(q, this.rules, 0.5)
    const own = hits.map((n) => {
      const places = (n.rec.d?.geo ?? []) as string[]
      const body = new Set(this.folder.tokens(`${n.rec.label} ${places.map((c) => this.byId.get(`country:${c.toLowerCase()}`)?.label ?? c).join(' ')} ${this.full(n.rec.id)}`))
      return { n, cover: this.weight(q.toks.filter((t) => body.has(t) || FRAME.has(t))) / this.weight(q.toks), name: this.weight(n.toks.filter((t) => q.set.has(t))) / this.weight(n.toks) }
    }).filter((x) => x.cover >= 0.75)
    if (!own.length) return null
    own.sort((a, b) => b.cover + 0.5 * b.name - a.cover - 0.5 * a.name)
    const r = own[0].n.rec
    const f = r.fields ?? {}
    const said = [REQUIRES[str(f.requires_pqc)] ?? '', str(f.deadline) ? `Date or status recorded: ${stop(str(f.deadline))}` : ''].filter(Boolean)
    const text = this.full(r.id).split('\n')
    const about = lead(text[0] ?? r.extract ?? '', 320)
    return { value: `${r.label}: ${[...said, about].join(' ')}`, field: 'rule', id: r.id, reader: 'rule' }
  }

  // ---------------------------------------------------------------- how many, and when
  private aboutBreaking(q: Q): boolean {
    return /\b(?:break|breaks|broken|crack|cracks|decrypt|factor|defeat|threat|threaten|q-?day|crqc|arrive|ready|powerful enough|cryptographically relevant)\b/.test(q.low)
  }
  private qubitCount(q: Q): HubAnswer | null {
    const d = this.quantum
    if (!d || !d.estimates.length || !/\bqubits?\b|\b(?:how (?:big|large|powerful)|what size)\b.*\bquantum computer/.test(q.low)) return null
    if (q.act !== 'howmany' || !(this.aboutBreaking(q) || /\bneed/.test(q.low))) return null
    if (
      /\b(?:ecc|ecdsa|ecdh|elliptic|p-256|p-384|p-521|secp256\w*|ed25519|x25519|bitcoin)\b/i.test(q.low) &&
      !/\brsa\b/i.test(q.low)
    ) {
      return null
    }
    const target = this.folder.tokens(d.target)
    const other = this.classicalIn(q).filter((t) => !target.includes(t))
    if (other.length) {
      const claim = d.claims.find((c) => other.some((t) => this.folder.tokens(c.claim).includes(t)) && /\bqubits?\b/.test(c.claim))
      return claim ? { value: `${claimWords(claim)}`, field: 'resource_estimate', id: 'PAGE:threats', reader: 'qubits' } : null
    }
    const low = [...d.estimates].sort((a, b) => a.physicalQubits - b.physicalQubits)
    const newest = uniq([...d.estimates].sort((a, b) => b.year - a.year).map((e) => e.study)).slice(0, 4)
    const shown = newest.map((s) => low.filter((e) => e.study === s)[0])
    const oldest = [...d.estimates].sort((a, b) => a.year - b.year)[0]
    const line = (e: HubResourceEstimate) => `${e.study}: ${num(e.physicalQubits)} physical qubits running for ${e.runtime.replace(/\s*\(.*\)$/, '')} (${e.hardware.toLowerCase().replace(/\s*\(.*\)$/, '')})`
    return {
      value: `Nobody knows for certain; there are only estimates, for machines that do not exist yet. The ${uniq(d.estimates.map((e) => e.study)).length} papers the Hub records for ${d.target} range from about ${num(low[0].physicalQubits)} to ${num(low[low.length - 1].physicalQubits)} physical qubits, under different assumptions about hardware, error rates and run time. ${[...shown, oldest].map(line).join('. ')}.`,
      field: 'resource_estimate',
      id: this.estimatesHome(target),
      reader: 'qubits',
    }
  }
  /** The lesson step that shows the estimates, found by its own title; else the Quantum page. */
  private estimatesHome(target: string[]): string {
    for (const r of this.byId.values()) {
      if (r.type !== 'step') continue
      const t = this.folder.tokens(r.label)
      if (t.includes('qubit') && target.every((x) => t.includes(x))) return r.id
    }
    return 'PAGE:quantum'
  }
  /** The classical algorithms a question names, by their own name or by the name of the family they belong to. */
  private classicalIn(q: Q): string[] {
    const kin = q.toks.filter((t) => this.families.some((f) => /classical/i.test(str(f.rec.fields?.algorithm_family)) && (f.toks[0] === t || this.sameFamilyOfNames(t, f.toks[0]))))
    return uniq([...this.namedClassical(q), ...kin])
  }
  private namedClassical(q: Q): string[] {
    return uniq(this.transitions.flatMap((t) => this.folder.tokens(t.label.split(/\s+for\s+/)[0]))).filter((t) => /^[a-z]{2,}$/.test(t) && q.set.has(t) && !['classic', 'bit', 'comput', 'break'].includes(t))
  }
  private quantumTiming(q: Q): HubAnswer | null {
    const d = this.quantum
    if (!d) return null
    const asksWhen = q.act === 'when' || /\b(?:by|before|in|within) (?:20\d\d|\d+ years)\b/.test(q.low) || /\b(?:soon|imminent)\b/.test(q.low) || /^\s*will\b/.test(q.low)
    const explicitTime = /\b(?:when will|what year|how soon|how many years|by 20\d\d|before 20\d\d|in 20\d\d|within \d+ years|q-?day|imminent)\b/.test(q.low)
    if (!explicitTime && /^\s*(?:is|are|was|were|does|do|did|can|could|should|has|have|how|why|which)\b/.test(q.low)) return null
    const machine = /\bquantum computers?\b|\bquantum computing\b|\bq-?day\b|\bcrqc\b|\bquantum (?:attack|threat)/.test(q.low)
    if (!asksWhen || !machine || !(this.aboutBreaking(q) || /\bexpected\b|\bexist|\bavailable\b|\bhappen|\bcoming\b|\bhere\b|\breal\b|\baway\b/.test(q.low))) return null
    if (/\bdeadline|\bmigrat|\bwhy\b|\bwhat\s+happens\b|\bhow (?:do|does|should|can|will)\b/.test(q.low) || q.set.has('bitcoin')) return null
    if (/\b(?:tls|ssh|openssh|ipsec|ikev2|wireguard|vpn|https|jwt|jose|pgp|openpgp|smime|s\/mime|dnssec|bgp|quic|dtls|kerberos|fido2|passkeys?|certificates?|x\.?509|pki|hsms?|kms|ethereum|solana|blockchain)\b/i.test(q.low)) return null
    const f = d.dated.find((e) => e.kind === 'arrival-forecast' && e.survey)
    if (!f?.survey) return null
    const deadlines = d.dated.filter((e) => e.kind === 'migration-deadline')
    return {
      value: `Nobody knows; there are forecasts only. The expert survey the Hub records (${f.survey.name}, ${f.survey.experts} experts) puts the chance of a cryptographically relevant quantum computer at ${f.survey.within10} within 10 years and ${f.survey.within15} within 15 years.${deadlines.length ? ` Migration deadlines are a separate matter and do not predict its arrival: ${deadlines.map((e) => `${e.source.replace(/\s*\(.*\)$/, '')}, ${e.years}`).join('; ')}.` : ''}`,
      field: 'forecast',
      id: 'PAGE:threats',
      reader: 'timing',
    }
  }
}

const INTERROGATIVE_START_RE =
  /^(?:what|which|who|when|where|why|how|is|are|do|does|did|can|could|should|will|would|must)\b/i
const BINARY_OR_RE = /^or\s+(?:is|are|do|does|can|should|will)\b/i
const MULTI_SPLIT_RE =
  /(?<=[.?!;])\s+|\n+|\s*(?:—|--|–)\s*|:\s+|,\s+(?=(?:and|or)\s+)|\s+(?=and\s+(?:what|which|who|when|where|why|how|is|are|do|does|did|can|could|should|will|would|must)\b)/i

/** True when a query asks two distinct interrogative sub-questions (not a setup sentence + 1 question or an "A, or is B?" binary choice). */
function isMultiQuestion(question: string): boolean {
  const parts = question
    .split(MULTI_SPLIT_RE)
    .map((p) => p.trim())
    .filter(Boolean)
  let count = 0
  for (let i = 0; i < parts.length; i++) {
    const raw = parts[i]
    if (i > 0 && BINARY_OR_RE.test(raw)) continue
    const cleaned = raw.replace(/^and\s+/i, '').trim()
    const words = cleaned.split(/\s+/).filter(Boolean)
    if (words.length >= 4 && INTERROGATIVE_START_RE.test(cleaned)) count++
  }
  return count >= 2
}

/** Well-known domain aliases treated as equivalent during consensus entity verification. */
const ENTITY_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['acvp', 'cavp'],
  ['kyber', 'mlkem'],
  ['dilithium', 'mldsa'],
  ['sphincs', 'slhdsa'],
  ['falcon', 'fndsa'],
  ['ssh', 'openssh'],
  ['x509', 'certif'],
]
const ENTITY_ALIASES = new Map<string, readonly string[]>(
  ENTITY_ALIAS_GROUPS.flatMap((group) => group.map((w) => [w, group] as const))
)
const GENERIC_ENTITY_WORDS = new Set([
  'pqc',
  'quantum',
  'crypto',
  'standard',
  'guidanc',
  'framework',
  'system',
  'network',
])
const GENERIC_ACRONYMS = new Set([
  'pqc',
  'pq',
  'rfc',
  'sp',
  'tr',
  'it',
  'us',
  'eu',
  'uk',
  'ok',
  'id',
  'ip',
  'os',
  'ui',
  'qa',
  'faq',
  'pdf',
  'url',
  'api',
  'cli',
  'sdk',
  'ci',
  'cd',
  'http',
  'https',
  'ram',
  'cpu',
])

/** Versioned or parameterized technical identifiers whose numeric variant must not conflict between visitor and stored answer. */
const VARIANT_RE =
  /\b(ml-?kem|ml-?dsa|slh-?dsa|fn-?dsa|rsa|aes|sha|ecdsa|ecdh|fips\s*140|sp\s*800|fips|sp|rfc|tls|dtls|ssh|ikev?|pkcs#?|kmip|cnsa|nis|iso|sgp|pq|tr|secp|p|ed|x|nist\s*level|level|version|v)[-.\s#]?(\d+(?:[._-]\d+)*[a-z]?)\b/gi

function extractVariants(text: string): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>()
  for (const m of text.toLowerCase().matchAll(VARIANT_RE)) {
    const prefix = m[1].replace(/[-.\s#]+/g, '')
    const variant = m[2].replace(/[-.]+/g, '_')
    if (prefix === 'p' && !/^(?:256|384|521|192|224)$/.test(variant)) continue
    if (prefix === 'x' && !/^(?:25519|448|509)$/.test(variant)) continue
    if (prefix === 'v' && !/^[1-4](?:_\d+)?$/.test(variant)) continue
    const set = map.get(prefix) ?? new Set<string>()
    set.add(variant)
    map.set(prefix, set)
  }
  return map
}

function hasVariantConflict(question: string, targetText: string): boolean {
  const qVars = extractVariants(question)
  if (!qVars.size) return false
  const tVars = extractVariants(targetText)
  for (const [prefix, qSet] of qVars) {
    const tSet = tVars.get(prefix)
    if (!tSet) continue
    for (const v of qSet) {
      if (!tSet.has(v)) return true
    }
  }
  return false
}

/** A lesson question that only makes sense inside its lesson or exercise. */
const LESSON_ONLY =
  /\b(?:(?:the|this|a) (?:modules?|workshop|matrix|scenario|simulator|gateway|table|exercise|planner|scorer|calculator|wizard|timeline|developer|architect|learner|step)|default(?:s| scenario| settings)|workshop|curious summary|rag summary)\b/i
/** An exercise ("Design a strategy for ...", "A bank needs to ...") asks for one worked case, not for a general fact. */
const SCENARIO =
  /^(?:analy[sz]e|evaluate|design|construct|synthesi[sz]e|compare the|assess|propose|develop|formulate|critique|justify|create|explain how|if |you are|your |an? [a-z][\w -]+ (?:needs?|wants?|is|has|must|subject|uses?|shows?)|given |considering |suppose|imagine)\b/i
/** A reviewed question about using this site rather than about the subject: the page and record groups answer those. */
const ABOUT_SITE =
  /\bPQC Today\b|\(\/|\b(?:catalog|dashboard|wizard|workbench|simulator|heatmap|sandbox|quiz|bookmark|exported|workshop|module|tracker|reference library|learning paths|business center|migration simulation|generator|WASM|in (?:my|the) browser)\b/i
const DURATION = /\b\d+(?:\s*(?:-|–|to)\s*\d+)?\+?[ -](?:years?|months?|weeks?)\b/i
/** The record says NIST chose it and is writing the standard. */
const NIST_COMING = /^(?:FIPS \d+ \((?:in development|planned|draft)|Selected by NIST)/i
/** Asks what someone says or requires, not what something is. */
const ABOUT_POSITION = /\b(?:say|says|said|guidance|recommend\w*|position|role|require\w*|roadmap|requirements?)\b/
/** How close a question must be to a known way of asking. */
const NEAR = 0.62
/** Questions after a person, a date or a number are not answered by text about something else. */
const PRECISE = new Set<Act>(['who', 'when', 'howmany'])
/** Words that say how a question is asked, not what about. */
const ASKING = new Set(['what', 'how', 'doe', 'can', 'should', 'will', 'which', 'have', 'need', 'requir', 'explain', 'tell', 'about', 'get', 'use', 'best', 'choos'])
const squash = (s: string) => s.replace(/\s+/g, ' ').trim()
const FIELD_LINE = /^[A-Z][A-Za-z0-9 /&()'-]{0,40}: .{0,400}$/
const CODE_LINE = /[{};]\s*$|^\s*(?:#|\/\/|\$ )/
/** Kinds whose text teaches over many lines: a reader is sent there, one line is not quoted as the answer. */
const READ_THERE = new Set(['section', 'lesson', 'threat', 'step'])
const ASKS_MORE = new Set<Act>(['when', 'howmany', 'who', 'why', 'howto', 'compare'])

interface Q {
  question: string
  low: string
  toks: string[]
  set: Set<string>
  act: Act
}

/** Words that only frame a question ("algorithm", "example"): they never say what it is about. */
const FRAME = new Set(
  ['what', 'algorithm', 'exampl', 'defin', 'definit', 'kind', 'type', 'cryptoographi', 'year', 'old', 'five', 'context', 'stand', 'call', 'known', 'detail', 'brief', 'short', 'overview', 'basic', 'beginner', 'minut', 'requir', 'recommend', 'support', 'deadlin', 'say', 'bodi', 'choos', 'world', 'futur']
)
const STATUS_WORDS: Record<string, string> = {
  rfc: 'published as an RFC',
  draft: 'in draft',
  experimental: 'experimental',
  na: 'not applicable or no standards work recorded',
}
const REQUIRES: Record<string, string> = {
  yes: 'The Hub records an explicit post-quantum requirement.',
  no: 'The Hub records no explicit post-quantum requirement.',
  guidance: 'The Hub records post-quantum guidance, not a binding requirement.',
  expected: 'The Hub records a post-quantum requirement as expected, not yet in force.',
  partial: 'The Hub records a partial post-quantum requirement.',
}
const claimWords = (c: HubClaim) =>
  `${stop(c.claim)} Status in the Hub: ${c.state.toLowerCase()}. ${stop(c.reason)}`

function outputName(family: string | string[] | undefined): 'ciphertext' | 'signature' {
  return /kem|encrypt/i.test(str(family)) ? 'ciphertext' : 'signature'
}
/** 0: a finished NIST standard. 1: anything else the record names. */
function standardTier(standard: string): 0 | 1 {
  return /\b(?:FIPS 20[3-5]|SP 800-208)\b/.test(standard) && !/candidate|draft|planned|not /i.test(standard) ? 0 : 1
}
function actFit(asked: Act, held: Act): number {
  if (asked === held) return 0.08
  const near: Partial<Record<Act, Act[]>> = {
    how: ['howto', 'what'],
    howto: ['how', 'what'],
    what: ['which', 'how', 'yesno'],
    which: ['what', 'compare'],
    yesno: ['what', 'why', 'which'],
    why: ['how', 'yesno'],
    compare: ['which', 'what', 'how'],
  }
  if (near[asked]?.includes(held)) return 0
  return asked === 'when' || asked === 'howmany' || asked === 'who' ? -0.25 : -0.06
}

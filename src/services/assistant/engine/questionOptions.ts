// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions the Hub can answer that are closest to what a visitor asked. They are offered, not guessed between: the
 * visitor picks the one they meant, and gets the answer stored with it. Every question offered has its answer here, so a
 * click never leads nowhere. A question in two parts is read part by part. Nothing is written or reworded here.
 */
import { LessonAnswers, type LessonAnswer } from './lessonAnswerReader'
import type { Folder } from './hubText'

export interface StoredQuestion {
  /** The record the answer stands in. */
  id: string
  question: string
  answer: string
  /** Other wordings of the question. */
  asks?: string[]
  /** Records to read with the answer. */
  sources?: string[]
}
/** Below this the stored question shares too little with what was asked: of 81 such options 2 answered it. */
const MIN_SCORE = 0.4
/** Slightly lower floor when an on-topic question shares a named Hub standard, algorithm or term with the stored question. */
const ENTITY_MIN_SCORE = 0.37
/** Slightly lower floor when a stored question belongs to a priority Learn module with strong answer overlap. */
const PRIORITY_MIN_SCORE = 0.33
const MOST = 5

const PARTS =
  /\?\s+|;\s+|\s*(?:—|–)\s*|\s+-+\s+|,\s+(?:and|or)\s+|,\s+(?=(?:what|how|do|does|is|are|can|should)\b)|\s+and\s+(?=(?:what|how|who|which|when|where|why|do|does|is|are|can|should)\b)/i
const ASKS =
  /^(?:what|which|who|when|where|why|how|is|are|was|were|does|do|did|can|could|should|will|would|must|has|have)\b/i
const key = (q: string) =>
  q
    .toLowerCase()
    .replace(/[^a-z0-9.+#-]+/g, ' ')
    .replace(/[.\s]+$/, '')
    .trim()

/** A topic is offered in the words of a question people ask about it, when one is known. */
export function asQuestion(topic: string, asked: readonly string[]): string {
  const q = ASKS.test(topic) ? topic : (asked.find((a) => ASKS.test(a)) ?? topic)
  const text = q.charAt(0).toUpperCase() + q.slice(1)
  return ASKS.test(text) && !/[?]$/.test(text) ? `${text}?` : text
}

/** "What X means", "How X works", "Why X is Y": a topic, in statement order. */
const TOPIC =
  /^(?:what|when|where|why|how)\s+(?!(?:to|is|are|was|were|does|do|did|can|could|should|will|would|must|has|have|may|might|about|if|else|many|much|long|big|large|often|soon|fast|far|old|hard|happens?|makes?|goes|comes|counts|changes|stops|protects)\b)(?!\w+n't\b)/i

/** A topic is shown as a title: no question mark after "How X works". A press on it asks for the same answer either way. */
export function asShown(topic: string, question: string): string {
  return TOPIC.test(topic) && !topic.trim().endsWith('?')
    ? question.replace(/\?\s*$/, '')
    : question
}

export class QuestionOptions {
  private readonly byQuestion = new Map<string, StoredQuestion>()
  private readonly ranker: LessonAnswers
  private readonly folder: Folder

  constructor(
    stored: readonly StoredQuestion[],
    titleOf: (id: string) => string,
    folder: Folder,
    weightOf: (t: string) => number,
    meaning: (text: string) => Float32Array | null
  ) {
    this.folder = folder
    const entries: Record<string, { full: string; answers: { id: string; question: string; asks?: string[]; quote: string[] }[] }> = {}
    for (const s of stored) {
      const k = key(s.question)
      // the first source of a question keeps it: one question has one answer
      if (!k || !s.answer.trim() || this.byQuestion.has(k)) continue
      this.byQuestion.set(k, s)
      const e = (entries[s.id] ??= { full: '', answers: [] })
      e.answers.push({ id: s.id, question: s.question, asks: s.asks, quote: [s.answer] })
      for (const way of s.asks ?? []) if (!this.byQuestion.has(key(way))) this.byQuestion.set(key(way), s)
    }
    this.ranker = new LessonAnswers({ schema: '', entries }, titleOf, folder, weightOf, meaning)
  }

  /** The stored answer of exactly this question: what a click on an option asks for. */
  answerTo(question: string): StoredQuestion | null {
    return this.byQuestion.get(key(question)) ?? null
  }

  closest(
    question: string,
    limit = MOST,
    entityTokens: ReadonlySet<string> = new Set(),
    priorityModules: ReadonlySet<string> = new Set()
  ): (StoredQuestion & { score: number; rawScore: number })[] {
    const whole = question.trim()
    const parts = whole
      .split(PARTS)
      .map((p) => p.trim())
      .filter((p) => this.folder.tokens(p, true).length >= 2)
    const lists = (parts.length > 1 ? [whole, ...parts] : [whole]).map((p) => {
      const multiTerm = this.folder.tokens(p, true).length >= 2
      return this.ranker
        .ranked(p)
        .slice(0, 40)
        .map((x) => {
          const modId = x.id.split(/[#/]/)[0]
          const noMissing = x.parts.names.length === 0
          const inPriority =
            multiTerm &&
            noMissing &&
            priorityModules.size > 0 &&
            priorityModules.has(modId) &&
            x.parts.held >= 0.45
          const bonus =
            (inPriority ? 0.07 : 0) +
            (multiTerm && noMissing && x.parts.held >= 0.72 ? 0.04 : 0)
          return { x, inPriority, adjScore: Math.min(1, x.score + bonus) }
        })
        .sort((a, b) => b.adjScore - a.adjScore)
    })
    const own = key(whole)
    const out: { item: LessonAnswer; score: number; rawScore: number }[] = []
    for (let i = 0; i < 40; i++)
      for (const list of lists) {
        const entry = list[i]
        if (!entry || out.length >= limit) continue
        const { x, inPriority, adjScore } = entry
        if (key(x.asked) === own) continue
        if (inPriority) {
          if (x.score < PRIORITY_MIN_SCORE) continue
        } else {
          const floor =
            entityTokens.size > 0 && this.sharesNamedEntity(x.asked, entityTokens)
              ? ENTITY_MIN_SCORE
              : MIN_SCORE
          if (adjScore < floor) continue
        }
        if (!out.some((o) => o.item.value === x.value || this.alike(o.item.asked, x.asked)))
          out.push({ item: x, score: adjScore, rawScore: x.score })
      }
    return out.map(({ item: x, score, rawScore }) => ({
      id: x.id,
      question: x.asked,
      answer: x.value,
      score,
      rawScore,
    }))
  }

  /** Backfills closest stored questions restricted to `modules` when general options returned fewer than 4 pills. */
  closestInModules(
    question: string,
    modules: ReadonlySet<string>,
    limit = 3,
    names: readonly string[] = []
  ): (StoredQuestion & { score: number })[] {
    if (!modules.size) return []
    const whole = question.trim()
    const own = key(whole)
    const parts = whole
      .split(PARTS)
      .map((p) => p.trim())
      .filter((p) => this.folder.tokens(p, true).length >= 2)
    const lists = (parts.length > 1 ? [whole, ...parts] : [whole]).map((p) =>
      this.ranker
        .ranked(p, names)
        .filter(
          (x) =>
            modules.has(x.id.split(/[#/]/)[0]) &&
            x.parts.names.length === 0 &&
            x.parts.held >= 0.24 &&
            x.score >= 0.2
        )
        .slice(0, limit * 2)
    )
    const out: LessonAnswer[] = []
    for (let i = 0; i < limit * 2; i++)
      for (const list of lists) {
        const x = list[i]
        if (!x || out.length >= limit || key(x.asked) === own) continue
        if (!out.some((o) => o.value === x.value || this.alike(o.asked, x.asked))) out.push(x)
      }
    return out.map((x) => ({ id: x.id, question: x.asked, answer: x.value, score: x.score }))
  }

  private sharesNamedEntity(asked: string, entityTokens: ReadonlySet<string>): boolean {
    const toks = new Set(this.folder.tokens(asked, true))
    for (const t of entityTokens) if (toks.has(t)) return true
    return false
  }

  /** Two wordings of one question. */
  private alike(a: string, b: string): boolean {
    const x = new Set(this.folder.tokens(a, true))
    const y = new Set(this.folder.tokens(b, true))
    const both = [...x].filter((t) => y.has(t)).length
    return both >= 0.8 * Math.min(x.size, y.size) && both >= 0.6 * Math.max(x.size, y.size)
  }
}

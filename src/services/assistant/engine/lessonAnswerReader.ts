// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Answers a question with the lesson's own sentences. A section or step of a lesson holds the questions it answers, each with
 * the sentences that answer it, copied word for word, and a label when they are an example, an estimate, a draft or a plan.
 * This reader only picks which of them the visitor asked for; it knows no lesson and writes nothing.
 */
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { actOf, type Act, type Folder } from './hubText'
import { onlyExplains, frameOf, missingNames, sameQuestion, thingsOf, type QuestionFrame } from './questionFrame'

export interface LessonAnswer {
  /** The section or step it stands in. */
  id: string
  /** The question the sentences answer. Always shown with them, so a neighbouring question is never passed off as the visitor's. */
  asked: string
  /** The label, if any, and the lesson's sentences. */
  value: string
  score: number
  parts: Parts
}
interface Item {
  id: string
  question: string
  value: string
  act: Act
  asks: Set<string>
  says: Set<string>
  about: Set<string>
  frame: QuestionFrame
  /** What the answer and its section speak of. */
  covers: Set<string>
  vec: Float32Array | null
}
const PRECISE = new Set<Act>(['why', 'howmany', 'when', 'who'])
/** A stored question can hold a second one ("..., and why"), and an answer that counts or dates holds a figure. */
const within = (x: Item, act: Act) =>
  act === 'howmany' || act === 'when' ? /\d/.test(x.value) && x.act !== 'why' : !PRECISE.has(act) && x.act !== 'why'

/** How a question and a stored question compare; shares are weighted by how rare each word is in the Hub. */
export interface Parts {
  /** Share of the question that the stored question holds. */
  asks: number
  /** The same, with the sentences and the lesson's name. */
  held: number
  /** Share of the stored question that the question holds. */
  focus: number
  /** How close the meanings of their words are (0 to 1). */
  alike: number
  /** Both ask for the same kind of answer, or neither for a reason, a count, a date or a person. */
  fitsAct: boolean
  /** Read by kind, subject and object, both ask the same. */
  same: boolean
  /** Words of the question that are a name or a number and are not in the item. */
  names: string[]
}

/**
 * The rule for a direct answer, measured on 160 reworded questions, 160 near misses and 480 earlier test questions: most of
 * the question is covered, no name or number of it is missing, and both the words and the meaning are close.
 */
const answersIt = (p: Parts) =>
  p.names.length === 0 && p.held >= 0.55 && p.focus >= 0.42 && p.alike >= 0.5 && p.focus + p.alike >= 1.1 && p.fitsAct
/** Close enough to list the section with what it says. */
const isNear = (x: LessonAnswer) => x.parts.names.length === 0 && x.score >= 0.45 && x.parts.held >= 0.5

export class LessonAnswers {
  private readonly items: Item[] = []
  private readonly folder: Folder
  private readonly weightOf: (t: string) => number
  private readonly meaning: (text: string) => Float32Array | null

  constructor(
    text: KnowledgeTextFile,
    titleOf: (id: string) => string | null,
    folder: Folder,
    weightOf: (t: string) => number,
    meaning: (text: string) => Float32Array | null
  ) {
    this.folder = folder
    this.weightOf = weightOf
    this.meaning = meaning
    for (const [id, e] of Object.entries(text.entries ?? {})) {
      const title = e.answers?.length ? titleOf(id) : null
      if (title === null) continue
      const about = new Set(folder.tokens(title, true))
      for (const a of e.answers!) {
        const said = a.quote.join(a.quote.length > 2 && !a.flow ? '\n' : ' ')
        const says = new Set(folder.tokens(said, true))
        const covers = thingsOf([...says, ...about])
        // every wording finds the answer; the visitor is shown the question as the lesson asks it
        for (const way of [a.question, ...(a.asks ?? [])])
          this.items.push({
            id,
            question: a.question,
            value: a.status ? `${a.status}: ${said}` : said,
            act: actOf(way),
            asks: new Set(folder.tokens(way, true)),
            says,
            about,
            frame: frameOf(way, folder),
            covers,
            vec: meaning(way),
          })
      }
    }
  }

  private scoreItem(
    x: Item,
    toks: readonly string[],
    own: ReadonlySet<string>,
    total: number,
    act: Act,
    vec: Float32Array | null,
    frame: QuestionFrame,
    names: readonly string[]
  ): LessonAnswer {
    const w = (t: string) => this.weightOf(t)
    const sum = (s: Iterable<string>, keep: (t: string) => boolean) => {
      let n = 0
      for (const t of s) if (keep(t)) n += w(t)
      return n
    }
    const parts: Parts = {
      asks: sum(toks, (t) => x.asks.has(t)) / total,
      held: sum(toks, (t) => x.asks.has(t) || x.says.has(t) || x.about.has(t)) / total,
      focus: sum(x.asks, (t) => own.has(t)) / Math.max(1e-9, sum(x.asks, () => true)),
      alike: vec && x.vec ? vec.reduce((a, v, i) => a + v * x.vec![i], 0) : 0,
      fitsAct: act === x.act || !(PRECISE.has(act) || PRECISE.has(x.act)) || within(x, act),
      same:
        sameQuestion(frame, x.frame, x.covers, w) &&
        !missingNames(names, frame, x.covers).some((n) => !x.frame.things.has(n)),
      names: names.filter((t) => !x.asks.has(t) && !x.says.has(t)),
    }
    const score = 0.3 * parts.asks + 0.25 * parts.held + 0.2 * parts.focus + 0.25 * parts.alike
    return { id: x.id, value: x.value, asked: x.question, parts, score }
  }

  evaluate(
    question: string,
    names: readonly string[],
    targetId: string,
    targetQuestion: string
  ): LessonAnswer | null {
    const toks = [...new Set(this.folder.tokens(question, true))]
    const total = toks.reduce((n, t) => n + this.weightOf(t), 0)
    if (!total) return null
    const own = new Set(toks)
    const act = actOf(question)
    const vec = this.meaning(question)
    const frame = frameOf(question, this.folder)
    let best: LessonAnswer | null = null
    for (const x of this.items) {
      if (x.id !== targetId || x.question !== targetQuestion) continue
      const cand = this.scoreItem(x, toks, own, total, act, vec, frame, names)
      if (!best || cand.score > best.score) best = cand
    }
    return best
  }

  ranked(question: string, names: readonly string[] = []): LessonAnswer[] {
    const toks = [...new Set(this.folder.tokens(question, true))]
    const total = toks.reduce((n, t) => n + this.weightOf(t), 0)
    if (!total) return []
    const own = new Set(toks)
    const act = actOf(question)
    const vec = this.meaning(question)
    const frame = frameOf(question, this.folder)
    return this.items
      .map((x) => this.scoreItem(x, toks, own, total, act, vec, frame, names))
      .sort((a, b) => b.score - a.score)
  }

  /** The answer to this question, or null; and the closest sections, one entry each, to list. */
  read(question: string, names: readonly string[], limit = 2): { answer: LessonAnswer | null; near: LessonAnswer[] } {
    const all = this.ranked(question, names)
    const near: LessonAnswer[] = []
    for (const x of all) {
      if (near.length >= limit || x.score < 0.45) break
      if (isNear(x) && !near.some((n) => n.id === x.id)) near.push(x)
    }
    // first the closest one that asks the same, by kind, subject and object; else the one whose words and meaning are close
    const same = all.find((x) => x.parts.same)
    return { answer: same ?? (all[0] && answersIt(all[0].parts) && !onlyExplains(question, all[0].asked) ? all[0] : null), near }
  }
}

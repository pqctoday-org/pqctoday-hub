// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Which question the Hub holds a visitor means, however they put it. A table made when the site is built gives each word and
 * word pair its weight for each stored question; here the weights are only added up. No model runs and nothing is written: the
 * answer shown is the lesson's own, and a stored question that has left the lesson is ignored.
 */
import { fitsKind } from './questionFrame'

export interface QuestionMatcherData {
  /** Ids of the stored answers, in the order of the table's columns. One more column stands for "none of them". */
  classes: string[]
  features: string[]
  bigram: number
  scale: number
  bias: number[]
  /** One row of whole numbers for each feature, then one for each dimension of the meaning. */
  weightsB64: string
}
/** The words of a text as the engine folds them, with their weights. */
export interface MatcherWords {
  tokens: string[]
  asked: string[]
  weightOf: (t: string) => number
  meaning: Float32Array | null
}
export interface QuestionMatch {
  id: string
  /** How sure the table is that this is the question (0 to 1). */
  score: number
}
export interface QuestionReading {
  /** The stored questions, most likely first. */
  ranked: QuestionMatch[]
  /** How likely it is that no stored question fits. */
  none: number
}

const ASKS =
  /^(?:what|which|who|when|where|why|how|is|are|do|does|did|can|could|should|will|would|any|anyone)\b/i
/** People tell their situation and then ask. The question is read as a whole and by each sentence that asks. */
export function readingsOf(question: string): string[] {
  const parts = question
    .split(/(?<=[.?!;])\s+|\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
  const asks = parts.length > 1 ? parts.filter((p) => p.endsWith('?') || ASKS.test(p)) : []
  return [...new Set([question, ...asks])]
}

/** From here the stored answer is given as the answer; measured on questions with a known right answer. */
const SURE = 0.6
/** From here it is shown as the closest question the Hub can answer, and named so. */
const CLOSE = 0.28
/** From here it is offered as a question to press. */
const OFFER = 0.08

export class QuestionMatcher {
  private readonly rowOf: Map<string, number>
  private readonly weights: Int8Array
  private readonly data: QuestionMatcherData
  private readonly wordsOf: (text: string) => MatcherWords

  constructor(data: QuestionMatcherData, wordsOf: (text: string) => MatcherWords) {
    this.data = data
    this.wordsOf = wordsOf
    this.rowOf = new Map(data.features.map((f, i) => [f, i]))
    this.weights = Int8Array.from(atob(data.weightsB64), (c) => c.charCodeAt(0))
  }

  private one(text: string): { score: Float64Array; none: number } {
    const { classes, features, bigram, scale, bias } = this.data
    const width = classes.length + 1
    const { tokens, asked, weightOf, meaning } = this.wordsOf(text)
    const found = new Map<string, number>(tokens.map((t) => [t, weightOf(t)]))
    for (let i = 0; i + 1 < asked.length; i++) found.set(`${asked[i]} ${asked[i + 1]}`, bigram)
    let sq = 0
    for (const v of found.values()) sq += v * v
    const length = Math.sqrt(sq) || 1
    const sum = Float64Array.from(bias)
    const add = (row: number, v: number) => {
      for (let c = 0; c < width; c++) sum[c] += this.weights[row * width + c] * scale * v
    }
    for (const [f, v] of found) {
      const row = this.rowOf.get(f)
      if (row !== undefined) add(row, v / length)
    }
    meaning?.forEach((v, d) => add(features.length + d, v))
    const top = Math.max(...sum)
    let total = 0
    for (let c = 0; c < width; c++) total += sum[c] = Math.exp(sum[c] - top)
    for (let c = 0; c < width; c++) sum[c] /= total
    return { score: sum, none: sum[width - 1] }
  }

  read(question: string): QuestionReading {
    let best: { score: Float64Array; none: number } | null = null
    let lead = -Infinity
    readingsOf(question).forEach((text, i) => {
      const r = this.one(text)
      const by = Math.max(...r.score.subarray(0, -1)) - r.none - (i ? 0.05 : 0)
      if (by > lead) {
        lead = by
        best = r
      }
    })
    const { score, none } = best!
    return {
      ranked: this.data.classes
        .map((id, c) => ({ id, score: score[c] }))
        .sort((a, b) => b.score - a.score),
      none,
    }
  }
}

/** What to do with the most likely stored question: answer with it, show it as the closest one, or neither. */
export function decide(
  asked: string,
  stored: string,
  score: number,
  none: number
): 'answer' | 'closest' | null {
  if (score < CLOSE || score <= 2 * none) return null
  const fit = fitsKind(asked, stored)
  if (fit === 'other') return null
  return score >= SURE && fit === 'same' ? 'answer' : 'closest'
}
/** The stored questions worth offering: likely enough, and not far less likely than that none fits. */
export const offers = (r: QuestionReading, most = 3): QuestionMatch[] =>
  r.ranked.slice(0, most).filter((x) => x.score >= OFFER && x.score >= 0.25 * r.none)

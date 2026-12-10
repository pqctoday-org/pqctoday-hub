// SPDX-License-Identifier: AGPL-3.0-only
// The shape the AI page's record viewer shows a document's findings in. The findings are the
// REVIEWED rows of the AI references' findings CSV (aiReferencesData.ts), mapped into this shape
// by the page; nothing unreviewed is shown.
import type { AiTag } from './aiReferencesData'

export type { AiTag }

export interface AiAnswer {
  question: number
  choice: string
  answer: string
  quotes: string[]
}
export interface AiFinding {
  topic: AiTag
  /** 'own work', or 'relayed from <source>' when the document reports someone else's result. */
  claimSource: string
  area: string
  shown: string
  models: string[]
  evidence: string
  result: string
  conditions: string
  quotes: string[]
  answers: AiAnswer[]
}
export interface AiCoverage {
  number: number
  group: string
  question: string
  answeredBy: number
}
export interface AiDocExtraction {
  docId: string
  summary: string
  /** From the extraction: the topics of its kept findings, and the checked date. */
  tags?: AiTag[]
  date?: string
  revised?: { date: string; version: string }
  findings: AiFinding[]
  coverage: AiCoverage[]
}

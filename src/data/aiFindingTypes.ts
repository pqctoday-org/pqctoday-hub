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

export interface AiGuidance {
  issuer: string
  whatToDo: string
  deadline: string
  quotes: string[]
}

export type AiCryptoRubric = Record<string, string>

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
  rubric?: AiCryptoRubric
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
  guidance?: AiGuidance[]
  coverage: AiCoverage[]
  reviewedBy?: string
  reviewedAt?: string
}

/** Canonical AI finding questions (Groups A–C, matching the enrichment rubric). */
export const AI_FINDING_QUESTIONS: readonly {
  number: number
  group: 'A' | 'B' | 'C'
  question: string
}[] = [
  { number: 1, group: 'A', question: 'What did the AI find?' },
  {
    number: 2,
    group: 'A',
    question: 'How many of its findings were real, and how many false alarms?',
  },
  { number: 3, group: 'A', question: 'How were the findings checked?' },
  { number: 4, group: 'A', question: 'What was it tested on?' },
  { number: 5, group: 'A', question: 'How long did it take, and what did it cost?' },
  {
    number: 6,
    group: 'A',
    question:
      'Can AI list the cryptography a system uses and flag what quantum computers would break?',
  },
  { number: 7, group: 'B', question: 'Did AI write fixes, and were they correct?' },
  { number: 8, group: 'B', question: "Did the software's maintainers accept the fixes?" },
  { number: 9, group: 'B', question: 'Did AI help move systems to post-quantum cryptography?' },
  { number: 10, group: 'B', question: 'Where did a person have to approve or step in?' },
  { number: 11, group: 'B', question: 'What limits were placed on the AI agent?' },
  {
    number: 12,
    group: 'B',
    question: 'Is it used in real operations or only in tests, and for how long?',
  },
  {
    number: 13,
    group: 'B',
    question: 'Are defenders keeping up: time to patch against time to exploit?',
  },
  {
    number: 14,
    group: 'B',
    question: 'Did AI orchestrate proactive remediation in anticipation of attacks?',
  },
  {
    number: 15,
    group: 'B',
    question: 'Did AI orchestrate reactive incident response and remediation?',
  },
  {
    number: 16,
    group: 'C',
    question: 'Did AI break or weaken an algorithm or its implementation?',
  },
  { number: 17, group: 'C', question: 'Which cryptography is affected?' },
  { number: 18, group: 'C', question: 'Did someone independent confirm it?' },
  { number: 19, group: 'C', question: 'Was it fixed (patch, parameter change, withdrawal)?' },
  { number: 20, group: 'C', question: 'Which attackers use AI, and for what?' },
  { number: 21, group: 'C', question: 'Does AI bring the quantum threat closer, and how?' },
  { number: 22, group: 'C', question: 'Which models can do it?' },
  { number: 23, group: 'C', question: 'How was an AI system itself attacked or protected?' },
]

/** Build question coverage counts from a document's reviewed findings. */
export function buildAiCoverage(findings: AiFinding[]): AiCoverage[] {
  return AI_FINDING_QUESTIONS.map((q) => ({
    ...q,
    answeredBy: findings.filter((f) => f.answers.some((a) => a.question === q.number && a.answer))
      .length,
  }))
}

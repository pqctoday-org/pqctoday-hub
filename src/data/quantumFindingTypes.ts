// SPDX-License-Identifier: AGPL-3.0-only
// The shape the Quantum page's record viewer shows a document's findings in. The findings are
// the REVIEWED rows of the Quantum references' findings CSV (quantumReferencesData.ts), mapped
// into this shape by the page; nothing unreviewed is shown.
import type {
  QuantumArea,
  QuantumDirection,
  QuantumSide,
  QuantumTopic,
} from './quantumReferencesData'

export type { QuantumArea, QuantumDirection, QuantumSide, QuantumTopic }

/** The 17 finding-level questions (groups A–D) from the Quantum tracking schema. */
export interface QuantumQuestionMeta {
  number: number
  group: 'A' | 'B' | 'C' | 'D'
  question: string
}

export const QUANTUM_QUESTIONS: readonly QuantumQuestionMeta[] = [
  { number: 1, group: 'A', question: 'What was built or demonstrated?' },
  { number: 2, group: 'A', question: 'Which qubit technology?' },
  { number: 3, group: 'A', question: 'How many physical qubits?' },
  { number: 4, group: 'A', question: 'How many logical qubits, and at what logical error rate?' },
  { number: 5, group: 'A', question: 'What gate fidelity or error rate is reported?' },
  { number: 6, group: 'A', question: 'Is it demonstrated, or a roadmap target?' },
  { number: 7, group: 'B', question: 'Which algorithm does it threaten?' },
  { number: 8, group: 'B', question: 'What resources does it say are needed to break it?' },
  { number: 9, group: 'B', question: 'Does it change an earlier estimate, and by how much?' },
  { number: 10, group: 'B', question: 'When does it expect a CRQC?' },
  {
    number: 11,
    group: 'C',
    question:
      'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
  },
  { number: 12, group: 'C', question: 'Over what distance or at what rate?' },
  { number: 13, group: 'C', question: 'Was a weakness or attack on it shown?' },
  {
    number: 14,
    group: 'C',
    question: 'Is it certified, validated or standardised, and against what?',
  },
  { number: 15, group: 'D', question: 'What limitation or barrier does it state?' },
  { number: 16, group: 'D', question: 'Is the claim independently confirmed?' },
  { number: 17, group: 'D', question: 'Who made the claim?' },
] as const

// ---- Findings: each is filed by side and direction (owner, 9 Dec 2026:
// "track both progress and limitations"). 'general' is a finding on neither side.
export interface QuantumAnswer {
  question: number
  choice: string
  answer: string
  quotes: string[]
}
export interface QuantumFinding {
  topic: QuantumTopic
  side: QuantumSide | 'general'
  direction: QuantumDirection
  /** On the protection side: which technology. */
  technology?: QuantumArea
  shown: string
  when: string
  organisation: string
  /** demonstrated, simulated, assessment, forecast, roadmap or other. */
  status: string
  /** 'own work', or 'relayed from <source>' when the document reports someone else's result. */
  claimSource: string
  /** Quantitative milestone figures when stated by the finding. */
  physicalQubits?: string
  logicalQubits?: string
  errorRate?: string
  algorithmThreatened?: string
  resourcesNeeded?: string
  crqcExpected?: string
  quotes: string[]
  answers: QuantumAnswer[]
  reviewedBy?: string
  reviewedAt?: string
}
export interface QuantumGuidance {
  issuer: string
  whatToDo: string
  deadline: string
  quotes: string[]
}
export interface QuantumStandard {
  specifies: string
  version: string
  status: string
  quotes: string[]
}
export interface QuantumCoverage {
  number: number
  group: string
  question: string
  answeredBy: number
}
export interface QuantumDocExtraction {
  docId: string
  summary: string
  date: string
  topics: QuantumTopic[]
  findings: QuantumFinding[]
  standard?: QuantumStandard
  guidance: QuantumGuidance[]
  coverage: QuantumCoverage[]
  reviewedBy?: string
  reviewedAt?: string
}

/** Canonical Quantum finding questions (Groups A–D, matching the enrichment rubric). */
export const QUANTUM_FINDING_QUESTIONS: readonly {
  number: number
  group: 'A' | 'B' | 'C' | 'D'
  question: string
}[] = [
  { number: 1, group: 'A', question: 'What was built or demonstrated?' },
  { number: 2, group: 'A', question: 'Which qubit technology?' },
  { number: 3, group: 'A', question: 'How many physical qubits?' },
  { number: 4, group: 'A', question: 'How many logical qubits, and at what logical error rate?' },
  { number: 5, group: 'A', question: 'What gate fidelity or error rate is reported?' },
  { number: 6, group: 'A', question: 'Is it demonstrated, or a roadmap target?' },
  { number: 7, group: 'B', question: 'Which algorithm does it threaten?' },
  { number: 8, group: 'B', question: 'What resources does it say are needed to break it?' },
  { number: 9, group: 'B', question: 'Does it change an earlier estimate, and by how much?' },
  { number: 10, group: 'B', question: 'When does it expect a CRQC?' },
  {
    number: 11,
    group: 'C',
    question: 'What QKD, QRNG, quantum network or quantum-based cryptography system is deployed or tested?',
  },
  { number: 12, group: 'C', question: 'Over what distance or at what rate?' },
  { number: 13, group: 'C', question: 'Was a weakness or attack on it shown?' },
  {
    number: 14,
    group: 'C',
    question: 'Is it certified, validated or standardised, and against what?',
  },
  { number: 15, group: 'D', question: 'What limitation or barrier does it state?' },
  { number: 16, group: 'D', question: 'Is the claim independently confirmed?' },
  { number: 17, group: 'D', question: 'Who made the claim?' },
]

/** Build question coverage counts from a document's reviewed findings. */
export function buildQuantumCoverage(findings: QuantumFinding[]): QuantumCoverage[] {
  return QUANTUM_FINDING_QUESTIONS.map((q) => ({
    ...q,
    answeredBy: findings.filter((f) => f.answers.some((a) => a.question === q.number && a.answer))
      .length,
  }))
}

/** Derive question coverage directly from reviewed findings' answers. */
export function buildQuantumCoverage(findings: QuantumFinding[]): QuantumCoverage[] {
  return QUANTUM_QUESTIONS.map((q) => ({
    number: q.number,
    group: q.group,
    question: q.question,
    answeredBy: findings.filter((f) => f.answers.some((a) => a.question === q.number && a.answer))
      .length,
  }))
}

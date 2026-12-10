// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE (local only): the shape of the quantum extraction's PROPOSED findings, shown on the
// Quantum page until a review state exists. The document list and its vocabularies are the
// Quantum references' own CSV (quantumReferencesData.ts).
import type {
  QuantumArea,
  QuantumDirection,
  QuantumSide,
  QuantumTopic,
} from './quantumReferencesData'

export type { QuantumArea, QuantumDirection, QuantumSide, QuantumTopic }

// ---- Proposed findings (not approved): each is filed by side and direction (owner, 9 Dec 2026:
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
  quotes: string[]
  answers: QuantumAnswer[]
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
}

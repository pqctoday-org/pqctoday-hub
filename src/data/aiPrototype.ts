// SPDX-License-Identifier: AGPL-3.0-only
// PROTOTYPE data for the AI page (local only): candidates not yet admitted, sample capabilities
// and the proposed findings' shape. The AI list itself is its own CSV (aiReferencesData.ts).
import type { AiTag } from './aiReferencesData'

export type { AiTag }
export type AiEvidence = 'independent-test' | 'real-attacks' | 'developer-report'
export type AiArea = 'agentic' | 'research' | 'detection-remediation'

export interface AiOwnDoc {
  id: string
  title: string
  url: string
  publisher: string
  date: string
  kind: string
  tags: AiTag[]
  /** A later version of the same document (arXiv v2): when and which. */
  revised?: { date: string; version: string }
}
export interface AiCapability {
  date: string
  area: AiArea
  model: string
  shown: string
  evidence: AiEvidence
  source: string
  referenceId?: string
}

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

// The AI list itself is the AI references' own CSV (aiReferencesData.ts).

// AI-only documents (candidates from the 8 Dec search; not admitted, shown for layout).
export const AI_OWN_DOCS: AiOwnDoc[] = [
  {
    id: 'AI-0006',
    title: 'CryptanalysisBench: Can LLMs do Cryptanalysis?',
    url: 'https://arxiv.org/abs/2607.18538',
    publisher: 'arXiv (Fluri, Shafran, Carlini, Jagielski et al.)',
    date: '2026-07-20',
    kind: 'preprint',
    tags: ['threat'],
  },
  {
    id: 'AI-0001',
    title: 'CWE-bench: agents finding and repairing weaknesses',
    url: 'https://arxiv.org/abs/2610.17020',
    publisher: 'arXiv',
    date: '2026-10-12',
    kind: 'preprint',
    tags: ['detection', 'remediation'],
    revised: { date: '2026-11-07', version: 'v2' },
  },
  {
    id: 'AI-0002',
    title: 'PatchBench: proof-of-concept checks inflate agents’ solve rate',
    url: 'https://arxiv.org/abs/2609.04075',
    publisher: 'arXiv',
    date: '2026-09-03',
    kind: 'preprint',
    tags: ['remediation'],
  },
  {
    id: 'AI-0003',
    title: 'ENISA view on cybersecurity in the frontier AI era',
    url: 'https://www.enisa.europa.eu/sites/default/files/2026-07/ENISA%20view%20on%20cybersecurity%20in%20the%20frontier%20AI%20era_en_0.pdf',
    publisher: 'ENISA',
    date: '2026-07-01',
    kind: 'official-body',
    tags: ['detection', 'remediation'],
  },
  {
    id: 'AI-0004',
    title: 'Microsoft threat detection agent: 80.1% precision over 120 days',
    url: 'https://arxiv.org/abs/2605.20896',
    publisher: 'arXiv',
    date: '2026-05-20',
    kind: 'preprint',
    tags: ['detection'],
  },
  {
    id: 'AI-0005',
    title: 'ZeroDayBench: frontier models on zero-day tasks',
    url: 'https://arxiv.org/abs/2603.02297',
    publisher: 'arXiv',
    date: '2026-03-02',
    kind: 'preprint',
    tags: ['detection', 'remediation'],
  },
]

export const AI_CAPABILITIES: AiCapability[] = [
  {
    date: '2026-12-01',
    area: 'agentic',
    model: 'GPT-6 and GPT-6.2 Astra',
    shown: 'Solved AISI’s hardest cyber range in 11 and 12 of 12 runs, safeguards disabled',
    evidence: 'independent-test',
    source: 'AISI',
    referenceId: 'AISI-GPT-6-Astra-Zero-Energy-2026',
  },
  {
    date: '2026-11-16',
    area: 'agentic',
    model: 'Several (threat actors)',
    shown:
      'Move from basic prompting to autonomous multi-agent frameworks for exploit development and intrusion',
    evidence: 'real-attacks',
    source: 'Google GTIG',
    referenceId: 'GTIG-AI-Threat-Tracker-Agentic-Threat-Activity-Crosses-a-Sig',
  },
  {
    date: '2026-09-17',
    area: 'agentic',
    model: 'GLM-5.3 (open weights)',
    shown:
      'Most cyber-capable open-weight model at that date, about four months behind the US frontier',
    evidence: 'independent-test',
    source: 'NIST CAISI',
    referenceId: 'CAISI-GLM-5-3-Cyber-Assessment-2026',
  },
  {
    date: '2026-04-30',
    area: 'agentic',
    model: 'GPT-5.5',
    shown: 'Completed AISI’s 32-step attack range in 2 of 10 attempts',
    evidence: 'independent-test',
    source: 'AISI',
    referenceId: 'AISI-GPT-5-5-Cyber-Evaluation-2026',
  },
  {
    date: '2026-04-13',
    area: 'agentic',
    model: 'Claude Mythos Preview',
    shown: 'Completed the same range in 3 of 10 attempts; it has no active defenders',
    evidence: 'independent-test',
    source: 'AISI',
    referenceId: 'AISI-Claude-Mythos-Preview-Cyber-Evaluation-2026',
  },
  {
    date: '2026-12-05',
    area: 'research',
    model: 'Unreleased models (not named)',
    shown:
      'Researchers found undisclosed weaknesses in some internet cryptography while testing them',
    evidence: 'developer-report',
    source: 'Anthropic and OpenAI',
    referenceId: 'Anthropic-OpenAI-Joint-Statement-Cryptography-2026',
  },
  {
    date: '2026-11',
    area: 'research',
    model: 'Internal research Claude model',
    shown: 'Lattice cryptography results, formalised in Lean 4',
    evidence: 'developer-report',
    source: 'Anthropic',
    referenceId: 'Anthropic-Formal-Math-Lattices',
  },
  {
    date: '2026-07-28',
    area: 'research',
    model: 'Claude Mythos Preview',
    shown: 'Improved attacks on HAWK and reduced-round AES',
    evidence: 'developer-report',
    source: 'Anthropic',
    referenceId: 'Discovering-cryptographic-weaknesses-with-Claude',
  },
  {
    date: '2026-05-22',
    area: 'detection-remediation',
    model: 'Project Glasswing',
    shown: 'AI-assisted vulnerability discovery in critical software',
    evidence: 'developer-report',
    source: 'Anthropic',
    referenceId: 'Project-Glasswing-An-initial-update',
  },
]

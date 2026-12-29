// SPDX-License-Identifier: AGPL-3.0-only
export type QuestionType = 'multiple-choice' | 'true-false' | 'multi-select'

/**
 * Canonical quiz category vocabulary (runtime value).
 *
 * Single source of truth for quiz categories: the `QuizCategory` type is
 * derived from this array, and the data-integrity validator
 * (the cross-reference data check, check C8) imports it so the
 * validator can never drift from the app vocabulary.
 * Add new categories HERE (and give them metadata in
 * src/data/quizDataLoader.ts CATEGORY_CONFIG, which is exhaustively typed).
 */
export const QUIZ_CATEGORIES = [
  'pqc-fundamentals',
  'algorithm-families',
  'nist-standards',
  'migration-planning',
  'compliance',
  'protocol-integration',
  'industry-threats',
  'crypto-operations',
  'digital-assets',
  'tls-basics',
  'pki-infrastructure',
  'digital-id',
  '5g-security',
  'quantum-threats',
  'hybrid-crypto',
  'crypto-agility',
  'vpn-pqc',
  'ssh-pqc',
  'stateful-signatures',
  'email-signing',
  'kms-pqc',
  'hsm-pqc',
  'pqc-hw-acceleration',
  'entropy-randomness',
  'merkle-tree-certs',
  'qkd',
  'code-signing',
  'api-security-jwt',
  'iot-pqc',
  'pqc-risk-management',
  'pqc-business-case',
  'pqc-governance',
  'compliance-strategy',
  'migration-program',
  'vendor-risk',
  'data-asset-sensitivity',
  'standards-bodies',
  'web-gateway-pqc',
  'emv-payment-pqc',
  'ai-security-pqc',
  'ot-pqc',
  'healthcare-pqc',
  'aerospace-pqc',
  'automotive-pqc',
  'crypto-dev-apis',
  'confidential-computing',
  'homomorphic-encryption',
  'platform-eng-pqc',
  'secrets-management-pqc',
  'network-security-pqc',
  'database-encryption-pqc',
  'iam-pqc',
  'secure-boot-pqc',
  'os-pqc',
  'exec-quantum-impact',
  'dev-quantum-impact',
  'arch-quantum-impact',
  'ops-quantum-impact',
  'research-quantum-impact',
  'pqc-testing-validation',
  'crypto-mgmt-modernization',
  'slh-dsa',
  'mls-group-messaging',
  'pqc-candidates',
  'sbom',
  'cbom',
  'crypto-registry',
  'verification-closure',
  'pqc-grc',
  'skills-team-structure',
  'soc-implementation-pqc',
  'dnssec-pqc',
  'crypto-product-certification',
  'fips-140-3-certification',
  'cc-eucc-certification',
  'pci-certification',
  // 09-28 (sim content integration): the Simulation's comprehension check for
  // these modules needs questions, and questions need a category.
  'government-defense-pqc',
  'pki-enrollment-protocols',
  'acvp-lab-workflow',
  // 10-29: LM-078, Software Supply Chain PQC.
  'software-supply-chain-pqc',
  // 10-01: LM-073, the Curious role guide for non-technical roles.
  'talking-about-pqc',
  // 10-29: LM-077, Media, Entertainment & DRM PQC.
  'media-drm-pqc',
  // 11-21: LM-087, AI as an Attacker of Cryptography.
  'ai-crypto-threats',
  // 12-18: Trust Services (eIDAS / ETSI) post-quantum migration.
  'trust-services-pqc',
  // 12-29: LM-091, Telecom Industry PQC.
  'telecom-pqc',
] as const

export type QuizCategory = (typeof QUIZ_CATEGORIES)[number]

export interface QuizOption {
  id: string
  text: string
}

export interface QuizQuestion {
  id: string
  category: QuizCategory
  type: QuestionType
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  /** Controls pool eligibility: 'both' = all modes, 'quick' = quick quiz only, 'full' = full assessment only */
  quizMode: 'quick' | 'full' | 'both'
  question: string
  options: QuizOption[]
  /** For multiple-choice and true-false: single correct option ID. For multi-select: array of correct option IDs. */
  correctAnswer: string | string[]
  /** Educational explanation shown after answering */
  explanation: string
  /** Optional link to relevant app page for deeper learning */
  learnMorePath?: string
  /**
   * Provenance (added 2026-08-10). `source` names the document the question's
   * correct answer rests on — a library reference_id where one exists, or the
   * document's own title; `sourceUrl` is the link to it.
   *
   * Distinct from `learnMorePath`, which points at OUR page about the topic:
   * that is a teaching link, not a citation, and the quiz source's trust chain
   * read n/a for exactly that reason — nothing recorded where a claim came
   * from. Optional on purpose: the columns start empty across all 1,027 rows
   * and are filled by review, never generated, so a populated value always
   * means someone checked.
   */
  source?: string
  sourceUrl?: string
  /** Personas that this question is relevant for */
  personas: string[]
  /** Industries this question is relevant to (empty = industry-agnostic, always included) */
  industries: string[]
}

export interface QuizCategoryMeta {
  id: QuizCategory
  label: string
  description: string
  icon: string
  questionCount: number
}

export interface QuizSessionState {
  selectedCategories: QuizCategory[]
  questions: QuizQuestion[]
  currentIndex: number
  answers: Record<string, string | string[]>
  results: Record<string, boolean>
  hasSubmittedCurrent: boolean
  isComplete: boolean
  startedAt: number
}

export interface CategoryScore {
  correct: number
  total: number
  percentage: number
}

export interface QuizScoreSummary {
  overall: CategoryScore
  byCategory: Partial<Record<QuizCategory, CategoryScore>>
  byDifficulty: Record<string, CategoryScore>
  timeSpentSeconds: number
}

export type QuizMode = 'timed' | 'category'

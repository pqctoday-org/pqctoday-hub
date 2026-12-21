// SPDX-License-Identifier: AGPL-3.0-only
import type { Cswp39StepId } from '@/data/cswp39ZoneData'
import type { PersonaId } from '@/data/personaIds'

/**
 * Which published milestone, and whose, a visitor picked as their migration
 * deadline in the Assess timeline step. It is detail beside the five-value
 * `timelinePressure` summary, never a replacement for it: scoring reads only
 * `timelinePressure`, and the pair is absent for "own target" and "no deadline".
 */
export interface TimelineMilestone {
  /** The milestone's name as the timeline step shows it; identifies it within the country's list. */
  id: string
  /** The body that published it (short name). */
  authority: string
  /** The year the milestone ends, when the timeline gives one. */
  year?: number
}

export interface AssessmentInput {
  industry: string
  currentCrypto: string[]
  currentCryptoCategories?: string[]
  /** When true, user indicated they don't know their cryptographic algorithms. */
  currentCryptoUnknown?: boolean
  /** One or more sensitivity levels — risk scored against the highest selected. */
  dataSensitivity: string[]
  complianceRequirements: string[]
  migrationStatus: 'started' | 'planning' | 'not-started' | 'unknown'
  /** When true, user indicated they don't know their migration status. */
  migrationUnknown?: boolean
  country?: string
  /** Further jurisdictions whose frameworks also apply; `country` stays the main one. */
  additionalCountries?: string[]
  cryptoUseCases?: string[]
  /** One or more retention periods — HNDL risk uses the longest selected. */
  dataRetention?: string[]
  /** When true, user indicated they don't know their data retention period. */
  retentionUnknown?: boolean
  systemCount?: '1-10' | '11-50' | '51-200' | '200-plus'
  teamSize?: '1-10' | '11-50' | '51-200' | '200-plus'
  /** When true, user indicated they don't know their organizational scale. */
  scaleUnknown?: boolean
  cryptoAgility?: 'fully-abstracted' | 'partially-abstracted' | 'hardcoded' | 'unknown'
  /** When true, user indicated they don't know their crypto agility level. */
  agilityUnknown?: boolean
  infrastructure?: string[]
  vendorDependency?: 'heavy-vendor' | 'open-source' | 'mixed' | 'in-house'
  /** When true, user indicated they don't know their vendor dependency model. */
  vendorUnknown?: boolean
  timelinePressure?: 'within-1y' | 'within-2-3y' | 'internal-deadline' | 'no-deadline' | 'unknown'
  /** The published milestone the visitor picked, when they picked one. Detail only; scoring ignores it. */
  timelineMilestone?: TimelineMilestone
  /** When true, user indicated they don't know their timeline pressure. */
  timelineUnknown?: boolean
  /** How long signed artifacts / certificates must remain trusted (multi-select, HNFL uses longest). */
  credentialLifetime?: string[]
  /** When true, user indicated they don't know their credential lifetime. */
  credentialLifetimeUnknown?: boolean
  /** When true, user indicated they don't know their data sensitivity level. */
  sensitivityUnknown?: boolean
  /** When true, user indicated they don't know their compliance requirements. */
  complianceUnknown?: boolean
  /** When true, user indicated they don't know their crypto use cases. */
  useCasesUnknown?: boolean
  /** When true, user indicated they don't know their infrastructure. */
  infrastructureUnknown?: boolean
  /** Sub-categories per infrastructure layer (e.g., { Cloud: ['AWS KMS', 'Azure Key Vault'] }). */
  infrastructureSubCategories?: Record<string, string[]>
  /** Crypto libraries named in the infrastructure step (comprehensive assessments). */
  cryptoLibraries?: string[]
  /** Crypto / certificate automation named in the infrastructure step (comprehensive assessments). */
  infraAutomation?: string[]
  /** Active persona at assessment time — drives narrative framing and scoring adjustments. */
  persona?: PersonaId
  /** Set when the answers are a reference estate's (a fictional sample), not the reader's own. */
  scenarioEstateId?: string
}

export interface AlgorithmMigration {
  classical: string
  quantumVulnerable: boolean
  replacement: string
  urgency: 'immediate' | 'near-term' | 'long-term'
  notes: string
}

export interface ComplianceImpact {
  framework: string
  /** true = PQC required, false = not required, null = framework not in database */
  requiresPQC: boolean | null
  deadline: string
  notes: string
  /** The framework's published source, when the catalog row has one. */
  website?: string
  /** ISO date the catalog row was last checked against its source. */
  lastVerified?: string
  /** Whether the framework binds organisations like the reader's (catalog wording). */
  bindingStatus?: string
  /** Short citation of the instrument that makes it binding. */
  bindingBasis?: string
  /** fixed | phased | ongoing | none | unknown — why the row has (or lacks) a date. */
  deadlineKind?: string
}

export interface RecommendedAction {
  priority: number
  action: string
  category: 'immediate' | 'short-term' | 'long-term'
  relatedModule: string
  effort?: 'low' | 'medium' | 'high'
  /** CSWP.39 step this action belongs to (Govern→Inventory→Identify-gaps→Prioritise→Implement). */
  cswp39Step?: Cswp39StepId
  /**
   * Assess-wizard answers that triggered this action, encoded as `field:value`
   * pairs (e.g. `['dataRetention:25-plus', 'currentCrypto:RSA-2048']`). The
   * Report turns each into a plain-language label via `driverLabels.ts` and
   * surfaces them as a "Based on your answers:" tooltip.
   */
  drivers?: string[]
}

export interface CategoryScores {
  quantumExposure: number
  migrationComplexity: number
  regulatoryPressure: number
  organizationalReadiness: number
}

/**
 * The Applied Quantum framework's P3 risk lens (a derived view over the same
 * inputs, shown alongside the category scores — not a separate scoring engine).
 * hndl/tnfl/regulatory are exposure (higher = more risk); feasibility is ease of
 * migration (higher = easier to execute).
 */
export interface FrameworkRisk {
  hndl: number
  tnfl: number
  regulatory: number
  feasibility: number
}

export interface HNDLRiskWindow {
  dataRetentionYears: number
  /** The effective act-by year — the EARLIER of the CRQC estimate and the
   *  jurisdiction's regulatory mandate horizon. Kept for backwards compatibility;
   *  new copy should use crqcEstimateYear / regulatoryHorizonYear to avoid calling
   *  a regulatory deadline a "quantum threat" date. */
  estimatedQuantumThreatYear: number
  /** Cryptographically-relevant quantum computer (CRQC) arrival estimate.
   *  Optional for backward compatibility with older persisted/mocked windows. */
  crqcEstimateYear?: number
  /** Jurisdiction's regulatory mandate horizon, only when it binds earlier than
   *  the CRQC estimate. Undefined when no mandate is the earlier constraint. */
  regulatoryHorizonYear?: number
  currentYear: number
  isAtRisk: boolean
  riskWindowYears: number
  /** true when retention period is a conservative default (user selected "I don't know") */
  isEstimated?: boolean
}

export interface TNFLRiskWindow {
  credentialLifetimeYears: number
  /** Effective act-by year — earlier of the CRQC estimate and the regulatory
   *  mandate horizon. See HNDLRiskWindow for the split fields below. */
  estimatedQuantumThreatYear: number
  /** Cryptographically-relevant quantum computer (CRQC) arrival estimate.
   *  Optional for backward compatibility with older persisted/mocked windows. */
  crqcEstimateYear?: number
  /** Jurisdiction's regulatory mandate horizon, only when it binds earlier. */
  regulatoryHorizonYear?: number
  currentYear: number
  /** true only when signing algorithms are present AND credentials expire past the threat year */
  isAtRisk: boolean
  riskWindowYears: number
  hasSigningAlgorithms: boolean
  /** Use cases with tnflRelevance >= 7 */
  tnflRelevantUseCases: string[]
  /** true when credential lifetime is a conservative default (user selected "I don't know") */
  isEstimated?: boolean
}

export interface MigrationEffortItem {
  algorithm: string
  /** `critical` was in this enum but never emitted by the scoring engine nor
   *  handled by the Report UI (effortConfig/complexityConfig only cover the
   *  three levels). Dropped to make the type honest — add it back when
   *  scoring actually produces it AND the UI renders it. */
  complexity: 'low' | 'medium' | 'high'
  estimatedScope: 'quick-win' | 'moderate' | 'major-project' | 'multi-year'
  rationale: string
}

/** Human-readable explanations of what drives each category score. */
export interface CategoryDrivers {
  quantumExposure: string
  migrationComplexity: string
  regulatoryPressure: string
  organizationalReadiness: string
}

/** Summary of user selections for report context. */
export interface AssessmentProfile {
  industry: string
  country?: string
  /** Further jurisdictions whose frameworks also apply; `country` stays the main one. */
  additionalCountries?: string[]
  algorithmsSelected: string[]
  /** Coarse-grained crypto families the user selected (Key Exchange, Signatures, …).
   *  Useful when specific algos aren't known; feeds quantum-exposure scoring
   *  via a fallback branch in `computeQuantumExposure`. */
  algorithmCategories?: string[]
  /** Algorithms the report scored on the strength of a ticked family alone (no
   *  specific algorithm picked in it). Not part of `algorithmsSelected`. */
  algorithmsImplied?: string[]
  algorithmUnknown: boolean
  sensitivityLevels: string[]
  sensitivityUnknown: boolean
  complianceFrameworks: string[]
  complianceUnknown: boolean
  migrationStatus: string
  migrationUnknown: boolean
  mode: 'quick' | 'comprehensive'
  useCases?: string[]
  useCasesUnknown: boolean
  retentionPeriods?: string[]
  retentionUnknown: boolean
  credentialLifetimes?: string[]
  credentialLifetimeUnknown: boolean
  infrastructure?: string[]
  infrastructureUnknown: boolean
  infrastructureSubCategories?: Record<string, string[]>
  cryptoLibraries?: string[]
  infraAutomation?: string[]
  cryptoAgility?: string
  agilityUnknown: boolean
  vendorDependency?: string
  vendorUnknown: boolean
  systemScale?: string
  teamSize?: string
  scaleUnknown: boolean
  timelinePressure?: string
  /** The published milestone the visitor picked, when they picked one. Shared links and exports carry it. */
  timelineMilestone?: TimelineMilestone
  timelineUnknown: boolean
  /** Set when the answers are a reference estate's (a fictional sample), not the reader's own;
   *  shared links and exports carry it so the report can label itself. */
  scenarioEstateId?: string
}

/** A situational boost condition that raised the composite score above the
 *  pure category-weighted base. Mirrors `SituationalBoost` in scoring.ts. */
export interface ScoreBoost {
  id: 'hndl-urgency' | 'tnfl-urgency' | 'cnsa-regulatory' | 'migration-inertia'
  label: string
  /** Multiplicative delta this boost contributed (e.g. 0.08 = +8%). */
  delta: number
}

export interface AssessmentResult {
  riskScore: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  algorithmMigrations: AlgorithmMigration[]
  complianceImpacts: ComplianceImpact[]
  /**
   * Frameworks the visitor selected that were left out of `complianceImpacts`
   * because they do not apply to their industry or country (for example DORA
   * for a US bank). Absent when nothing was left out, and on reports computed
   * before this field existed. It is part of the result, so shared report
   * links carry it.
   */
  omittedCompliance?: string[]
  recommendedActions: RecommendedAction[]
  narrative: string
  generatedAt: string
  categoryScores?: CategoryScores
  /** Framework P3 risk lens (HNDL/TNFL/Regulatory/Feasibility), derived alongside categoryScores. */
  frameworkRisk?: FrameworkRisk
  categoryDrivers?: CategoryDrivers
  hndlRiskWindow?: HNDLRiskWindow
  tnflRiskWindow?: TNFLRiskWindow
  migrationEffort?: MigrationEffortItem[]
  executiveSummary?: string
  /** Persona-tailored narrative (falls back to executiveSummary when no persona). */
  personaNarrative?: string
  /** Summary of user's assessment inputs for report context. */
  assessmentProfile?: AssessmentProfile
  /** 3-5 key findings summarizing the most critical insights. */
  keyFindings?: string[]
  /** Composite score before situational boosts were applied. Surfaced so the
   *  user can see how much of the score came from base weighting vs boosts. */
  preBoostScore?: number
  /** Additive quick-assessment arithmetic; category scores are contextual on this path. */
  additiveScore?: { rows: { label: string; points: number }[]; total: number }
  /** Situational boosts that fired during scoring, if any. */
  boosts?: ScoreBoost[]
}

// SPDX-License-Identifier: AGPL-3.0-only
//
// Shared flow model for the Assess wizard — consumed by BOTH the legacy
// AssessWizard (validators only) and the redesign (orders, domains, copy,
// validators). Keeping the validators here is the single source of truth so the
// two wizards can never drift on what counts as a valid answer.
//
// Index contract: `store.currentStep`, the `?step=` deep link, and analytics
// step numbers are all interpreted in LEGACY_ORDER (the original ALL_STEPS
// sequence). The redesign renders RENDER_ORDER_* (which moves `migration` into
// the readiness block for a contiguous rail) but always maps render-position ↔
// key ↔ legacy index, so both wizards agree on what "step N" means.

import type { AssessDomain } from './tones'

/**
 * Slot props for embedding a legacy step component inside the redesign question
 * pane. The pane supplies the heading/subtitle and the single consolidated
 * assist strip, so the step suppresses its own duplicates — but KEEPS its option
 * grid, escape hatch(es), import-sync toggles and data-workshop-target hooks.
 */
export interface EmbeddedStepProps {
  /** Hide the step's own <h3> question + <p> description (the pane shows them). */
  hideHeading?: boolean
  /** Hide the step's own PersonaHint + WhyWeAskHint (the pane's assist strip shows "Why we ask"). */
  hideHints?: boolean
}

export type AssessStepKey =
  | 'industry'
  | 'country'
  | 'crypto'
  | 'sensitivity'
  | 'compliance'
  | 'migration'
  | 'use-cases'
  | 'retention'
  | 'credential-lifetime'
  | 'scale'
  | 'agility'
  | 'infra'
  | 'timeline'

/** Canonical index space — the original ALL_STEPS order. NEVER reorder this. */
export const LEGACY_ORDER: readonly AssessStepKey[] = [
  'industry',
  'country',
  'crypto',
  'sensitivity',
  'compliance',
  'migration',
  'use-cases',
  'retention',
  'credential-lifetime',
  'scale',
  'agility',
  'infra',
  'timeline',
]

/** Full-track render order — `migration` moved after `credential-lifetime` so
 *  the three domains (profile → exposure → readiness) are contiguous in the rail. */
export const RENDER_ORDER_FULL: readonly AssessStepKey[] = [
  'industry',
  'country',
  'crypto',
  'sensitivity',
  'compliance',
  'use-cases',
  'retention',
  'credential-lifetime',
  'migration',
  'scale',
  'agility',
  'infra',
  'timeline',
]

/** Fast-track render order (6). Deliberately excludes `infra` and `timeline`:
 *  those are extended inputs that flip `hasExtendedInput` true (orchestrator),
 *  which would produce full category scores and defeat the quick/full tiering —
 *  the quick report is meant to leave the per-domain breakdown + progress
 *  tracking locked. Keep this set free of every `hasExtendedInput` field. */
export const RENDER_ORDER_QUICK: readonly AssessStepKey[] = [
  'industry',
  'country',
  'crypto',
  'sensitivity',
  'compliance',
  'migration',
]

export interface AssessStepMeta {
  key: AssessStepKey
  /** Short rail label. */
  label: string
  domain: AssessDomain
  /** Question heading shown in the pane + review. */
  question: string
  subtitle: string
  /** "Why we ask" disclosure copy (consolidates the legacy PersonaHint/WhyWeAsk). */
  why: string
  /**
   * What THIS answer changes in the report — B+ remediation 4.4 (2026-08-10).
   *
   * Distinct from `why`, and the distinction is the point. `why` justifies the
   * question ("your sector sets the baseline threat model"); this names the
   * consequence the reader will actually see ("moves your industry threat
   * baseline and the peer comparison in the report").
   *
   * The review called this "the cheapest educational move available anywhere on
   * the site", and it is aimed squarely at the wizard's real failure mode:
   * people answer "I don't know" to the questions that matter most, because
   * nothing tells them the answer is load-bearing. Required, so a new step
   * cannot ship without one.
   */
  changesInReport: string
  /** True only for steps whose validator passes with no answer (Skip is shown). */
  freelyOptional: boolean
}

export const STEP_META: Record<AssessStepKey, AssessStepMeta> = {
  industry: {
    key: 'industry',
    label: 'Industry',
    domain: 'profile',
    question: 'What industry are you in?',
    subtitle:
      'Quantum risk varies sharply by sector — this calibrates every downstream recommendation.',
    why: 'Your sector sets the baseline threat model: which data is most targeted, which regulators apply, and how aggressive your peers already are.',
    changesInReport:
      'Sets your threat baseline and picks the compliance frameworks the report checks you against.',
    freelyOptional: false,
  },
  country: {
    key: 'country',
    label: 'Jurisdiction',
    domain: 'profile',
    question: 'Which jurisdiction applies to your organization?',
    subtitle:
      'Your jurisdiction selects the relevant public guidance, policy and regulatory milestones.',
    why: 'PQC publications differ by jurisdiction and scope. Some are binding only for named systems; others are planning guidance. Your selection supplies context, not an automatic legal conclusion.',
    changesInReport:
      'Shows that jurisdiction’s sourced milestones and uses the earliest applicable planning target to pace the illustrative roadmap.',
    freelyOptional: false,
  },
  crypto: {
    key: 'crypto',
    label: 'Crypto in use',
    domain: 'exposure',
    question: 'What kinds of cryptography do you use?',
    subtitle:
      'Select all that apply — these map to the quantum-vulnerable algorithms in your estate.',
    why: 'A sufficiently capable quantum computer running Shor’s algorithm would break RSA, finite-field Diffie–Hellman and elliptic-curve cryptography. Your algorithm mix determines which systems to investigate first.',
    changesInReport:
      'Determines which of your algorithms are listed as quantum-vulnerable, and what each is replaced by.',
    freelyOptional: false,
  },
  sensitivity: {
    key: 'sensitivity',
    label: 'Data sensitivity',
    domain: 'exposure',
    question: 'How sensitive is your data?',
    subtitle: 'Select all that apply — your risk is assessed against the highest level present.',
    why: 'Harvest-now-decrypt-later means data captured today is broken once a quantum computer exists. The longer your data must stay secret, the more urgent the migration.',
    changesInReport:
      'Drives the harvest-now-decrypt-later window — the single biggest lever on your risk score.',
    freelyOptional: false,
  },
  compliance: {
    key: 'compliance',
    label: 'Compliance',
    domain: 'exposure',
    question: 'Which compliance frameworks apply to you?',
    subtitle:
      'Select any regulatory or compliance frameworks you must adhere to. Skip if unsure — it won’t change your score much.',
    why: 'Selected frameworks can provide requirements, transition targets or useful guidance. Applicability still depends on the framework’s own scope and your facts.',
    changesInReport:
      'Adds each framework’s own deadline and requirements to the compliance section.',
    freelyOptional: true,
  },
  'use-cases': {
    key: 'use-cases',
    label: 'Use cases',
    domain: 'exposure',
    question: 'Where do you use cryptography?',
    subtitle:
      'Select all cryptographic use cases in your organization to prioritize which migrations are most urgent.',
    why: 'Each use case has its own service consequences, dependencies and risk, so the order in your roadmap follows your answers rather than a fixed sequence. One plan may start with TLS or VPN; another may start with long-lived confidential storage or with signing that other services depend on.',
    changesInReport:
      'Adjusts exposure drivers and helps order the discovery and migration actions by cryptographic use case.',
    freelyOptional: true,
  },
  retention: {
    key: 'retention',
    label: 'Data retention',
    domain: 'exposure',
    question: 'How long must your data stay confidential?',
    subtitle: 'Select all that apply — HNDL risk is assessed against the longest period.',
    why: 'If captured ciphertext must remain confidential beyond a plausible CRQC horizon, it may be exposed to harvest-now-decrypt-later risk. The arrival year is uncertain, so the report shows its planning assumption.',
    changesInReport:
      'Sets how long your data stays valuable to an attacker, which is what makes the deadline urgent or not.',
    freelyOptional: false,
  },
  'credential-lifetime': {
    key: 'credential-lifetime',
    label: 'Credential lifetime',
    domain: 'exposure',
    question: 'How long must your certificates stay trusted?',
    subtitle: 'Select all that apply — HNFL risk is assessed against the longest period.',
    why: 'Long-lived signing keys and trust anchors can remain operational into the PQC transition. Their use case and renewal path matter more than certificate lifetime alone.',
    changesInReport:
      'Sets the illustrative signature-transition window and flags long-lived credentials when a vulnerable signing algorithm is selected.',
    freelyOptional: false,
  },
  migration: {
    key: 'migration',
    label: 'Migration status',
    domain: 'readiness',
    question: 'What is your PQC migration status?',
    subtitle: 'Tells us where to start your plan — discovery, piloting, or scaling.',
    why: 'Your starting point sets the first phase of the roadmap and how much of the plan is foundational vs. execution.',
    changesInReport:
      'Shifts the roadmap from "where to start" to "what to finish", and changes every date after it.',
    freelyOptional: false,
  },
  scale: {
    key: 'scale',
    label: 'Organizational scale',
    domain: 'readiness',
    question: 'What is your organizational scale?',
    subtitle: 'Migration scope and team capacity directly affect timelines and effort.',
    why: 'The ratio of systems to engineers calibrates how aggressive a timeline is realistic and where to invest in automation.',
    changesInReport:
      'Adjusts the modelled complexity and team-capacity indicators; it does not estimate project cost or duration from measured estate data.',
    freelyOptional: false,
  },
  agility: {
    key: 'agility',
    label: 'Crypto agility',
    domain: 'readiness',
    question: 'How easily can you swap cryptographic algorithms?',
    subtitle:
      'Crypto agility is a major factor in migration complexity. Abstracted implementations migrate far more easily.',
    why: 'Hardcoded algorithms must be found and rewritten everywhere; abstracted ones swap via config. This is the single biggest driver of migration effort.',
    changesInReport:
      'Decides whether the roadmap recommends a one-off swap or building the ability to swap again.',
    freelyOptional: false,
  },
  infra: {
    key: 'infra',
    label: 'Infrastructure',
    domain: 'readiness',
    question: 'What infrastructure handles your cryptography?',
    subtitle:
      'Select the layers that handle cryptography. HSMs and on-prem are typically the hardest to migrate.',
    why: 'Each layer has a different migration path and difficulty. HSMs and embedded devices often gate the timeline because they replace slowly.',
    changesInReport: 'Selects which infrastructure layers the migration catalog is filtered to.',
    freelyOptional: true,
  },
  timeline: {
    key: 'timeline',
    label: 'Timeline pressure',
    domain: 'readiness',
    question: 'Do you have a migration deadline?',
    subtitle: 'Timeline pressure affects how aggressively migration must be prioritized.',
    why: 'A confirmed obligation, published target and internal goal carry different authority. This answer records the pressure you want the learning model to plan against.',
    changesInReport:
      'Adjusts the modelled urgency and roadmap pacing; source panels still distinguish binding requirements from guidance and internal targets.',
    freelyOptional: false,
  },
}

/** Minimal store shape the validators read (the real store satisfies it structurally). */
export interface AssessValidatorState {
  industry: string
  country: string
  currentCryptoCategories: string[]
  /** Specific algorithms; answers saved before the family picker (or a CBOM) can hold
   *  these with no family ticked. */
  currentCrypto?: string[]
  cryptoUnknown: boolean
  dataSensitivity: string[]
  sensitivityUnknown: boolean
  migrationStatus: string
  migrationUnknown: boolean
  dataRetention: string[]
  retentionUnknown: boolean
  credentialLifetime: string[]
  credentialLifetimeUnknown: boolean
  systemCount: string
  teamSize: string
  scaleUnknown: boolean
  cryptoAgility: string
  agilityUnknown: boolean
  timelinePressure: string
  timelineUnknown: boolean
}

/**
 * Single source of truth for step validity — extracted verbatim from the legacy
 * AssessWizard ALL_STEPS canProceed predicates. Imported by both wizards.
 */
export const STEP_VALIDATORS: Record<AssessStepKey, (s: AssessValidatorState) => boolean> = {
  industry: (s) => !!s.industry,
  country: (s) => !!s.country,
  crypto: (s) =>
    s.currentCryptoCategories.length > 0 || (s.currentCrypto?.length ?? 0) > 0 || s.cryptoUnknown,
  sensitivity: (s) => s.dataSensitivity.length > 0 || s.sensitivityUnknown,
  compliance: () => true,
  migration: (s) => !!s.migrationStatus || s.migrationUnknown,
  'use-cases': () => true,
  retention: (s) => s.dataRetention.length > 0 || s.retentionUnknown,
  'credential-lifetime': (s) => s.credentialLifetime.length > 0 || s.credentialLifetimeUnknown,
  scale: (s) => (!!s.systemCount && !!s.teamSize) || s.scaleUnknown,
  agility: (s) => !!s.cryptoAgility || s.agilityUnknown,
  infra: () => true,
  timeline: (s) => !!s.timelinePressure || s.timelineUnknown,
}

/**
 * Required (not freely-optional) steps of `mode` that are still blank — neither
 * a value nor "not sure". A report built without them would score on missing
 * inputs, so both the desktop and mobile review screens hold Generate until
 * this is empty. In render order.
 */
export function missingRequiredSteps(mode: AssessTrack, s: AssessValidatorState): AssessStepKey[] {
  return renderOrderFor(mode).filter((k) => !STEP_META[k].freelyOptional && !STEP_VALIDATORS[k](s))
}

/** How many required steps of `mode` are answered, and how many there are in all. */
export function requiredStepProgress(
  mode: AssessTrack,
  s: AssessValidatorState
): { answered: number; total: number } {
  const total = renderOrderFor(mode).filter((k) => !STEP_META[k].freelyOptional).length
  return { answered: total - missingRequiredSteps(mode, s).length, total }
}

/**
 * Steps that support persona/proficiency auto-suggestion of "I'm not sure",
 * categorized by technical depth. Shared by the legacy wizard and the redesign
 * so the auto-prefill behaviour stays identical.
 * - 'technical': auto-suggested for 'curious' AND 'basics' proficiency
 * - 'general': auto-suggested only for 'curious' proficiency
 */
export const PROFICIENCY_SUGGEST_MAP: Record<string, 'technical' | 'general'> = {
  crypto: 'technical',
  scale: 'technical',
  agility: 'technical',
  infra: 'technical',
  sensitivity: 'general',
  compliance: 'general',
  migration: 'general',
  'use-cases': 'general',
  retention: 'general',
  'credential-lifetime': 'general',
  timeline: 'general',
}

export type AssessTrack = 'quick' | 'comprehensive'

/** Render order for a given track (mode). */
export function renderOrderFor(mode: AssessTrack): readonly AssessStepKey[] {
  return mode === 'quick' ? RENDER_ORDER_QUICK : RENDER_ORDER_FULL
}

/** Legacy (canonical) index for a step key — the meaning of `store.currentStep`. */
export function legacyIndexOf(key: AssessStepKey): number {
  return LEGACY_ORDER.indexOf(key)
}

/** Step key at a legacy index (clamped/guarded). */
export function keyAtLegacyIndex(i: number): AssessStepKey | undefined {
  // eslint-disable-next-line security/detect-object-injection
  return LEGACY_ORDER[i]
}

// The meaning of `store.currentStep` is TRACK-RELATIVE, matching the legacy
// wizard: in quick mode it indexes the 6-item quick array (which equals
// RENDER_ORDER_QUICK), in comprehensive mode it indexes the full 13 in
// LEGACY_ORDER (the original ALL_STEPS order). The redesign renders
// RENDER_ORDER_* but reads/writes currentStep through these helpers so the two
// wizards interpret currentStep identically.
function storeOrderFor(mode: AssessTrack): readonly AssessStepKey[] {
  return mode === 'quick' ? RENDER_ORDER_QUICK : LEGACY_ORDER
}

/** The `store.currentStep` value that denotes `key` in the given track. */
export function storeIndexOf(mode: AssessTrack, key: AssessStepKey): number {
  return storeOrderFor(mode).indexOf(key)
}

/** The step key denoted by a `store.currentStep` value in the given track. */
export function keyAtStoreIndex(mode: AssessTrack, idx: number): AssessStepKey | undefined {
  // eslint-disable-next-line security/detect-object-injection
  return storeOrderFor(mode)[idx]
}

/** Store fields that say whether a freely-optional step got an answer. Optional
 *  because the validator state above deliberately omits them (those validators
 *  always pass). */
export interface AssessOptionalAnswerState {
  complianceRequirements?: string[]
  complianceUnknown?: boolean
  cryptoUseCases?: string[]
  useCasesUnknown?: boolean
  infrastructure?: string[]
  infrastructureUnknown?: boolean
  vendorDependency?: string
  vendorUnknown?: boolean
  cryptoLibraries?: string[]
  infraAutomation?: string[]
}

export type AssessAnswerState = AssessValidatorState & AssessOptionalAnswerState

/**
 * True when the step holds a real answer: a required step passes its validator
 * (value or "not sure"); a freely-optional step has a selection or the
 * "not sure" flag. Unlike STEP_VALIDATORS this is false for an untouched
 * optional step, so it can tell "answered" from "merely allowed to be blank".
 */
export function hasAnswer(key: AssessStepKey, s: AssessAnswerState): boolean {
  switch (key) {
    case 'compliance':
      return (s.complianceRequirements?.length ?? 0) > 0 || !!s.complianceUnknown
    case 'use-cases':
      return (s.cryptoUseCases?.length ?? 0) > 0 || !!s.useCasesUnknown
    case 'infra':
      // The step asks about layers, vendor model, crypto libraries and automation;
      // any one of them counts, matching the review summary.
      return (
        (s.infrastructure?.length ?? 0) > 0 ||
        !!s.infrastructureUnknown ||
        !!s.vendorDependency ||
        !!s.vendorUnknown ||
        (s.cryptoLibraries?.length ?? 0) > 0 ||
        (s.infraAutomation?.length ?? 0) > 0
      )
    default:
      return STEP_VALIDATORS[key](s)
  }
}

/** True when the reader has recorded at least one real answer across any step. */
export function hasAnyAnswer(s: AssessAnswerState): boolean {
  return LEGACY_ORDER.some((k) => hasAnswer(k, s))
}

/** "Answered" as the rail and progress counts show it: a real answer, or — for a
 *  freely-optional step — one the user has already moved past (`passed`). */
export function isStepAnswered(key: AssessStepKey, s: AssessAnswerState, passed: boolean): boolean {
  return STEP_META[key].freelyOptional ? hasAnswer(key, s) || passed : STEP_VALIDATORS[key](s)
}

/**
 * The `store.currentStep` value of the first step in `mode`'s render order that
 * still needs the reader — a required step that fails its validator, or an
 * optional step with no answer that is not in `seenKeys` (steps the reader
 * already went through on another track). Null when nothing is outstanding.
 *
 * Used when a finished fast-track assessment is upgraded to the full track: the
 * full order puts use-cases, retention and credential lifetime BEFORE migration,
 * so resuming at the old store index would drop the reader past all three.
 */
export function firstIncompleteStepStoreIndex(
  mode: AssessTrack,
  s: AssessAnswerState,
  seenKeys: readonly AssessStepKey[] = []
): number | null {
  const key = renderOrderFor(mode).find((k) =>
    STEP_META[k].freelyOptional ? !hasAnswer(k, s) && !seenKeys.includes(k) : !STEP_VALIDATORS[k](s)
  )
  return key ? storeIndexOf(mode, key) : null
}

/** Where a saved `currentStep` sits on the wizard's own rail, for the resume
 *  banner: 1-based position, track length and the rail label — not the
 *  legacy-order number, which differs on the full track. */
export function resumePosition(
  mode: AssessTrack,
  storeStep: number
): { position: number; total: number; label: string } | null {
  const key = keyAtStoreIndex(mode, storeStep)
  if (!key) return null
  const order = renderOrderFor(mode)
  const idx = order.indexOf(key)
  if (idx < 0) return null
  return { position: idx + 1, total: order.length, label: STEP_META[key].label }
}

/** Per-track question count + time estimate, for chooser + control-deck copy. */
export const TRACK_INFO: Record<AssessTrack, { count: number; minutes: number; label: string }> = {
  quick: { count: RENDER_ORDER_QUICK.length, minutes: 3, label: 'Fast track' },
  comprehensive: { count: RENDER_ORDER_FULL.length, minutes: 5, label: 'Full track' },
}

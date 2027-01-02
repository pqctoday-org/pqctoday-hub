// SPDX-License-Identifier: AGPL-3.0-only
/**
 * KPI catalog — the single source of truth for every KPI surfaced by the
 * Command Center (Governance Dashboard + Migration Tracker).
 *
 * Each definition declares:
 *   - metadata (id, label, description, category)
 *   - which personas it applies to and the default weight per persona
 *   - how (if at all) it is auto-scored from live data (threats, catalog,
 *     assessment, compliance selections, country deadline)
 *   - optional control-framework mappings for executive exports
 *
 * Components read this catalog via `getKpiSet(persona, surface)` and render
 * whatever subset applies. Weights per persona are kept here so all role
 * tuning lives in one file.
 */
import type { PersonaId } from './learningPersonas'
import type { ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import type { ScorecardDimension } from '@/components/PKILearning/common/executive'
import { getKpiTarget } from './kpiTargets'
import { classifyProductDomain, DOMAINS } from './migrationAssets'
import { canonicalToAvailability, type CatalogAvailability } from './catalogStatus'
import { hybridSupportLevel } from './hybridSupport'

// ── Persona scope ────────────────────────────────────────────────────────
// Only personas who can reach the Business Center get a KPI variant.
// (curious is nav-blocked from /business — see personaConfig.ts). `grc` added
// 2026-09-07 — the split gave it the same /business reach as executive.
// `cert-engineer` (2026-09-29) is deliberately NOT a KPI persona: the tracker
// measures a migration programme, and this role owns no programme seat
// (personaToRoles → []). It gets the tracker's executive fallback and can
// switch lens with the selector, like any visitor.
export type KpiPersonaId = Extract<
  PersonaId,
  'executive' | 'grc' | 'architect' | 'ops' | 'researcher' | 'developer'
>

export const KPI_PERSONAS: readonly KpiPersonaId[] = [
  'executive',
  'grc',
  'architect',
  'ops',
  'researcher',
  'developer',
] as const

// ── KPI surfaces ─────────────────────────────────────────────────────────
// Two distinct tools render from this catalog.
export type KpiSurface = 'governance' | 'migration'

// ── KPI categories (for future grouping in UI) ───────────────────────────
export type KpiCategory =
  | 'coverage'
  | 'progress'
  | 'vendor'
  | 'compliance'
  | 'risk'
  | 'operational'
  | 'research'
  | 'financial'

// ── Auto-score result ────────────────────────────────────────────────────
/**
 * An auto-scoring function returns a 0–100 value, or null when the required
 * data is not yet available (e.g. assessment not completed). A null value
 * causes the dimension to render in a "disabled / unlock" state.
 */
export type KpiAutoScoreFn = (data: ExecutiveModuleData) => number | null

// ── KPI definition ───────────────────────────────────────────────────────
export interface KpiDefinition {
  id: string
  label: string
  description: string
  category: KpiCategory
  reportingOnly?: boolean
  /** Which surfaces this KPI appears on. */
  surfaces: readonly KpiSurface[]
  /** Default weight per persona (0–1). Undefined = KPI not shown to that persona. */
  weights: Partial<Record<KpiPersonaId, number>>
  /** Auto-scoring function, if any. Returning null marks the KPI disabled. */
  autoScore?: KpiAutoScoreFn
  /** If the KPI is auto-scored, can the user still override the value? */
  userOverride?: boolean
  /** Message shown when `autoScore` returns null. */
  disabledReason?: string
  /** Control-framework cross-references (rendered in executive exports). */
  mappings?: {
    csf2?: string
    iso27001?: string
    soc2?: string
  }
  /** Optional "on-track" target hint surfaced as a tick on the slider. */
  defaultTarget?: number
  /** Optional CTA to resolve a disabled state (e.g. link to /assess). */
  disabledAction?: { href: string; label: string }
}

// ── PQC readiness tiers (for weighted vendor readiness) ──────────────────
/** The two catalog fields that decide a product's PQC readiness. */
export interface PqcReadinessInput {
  pqcSupport?: string | null
  /** Normalised status: available | partial | psk | roadmap | none | unknown. */
  pqcStatusCanonical?: string | null
}

/** Readiness weight per canonical status. `unverified` has no entry: it falls back to the text. */
const CANONICAL_READINESS: Record<Exclude<CatalogAvailability, 'unverified'>, number> = {
  available: 1.0,
  partial: 0.7,
  psk: 0.4,
  roadmap: 0.2,
  none: 0,
}

/**
 * Maps a catalog product to a readiness weight in [0,1].
 *
 * The normalised status (`pqcStatusCanonical`) decides when the catalog
 * records one: available 1.0, partial 0.7, psk 0.4, roadmap 0.2, none 0. A
 * blank or unrecognised status (`unverified`) falls back to the free-text
 * `pqcSupport` rule, whose narrative values look like
 *   "Yes (ML-KEM production)" → Full
 *   "Partial (ML-KEM planned)" → Hybrid
 *   "Planned (ML-DSA 2026)" → Roadmap
 *   "PSK (pre-shared key only)" → Pilot-level, below the ready line
 *   "None" / "No" → None
 * The keyword heuristics keep that fallback resilient to narrative drift.
 */
export function pqcReadinessTier(item: PqcReadinessInput): number {
  const availability = canonicalToAvailability(item.pqcStatusCanonical ?? undefined)
  // eslint-disable-next-line security/detect-object-injection
  if (availability !== 'unverified') return CANONICAL_READINESS[availability]
  return pqcReadinessTierFromText(item.pqcSupport)
}

function pqcReadinessTierFromText(pqcSupport: string | undefined | null): number {
  if (!pqcSupport) return 0
  const s = pqcSupport.toLowerCase().trim()
  if (s === 'none' || s === 'no' || s.startsWith('no ')) return 0
  if (s.startsWith('yes')) return 1.0
  // Pre-shared-key-only protection is not post-quantum algorithm support. This
  // test comes before the keyword tests below because the PSK text can also
  // mention algorithms as "planned" or "partial", which must not move it.
  if (s.startsWith('psk')) return 0.4
  if (s.includes('partial') || s.includes('hybrid')) return 0.7
  if (s.includes('pilot') || s.includes('beta')) return 0.4
  if (s.includes('planned') || s.includes('roadmap') || s.includes('announce')) return 0.2
  // Conservative middle for narrative values like "Credential", "Identity" —
  // mentions a product feature but no explicit PQC status.
  return 0.3
}

/**
 * Single source of truth for the binary "is this product PQC-ready?" used across
 * the vendor scorecard, supply-chain matrix and executive metrics — derived from
 * the tier so the three can't disagree. "Ready" = deployed/full or hybrid
 * (tier ≥ 0.7); planned, pilot and narrative-only values do NOT count (they used
 * to, which over-stated readiness).
 */
export function isPqcReady(item: PqcReadinessInput): boolean {
  return pqcReadinessTier(item) >= 0.7
}

/**
 * FIPS 140-**3** validation specifically. A bare "FIPS 140-2" string must NOT
 * qualify (it previously did, via a loose `includes('fips 140')` check).
 */
export function isFips1403Validated(fipsValidated: string | undefined | null): boolean {
  const s = (fipsValidated || '').toLowerCase().trim()
  if (!s || s.startsWith('no')) return false
  if (s.includes('140-3')) return true // explicit 140-3 wins, even if 140-2 is also mentioned
  if (s.includes('140-2')) return false // 140-2 alone is NOT 140-3
  return s.startsWith('yes') || s === 'validated'
}

/**
 * FIPS 140-3 track stage of a catalog product, read from the source-backed
 * `hasCertification` field first (2026-09-26 stage rule: CAVP is the
 * prerequisite, "in process" only when NIST lists the module on MIP/IUT, a
 * certificate only when one exists). The free-text `fipsValidated` field is
 * used only to confirm that a `yes` row's certificate is FIPS 140-3 rather
 * than FIPS 140-2 or a Common Criteria record, and a qualified claim
 * ("pending", "in process", "under review") is not counted — under-assert.
 *
 * Added 2026-09-29: the text-only check above showed a green FIPS 140-3 badge
 * for rows reading "Yes (FIPS 140-2)", "Yes (FedRAMP)", "Yes (Trusted)",
 * CAVP-only records and several "No (…)" values.
 */
export type Fips1403Stage = 'certified' | 'in_process' | 'cavp' | 'none'

const QUALIFIED_CLAIM = /\b(in process|in progress|pending|under review)\b/
/** A cited CMVP certificate number, e.g. "#4745". */
const CMVP_CERT_NUMBER = /#\d{3,5}\b/

export function fips1403Stage(item: {
  hasCertification?: string | null
  fipsValidated?: string | null
}): Fips1403Stage {
  switch (item.hasCertification) {
    case 'in_progress':
      return 'in_process'
    case 'cavp':
      return 'cavp'
    case 'yes': {
      const s = (item.fipsValidated || '').toLowerCase().trim()
      if (s.startsWith('no') || !s.includes('140-3')) return 'none'
      // A cited certificate number is the claim; a later qualifier ("PQC
      // resubmission pending") is about a future certificate, not this one.
      if (CMVP_CERT_NUMBER.test(s)) return 'certified'
      return QUALIFIED_CLAIM.test(s) ? 'none' : 'certified'
    }
    default:
      return 'none'
  }
}

/** A catalog product holds a FIPS 140-3 module certificate (see fips1403Stage). */
export function isFips1403Certified(item: {
  hasCertification?: string | null
  fipsValidated?: string | null
}): boolean {
  return fips1403Stage(item) === 'certified'
}

// ── Shared auto-score helpers ────────────────────────────────────────────
function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, v))
}

// Vendor readiness (tiered, industry-aware).
const vendorReadinessAuto: KpiAutoScoreFn = (data) => {
  if (data.myProducts.length === 0) return null
  const total = data.myProducts.reduce((sum, product) => sum + pqcReadinessTier(product), 0)
  return Math.round((total / data.myProducts.length) * 100)
}

// FIPS-validated deployment %.
const fipsValidatedAuto: KpiAutoScoreFn = (data) => {
  if (data.myProducts.length === 0) return null
  const certified = data.myProducts.filter((product) => isFips1403Certified(product)).length
  return Math.round((certified / data.myProducts.length) * 100)
}

// Threat exposure (industry-scoped critical+high threats; lower = better).
/**
 * Pace-to-deadline = actual progress vs the progress *expected* by now on a
 * straight line from the program start year to the deadline. 50 = on track,
 * >50 = ahead, <50 = behind.
 *
 * Returns `null` (so the user's manual slider stands) when it cannot be computed
 * honestly — no deadline, no start year, or no progress signal. It never
 * returns a fabricated constant. Exported pure for unit testing.
 *
 * @param progressFraction estate PQC-readiness in [0,1] — the "actual progress".
 */
export function computePaceToDeadline(
  startYear: number | null | undefined,
  deadlineYear: number | null | undefined,
  progressFraction: number | null | undefined,
  now: number
): number | null {
  if (!deadlineYear) return null
  if (deadlineYear - now <= 0) return 100 // deadline reached/past -> max urgency
  if (startYear == null || deadlineYear <= startYear || typeof progressFraction !== 'number') {
    return null // no baseline year / progress -> can't compute pace; stay manual
  }
  const expected = Math.max(0, Math.min(1, (now - startYear) / (deadlineYear - startYear)))
  if (expected <= 0) return 100 // program just started; nothing expected by now
  return clamp(Math.round(50 * (progressFraction / expected)))
}

// Risk posture (inverted assessment score). Returns null if no assessment.
const riskPostureAuto: KpiAutoScoreFn = (data) => {
  if (data.riskScore === null) return null
  return clamp(100 - data.riskScore)
}

// Hybrid support in the selected catalog entries, from the structured hybrid
// fields only. Products with no structured entry are not assessed and are left
// out of the count (null when none is assessed); experimental-only counts half.
const hybridCoverageAuto: KpiAutoScoreFn = (data) => {
  let assessed = 0
  let yes = 0
  let partial = 0
  for (const p of data.myProducts) {
    const level = hybridSupportLevel(p)
    if (level === 'not-assessed') continue
    assessed++
    if (level === 'yes') yes++
    else if (level === 'partial') partial++
  }
  if (assessed === 0) return null
  return Math.round((100 * (yes + 0.5 * partial)) / assessed)
}

// ── Catalog ──────────────────────────────────────────────────────────────
/**
 * Weight conventions (rationale in plan file):
 *  - Executive: compliance + threat + pace > 50% — board/regulator lens
 *  - Architect: algorithms + vendor/layer readiness > 55% — delivery lens
 *  - Ops:      inventory + vendor + operational KPIs — run-the-system lens
 *  - Researcher: diversity + standards coverage — academic lens
 */
export const KPI_CATALOG: readonly KpiDefinition[] = [
  // ── Coverage / Inventory ──────────────────────────────────────────────
  {
    id: 'systems-inventoried',
    label: 'Systems Inventoried',
    description: 'Percentage of systems scanned for cryptographic usage (CBOM coverage).',
    category: 'coverage',
    surfaces: ['governance', 'migration'],
    weights: {
      grc: 0.15,
      executive: 0.1,
      architect: 0.15,
      ops: 0.25,
      researcher: 0.1,
      developer: 0.1,
    },
    userOverride: true,
    mappings: { csf2: 'ID.AM-2', iso27001: 'A.8.1', soc2: 'CC3.2' },
    defaultTarget: 90,
  },
  {
    id: 'cbom-completeness',
    label: 'CBOM Completeness',
    description:
      'Percentage of inventoried systems with a merged SBOM+CBOM (algorithms, key lengths, protocols).',
    category: 'coverage',
    surfaces: ['governance', 'migration'],
    weights: { grc: 0.15, architect: 0.1, ops: 0.1, developer: 0.15 },
    userOverride: true,
    mappings: { csf2: 'ID.AM-3', iso27001: 'A.8.8' },
    defaultTarget: 80,
  },

  // ── Progress / Algorithm Migration ────────────────────────────────────
  {
    id: 'algorithms-migrated',
    label: 'Algorithms Migrated',
    description:
      'Percentage of quantum-vulnerable algorithms replaced with PQC or hybrid alternatives.',
    category: 'progress',
    surfaces: ['governance', 'migration'],
    weights: {
      grc: 0.15,
      executive: 0.15,
      architect: 0.3,
      ops: 0.2,
      researcher: 0.2,
      developer: 0.25,
    },
    userOverride: true,
    mappings: { csf2: 'PR.DS-2', iso27001: 'A.10.1', soc2: 'CC6.1' },
    defaultTarget: 70,
  },
  {
    id: 'hybrid-deployment',
    label: 'Hybrid support in selected catalog entries (structured fields)',
    description:
      'Percentage of selected catalog entries whose structured hybrid key-exchange and composite-signature fields show hybrid support; experimental-only support counts half. Entries with no structured entry are not assessed and left out. This sample measure does not establish deployment coverage or validated capability.',
    category: 'progress',
    surfaces: ['governance', 'migration'],
    weights: { architect: 0.1, researcher: 0.1, developer: 0.15 },
    autoScore: hybridCoverageAuto,
    userOverride: true,
    mappings: { csf2: 'PR.DS-2' },
    defaultTarget: 40,
    disabledReason:
      'Select sample catalog products in Migrate that have structured hybrid fields to calculate this measure.',
  },

  // ── Vendor / Layer Readiness ──────────────────────────────────────────
  {
    id: 'vendor-readiness',
    label: 'Vendor Readiness',
    description:
      'Tiered PQC readiness of products your organization explicitly selected in Migrate (Full=1.0, Hybrid=0.7, Pilot=0.4, Roadmap=0.2, None=0).',
    category: 'vendor',
    surfaces: ['governance', 'migration'],
    // Architect gets per-domain rows instead (see vendor-readiness-by-domain).
    weights: { grc: 0.2, executive: 0.1, ops: 0.2, researcher: 0.05, developer: 0.05 },
    autoScore: vendorReadinessAuto,
    userOverride: true,
    mappings: { csf2: 'ID.SC-1', iso27001: 'A.5.19', soc2: 'CC9.2' },
    defaultTarget: 60,
    disabledReason: 'Select the products your organization uses in Migrate to calculate this KPI.',
  },
  {
    // Meta-KPI: expands in `buildDimensions` into one row per migration
    // domain for the architect view (D9). Gives architects accountability at
    // the domain they actually own (Network, Identity, Data-at-rest, …)
    // rather than a single organisation-wide number. Domain-keyed since
    // 2026-08-27 (vendor-risk remediation, WS-6) — was infrastructure-layer
    // keyed, which scattered e.g. HSM products across 5 stray CSV spellings.
    // GRC uses `vendor-readiness` (above) so vendor readiness is not double-counted.
    id: 'vendor-readiness-by-domain',
    label: 'Vendor Readiness by Domain',
    description:
      'Tiered PQC-ready share of explicitly selected organizational products per migration domain.',
    category: 'vendor',
    surfaces: ['governance', 'migration'],
    weights: { architect: 0.2 },
    userOverride: false,
    disabledReason:
      'Select products your organization uses in Migrate; no selected products currently have a migration-domain classification.',
    mappings: { csf2: 'ID.SC-1', iso27001: 'A.5.19' },
    defaultTarget: 60,
  },
  {
    id: 'fips-validated',
    label: 'Selected Products with FIPS 140-3 Certificates',
    description:
      'Percentage of products your organization selected in Migrate that have a cited FIPS 140-3 module certificate.',
    category: 'vendor',
    surfaces: ['governance', 'migration'],
    weights: {
      grc: 0.15,
      executive: 0.05,
      architect: 0.05,
      ops: 0.1,
      researcher: 0.05,
      developer: 0.15,
    },
    autoScore: fipsValidatedAuto,
    userOverride: true,
    mappings: { csf2: 'PR.DS-1', iso27001: 'A.10.1' },
    defaultTarget: 50,
    disabledReason: 'Select the products your organization uses in Migrate to calculate this KPI.',
  },

  // ── Compliance ────────────────────────────────────────────────────────
  {
    id: 'compliance-gaps',
    label: 'Compliance Gaps Closed',
    description:
      'Organization-entered percentage of applicable PQC obligations closed with reviewed evidence. Selecting a framework does not close a gap.',
    category: 'compliance',
    surfaces: ['governance', 'migration'],
    weights: {
      grc: 0.25,
      executive: 0.2,
      architect: 0.1,
      ops: 0.1,
      researcher: 0.05,
      developer: 0.05,
    },
    userOverride: true,
    mappings: { csf2: 'GV.OC-3', iso27001: 'A.5.36', soc2: 'CC2.2' },
    defaultTarget: 75,
  },
  {
    id: 'pace-to-deadline',
    label: 'Pace-to-Deadline',
    description:
      'Organization-entered progress against a learner-confirmed applicable milestone and dated migration baseline.',
    category: 'compliance',
    surfaces: ['governance', 'migration'],
    weights: { grc: 0.15, executive: 0.15, architect: 0.1, ops: 0.05 },
    userOverride: true,
    mappings: { csf2: 'GV.OC-5' },
    defaultTarget: 50,
  },

  // ── Risk / Threat ─────────────────────────────────────────────────────
  {
    // E1 — Crown-jewel coverage. Manual-input today; scheduled to be
    // populated automatically from a future assessment step (tracked via a
    // crownJewelFlowsCovered field on the assessment store — see plan file
    // review-command-center-kpi-federated-seahorse.md §E1).
    id: 'crown-jewel-coverage',
    label: 'Crown-Jewel Coverage',
    description:
      'Percentage of classified / highest-sensitivity data flows already behind PQC (hybrid or full). Set manually today — will auto-populate once the assessment wizard captures a crown-jewel scope.',
    category: 'coverage',
    surfaces: ['governance'],
    weights: { grc: 0.1, executive: 0.1 },
    userOverride: true,
    mappings: { csf2: 'ID.AM-5', iso27001: 'A.5.12', soc2: 'CC6.1' },
    defaultTarget: 80,
  },
  {
    id: 'threat-exposure',
    label: 'Priority Flows with Treatment',
    description:
      'Organization-entered percentage of in-scope priority data and trust flows with a reviewed quantum-risk treatment.',
    category: 'risk',
    surfaces: ['governance', 'migration'],
    weights: { grc: 0.1, executive: 0.15, architect: 0.05, ops: 0.05, developer: 0.05 },
    userOverride: true,
    mappings: { csf2: 'ID.RA-1', iso27001: 'A.5.7' },
    defaultTarget: 60,
  },
  {
    id: 'hndl-horizon',
    label: 'HNDL Window Coverage',
    description:
      'Organization-entered percentage of long-lived sensitive data flows with confidentiality lifetime, migration duration and CRQC scenarios assessed.',
    category: 'risk',
    surfaces: ['governance'],
    weights: { grc: 0.1, executive: 0.1 },
    userOverride: true,
    mappings: { csf2: 'ID.RA-5' },
    defaultTarget: 50,
  },
  {
    id: 'risk-posture',
    label: 'Risk Posture',
    description: 'Inverse of your assessment risk score (higher = lower risk).',
    category: 'risk',
    surfaces: ['migration'],
    weights: {
      grc: 0.1,
      executive: 0.05,
      architect: 0.05,
      ops: 0.05,
      researcher: 0.05,
      developer: 0.05,
    },
    autoScore: riskPostureAuto,
    userOverride: true,
    disabledReason: 'Complete the risk assessment at /assess to unlock this KPI.',
    mappings: { csf2: 'ID.RA-4' },
    defaultTarget: 60,
  },

  // ── Operational (ops-facing) ──────────────────────────────────────────
  {
    id: 'change-failure-rate',
    label: 'Change Failure Rate',
    description:
      'Percentage of PQC-related deployments that required rollback or hotfix (lower raw number = higher KPI).',
    category: 'operational',
    surfaces: ['migration'],
    weights: { ops: 0.1, developer: 0.1 },
    userOverride: true,
    mappings: { csf2: 'PR.IP-3', iso27001: 'A.8.32' },
    defaultTarget: 90,
  },
  {
    id: 'canary-coverage',
    label: 'Canary / Phased Rollout Coverage',
    description: 'Percentage of PQC rollouts using canary or blue-green deployment.',
    category: 'operational',
    surfaces: ['migration'],
    weights: { ops: 0.05, developer: 0.1 },
    userOverride: true,
    mappings: { csf2: 'PR.IP-3' },
    defaultTarget: 70,
  },

  // ── Training & Financial ──────────────────────────────────────────────
  {
    id: 'training-completion',
    label: 'Training Completion',
    description:
      'Percentage of relevant staff who have completed PQC awareness and technical training.',
    category: 'operational',
    surfaces: ['governance'],
    weights: { grc: 0.05, executive: 0.05, architect: 0.05, ops: 0.05, developer: 0.05 },
    userOverride: true,
    mappings: { csf2: 'PR.AT-1', iso27001: 'A.6.3', soc2: 'CC1.4' },
    defaultTarget: 80,
  },
  {
    id: 'budget-utilization',
    label: 'Budget Utilization',
    description:
      'Reported actual spend as a percentage of the approved budget for the stated period and scope. Finance reporting only; spending more does not establish readiness.',
    category: 'financial',
    surfaces: ['governance', 'migration'],
    weights: { executive: 0, architect: 0, ops: 0 },
    reportingOnly: true,
    userOverride: true,
    mappings: { soc2: 'CC9.1' },
  },

  // ── Research-facing ───────────────────────────────────────────────────
  {
    id: 'algorithm-diversity',
    label: 'Algorithm Diversity',
    description:
      'Breadth of PQC algorithms exercised (ML-KEM, ML-DSA, SLH-DSA, Falcon, HQC, LMS …).',
    category: 'research',
    surfaces: ['governance', 'migration'],
    weights: { researcher: 0.2 },
    userOverride: true,
    defaultTarget: 60,
  },
  {
    id: 'standards-coverage',
    label: 'Standards Coverage',
    description:
      'Percentage of ratified NIST PQC standards (FIPS 203/204/205 and SP 800-208) exercised or implemented.',
    category: 'research',
    surfaces: ['governance', 'migration'],
    weights: { researcher: 0.2 },
    userOverride: true,
    defaultTarget: 75,
  },
] as const

// ── Selectors ────────────────────────────────────────────────────────────

/**
 * Return the KPIs that apply to a given persona on a given surface, in the
 * order they appear in the catalog.
 */
export function getKpiSet(persona: KpiPersonaId, surface: KpiSurface): KpiDefinition[] {
  return KPI_CATALOG.filter((k) => k.surfaces.includes(surface) && k.weights[persona] !== undefined)
}

/**
 * Sum of weights for a (persona, surface) set. Used for informational display
 * and to normalise when the user edits weights.
 */
export function getWeightSum(kpis: KpiDefinition[], persona: KpiPersonaId): number {
  let s = 0
  for (const k of kpis) s += k.weights[persona] ?? 0
  return s
}

/**
 * Build ready-to-render `ScorecardDimension[]` for a (persona, surface) pair,
 * invoking every `autoScore` function against the provided execData and
 * looking up per-persona × per-country targets.
 *
 * Returned rows are shaped for `DataDrivenScorecard`.
 */
export function buildDimensions(
  persona: KpiPersonaId,
  surface: KpiSurface,
  data: ExecutiveModuleData,
  country?: string | null
): ScorecardDimension[] {
  const kpis = getKpiSet(persona, surface)
  // Normalise raw weights so the scorecard sees weights summing to 1.0 even
  // when per-persona catalog weights were tuned for clarity over perfect
  // normalisation. Relative importance between KPIs is preserved.
  const rawSum = getWeightSum(kpis, persona) || 1

  const rows: ScorecardDimension[] = []
  for (const k of kpis) {
    const rawWeight = k.weights[persona] ?? 0
    const weight = rawWeight / rawSum

    // Meta-KPI: expand `vendor-readiness-by-domain` into one row per
    // migration domain. Splits the meta weight evenly across domains so
    // total architect weight contribution is preserved.
    if (k.id === 'vendor-readiness-by-domain') {
      const selectedByDomain = new Map<
        keyof typeof DOMAINS,
        { readinessTotal: number; count: number }
      >()
      for (const product of data.myProducts) {
        const domain = classifyProductDomain(
          product.categoryName,
          product.infrastructureLayer,
          product
        )
        if (!domain) continue
        const current = selectedByDomain.get(domain) ?? { readinessTotal: 0, count: 0 }
        current.readinessTotal += pqcReadinessTier(product)
        current.count += 1
        selectedByDomain.set(domain, current)
      }
      const domains = Array.from(selectedByDomain.entries()).map(
        ([domain, stats]) =>
          [domain, { weighted: stats.readinessTotal / stats.count, count: stats.count }] as const
      )
      if (domains.length === 0) {
        const target = getKpiTarget(persona, country, k.id, k.defaultTarget)
        rows.push({
          id: k.id,
          label: k.label,
          description: k.description,
          weight,
          autoScore: 0,
          valueSource: 'calculated',
          userOverride: false,
          disabled: true,
          disabledReason: k.disabledReason,
          target,
          targetLabel: target !== undefined ? `Example target: ${target}` : undefined,
        })
        continue
      }
      const perDomainWeight = weight / domains.length
      for (const [domainId, stats] of domains) {
        const score = Math.round(stats.weighted * 100)
        const target = getKpiTarget(persona, country, k.id, k.defaultTarget)
        const domainLabel = DOMAINS[domainId]?.label ?? domainId
        rows.push({
          id: `${k.id}:${domainId}`,
          label: `Vendor Readiness — ${domainLabel}`,
          description: `Tiered PQC-ready share of ${stats.count} ${stats.count === 1 ? 'product' : 'products'} in the ${domainLabel} domain.`,
          weight: perDomainWeight,
          autoScore: score,
          valueSource: 'calculated',
          userOverride: true,
          target,
          targetLabel: target !== undefined ? `Example target: ${target}` : undefined,
        })
      }
      continue
    }

    const auto = k.autoScore ? k.autoScore(data) : undefined
    const disabled = k.autoScore !== undefined && auto === null
    // Pure manual KPIs (no autoScore function at all) have no computed
    // baseline — until the user sets a value, they should read as "not yet
    // scored" rather than a numeric 0 dragging the overall average down.
    const notYetScored = k.autoScore === undefined
    const target = getKpiTarget(persona, country, k.id, k.defaultTarget)
    rows.push({
      id: k.id,
      label: k.label,
      description: k.description,
      reportingOnly: k.reportingOnly,
      weight,
      autoScore: k.reportingOnly ? undefined : (auto ?? 0),
      valueSource: k.autoScore === undefined ? 'manual' : 'calculated',
      userOverride: k.userOverride ?? true,
      disabled,
      disabledReason: disabled ? k.disabledReason : undefined,
      notYetScored,
      target,
      targetLabel: target !== undefined ? `Example target: ${target}` : undefined,
      disabledActionHref: disabled
        ? (k.disabledAction?.href ?? (k.id.startsWith('risk') ? '/assess' : undefined))
        : undefined,
      disabledActionLabel: disabled
        ? (k.disabledAction?.label ??
          (k.id.startsWith('risk') ? 'Complete assessment →' : undefined))
        : undefined,
    })
  }
  return rows
}

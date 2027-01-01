// SPDX-License-Identifier: AGPL-3.0-only
import type { SoftwareItem } from '../types/MigrateTypes'
import { compareDatasets, type ItemStatus } from '../utils/dataComparison'
import { loadLatestCSV } from './csvUtils'
import * as migrateSelectionStore from '@/store/useMigrateSelectionStore'
import { vendorMap } from './vendorData'
import { parseHybridKemSupport, parseHybridSigSupport } from './hybridSupport'
import { parseMtcSupport } from './mtcSupport'
import { parseFipsStatus } from './fipsStatus'
import { parseIndustries } from './dimensionColumns'
import { canonicalThreatIndustry } from './threatRowRules'

// Glob import to find all matching CSV files
const modules = import.meta.glob('./pqc_product_catalog_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

interface RawSoftwareItem {
  product_id?: string
  software_name: string
  /** Earlier display names of this product (semicolon list), kept when a name is corrected. */
  former_names?: string
  /** What the product is (library, hsm, cloud_service, …) — drives its freshness class. */
  product_kind?: string
  /** pqc_relevant | migration_baseline (owner decision, migrate remediation r2 R3). */
  catalogue_population?: string
  /** Why a no-PQC product belongs in the catalogue ("<segment>: <why>"). */
  baseline_rationale?: string
  /** Product line this row is a release/edition/configuration of; blank for a singleton. */
  family_id?: string
  category_id: string
  category_name: string
  infrastructure_layer: string
  cisa_category?: string
  pqc_support: string
  pqc_certified?: string
  has_certification?: string
  pqc_status_canonical?: string
  pqc_capability_description: string
  license_type: string
  license: string
  latest_version: string
  release_date: string
  fips_validated: string
  /** Added 2026-11-26 (UX grammar D8): Validated, Algorithm only (CAVP), In process, None or Not stated. */
  fips_status?: string
  /** Added 2026-11-26: "via module: <module> (CMVP #n)" when the product runs on a certified module. */
  fips_status_note?: string
  /** Added 2026-11-27 (UX grammar D9): the industries the product serves, `;`-separated, from the Hub's industry list. */
  industries?: string
  pqc_migration_priority: string
  primary_platforms: string
  target_industries: string
  authoritative_source: string
  repository_url: string
  product_brief: string
  product_brief_url?: string
  user_manual_url?: string
  open_source_maintainers?: string
  source_type: string
  verification_status: string
  last_verified_date: string
  migration_phases: string
  learning_modules: string
  vendor_id?: string
  trusted_source_id?: string
  peer_reviewed?: string
  vetting_body?: string
  evidence_flags?: string
  proof_url?: string
  proof_publication_date?: string
  proof_relevant_info?: string
  validation_result?: string
  correction_notes?: string
  quantum_tech?: string
  wip?: string
  github_contribution_url?: string
  confidence_score?: string
  cswp39_tags?: string
  /** 'none' or '+'-joined tokens (tls-default, tls-optin, api, api-experimental); blank = not assessed. */
  hybrid_kem_support?: string
  /** 'none' | 'api' | 'api-experimental'; blank = not assessed. */
  hybrid_sig_support?: string
  /** 'none' or '+'-joined tokens (verify, verify-experimental, issue, issue-experimental); blank = not assessed. */
  mtc_support?: string
  status?: string
  deprecated_at?: string
  deprecated_reason?: string
}

/**
 * Derive verification_status from proof fields at load time.
 * Rules:
 * - Verified (No PQC): the archived proof verified the ABSENCE of PQC support
 *   (VALIDATED_NO_PQC) — must never present as a plain PQC-'Verified'
 * - Verified: proof_url present + validation confirms PQC (VALIDATED, FIPS_VERIFIED, CORRECTED)
 * - Partially Verified: proof_url present but validation incomplete or evidence indirect
 * - Pending Verification: no proof_url or validation negative
 * - Needs Review: the maintenance flow withheld the row (csv
 *   "Unverified — needs review") because a claim was contradicted — wins over
 *   every other rule, VALIDATED_NO_PQC included
 * - A csv "Verified" alone never produces Verified: the validation result must
 *   confirm it (the old manual override let 15 rows with FIPS_ISSUE,
 *   NEEDS_REVIEW, PENDING or blank results render as Verified)
 *
 * Exported for tests.
 */
export function deriveVerificationStatus(
  csvStatus: string,
  proofUrl?: string,
  validationResult?: string,
  evidenceFlags?: string,
  proofRelevantInfo?: string
): string {
  const hasProofUrl = !!(proofUrl || '').trim()
  const vr = (validationResult || '').toUpperCase()
  const ef = (evidenceFlags || '').toLowerCase()
  const hasProofContent = !!(proofRelevantInfo || '').trim()

  // A withheld row stays withheld until a reviewed decision restores it.
  if (csvStatus.trim().toLowerCase().startsWith('unverified')) return 'Needs Review'

  // A proof that validated the ABSENCE of PQC is its own state — rows whose
  // evidence disproves the PQC claim must not share a badge with rows whose
  // evidence confirms it.
  if (vr === 'VALIDATED_NO_PQC') {
    return hasProofUrl ? 'Verified (No PQC)' : 'Pending Verification'
  }

  // Derive from evidence
  if (hasProofUrl) {
    if (vr === 'VALIDATED' || vr === 'FIPS_VERIFIED' || vr === 'CORRECTED') return 'Verified'
    if (vr === 'PARTIALLY_VALIDATED' || vr === 'NEEDS_REVIEW') return 'Partially Verified'
    if (hasProofContent && !ef.includes('needs-extraction')) return 'Partially Verified'
    return 'Pending Verification'
  }

  // No proof_url
  if (ef.includes('doc-extraction') || ef.includes('iec')) return 'Pending Verification'
  if (csvStatus === 'Verified' || csvStatus === 'Partially Verified') return 'Pending Verification'
  if (csvStatus && csvStatus !== 'Needs Verification') return csvStatus
  return 'Needs Verification'
}

// Count of rows hidden by the no-record-without-proof deprecation gate (mechanical
// at parse time, not authored) — surfaced to the UI so the proof-gate discipline is
// visible rather than silently dropping rows from the catalog.
let deprecatedRowCount = 0

// A row deprecated as a duplicate ("duplicate of <id>" / "re-issued as <id>")
// names the same product as the row it was merged into, so its display name is
// a former name of that row: saved selections, share links and search chunks
// that carry the old name resolve to the kept product (migrate remediation r2).
const duplicateSuccessors: Array<[string, string]> = []
const DUPLICATE_OF = /^(?:duplicate of|re-issued as) ([A-Za-z0-9._-]+)/

// Retired product_id → the product_id that replaced it, for deep links that
// still carry the old id (deep-link remediation PR 2, 2026-09-29). The catalog
// has no superseded_by / merged_into column — the only successor data is the
// free-text deprecated_reason, so this reads the two phrasings curators
// actually use: "duplicate of <id>" / "re-issued as <id>" (optionally
// "existing row '<id>'"), and "Duplicate: … already tracked as '<id>'".
// Anything else (hedged "likely duplicate", "strict subset of …", retired
// with no successor) is left unmapped rather than guessed. Rows whose named
// successor is not itself active are dropped below.
const retiredIdCandidates: Array<[string, string]> = []
const RETIRED_SUCCESSOR = [
  /^(?:duplicate of|re-issued as) (?:existing row )?'?([A-Za-z0-9._-]+)/i,
  /already tracked as (?:the existing )?'([A-Za-z0-9._-]+)'/i,
]

/** Pure row projection; lifecycle is kept separate from dataset comparison status. */
function toSoftwareItem(row: RawSoftwareItem): SoftwareItem {
  return {
    productId: row.product_id || '',
    softwareName: row.software_name,
    productKind: row.product_kind || '',
    cataloguePopulation: row.catalogue_population || '',
    baselineRationale: row.baseline_rationale || '',
    familyId: row.family_id || '',
    formerNames: (row.former_names || '')
      .split(';')
      .map((n) => n.trim())
      .filter(Boolean),
    categoryId: row.category_id,
    categoryName: row.category_name,
    infrastructureLayer: row.infrastructure_layer,
    cisaCategory: row.cisa_category || '',
    pqcSupport: row.pqc_support,
    pqcCertified: (row.pqc_certified || 'none') as SoftwareItem['pqcCertified'],
    hasCertification: (row.has_certification || 'unknown') as SoftwareItem['hasCertification'],
    pqcStatusCanonical: row.pqc_status_canonical || '',
    pqcCapabilityDescription: row.pqc_capability_description,
    licenseType: row.license_type,
    license: row.license,
    latestVersion: row.latest_version,
    releaseDate: row.release_date,
    fipsValidated: row.fips_validated,
    fipsStatus: parseFipsStatus(row.fips_status),
    fipsStatusNote: row.fips_status_note?.trim() || undefined,
    pqcMigrationPriority: row.pqc_migration_priority,
    primaryPlatforms: row.primary_platforms,
    targetIndustries: row.target_industries,
    industries: parseIndustries(row.industries)?.map(canonicalThreatIndustry),
    authoritativeSource: row.authoritative_source,
    repositoryUrl: row.repository_url,
    productBrief: row.product_brief,
    productBriefUrl: row.product_brief_url?.trim() || undefined,
    userManualUrl: row.user_manual_url?.trim() || undefined,
    // `;`-separated, never `,` — a name may itself carry one ("Lim, Thing-han").
    openSourceMaintainers: (row.open_source_maintainers || '')
      .split(';')
      .map((m) => m.trim())
      .filter(Boolean),
    sourceType: row.source_type,
    verificationStatus: deriveVerificationStatus(
      row.verification_status,
      row.proof_url,
      row.validation_result,
      row.evidence_flags,
      row.proof_relevant_info
    ),
    lastVerifiedDate: row.last_verified_date,
    migrationPhases: row.migration_phases || '',
    learningModules: row.learning_modules || '',
    vendorId: row.vendor_id || '',
    peerReviewed: (row.peer_reviewed?.toLowerCase() as SoftwareItem['peerReviewed']) || undefined,
    vettingBody: row.vetting_body
      ? row.vetting_body
          .split(';')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : undefined,
    evidenceFlags: row.evidence_flags
      ? row.evidence_flags
          .split(';')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : undefined,
    proofUrl: row.proof_url || undefined,
    proofPublicationDate: row.proof_publication_date || undefined,
    proofRelevantInfo: row.proof_relevant_info || undefined,
    validationResult: (row.validation_result as SoftwareItem['validationResult']) || undefined,
    correctionNotes: row.correction_notes || undefined,
    quantumTech: (row.quantum_tech as SoftwareItem['quantumTech']) || undefined,
    wip: row.wip === 'true',
    githubContributionUrl: row.github_contribution_url?.trim() || undefined,
    confidenceScore: row.confidence_score ? Number(row.confidence_score) : undefined,
    cswp39Tags: row.cswp39_tags
      ? row.cswp39_tags
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined,
    hybridKemSupport: parseHybridKemSupport(row.hybrid_kem_support),
    hybridSigSupport: parseHybridSigSupport(row.hybrid_sig_support),
    mtcSupport: parseMtcSupport(row.mtc_support),
  }
}

export interface HistoricalProductRecord {
  product: SoftwareItem
  lifecycle: string
  reason: string
  deprecatedAt?: string
}

/** Parse one snapshot only. Historical rows never enter active product consumers. */
export function buildProductSnapshot(rows: RawSoftwareItem[]) {
  const active: SoftwareItem[] = []
  const historical = new Map<string, HistoricalProductRecord>()
  const duplicates: Array<[string, string]> = []
  const successors: Array<[string, string]> = []
  let deprecatedCount = 0
  for (const row of rows) {
    if (!row.status || row.status === 'active') {
      active.push(toSoftwareItem(row))
      continue
    }
    deprecatedCount += 1
    const reason = (row.deprecated_reason || '').trim()
    const successor = DUPLICATE_OF.exec(reason)?.[1]
    if (successor && row.software_name)
      duplicates.push([row.software_name, successor.replace(/[:.,]+$/, '')])
    for (const re of RETIRED_SUCCESSOR) {
      const id = re.exec(reason)?.[1]
      if (id && row.product_id) {
        successors.push([row.product_id, id.replace(/[:.,]+$/, '')])
        break
      }
    }
    // Preserve useful source-backed history, not rows withheld for absent proof.
    if (
      ['deprecated', 'obsolete'].includes(row.status) &&
      row.product_id &&
      row.proof_url?.trim() &&
      reason
    ) {
      historical.set(row.product_id.toLowerCase(), {
        product: toSoftwareItem(row),
        lifecycle: row.status,
        reason,
        deprecatedAt: row.deprecated_at || undefined,
      })
    }
  }
  return { active, historical, duplicates, successors, deprecatedCount }
}

const snapshots = loadLatestCSV<RawSoftwareItem, RawSoftwareItem>(
  modules,
  /catalog_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (row) => row,
  true
)
const currentSnapshot = buildProductSnapshot(snapshots.data)
const currentItems = currentSnapshot.active
const previousItems = snapshots.previousData
  ? buildProductSnapshot(snapshots.previousData).active
  : null
const metadata = snapshots.metadata
deprecatedRowCount = currentSnapshot.deprecatedCount
duplicateSuccessors.push(...currentSnapshot.duplicates)
retiredIdCandidates.push(...currentSnapshot.successors)

/** Exact immutable-ID lookup for explicit read-only detail, never active search/selection. */
export function findHistoricalProductById(id: string): HistoricalProductRecord | undefined {
  // Current active identity and verified successor resolution take precedence at callers.
  return currentSnapshot.historical.get(id.trim().toLowerCase())
}

// Compute status map if previous data exists. Keyed by product_id — the row's
// immutable identity — so a display-name correction reads as "Updated", not as
// one product vanishing and a "New" one appearing.
const statusMap = previousItems
  ? compareDatasets(currentItems, previousItems, 'productId')
  : new Map<string, ItemStatus>()

export const softwareMetadata = metadata

/** Count of catalog rows currently hidden pending proof (no-record-without-proof gate). */
export const deprecatedProductCount = deprecatedRowCount

export const softwareData: SoftwareItem[] = currentItems.map((item) => ({
  ...item,
  status: statusMap.get(item.productId),
}))

for (const [name, successorId] of duplicateSuccessors) {
  const kept = softwareData.find((p) => p.productId === successorId)
  if (kept && kept.softwareName !== name && !(kept.formerNames ?? []).includes(name)) {
    kept.formerNames = [...(kept.formerNames ?? []), name]
  }
}

/** Retired product_id (lower-cased) → its active successor's product_id. Only
 *  successors that are themselves active are kept; a retired id that differs
 *  from an active id only by case is left out (the id lookup is already
 *  case-insensitive, so it resolves directly). */
export const retiredProductSuccessors: ReadonlyMap<string, string> = (() => {
  const activeIds = new Set(softwareData.map((p) => p.productId))
  const activeLc = new Set(softwareData.map((p) => p.productId.toLowerCase()))
  const map = new Map<string, string>()
  for (const [retired, successor] of retiredIdCandidates) {
    const key = retired.toLowerCase()
    if (activeLc.has(key) || !activeIds.has(successor) || map.has(key)) continue
    map.set(key, successor)
  }
  return map
})()

// Compute productCount for each vendor
softwareData.forEach((item) => {
  if (item.vendorId && vendorMap.has(item.vendorId)) {
    const vendor = vendorMap.get(item.vendorId)!
    vendor.productCount = (vendor.productCount ?? 0) + 1
  }
})

// Re-export vendorMap with computed productCounts
export { vendorMap }

// Populate the lazy productName -> productId lookup map in useMigrateSelectionStore
// (including formerNames) without pulling migrateData into the main entry chunk.
migrateSelectionStore.registerProductIdMap?.(
  softwareData.flatMap((s) => [
    [s.softwareName, s.productId] as [string, string],
    ...(s.formerNames ?? []).map((n) => [n, s.productId] as [string, string]),
  ])
)

/**
 * Alias from a legacy catalog token to its canonical MIGRATION_STEPS id.
 * The catalog historically tags `prepare`; the canonical step id is `preparation`.
 * (Map, not a plain object, to avoid dynamic-key object-injection.)
 */
const MIGRATION_STEP_ALIASES = new Map<string, string>([['prepare', 'preparation']])

/**
 * Whether a product (by its `migration_phases` cell) applies to a given migration
 * step. Robust to comma/semicolon delimiters and the prepare/preparation alias;
 * an UNTAGGED product is phase-agnostic and matches EVERY step rather than being
 * silently dropped from the step filter (was dropping ~41% of the catalog).
 */
export function matchesMigrationStep(migrationPhases: string | undefined, stepId: string): boolean {
  const phases = (migrationPhases ?? '')
    .split(/[,;]/)
    .map((p) => {
      const t = p.trim().toLowerCase()
      return MIGRATION_STEP_ALIASES.get(t) ?? t
    })
    .filter(Boolean)
  return phases.length === 0 || phases.includes(stepId)
}

export function getMigrateItemsForModule(moduleId: string): SoftwareItem[] {
  return softwareData.filter((item) => {
    if (!item.learningModules) return false
    return item.learningModules
      .split(';')
      .map((m) => m.trim())
      .includes(moduleId)
  })
}

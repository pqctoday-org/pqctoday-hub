// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { softwareData } from '@/data/migrateData'
import { complianceFrameworks, type ComplianceFramework } from '@/data/complianceData'
import { timelineData, type CountryData } from '@/data/timelineData'
import { findCountryNextMilestone } from '@/components/Report/countryMilestone'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { pqcReadinessTier, isPqcReady, isFips1403Certified } from '@/data/kpiCatalog'
import { matchesIndustry } from '@/data/industryMatch'
import { classifyProductDomain, type DomainId } from '@/data/migrationAssets'
import type {
  AssessmentResult,
  HNDLRiskWindow,
  TNFLRiskWindow,
  MigrationEffortItem,
  AlgorithmMigration,
  CategoryScores,
  CategoryDrivers,
  AssessmentProfile,
  ScoreBoost,
} from './assessmentTypes'

export interface ExecutiveModuleData {
  // Threats
  threatsByIndustry: Map<string, ThreatData[]>
  criticalThreatCount: number
  totalThreatCount: number
  industryThreats: ThreatData[]

  // Software / Vendors
  /** Products grouped by the audited `classifyProductDomain` taxonomy (the
   *  one the /migrate Replace tab uses) — every product in exactly one
   *  domain. Replaced the free-text `infrastructureLayer` grouping this hook
   *  used until 2026-08-27 (vendor-risk remediation, decision D3/WS-6):
   *  ~15 stray CSV spellings scattered e.g. the HSM products across 5
   *  buckets and rendered phantom "layer" cards downstream. */
  vendorsByDomain: Map<DomainId, SoftwareItem[]>
  fipsValidatedCount: number
  pqcReadyCount: number
  /** Tiered readiness as a fraction in [0,1]: sum of per-product readiness ÷ totalProducts. */
  vendorReadinessWeighted: number
  /** Per-domain tiered readiness (0–1), keyed by migration domain. Drives the
   *  architect-facing per-domain vendor readiness view (D9). */
  vendorReadinessByDomain: Map<DomainId, { weighted: number; count: number }>
  totalProducts: number

  // Compliance
  frameworks: ComplianceFramework[]
  frameworksByIndustry: ComplianceFramework[]

  // Timeline
  countryDeadlines: CountryData[]
  userCountryData: CountryData | null

  // Assessment
  assessmentResult: AssessmentResult | null
  riskScore: number | null
  industry: string
  country: string
  complianceSelections: string[]

  // Rich assessment fields (flattened from lastResult for pitch builders)
  preBoostScore: number | null
  boosts: ScoreBoost[]
  hndlRiskWindow: HNDLRiskWindow | null
  tnflRiskWindow: TNFLRiskWindow | null
  categoryScores: CategoryScores | null
  categoryDrivers: CategoryDrivers | null
  migrationEffort: MigrationEffortItem[]
  algorithmMigrations: AlgorithmMigration[]
  keyFindings: string[]
  assessmentProfile: AssessmentProfile | null

  // Cross-page user selections (raw IDs from each page's bookmark store)
  myFrameworks: string[]
  myProductIds: string[]
  myProducts: SoftwareItem[]
  myThreatIds: string[]
  myThreats: ThreatData[]
  myTimelineCountries: string[]
  myTimelineCountryData: CountryData[]

  // Derived
  isAssessmentComplete: boolean
  migrationDeadlineYear: number | null
  /** True only when that milestone's timeline row is curated as a binding mandate. */
  migrationDeadlineBinding?: boolean
  /** Program start year for pace-to-deadline. Not derived by the hook — tools
   *  that capture it (e.g. the KPI tracker) merge it into the data they pass to
   *  `buildDimensions`. Optional; absent → pace-to-deadline stays manual. */
  migrationStartYear?: number | null
}

export function useExecutiveModuleData(selectedProductKeys?: string[]): ExecutiveModuleData {
  const industry = useAssessmentStore((s) => s.industry)
  const country = useAssessmentStore((s) => s.country)
  const complianceSelections = useAssessmentStore((s) => s.complianceRequirements)
  const lastResult = useAssessmentStore((s) => s.lastResult)
  const assessmentStatus = useAssessmentStore((s) => s.assessmentStatus)
  const personaIndustry = usePersonaStore((s) => s.selectedIndustry)
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  // Effective selection = legacy myProducts ∪ workbench choice (the /migrate
  // redesign writes choice/plan, not myProducts).
  const myProductIds = useSelectedProductIds()
  const myThreatIds = useBookmarkStore((s) => s.myThreats)
  const myTimelineCountries = useBookmarkStore((s) => s.myTimelineCountries)

  const effectiveIndustry = industry || personaIndustry || ''

  return useMemo(() => {
    // ── Threats ────────────────────────────────────────────────────────────
    // Attack scenarios only, the records the Threats page lists and counts.
    const scenarios = threatsData.filter(isThreatScenario)
    const threatsByIndustry = new Map<string, ThreatData[]>()
    for (const t of scenarios) {
      const existing = threatsByIndustry.get(t.industry)
      if (existing) {
        existing.push(t)
      } else {
        threatsByIndustry.set(t.industry, [t])
      }
    }

    const criticalThreatCount = scenarios.filter(
      (t) => t.criticality === 'Critical' || t.criticality === 'High'
    ).length

    // Sector-key join (see industryMatch.ts): 'Finance & Banking' matches
    // 'Financial Services / Banking' because both are aliases of sector 52,
    // and Cross-Industry threats match every industry. The old raw substring
    // test matched zero threats for most Assess industries, leaving the
    // supply-chain matrix's Impact axis silently empty.
    const industryThreats = effectiveIndustry
      ? scenarios.filter((t) => matchesIndustry(t.industry, effectiveIndustry))
      : []

    // ── Software / Vendors ────────────────────────────────────────────────
    // Explicit `selectedProductKeys` wins (caller controls scope); otherwise
    // the full catalog. The former middle tier — silently narrowing to
    // products whose free-text `targetIndustries` contained the industry
    // string — was removed 2026-08-27 (vendor-risk remediation, decision D5):
    // the substring join dropped ~85% of the catalog (e.g. 3 of 34 HSMs for
    // 'Finance & Banking') while the UI claimed to show everything. Industry
    // personalizes threat/compliance/timeline CONTEXT, never product scope.
    // UX grammar D9 (owner, 27 Nov 2026): the free-text `targetIndustries` is no
    // longer read for industry anywhere; a product's industries are its
    // `industries` column, joined with `productMatchesIndustry` (industryMatch.ts).
    const filteredSoftware =
      selectedProductKeys && selectedProductKeys.length > 0
        ? (() => {
            const keySet = new Set(selectedProductKeys)
            return softwareData.filter((s) => keySet.has(s.productId))
          })()
        : softwareData

    const vendorsByDomain = new Map<DomainId, SoftwareItem[]>()
    let fipsValidatedCount = 0
    let pqcReadyCount = 0
    let readinessWeightSum = 0

    for (const s of filteredSoftware) {
      const domain = classifyProductDomain(s.categoryName, s.infrastructureLayer, s)
      if (domain) {
        const existing = vendorsByDomain.get(domain)
        if (existing) existing.push(s)
        else vendorsByDomain.set(domain, [s])
      }

      if (isFips1403Certified(s)) fipsValidatedCount++
      if (isPqcReady(s)) pqcReadyCount++
      readinessWeightSum += pqcReadinessTier(s)
    }

    const vendorReadinessWeighted =
      filteredSoftware.length > 0 ? readinessWeightSum / filteredSoftware.length : 0

    // Per-domain tiered readiness for the architect view. Unlike the old
    // per-layer version, each product contributes to exactly one domain
    // (classifyProductDomain guarantees this), so there's no multi-bucket
    // double-counting to reason about. Readiness weight uses the same tier
    // map as the global roll-up.
    const vendorReadinessByDomain = new Map<DomainId, { weighted: number; count: number }>()
    for (const [domain, products] of vendorsByDomain.entries()) {
      let sum = 0
      for (const p of products) sum += pqcReadinessTier(p)
      vendorReadinessByDomain.set(domain, {
        weighted: products.length > 0 ? sum / products.length : 0,
        count: products.length,
      })
    }

    // ── Compliance ────────────────────────────────────────────────────────
    // Same sector-key join as threats above ('Finance & Banking' must match a
    // framework tagged 'Financial Services'); unknown spellings fall back to
    // the old substring test inside matchesIndustry.
    const frameworksByIndustry = effectiveIndustry
      ? complianceFrameworks.filter(
          (f) =>
            f.industries.length === 0 ||
            f.industries.some((ind) => matchesIndustry(ind, effectiveIndustry))
        )
      : complianceFrameworks

    // ── Timeline ──────────────────────────────────────────────────────────
    const userCountryData = country
      ? (timelineData.find((c) => c.countryName.toLowerCase() === country.toLowerCase()) ?? null)
      : null

    // ── Cross-page user selections (resolve IDs to records) ───────────────
    const myProductsSet = new Set(myProductIds)
    const myProducts = softwareData.filter((s) => myProductsSet.has(s.productId))

    const myThreatsSet = new Set(myThreatIds)
    const myThreats = threatsData.filter((t) => myThreatsSet.has(t.threatId))

    const myTimelineCountrySet = new Set(myTimelineCountries.map((n) => n.toLowerCase()))
    const myTimelineCountryData = timelineData.filter((c) =>
      myTimelineCountrySet.has(c.countryName.toLowerCase())
    )

    // The country's next upcoming milestone, the same one the readiness report shows.
    // This used to take the earliest Regulation/Deadline row of any year, so board decks
    // could cite a past or non-binding year as "a binding PQC deadline".
    const nextMilestone = userCountryData
      ? findCountryNextMilestone(userCountryData.countryName)
      : null
    const migrationDeadlineYear: number | null = nextMilestone?.year ?? null
    const migrationDeadlineBinding = nextMilestone?.binding ?? false

    return {
      threatsByIndustry,
      criticalThreatCount,
      totalThreatCount: scenarios.length,
      industryThreats,
      vendorsByDomain,
      fipsValidatedCount,
      pqcReadyCount,
      vendorReadinessWeighted,
      vendorReadinessByDomain,
      totalProducts: filteredSoftware.length,
      frameworks: complianceFrameworks,
      frameworksByIndustry,
      countryDeadlines: timelineData,
      userCountryData,
      assessmentResult: lastResult ?? null,
      riskScore: lastResult?.riskScore ?? null,
      industry: effectiveIndustry,
      country,
      complianceSelections,
      preBoostScore: lastResult?.preBoostScore ?? null,
      boosts: lastResult?.boosts ?? [],
      hndlRiskWindow: lastResult?.hndlRiskWindow ?? null,
      tnflRiskWindow: lastResult?.tnflRiskWindow ?? null,
      categoryScores: lastResult?.categoryScores ?? null,
      categoryDrivers: lastResult?.categoryDrivers ?? null,
      migrationEffort: lastResult?.migrationEffort ?? [],
      algorithmMigrations: lastResult?.algorithmMigrations ?? [],
      keyFindings: lastResult?.keyFindings ?? [],
      assessmentProfile: lastResult?.assessmentProfile ?? null,
      myFrameworks,
      myProductIds,
      myProducts,
      myThreatIds,
      myThreats,
      myTimelineCountries,
      myTimelineCountryData,
      isAssessmentComplete: assessmentStatus === 'complete',
      migrationDeadlineYear,
      migrationDeadlineBinding,
    }
  }, [
    effectiveIndustry,
    country,
    complianceSelections,
    lastResult,
    assessmentStatus,
    personaIndustry,
    selectedProductKeys,
    myFrameworks,
    myProductIds,
    myThreatIds,
    myTimelineCountries,
  ])
}

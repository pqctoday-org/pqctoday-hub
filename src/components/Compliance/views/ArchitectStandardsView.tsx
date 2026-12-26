// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ArchitectStandardsView — persona-specific For You body for the Architect
 * persona on /compliance. Closes audit P1 #10 (audit-2026-05-15.md §5.2).
 *
 * Per-persona spec (from 2026-05-16 design call):
 *   - Top widget: maturity dashboard (CSWP-39 5-pillar × 4-tier grid)
 *   - Filter affordance: jurisdiction map (regional grouping of applicable frameworks)
 *   - Empty state: "Set your stack first" → /assess CTA
 *
 * Reuses the same useApplicabilityWithPaths engine output as ExecutiveTimelineView
 * and ApplicabilityPanel so the persona switch only changes rendering, not the
 * underlying recommendation set.
 */
import { ARCHITECT_PER_REGION, frameworksByRegion, REGION_ORDER } from './forYouSelection'
import { useMemo, useState } from 'react'
import { BlockFrame, StatTiles } from '@/components/grammar'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import { groupByTier, type UserProfile } from '../../../utils/applicabilityEngine'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import { AssessPromptCard } from '../../applicability/parts/AssessPromptCard'
import { FrameworkList, LibraryList } from '../../applicability/parts/ApplicabilityList'
import { MaturityEvidenceGrid } from '../MaturityEvidenceGrid'
import { maturityRequirements } from '../../../data/maturityGovernanceData'
import { type ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'

interface ArchitectStandardsViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

export function ArchitectStandardsView({
  profileOverride,
  onSelectLibrary,
  onSelectFramework,
}: ArchitectStandardsViewProps) {
  const { profile, isEmpty, frameworks, library } = useApplicabilityWithPaths(profileOverride)

  // Tier grouping mirrors the executive view; architect surfaces all tiers
  // collapsed into a single jurisdiction-rolled list (the regional map IS
  // the primary filter affordance here).
  const grouped = useMemo(() => groupByTier(frameworks), [frameworks])
  const applicableResults = useMemo(
    () => [
      ...grouped.mandatory,
      ...grouped.recognized,
      ...grouped['cross-border'],
      ...grouped.advisory,
    ],
    [grouped]
  )
  const applicable: ComplianceFramework[] = useMemo(
    () => applicableResults.map((r) => r.item),
    [applicableResults]
  )
  // Each framework keeps the tier the applicability engine gave it, so the list
  // below never reads as if every entry were binding on the reader's system.
  const resultById = useMemo(
    () => new Map(applicableResults.map((r) => [r.item.id, r])),
    [applicableResults]
  )
  // The jurisdiction tile the reader chose; none shows every region.
  const [region, setRegion] = useState<string | null>(null)

  // Group applicable frameworks by region bloc (see forYouSelection.ts)
  const byRegion = useMemo(() => frameworksByRegion(applicable), [applicable])

  const orderedRegions = REGION_ORDER.filter((r) => byRegion.has(r))

  // Maturity requirements filtered to the user-relevant compliance refs
  // (every applicable framework's library_refs that surface in the maturity corpus)
  const relevantRefIds = useMemo(() => {
    const ids = new Set<string>()
    for (const fw of applicable) {
      for (const r of fw.libraryRefs ?? []) ids.add(r)
      ids.add(fw.id)
    }
    return ids
  }, [applicable])
  const filteredMaturity = useMemo(
    () => maturityRequirements.filter((r) => relevantRefIds.has(r.refId)),
    [relevantRefIds]
  )

  if (isEmpty) {
    return (
      <div className="space-y-3">
        <ProfileEditor
          profile={profile}
          message="Set your stack first — pick an industry and country so the maturity dashboard and jurisdiction map can show the standards that may be relevant to your system."
        />
        <AssessPromptCard
          title="Want a deeper inventory? Take the full assessment."
          body="The architect view sharpens once your data sensitivity, retention, and crypto-stack inventory are recorded in your assessment profile."
        />
      </div>
    )
  }

  const shownRegions = region ? orderedRegions.filter((r) => r === region) : orderedRegions

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      {/* ── Top widget: Maturity dashboard ───────────────────────── */}
      <BlockFrame
        title="Crypto-Agility Maturity"
        description="Where the standards matched to your profile land on the Hub’s grid of five pillars and four CSWP 39 tiers"
        dataAttrs={{ 'data-section-id': 'architect-maturity' }}
        className="scroll-mt-20"
      >
        {filteredMaturity.length > 0 ? (
          <MaturityEvidenceGrid requirements={filteredMaturity} />
        ) : (
          <p className="type-small text-muted-foreground">
            No CSWP-39 maturity rows mapped to your applicable standards yet. The maturity corpus
            (`pqc_maturity_governance_requirements_*.csv`) is grown by ongoing enrichment runs.
            Browse the full grid in the workshop's Crypto Management Modernization module.
          </p>
        )}
      </BlockFrame>

      {/* ── Filter affordance: Jurisdiction map ─────────────────── */}
      <BlockFrame
        title="Jurisdiction map"
        description="Frameworks that may be relevant to your stack, grouped by regulatory bloc. A match on country and sector is not a legal finding: each entry shows its tier, so check its scope and binding status before relying on it."
        dataAttrs={{ 'data-section-id': 'architect-jurisdictions' }}
        className="scroll-mt-20"
        status={orderedRegions.length === 0 ? 'empty' : 'ready'}
        emptyThing="region-tagged frameworks"
        emptyReason="does-not-apply"
      >
        <StatTiles
          title="Regions"
          tiles={orderedRegions.map((r) => {
            const n = byRegion.get(r)?.length ?? 0
            return {
              id: r,
              label: r,
              value: String(n),
              hint: `framework${n === 1 ? '' : 's'}`,
              pressed: region === r,
              onSelect: () => setRegion(region === r ? null : r),
            }
          })}
        />
        {shownRegions.map((r) => {
          const fws = byRegion.get(r) ?? []
          const results = fws
            .slice(0, ARCHITECT_PER_REGION)
            .flatMap((fw) => resultById.get(fw.id) ?? [])
          return (
            <FrameworkList
              key={r}
              title={r}
              description={`${fws.length} framework${fws.length === 1 ? '' : 's'}${
                fws.length > ARCHITECT_PER_REGION
                  ? ` — + ${fws.length - ARCHITECT_PER_REGION} more — switch to Landscape tab for the full grid`
                  : ''
              }`}
              results={results}
              detail="tier"
              onSelect={onSelectFramework}
            />
          )
        })}
      </BlockFrame>

      {/* ── Cross-references: library docs the architect should read ── */}
      {library.length > 0 && (
        <LibraryList
          title="Standards to read"
          description="Library documents cited by your applicable frameworks"
          dataAttrs={{ 'data-section-id': 'architect-library' }}
          className="scroll-mt-20"
          results={library.slice(0, 8)}
          onSelect={onSelectLibrary}
        />
      )}
    </div>
  )
}

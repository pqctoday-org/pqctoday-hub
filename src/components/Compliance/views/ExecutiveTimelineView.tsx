// SPDX-License-Identifier: AGPL-3.0-only
import { useWorkshopStore } from '@/store/useWorkshopStore'
import { tierGroups } from './forYouSelection'
import { useMemo } from 'react'
import { CardGrid } from '@/components/grammar'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import { linkTimelineToFrameworks, type UserProfile } from '../../../utils/applicabilityEngine'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import { LibraryList, ThreatList, TimelineList } from '../../applicability/parts/ApplicabilityList'
import { DerivedStandardsTable } from '../../applicability/parts/DerivedStandardsTable'
import { RegulatoryClock } from './parts/RegulatoryClock'
import { ValidationGantt } from '../ValidationGantt'
import { FrameworkCards } from './parts/FrameworkDeadlineCard'
import { NextDecisionCard } from './parts/NextDecisionCard'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'
import type { ComplianceFramework } from '../../../data/complianceData'
import { csvFilename, downloadCsv } from '@/utils/csvExport'
import { buildExecutiveSummaryCsv } from '../executiveSummaryExport'

interface ExecutiveTimelineViewProps {
  /** Override the ambient profile — used for `?country=X&ind=Y` workshop deep-links. */
  profileOverride?: Partial<UserProfile>
  /** When provided, items open an inline detail pane instead of navigating away. */
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

/**
 * Persona-specific view for executives, mounted on the /compliance For-You tab
 * when `selectedPersona === 'executive'`. Phase 5b of the persona-reorg
 * implementation plan.
 *
 * Layout:
 *   1. Profile summary (industry + country)
 *   2. Regulatory clock — stacked planning + cutover countdowns
 *   3. Two-column body:
 *      - Left (2/3): framework cards by tier, with embedded milestone chronology
 *        + Next-Decision card
 *      - Right (1/3): top-5 sector threats, top-3 library docs, top-5 industry
 *        events (cross-framework timeline events)
 */
export function ExecutiveTimelineView({
  profileOverride,
  onSelectLibrary,
  onSelectThreat,
  onSelectTimeline,
  onSelectFramework,
}: ExecutiveTimelineViewProps) {
  const { profile, isEmpty, frameworks, library, threats, timeline, derivedFrameworks } =
    useApplicabilityWithPaths(profileOverride)

  const inWorkshop = useWorkshopStore((state) => state.mode !== 'idle')
  const grouped = useMemo(() => tierGroups(frameworks), [frameworks])
  const linkedTimeline = useMemo(
    () => linkTimelineToFrameworks(timeline, frameworks),
    [timeline, frameworks]
  )

  if (isEmpty) {
    return (
      <ProfileEditor
        profile={profile}
        message="Set your industry and country to unlock the executive view."
      />
    )
  }

  const mandatory = grouped.mandatory
  const recognized = grouped.recognized
  const crossBorder = grouped['cross-border']
  const advisory = grouped.advisory

  // Industry events: cap to 5 by date desc (most recent + upcoming first).
  const industryEvents = [...linkedTimeline.industryEvents]
    .sort((a, b) => b.item.startYear - a.item.startYear)
    .slice(0, 5)

  const exportLearningWorksheet = () => {
    downloadCsv(
      buildExecutiveSummaryCsv(profile, frameworks),
      csvFilename('pqc-applicability-learning-worksheet')
    )
  }

  const tiers = [
    {
      title: 'Binding',
      sectionId: 'frameworks-mandatory',
      results: mandatory,
      emptyText:
        'No domestic regulator framework matched — your country may not author its own PQC mandate yet.',
    },
    {
      title: 'Relevant / recognized',
      sectionId: 'frameworks-recognized',
      results: recognized,
      emptyText: inWorkshop ? 'No recognized frameworks matched this profile.' : undefined,
    },
    {
      title: 'Cross-border',
      sectionId: 'frameworks-crossborder',
      results: crossBorder,
      emptyText: inWorkshop ? 'No cross-border frameworks matched this profile.' : undefined,
    },
    { title: 'Advisory', sectionId: 'frameworks-advisory', results: advisory },
  ]

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      <div data-section-id="regulatory-clock" className="scroll-mt-20">
        <RegulatoryClock
          mandatoryFrameworks={mandatory}
          recognizedFrameworks={recognized}
          onSelectFramework={onSelectFramework}
        />
      </div>

      <CardGrid
        title="Applicability learning worksheet"
        hideTitle
        columns={1}
        dataAttrs={{ 'data-section-id': 'executive-csv-export' }}
        cards={[
          {
            id: 'executive-csv-export',
            title: 'Applicability learning worksheet',
            body: (
              <p className="type-small text-muted-foreground">
                Export the catalogue evidence and open study prompts for a classroom or tabletop
                exercise. It is not an audit record, legal opinion, or compliance determination.
              </p>
            ),
            action: {
              label: 'Export learning worksheet (CSV)',
              onClick: exportLearningWorksheet,
              targetId: 'compliance-executive-csv-export',
            },
          },
        ]}
      />

      <ValidationGantt
        frameworks={frameworks.map((f) => f.item)}
        onSelectFramework={onSelectFramework}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column — framework cards by tier */}
        <div className="lg:col-span-2 space-y-4 min-w-0">
          {tiers.map((t) =>
            t.results.length === 0 && !t.emptyText ? null : (
              <FrameworkCards
                key={t.sectionId}
                title={`${t.title} (${t.results.length})`}
                description={t.results.length === 0 ? t.emptyText : undefined}
                dataAttrs={{ 'data-section-id': t.sectionId }}
                results={t.results}
                linkedEvents={linkedTimeline.byFrameworkId}
                onSelectTimeline={onSelectTimeline}
                onSelectFramework={onSelectFramework}
              />
            )
          )}

          {derivedFrameworks.length > 0 && (
            <DerivedStandardsTable
              title={`Related via IR 8477 (${derivedFrameworks.length})`}
              dataAttrs={{ 'data-section-id': 'frameworks-derived' }}
              results={derivedFrameworks}
            />
          )}

          <div data-section-id="next-decision" className="scroll-mt-20">
            <NextDecisionCard />
          </div>
        </div>

        {/* Right column — sidebars */}
        <aside className="space-y-4 min-w-0">
          <ThreatList
            title="Sector threats"
            dataAttrs={{ 'data-section-id': 'sidebar-threats' }}
            results={threats}
            onSelect={onSelectThreat}
          />
          <LibraryList
            title="Top library docs"
            dataAttrs={{ 'data-section-id': 'sidebar-library' }}
            results={library}
            onSelect={onSelectLibrary}
          />
          <TimelineList
            title="Industry events"
            dataAttrs={{ 'data-section-id': 'sidebar-industry-events' }}
            results={industryEvents}
            onSelect={onSelectTimeline}
          />
        </aside>
      </div>
    </div>
  )
}

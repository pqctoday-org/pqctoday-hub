// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ResearcherEvidenceView — persona-specific For You body for the Researcher
 * persona on /compliance. Closes audit P1 #11 (audit-2026-05-15.md §5.2).
 *
 * Per-persona spec (from 2026-05-16 design call):
 *   - Default sort: by confidenceScore descending
 *   - Inline trust-path sidebar on every framework card
 *   - ContentUpdatesFeed surfaced prominently (top of body, not below the fold)
 *
 * Reuses the same useApplicabilityWithPaths engine output as ExecutiveTimelineView
 * and ApplicabilityPanel so the persona switch only changes rendering, not the
 * underlying recommendation set.
 */
import { sortedByConfidence } from './forYouSelection'
import { useMemo } from 'react'
import { BlockFrame } from '@/components/grammar'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import type { UserProfile } from '../../../utils/applicabilityEngine'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import {
  FrameworkList,
  LibraryList,
  TimelineList,
} from '../../applicability/parts/ApplicabilityList'
import { DerivedStandardsTable } from '../../applicability/parts/DerivedStandardsTable'
import { ContentUpdatesFeed } from '@/components/ui/ContentUpdatesFeed'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'

interface ResearcherEvidenceViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

export function ResearcherEvidenceView({
  profileOverride,
  onSelectLibrary,
  onSelectTimeline,
  onSelectFramework,
}: ResearcherEvidenceViewProps) {
  const { profile, isEmpty, frameworks, library, timeline, derivedFrameworks } =
    useApplicabilityWithPaths(profileOverride)

  // Flatten to a single array sorted by confidenceScore desc (per researcher spec)
  const sorted = useMemo(() => sortedByConfidence(frameworks, 'descending'), [frameworks])

  if (isEmpty) {
    return (
      <ProfileEditor
        profile={profile}
        message="Set your industry and country so the evidence view can filter to standards that actually constrain your stack."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      {/* ── Prominent ContentUpdatesFeed (top of body) ─────────── */}
      <BlockFrame
        title="Recent revisions"
        description="Compliance-CSV changes from the latest two revisions"
        dataAttrs={{ 'data-section-id': 'researcher-updates' }}
        className="scroll-mt-20"
      >
        <ContentUpdatesFeed domain="compliance" limit={10} title="" defaultCollapsed={false} />
      </BlockFrame>

      {/* ── Frameworks sorted by confidence, inline trust path ── */}
      <FrameworkList
        title="Applicable frameworks"
        description="Sorted by data confidence (highest first)"
        dataAttrs={{ 'data-section-id': 'researcher-frameworks' }}
        className="scroll-mt-20"
        results={sorted}
        detail="evidence"
        onSelect={onSelectFramework}
      />

      {/* ── Derived (xwalk-reached) frameworks with their trust paths ── */}
      {derivedFrameworks.length > 0 && (
        <DerivedStandardsTable
          title="Derived via cross-walk"
          description="Frameworks reached via NIST IR 8477 relationships from your applicable set"
          dataAttrs={{ 'data-section-id': 'researcher-derived' }}
          results={derivedFrameworks}
        />
      )}

      {/* ── Library docs for researcher evidence chain ───────── */}
      {library.length > 0 && (
        <LibraryList
          title="Source library"
          description="Documents cited by your applicable frameworks"
          dataAttrs={{ 'data-section-id': 'researcher-library' }}
          className="scroll-mt-20"
          results={library.slice(0, 10)}
          onSelect={onSelectLibrary}
        />
      )}

      {/* ── Timeline events (last 5) ───────────────────────── */}
      {timeline.length > 0 && (
        <TimelineList
          title="Cited timeline events"
          dataAttrs={{ 'data-section-id': 'researcher-timeline' }}
          className="scroll-mt-20"
          results={timeline.slice(0, 5)}
          onSelect={onSelectTimeline}
        />
      )}
    </div>
  )
}

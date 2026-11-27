// SPDX-License-Identifier: AGPL-3.0-only
/**
 * GrcApplicabilityView — persona-specific For You body for the GRC persona
 * on /compliance. Added 2026-09-07 (Executive/GRC split): the persona-branch
 * chain in ComplianceView.tsx's ForYouSection was never updated when GRC was
 * split out of Executive, so a GRC reader fell through to the same generic
 * ApplicabilityPanel a visitor with no persona at all sees — the one thing
 * this tab exists to avoid (every other persona gets its own reading).
 *
 * Structurally mirrors ResearcherEvidenceView (same underlying
 * useApplicabilityWithPaths engine output — persona only changes rendering,
 * never the applicable set), but sorts ascending by confidenceScore instead
 * of descending: the same "source-review gaps first, not a noncompliance
 * signal" framing already established for GRC's obligations-register lens
 * (see obligations/roleLens.ts's `grc` entry) — least-confident data first,
 * because that is what most needs a direct source check before treating a
 * row as settled.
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

interface GrcApplicabilityViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

export function GrcApplicabilityView({
  profileOverride,
  onSelectLibrary,
  onSelectTimeline,
  onSelectFramework,
}: GrcApplicabilityViewProps) {
  const { profile, isEmpty, frameworks, library, timeline, derivedFrameworks } =
    useApplicabilityWithPaths(profileOverride)

  // Flatten to a single array sorted by confidenceScore ascending — least
  // confident (most in need of a direct source check) leads.
  const sorted = useMemo(() => sortedByConfidence(frameworks, 'ascending'), [frameworks])

  if (isEmpty) {
    return (
      <ProfileEditor
        profile={profile}
        message="Set your industry and country so the register can filter to the instruments that actually bind you."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      <BlockFrame title="Applicability reasoning lesson">
        <p className="type-small text-muted-foreground">
          For each example, ask what facts would establish scope, which primary passage supplies the
          binding basis, what remains uncertain, and which qualified expert would decide it in a
          real engagement. PQC Today does not store or make that decision.
        </p>
        <p className="type-small text-muted-foreground">
          Data confidence measures catalogue completeness and provenance. It is not legal certainty
          and does not replace an applicability decision.
        </p>
      </BlockFrame>

      {/* ── Recent revisions — what changed since you last checked ── */}
      <BlockFrame
        title="Recent revisions"
        description="Compliance-CSV changes from the latest two revisions"
        dataAttrs={{ 'data-section-id': 'grc-updates' }}
        className="scroll-mt-20"
      >
        <ContentUpdatesFeed domain="compliance" limit={10} title="" defaultCollapsed={false} />
      </BlockFrame>

      {/* ── Frameworks, weakest evidence first ── */}
      <FrameworkList
        title="Applicability review queue"
        description="Sorted by data confidence (lowest first) — compare each catalogue summary with its source and identify what you would verify"
        dataAttrs={{ 'data-section-id': 'grc-frameworks' }}
        className="scroll-mt-20"
        results={sorted}
        detail="review"
        onSelect={onSelectFramework}
      />

      {/* ── Derived (xwalk-reached) frameworks with their trust paths ── */}
      {derivedFrameworks.length > 0 && (
        <DerivedStandardsTable
          title="Derived via cross-walk"
          description="Frameworks reached via NIST IR 8477 relationships from your applicable set"
          dataAttrs={{ 'data-section-id': 'grc-derived' }}
          results={derivedFrameworks}
        />
      )}

      {/* ── Source library — the evidence backing your applicable set ── */}
      {library.length > 0 && (
        <LibraryList
          title="Source library"
          description="Documents cited by your applicable frameworks"
          dataAttrs={{ 'data-section-id': 'grc-library' }}
          className="scroll-mt-20"
          results={library.slice(0, 10)}
          onSelect={onSelectLibrary}
        />
      )}

      {/* ── Timeline events (last 5) ───────────────────────── */}
      {timeline.length > 0 && (
        <TimelineList
          title="Cited timeline events"
          dataAttrs={{ 'data-section-id': 'grc-timeline' }}
          className="scroll-mt-20"
          results={timeline.slice(0, 5)}
          onSelect={onSelectTimeline}
        />
      )}
    </div>
  )
}

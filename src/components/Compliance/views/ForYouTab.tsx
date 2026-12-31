// SPDX-License-Identifier: AGPL-3.0-only
/**
 * For you, as the list shape: the standards, threats, library documents and timeline milestones
 * that apply to the reader's industry and country, tuned by the role (the Role pill of the lens).
 *
 * First screen: the lens, the At a glance counts, then "Standards to read first" (the applicable
 * frameworks in tier order, in the role's order). The role's own view (its blocks: deadline
 * timeline, jurisdiction map, applicability reasoning, implementation jump bar and the rest) is the
 * closed section after the list, unchanged. With no industry and country the role's view comes
 * first: it asks for them. The pop-ups the view opens are the one record viewer: a library document
 * or a timeline event by its tag, a threat in the threat host.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import {
  HeadingLevelProvider,
  KnowledgeRecordViewer,
  RecordList,
  StatTiles,
  goPath,
  type ShapeSection,
} from '@/components/grammar'
import { LibraryRecordViewer } from '@/components/Library/LibraryRecordViewer'
import { ApplicabilityPanel } from '@/components/applicability/ApplicabilityPanel'
import { ProfileEditor } from '@/components/applicability/parts/ProfileEditor'
import { findLibraryItemByRef, type LibraryItem } from '@/data/libraryData'
import { PERSONAS } from '@/data/learningPersonas'
import type { ThreatData } from '@/data/threatsData'
import type { TimelineEvent } from '@/types/timeline'
import type { ComplianceFramework } from '@/data/complianceData'
import { useApplicabilityWithPaths } from '@/hooks/useApplicabilityWithPaths'
import { useAssessmentFormStore } from '@/store/useAssessmentFormStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { normalizeCountry } from '@/utils/applicabilityEngine'
import { ExecutiveTimelineView } from './ExecutiveTimelineView'
import { GrcApplicabilityView } from './GrcApplicabilityView'
import { ArchitectStandardsView } from './ArchitectStandardsView'
import { ResearcherEvidenceView } from './ResearcherEvidenceView'
import { CertEngineerSchemesView } from './CertEngineerSchemesView'
import { DeveloperImplementationView } from './DeveloperImplementationView'
import { OpsRotationView } from './OpsRotationView'
import { CuriousOrientationView } from './CuriousOrientationView'
import { applicableInTierOrder, rankGlobalForYou } from './forYouSelection'
import { applyRoleOrder, roleNoteFor } from '../obligations/roleLens'
import {
  buildRegister,
  milestonesFor,
  resolveRequirements,
  type ObligationRow,
} from '../obligations/obligationsModel'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import { frameworkRichRow, frameworkTag } from '../complianceRowParts'

// Lazy: keeps the viewer's implementation-attack data out of the Compliance route chunk until a
// reader opens a threat detail.
const ThreatViewerHost = lazy(() =>
  import('@/components/Threats/ThreatViewerHost').then((m) => ({
    default: m.ThreatViewerHost,
  }))
)

interface ForYouTabProps {
  chrome: ComplianceChrome
  /** Opens the full side panel for a framework (the same panel every other tab uses). */
  onOpenFramework: (fw: ComplianceFramework) => void
  openFrameworkId?: string | null
  /** The Role pill is on: the list is read in the role's order. */
  roleOrdered: boolean
}

export function ForYouTab({
  chrome,
  onOpenFramework,
  openFrameworkId,
  roleOrdered,
}: ForYouTabProps) {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const selectedIndustries = usePersonaStore((s) => s.selectedIndustries)
  const storeCountry = useAssessmentFormStore((s) => s.country)
  const storeIndustry = useAssessmentFormStore((s) => s.industry)
  const setCountry = useAssessmentFormStore((s) => s.setCountry)
  const setIndustry = useAssessmentFormStore((s) => s.setIndustry)
  const [searchParams] = useSearchParams()
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const toggleMyFramework = useComplianceSelectionStore((s) => s.toggleMyFramework)

  // Backwards compat for workshop / Landscape deep-links: on first mount, mirror
  // them into the assessment store if it's empty.
  const didSyncRef = useRef(false)
  useEffect(() => {
    if (didSyncRef.current) return
    didSyncRef.current = true
    if (!storeCountry) {
      const urlCountry = searchParams.get('country') ?? searchParams.get('geo')
      const country = urlCountry ? normalizeCountry(urlCountry)[0] : null
      if (country && country !== 'All') setCountry(country)
    }
    if (!storeIndustry) {
      const urlIndustry =
        searchParams.get('industry') ?? searchParams.get('ind') ?? searchParams.get('sector')
      if (urlIndustry && urlIndustry !== 'All') {
        setIndustry(urlIndustry)
      } else if (selectedIndustries.length === 1) {
        setIndustry(selectedIndustries[0])
      }
    }
  }, [storeCountry, storeIndustry, searchParams, selectedIndustries, setCountry, setIndustry])

  const [openTag, setOpenTag] = useState<string | null>(null)
  const [selectedThreat, setSelectedThreat] = useState<ThreatData | null>(null)
  const navigate = useNavigate()
  const callbacks = {
    onSelectLibrary: (item: LibraryItem) => setOpenTag(`LIB:${item.referenceId}`),
    onSelectThreat: setSelectedThreat,
    // An event with no id has no record to open: its country's timeline is the nearest page.
    onSelectTimeline: (ev: TimelineEvent) =>
      ev.eventId
        ? setOpenTag(`TL:${ev.eventId}`)
        : navigate(`/timeline?country=${encodeURIComponent(ev.countryName)}`),
    onSelectFramework: onOpenFramework,
  }
  // A library document opens in the Library's own viewer (the fuller one); a timeline event, and a
  // library tag the Library does not hold, in the knowledge viewer.
  const libraryBookmarks = useBookmarkStore((s) => s.libraryBookmarks)
  const toggleLibraryBookmark = useBookmarkStore((s) => s.toggleLibraryBookmark)
  const libraryItem = openTag?.startsWith('LIB:')
    ? (findLibraryItemByRef(openTag.slice('LIB:'.length)) ?? null)
    : null
  const openRelated = (tag: string) => {
    if (tag.startsWith('LIB:') || tag.startsWith('TL:')) setOpenTag(tag)
    else navigate(goPath(tag))
  }

  const applicable = useApplicabilityWithPaths()
  const { profile, isEmpty, frameworks, library, threats, timeline, droppedCounts } = applicable
  const hidden = (domain: 'frameworks' | 'library' | 'threats' | 'timeline') =>
    Object.values(droppedCounts[domain]).reduce((a, b) => a + b, 0)

  const roleView = (
    // The section's row is the heading, so the blocks below it are H3.
    <HeadingLevelProvider level={3}>
      {persona === 'executive' ? (
        <ExecutiveTimelineView {...callbacks} />
      ) : persona === 'grc' ? (
        <GrcApplicabilityView {...callbacks} />
      ) : persona === 'architect' ? (
        <ArchitectStandardsView {...callbacks} />
      ) : persona === 'researcher' ? (
        <ResearcherEvidenceView {...callbacks} />
      ) : persona === 'cert-engineer' ? (
        <CertEngineerSchemesView {...callbacks} />
      ) : persona === 'developer' ? (
        <DeveloperImplementationView {...callbacks} />
      ) : persona === 'ops' ? (
        <OpsRotationView {...callbacks} />
      ) : persona === 'curious' ? (
        <CuriousOrientationView {...callbacks} />
      ) : (
        <ApplicabilityPanel variant="tab" {...callbacks} />
      )}
    </HeadingLevelProvider>
  )

  // Standards to read first: the applicable frameworks in tier order. With no industry and country
  // chosen the list is every active entry (decision 69), so the tab is never empty. The role's order
  // applies when the Role pill is on.
  const listed: ObligationRow[] = isEmpty
    ? buildRegister({ industry: null, country: null })
    : applicableInTierOrder(frameworks).map((r) => ({
        framework: r.item,
        tier: r.tier,
        reason: r.reason,
        sourceContext: r.sourceContext,
        requirementCount: resolveRequirements(r.item).count,
        requirementSources: resolveRequirements(r.item).sources,
        milestones: milestonesFor(r.item),
        scoped: true,
      }))
  const roleSorted = roleOrdered ? applyRoleOrder(listed, persona) : listed
  const ordered = !profile.country ? rankGlobalForYou(roleSorted) : roleSorted

  const tiles = isEmpty ? undefined : (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="what applies to your industry and country"
      tiles={[
        {
          id: 'frameworks',
          label: 'Frameworks',
          count: frameworks.length,
          hidden: hidden('frameworks'),
        },
        {
          id: 'threats',
          label: 'Attack scenarios',
          count: threats.length,
          hidden: hidden('threats'),
        },
        {
          id: 'library',
          label: 'Library documents',
          count: library.length,
          hidden: hidden('library'),
        },
        {
          id: 'timeline',
          label: 'Timeline milestones',
          count: timeline.length,
          hidden: hidden('timeline'),
        },
      ].map((t) => ({
        id: t.id,
        label: t.label,
        value: t.count.toLocaleString('en-GB'),
        hint: t.hidden > 0 ? `${t.count} shown (+${t.hidden} hidden by persona lens)` : undefined,
      }))}
    />
  )

  const main = (
    <div className="flex flex-col gap-4">
      <div data-testid="for-you-scope-selector">
        <ProfileEditor
          profile={profile}
          message={
            isEmpty
              ? 'Select your industry and country to narrow these standards to your scope, or browse foundational global PQC standards below.'
              : 'Filter by industry and country to narrow the standards and deadlines below.'
          }
        />
      </div>
      <RecordList
        title="Standards to read first"
        hideTitle={false}
        aside={roleOrdered && persona ? `for the ${PERSONAS[persona].label} role` : undefined}
        rows={ordered}
        total={ordered.length}
        toRow={(row) => ({
          tag: frameworkTag(row.framework.id),
          title: row.framework.label,
          ...frameworkRichRow(row.framework, {
            saved: myFrameworks.includes(row.framework.id),
            onToggleSaved: toggleMyFramework,
            row,
            roleNote: roleOrdered ? roleNoteFor(row, persona) : null,
          }),
        })}
        onOpen={(tag) => {
          const row = ordered.find((r) => frameworkTag(r.framework.id) === tag)
          if (row) onOpenFramework(row.framework)
        }}
        openTag={openFrameworkId ? frameworkTag(openFrameworkId) : null}
        emptyThing="standards"
      />
    </div>
  )

  const sections: ShapeSection[] = [
    {
      id: 'your-view',
      workshopTarget: 'compliance-role-view',
      title: persona ? `${PERSONAS[persona].label} view` : 'Your view',
      summary: 'The blocks tuned to your role: deadlines, jurisdictions, reasoning, evidence',
      defaultOpen: isEmpty,
      content: roleView,
    },
  ]

  return (
    <ComplianceTabFrame
      chrome={chrome}
      roleNarrows
      tiles={tiles}
      main={main}
      sections={sections}
      viewer={
        <>
          {chrome.viewer}
          <LibraryRecordViewer
            item={libraryItem}
            onClose={() => setOpenTag(null)}
            onOpenRef={(referenceId) => setOpenTag(`LIB:${referenceId}`)}
            onOpenOtherRecord={openRelated}
            onToggleBookmark={toggleLibraryBookmark}
            bookmarked={
              libraryItem ? libraryBookmarks.includes(libraryItem.referenceId) : undefined
            }
          />
          <KnowledgeRecordViewer
            tag={libraryItem ? null : openTag}
            onClose={() => setOpenTag(null)}
            onOpenRelated={openRelated}
            feedbackCategory={
              openTag?.startsWith('LIB:') ? 'library-resource-endorsement' : 'timeline-endorsement'
            }
            pagePath={openTag?.startsWith('LIB:') ? '/library' : '/timeline'}
          />
          {selectedThreat && (
            <Suspense fallback={null}>
              <ThreatViewerHost threat={selectedThreat} onClose={() => setSelectedThreat(null)} />
            </Suspense>
          )}
        </>
      }
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import { lazy, Suspense, useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorAlert } from '@/components/ui/error-alert'
import { useNavigate, useSearchParams } from 'react-router'
import { downloadCsv } from '@/utils/csvExport'
import { buildTabCsv, exportTabFor, forYouRowsFor, tabExportFileName } from './tabExport'
import { applyRoleOrder } from './obligations/roleLens'
import { useApplicabilityWithPaths } from '@/hooks/useApplicabilityWithPaths'
import { buildObligations, groupObligations } from './obligations/obligationsModel'
import { buildProgress } from './progress/progressModel'
import type { ComplianceRecord } from './types'
import { ComplianceTable } from './ComplianceTable'
import { ComplianceLandscape } from './ComplianceLandscape'
import { type FrameworkSortOption } from './landscapeModel'
import { useComplianceRefresh } from './services'
import { Info, Workflow, ArrowLeft, X } from 'lucide-react'
import type { StableTab } from '@/data/complianceStableTabs'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
// TrustTierFilter (the control) is no longer rendered here — see the note at
// its old render site. The hook and matcher stay: `?tier=` deep links still
// filter the page, they just have no second on-screen control.
import { useTrustTierFilter, matchesTrustTierFilter } from '../common/TrustTierFilter'
import { ApplicabilityPanel } from '../applicability/ApplicabilityPanel'
import { ExecutiveTimelineView } from './views/ExecutiveTimelineView'
import { GrcApplicabilityView } from './views/GrcApplicabilityView'
import { ArchitectStandardsView } from './views/ArchitectStandardsView'
import { ResearcherEvidenceView } from './views/ResearcherEvidenceView'
import { CertEngineerSchemesView } from './views/CertEngineerSchemesView'
import { DeveloperImplementationView } from './views/DeveloperImplementationView'
import { OpsRotationView } from './views/OpsRotationView'
import { CuriousOrientationView } from './views/CuriousOrientationView'
import { LibraryRecordViewer } from '@/components/Library/LibraryRecordViewer'
import { useBookmarkStore } from '@/store/useBookmarkStore'
// Lazy: keeps the viewer's implementation-attack data out of the Compliance
// route chunk until a user opens a threat detail.
const ThreatViewerHost = lazy(() =>
  import('@/components/Threats/ThreatViewerHost').then((m) => ({
    default: m.ThreatViewerHost,
  }))
)
import { findLibraryItemByRef, type LibraryItem } from '@/data/libraryData'
import type { ThreatData } from '@/data/threatsData'
import type { TimelineEvent } from '@/types/timeline'
import type { ComplianceFramework } from '@/data/complianceData'
import { useApplicability } from '@/hooks/useApplicability'
import { logComplianceFilter, logComplianceSearch } from '../../utils/analytics'
import {
  HeadingLevelProvider,
  KnowledgeRecordViewer,
  PageHeader,
  PageTabBar,
  goPath,
  type PageTab,
} from '@/components/grammar'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { applyRecordScope } from './recordSemantics'
import { certificateTag } from './certRecordLinks'
import { resolveOpenParam } from './openParam'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONAS } from '@/data/learningPersonas'
import type { PersonaId } from '@/data/personaIds'
import { useWorkflowPhaseTracker } from '@/hooks/useWorkflowPhaseTracker'
import {
  allComplianceFrameworks,
  complianceFrameworks,
  complianceMetadata,
  getFrameworkById,
} from '@/data/complianceData'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import {
  describeExclusions,
  recordFilterExclusions,
  restoreRecordParams,
  widenRecordParams,
  type RecordFilterKey,
} from './recordFilters'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { useHistoryStore } from '@/store/useHistoryStore'
import { normalizeCountry } from '@/utils/applicabilityEngine'
import { useAssessmentFormStore } from '@/store/useAssessmentFormStore'
import { useComplianceUrlState, isLandscapeTab, type MobileSection } from './useComplianceUrlState'
// ── Redesign components ────────────────────────────────────────────────────
import { FrameworkViewerHost } from './redesign/FrameworkViewerHost'
import { CSWP39AgilityExplorer } from './redesign/CSWP39AgilityExplorer'
import { RecordsGlossaryStrip } from './redesign/RecordsGlossaryStrip'
import { PqcCertificationTrendChart } from './PqcCertificationTrendChart'
import { type PillarId, pillarForBodyType } from './redesign/pillarModel'
import { ObligationsTab } from './obligations/ObligationsTab'
import { ProgressTab } from './progress/ProgressTab'
import { RequirementsTab } from './requirements/RequirementsTab'
import { ProductsTab } from './products/ProductsTab'
import { LearningFrameBanner } from './LearningFrameBanner'
import { formatDataSourceLine } from '@/lib/format'

// ── Stable tab model ───────────────────────────────────────────────────────
// Eight tabs, same order for every persona. Persona is a LENS (it tunes content
// in place via the shared control deck) — it never reorders the bar.
// StableTab / STABLE_TABS moved to '@/data/complianceStableTabs' (pure-move
// extraction E-2, IMPLEMENTATION-PLAN.md §5.4) so the mobile layer can read
// the same 8 views this page reads.

function stableTabFor(activeTab: MobileSection): StableTab {
  if (isLandscapeTab(activeTab)) return 'landscape'
  if (activeTab === 'obligations') return 'obligations'
  if (activeTab === 'requirements') return 'requirements'
  if (activeTab === 'progress') return 'progress'
  if (activeTab === 'products') return 'products'
  if (activeTab === 'records') return 'records'
  if (activeTab === 'cswp39') return 'cswp39'
  if (activeTab === 'foryou') return 'foryou'
  return 'landscape'
}

// ── The six tabs of the page (handoff 4.1, part C: at most six) ─────────────────────────────
// The eight views group into six tabs. Product Records sit under Products and the CSWP.39
// explorer under Landscape; each tab stacks its views in order. The tab keys are the slug of the
// visible label; the old keys keep working as aliases (see useComplianceUrlState).
type PageTabSlug =
  'rules-standards' | 'sources-practices' | 'progress' | 'products' | 'landscape' | 'for-you'

/** One line per role for the For you strip under the page title. */
const FOR_YOU_LINE: Record<PersonaId, string> = {
  executive:
    'Groups scoped instruments as Binding, Relevant / recognized, Cross-border, and Advisory above Deadline timeline, Sector threats, and Industry events.',
  grc: 'Filters standards, threats, library docs, and milestones for your role, country, and industry; see Rules & Standards for binding basis.',
  developer:
    'Provides an inventory-policy CI example with Copy CI gate YAML, Algorithm coverage, and an Implementation jump bar.',
  architect:
    'Shows a Crypto-Agility Maturity panel, Jurisdiction map, and Standards to read for your scope.',
  researcher:
    'Sorts frameworks by data confidence alongside a Source library and Cited timeline events.',
  'cert-engineer': 'Lists the certification schemes that expect PQC and the tests to run first.',
  ops: 'Shows a Rotation clock grouped by when frameworks bind, Toolchain quick jumps, and Framework deadlines.',
  curious:
    'Opens with "Does this affect me?" to show which standards, threats, and milestones apply to your profile.',
}

const PAGE_TABS: (PageTab & { slug: PageTabSlug })[] = [
  { slug: 'rules-standards', label: 'Rules & Standards' },
  { slug: 'sources-practices', label: 'Sources & Practices' },
  { slug: 'progress', label: 'Progress' },
  { slug: 'products', label: 'Products' },
  { slug: 'landscape', label: 'Landscape' },
  { slug: 'for-you', label: 'For You', workshopTarget: 'compliance-tab-foryou' },
]

function pageTabFor(stable: StableTab): PageTabSlug {
  switch (stable) {
    case 'obligations':
      return 'rules-standards'
    case 'requirements':
      return 'sources-practices'
    case 'records':
      return 'products'
    case 'cswp39':
      return 'landscape'
    case 'foryou':
      return 'for-you'
    default:
      return stable
  }
}

/** The view a tab opens on: Landscape opens on the pillar the reader was last on. */
function stableForSlug(slug: PageTabSlug): StableTab {
  switch (slug) {
    case 'rules-standards':
      return 'obligations'
    case 'sources-practices':
      return 'requirements'
    case 'for-you':
      return 'foryou'
    default:
      return slug
  }
}

// pillar ↔ legacy landscape-tab mappings (keeps deep links / CSWP.39 crosswalk
// working against the existing URL-state hook).
function tabToPillar(tab: MobileSection): PillarId {
  if (tab === 'certification') return 'certify'
  if (tab === 'compliance') return 'comply'
  return 'standardize'
}
function pillarToTab(pillar: PillarId): MobileSection {
  if (pillar === 'certify') return 'certification'
  if (pillar === 'comply') return 'compliance'
  return 'standards'
}

// ── Section header ─────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: string
  description: string
}

function SectionHeader({ title, description }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="type-section-title">{title}</h2>
      <p className="type-small text-muted-foreground">{description}</p>
    </div>
  )
}

/**
 * Resolves the For-You tab content per persona. The persona is the shared lens
 * (driven by the control deck); each branch consumes the same `useApplicability`
 * output and only the rendering differs.
 */
function ForYouSection({
  onOpenFramework,
}: {
  /** Opens the full side panel for a framework (the same panel every other tab uses). */
  onOpenFramework: (fw: ComplianceFramework) => void
}) {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const selectedIndustries = usePersonaStore((s) => s.selectedIndustries)
  const storeCountry = useAssessmentFormStore((s) => s.country)
  const storeIndustry = useAssessmentFormStore((s) => s.industry)
  const setCountry = useAssessmentFormStore((s) => s.setCountry)
  const setIndustry = useAssessmentFormStore((s) => s.setIndustry)
  const [searchParams] = useSearchParams()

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

  // The pop-ups the persona views open are the one record viewer: a library document or a
  // timeline event by its tag, a threat in the threat host. The framework side panel is
  // `?framework=` (CHANGED 2026-09-29, deep-link PR 2): opening pushes it, closing replaces it
  // away, so a For You framework view is shareable and Back closes it.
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

  return (
    <>
      {/* The For You heading above is the section's H2, so the blocks below it are H3. */}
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
      <LibraryRecordViewer
        item={libraryItem}
        onClose={() => setOpenTag(null)}
        onOpenRef={(referenceId) => setOpenTag(`LIB:${referenceId}`)}
        onOpenOtherRecord={openRelated}
        onToggleBookmark={toggleLibraryBookmark}
        bookmarked={libraryItem ? libraryBookmarks.includes(libraryItem.referenceId) : undefined}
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
  )
}

// ── Main view ──────────────────────────────────────────────────────────

export const ComplianceView = ({
  simEmbed = false,
  initialTab,
  initialCert,
}: {
  simEmbed?: boolean
  initialTab?: string
  /** Seeds the embed's local `cert` param (WP5.5) — the standalone route's
   *  `?cert=` deep-link, made reachable when simEmbed can't read the page URL. */
  initialCert?: string
}) => {
  // simEmbed: rendered headless inside the simulation — PageHeader + the URL-writing
  // tier filters are hidden, and the URL-synced filter/tab state (useComplianceUrlState)
  // is backed by local state so it never corrupts /simulation's route.
  const phoneGutter = usePhoneGutter(simEmbed)
  useWorkflowPhaseTracker('comply')

  const tierFilter = useTrustTierFilter()
  const { data, loading, error, refresh, lastUpdated, meta } = useComplianceRefresh()
  // Page-wide loading/error state — shared across every tab (Landscape,
  // Product Records, For You, CSWP.39 Agility all read the same `data`), not
  // duplicated per tab. Only the very first load shows the skeleton; a
  // filter-triggered background refresh with data already on screen keeps
  // using ComplianceTable's own spinner overlay, unchanged.
  const showComplianceSkeleton = loading && data.length === 0
  // Role is a reading lens on the register — ordering and annotation only. It
  // never changes which instruments apply.
  const personaForLens = usePersonaStore((s) => s.selectedPersona)
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const toggleMyFramework = useComplianceSelectionStore((s) => s.toggleMyFramework)
  const addHistoryEvent = useHistoryStore((s) => s.addEvent)

  // Fire history event on selection change (debounced 1.5s).
  const prevCountRef = useRef(myFrameworks.length)
  useEffect(() => {
    const count = myFrameworks.length
    if (count === prevCountRef.current) return
    prevCountRef.current = count
    if (count === 0) return
    const timer = setTimeout(() => {
      addHistoryEvent({
        type: 'compliance_framework_selection',
        timestamp: Date.now(),
        title: 'Updated compliance selection',
        detail: `${count} framework${count === 1 ? '' : 's'} selected`,
        route: '/compliance',
      })
    }, 1500)
    return () => clearTimeout(timer)
  }, [myFrameworks.length, addHistoryEvent])

  const navigate = useNavigate()
  // The error keeps the tab it came from, so it is not shown on another tab.
  const [exportError, setExportError] = useState<{ message: string; tab: string } | null>(null)
  // What the visible tab lists, reported by the table and the landscape; see tabExport.ts.
  const [landscapeVisible, setLandscapeVisible] = useState<ComplianceFramework[]>([])
  const [recordsVisible, setRecordsVisible] = useState<ComplianceRecord[]>([])

  // ── URL-synced filter state ──────────────────────────────────────────

  const {
    searchParams,
    setSearchParams,
    certParam,
    openCertTag,
    evref,
    activeTab,
    setActiveTab,
    highlightFrameworkId,
    frameworkParam,
    openFrameworkParam,
    clearFrameworkParam,
    reqFilter,
    reqfwParam,
    setReqfwParam,
    prodParam,
    openProdParam,
    clearProdParam,
    cswp39Params,
    setCswp39Params,
    lsOrg,
    lsIndustry,
    lsRegion,
    lsRegionScope,
    dismissRegionScope,
    lsCountry,
    lsDeadline,
    lsSearch,
    setLsSearch,
    lsSearchInput,
    setLsSearchInput,
    lsSort,
    lsView,
    rtab,
    recSearch,
    recSearchInput,
    recPqc,
    recCat,
    recSrc,
    recVendor,
    recMcat,
    recSortCol,
    recSortDir,
    recPage,
    recScope,
    syncFiltersToUrl,
    handleLsOrgChange,
    handleLsIndustryChange,
    handleLsRegionChange,
    handleLsCountryChange,
    handleLsDeadlineChange,
    handleLsSearchChange,
    handleLsSortChange,
    handleLsViewChange,
    handleRtabChange,
    handleRecSearchChange,
    handleRecPqcChange,
    handleRecCatChange,
    handleRecSrcChange,
    handleRecVendorChange,
    handleRecMcatChange,
    handleRecSortColChange,
    handleRecSortDirChange,
    handleRecPageChange,
    handleRecScopeChange,
  } = useComplianceUrlState(simEmbed, initialTab, initialCert)

  // Records the reader chose to see: current only (Active + Validated) by
  // default, or everything incl. historical / archived / revoked. The trend
  // chart and every export follow the same scope as the table.
  const scopedRecords = useMemo(() => applyRecordScope(data, recScope), [data, recScope])

  // Active pillar — derived from the landscape tab, kept in local state so the
  // pipeline can drive it independently.
  const [pillar, setPillar] = useState<PillarId>(() =>
    isLandscapeTab(activeTab) ? tabToPillar(activeTab) : 'standardize'
  )
  // Pre-existing URL→state sync, unchanged by this commit. The compiler-backed
  // lint began reporting it only because removing the onboarding stack made this
  // component analysable; rewriting shared tab/pillar behaviour is out of scope
  // here and wants its own ticket.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isLandscapeTab(activeTab)) setPillar(tabToPillar(activeTab))
  }, [activeTab])

  // ── Framework drawer (`?framework=`) ─────────────────────────────────
  // The drawer IS the URL param (CHANGED 2026-09-28): opening pushes
  // `?framework=<id>`, closing replaces it away, and a second framework link
  // while already on /compliance opens that one. Before, the param was read
  // once at mount, never written, and never cleared.
  const drawerFramework = useMemo(
    () =>
      frameworkParam ? (complianceFrameworks.find((f) => f.id === frameworkParam) ?? null) : null,
    [frameworkParam]
  )
  // The pillar the drawer was opened from (drives the traceability chain).
  // A link carries no pillar, so an arrival falls back to the framework's own.
  const [drawerPillarChoice, setDrawerPillarChoice] = useState<{
    id: string
    pillar: PillarId
  } | null>(null)
  const drawerPillar: PillarId = drawerFramework
    ? drawerPillarChoice?.id === drawerFramework.id
      ? drawerPillarChoice.pillar
      : pillarForBodyType(drawerFramework.bodyType)
    : 'comply'
  const openDrawer = useCallback(
    (fw: ComplianceFramework, fromPillar?: PillarId) => {
      setDrawerPillarChoice({ id: fw.id, pillar: fromPillar ?? pillarForBodyType(fw.bodyType) })
      if (fw.id !== frameworkParam) openFrameworkParam(fw.id)
    },
    [frameworkParam, openFrameworkParam]
  )
  // Unknown or retired `?framework=` ids used to fail silently.
  const frameworkNotFoundMessage = useMemo(() => {
    if (!frameworkParam || drawerFramework) return null
    const retired = allComplianceFrameworks.find((f) => f.id === frameworkParam)
    if (retired) {
      return `“${retired.label}” (${frameworkParam}) has been retired from the tracked frameworks${
        retired.deprecatedReason ? `: ${retired.deprecatedReason}` : '.'
      }`
    }
    return `No framework with the ID “${frameworkParam}” is tracked here — it may have been renamed or removed.`
  }, [frameworkParam, drawerFramework])

  // ── Record popover (`?cert=`) ─────────────────────────────────────────
  // Opening a record pushes `?cert=`; closing replaces it away. ComplianceTable
  // renders one popover for the whole table from this param.
  const handledCertRef = useRef<string | null>(null)
  const handleSelectRecord = useCallback(
    (id: string) => {
      // A row the reader clicked is on screen already — nothing to widen.
      handledCertRef.current = id
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('cert', id)
          if (resolveOpenParam(next.get('open'))?.kind === 'certificate') next.delete('open')
          return next
        },
        { replace: false }
      )
    },
    [setSearchParams]
  )
  const handleCloseRecord = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('cert')
        if (resolveOpenParam(next.get('open'))?.kind === 'certificate') next.delete('open')
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  // `?open=CERT:<type>-<id>` names a certificate by its tag. Once the records have loaded it
  // becomes the page's own `?cert=<record id>` (a tag with no record keeps its id, so the page
  // says it is not in this snapshot).
  useEffect(() => {
    if (!openCertTag || data.length === 0) return
    const record = data.find((r) => certificateTag(r) === openCertTag)
    const id = record?.id ?? openCertTag.slice('CERT:'.length)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('open')
        next.set('cert', id)
        return next
      },
      { replace: true }
    )
  }, [openCertTag, data, setSearchParams])

  // A linked record hidden by the default "current" scope (historical /
  // archived certificates) or by a filter in the same URL used to open nothing
  // and say nothing. Widen just the excluding filters, say so, offer Undo.
  const [certNotice, setCertNotice] = useState<
    | { kind: 'widened'; message: string; keys: RecordFilterKey[]; before: string }
    | { kind: 'not-found'; message: string }
    | null
  >(null)
  useEffect(() => {
    if (!certParam) {
      handledCertRef.current = null
      return
    }
    if (pageTabFor(stableTabFor(activeTab)) !== 'products' || data.length === 0) return
    if (handledCertRef.current === certParam) return
    handledCertRef.current = certParam
    const record = data.find((r) => r.id === certParam)
    /* eslint-disable react-hooks/set-state-in-effect -- one-shot reaction to a deep link */
    if (!record) {
      setCertNotice({
        kind: 'not-found',
        message: `No certification record matches “${certParam}” in this snapshot; this tag is not a certificate ID and has no record here.`,
      })
      return
    }
    const keys = recordFilterExclusions(record, {
      scope: recScope,
      certType: rtab,
      text: recSearch,
      pqc: recPqc,
      category: recCat,
      source: recSrc,
      vendor: recVendor,
      migrateCat: recMcat,
      tiers: tierFilter,
    })
    if (keys.length === 0) {
      setCertNotice(null)
      return
    }
    setCertNotice({
      kind: 'widened',
      message: `Showing ${record.productName} (${record.id}) — it was hidden by ${describeExclusions(keys)}, so ${
        keys.length === 1 ? 'that was' : 'those were'
      } relaxed to show it.`,
      keys,
      before: searchParams.toString(),
    })
    /* eslint-enable react-hooks/set-state-in-effect */
    setSearchParams((prev) => widenRecordParams(prev, keys), { replace: true })
  }, [
    certParam,
    simEmbed,
    activeTab,
    data,
    recScope,
    rtab,
    recSearch,
    recPqc,
    recCat,
    recSrc,
    recVendor,
    recMcat,
    tierFilter,
    searchParams,
    setSearchParams,
  ])
  const handleUndoCertWiden = useCallback(() => {
    if (certNotice?.kind !== 'widened') return
    const { keys, before } = certNotice
    setSearchParams((prev) => restoreRecordParams(prev, new URLSearchParams(before), keys), {
      replace: true,
    })
    setCertNotice(null)
  }, [certNotice, setSearchParams])
  const handleDismissCertNotice = useCallback(() => {
    if (certNotice?.kind === 'not-found') handleCloseRecord()
    setCertNotice(null)
  }, [certNotice, handleCloseRecord])

  // CSWP.39 jump-back marker + query (ephemeral UI state).
  const [cswp39JumpActive, setCswp39JumpActive] = useState(false)
  const [cswp39JumpQuery, setCswp39JumpQuery] = useState('')

  // Tier-filtered framework universe for the pillar pipeline.
  const tierFilteredFrameworks = useMemo(() => {
    const tiered =
      tierFilter.length === 0
        ? complianceFrameworks
        : complianceFrameworks.filter((f) => matchesTrustTierFilter(tierFilter, 'compliance', f.id))
    if (reqFilter.length === 0) return tiered
    return tiered.filter((f) => reqFilter.includes(f.pqcRequirement))
  }, [tierFilter, reqFilter])

  // For-You DeadlineTimeline.
  const forYouProfileOverride = useMemo(
    () => ({
      country: lsCountry !== 'All' ? lsCountry : undefined,
      industry: lsIndustry !== 'All' ? lsIndustry : undefined,
    }),
    [lsCountry, lsIndustry]
  )
  const { profile: forYouProfile } = useApplicability(forYouProfileOverride)
  // The rows each tab lists, for its Export CSV (the same data the tabs themselves build).
  const forYouPaths = useApplicabilityWithPaths()
  const forYouApplicable = useMemo(
    () => forYouRowsFor(personaForLens, forYouPaths.frameworks, forYouPaths.derivedFrameworks),
    [forYouPaths.frameworks, forYouPaths.derivedFrameworks, personaForLens]
  )
  const obligationRows = useMemo(() => buildObligations(forYouProfile), [forYouProfile])
  // Rules & Standards lists its rows by tier, then in role order within each tier; the export keeps that order.
  const obligationRowsInTabOrder = useMemo(
    () =>
      groupObligations(obligationRows).flatMap((group) =>
        applyRoleOrder(group.rows, personaForLens)
      ),
    [obligationRows, personaForLens]
  )
  const progressEntries = useMemo(
    () => buildProgress(obligationRows, new Date().getFullYear()),
    [obligationRows]
  )

  // ── Tab handlers ─────────────────────────────────────────────────────

  const handleTabChange = useCallback(
    (tab: MobileSection) => {
      setActiveTab(tab)
      syncFiltersToUrl({ tab })
      logComplianceFilter('Tab', tab)
      setCswp39JumpActive(false)
    },
    [setActiveTab, syncFiltersToUrl]
  )

  const handleStableTabSelect = useCallback(
    (id: StableTab) => {
      if (id === 'landscape') handleTabChange(pillarToTab(pillar))
      else handleTabChange(id as MobileSection)
    },
    [handleTabChange, pillar]
  )

  const handlePillarChange = useCallback(
    (next: PillarId) => {
      setPillar(next)
      const tab = pillarToTab(next)
      setActiveTab(tab)
      syncFiltersToUrl({ tab })
      logComplianceFilter('Pillar', next)
    },
    [setActiveTab, syncFiltersToUrl]
  )

  // One search event per pause in typing, for either the landscape or the records search.
  useEffect(() => {
    if (lsSearch.trim().length < 3) return
    const t = window.setTimeout(() => logComplianceSearch(lsSearch), 600)
    return () => window.clearTimeout(t)
  }, [lsSearch])
  useEffect(() => {
    if (recSearch.trim().length < 3) return
    const t = window.setTimeout(() => logComplianceSearch(recSearch), 600)
    return () => window.clearTimeout(t)
  }, [recSearch])

  const handleCswp39Jump = useCallback(
    (targetTab: MobileSection, searchQuery: string) => {
      setLsSearchInput(searchQuery)
      setLsSearch(searchQuery)
      setActiveTab(targetTab)
      syncFiltersToUrl({ tab: targetTab, lq: searchQuery })
      logComplianceFilter('Tab', targetTab)
      setCswp39JumpActive(true)
      setCswp39JumpQuery(searchQuery)
      requestAnimationFrame(() => {
        document
          .getElementById('compliance-tabs')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    },
    [setActiveTab, setLsSearch, setLsSearchInput, syncFiltersToUrl]
  )

  const handleReturnToCswp39 = useCallback(() => {
    setActiveTab('cswp39')
    syncFiltersToUrl({ tab: 'cswp39' })
    logComplianceFilter('Tab', 'cswp39')
    setCswp39JumpActive(false)
    setCswp39JumpQuery('')
    requestAnimationFrame(() => {
      document
        .getElementById('cswp39-cross-walk')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [setActiveTab, syncFiltersToUrl])

  const handleNavigateToCswp39 = useCallback(
    (refId: string) => {
      setActiveTab('cswp39')
      setCswp39JumpActive(false)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          // One write: also closes the framework drawer this may be called
          // from (two setSearchParams calls in one tick — the second wins).
          next.delete('framework')
          next.set('tab', 'cswp39')
          next.set('evref', refId)
          // A new evref shows the evidence view — drop an explicit sub-view.
          next.delete('cswpview')
          return next
        },
        { replace: false }
      )
    },
    [setActiveTab, setSearchParams]
  )

  const handleClearEvref = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('evref')
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  // Landscape filter pass-through bundle for the pillar pipeline.
  const landscapeProps = {
    orgFilter: lsOrg,
    industryFilter: lsIndustry,
    regionFilter: lsRegion,
    regionScope: lsRegionScope,
    onDismissRegionScope: dismissRegionScope,
    countryFilter: lsCountry,
    deadlineFilter: lsDeadline,
    searchText: lsSearch,
    searchInputValue: lsSearchInput,
    sortBy: lsSort as FrameworkSortOption,
    viewMode: lsView,
    onOrgFilterChange: handleLsOrgChange,
    onIndustryFilterChange: handleLsIndustryChange,
    onRegionFilterChange: handleLsRegionChange,
    onCountryFilterChange: handleLsCountryChange,
    onDeadlineFilterChange: handleLsDeadlineChange,
    onSearchTextChange: handleLsSearchChange,
    onSortByChange: handleLsSortChange,
    onVisibleFrameworksChange: setLandscapeVisible,
    onViewModeChange: handleLsViewChange,
    highlightFrameworkId,
    openFrameworkId: frameworkParam,
    onSelectFramework: (fw: ComplianceFramework) => openDrawer(fw, pillar),
  }

  const activeStableTab = stableTabFor(activeTab)
  const activePageTab = pageTabFor(activeStableTab)
  // Product Records sit in the Products tab, so that tab exports them.
  const exportStableTab: StableTab = activePageTab === 'products' ? 'records' : activeStableTab

  const exportTab = exportTabFor(exportStableTab)
  // The error belongs to the tab it came from: leaving that tab clears it, so it does not reappear later.
  if (exportError && exportError.tab !== exportStableTab) setExportError(null)
  const handleTabExport = useCallback(() => {
    if (!exportTab) return
    try {
      const csv = buildTabCsv(exportTab, {
        forYou: forYouApplicable,
        landscape: landscapeVisible,
        obligations: obligationRowsInTabOrder,
        progress: progressEntries,
        records: recordsVisible,
        meta,
        scope: recScope,
        newestRecordDate: lastUpdated,
      })
      downloadCsv(csv, tabExportFileName(exportTab))
      setExportError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error generating CSV export.'
      console.error('Compliance CSV export failed:', err)
      setExportError({ message, tab: exportTab })
    }
  }, [
    exportTab,
    forYouApplicable,
    landscapeVisible,
    obligationRowsInTabOrder,
    progressEntries,
    recordsVisible,
    meta,
    recScope,
    lastUpdated,
  ])

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info/endorse/flag render there now, not as a row on
  // the page itself. Mirrors TimelineView.tsx's pattern. Gated on `!simEmbed`.
  // No export here: the top bar used to export every certificate record on every
  // tab, which was not what the tab showed. Each tab exports its own content (the
  // Product Records table exports its filtered rows, under the tab's name).
  useEffect(() => {
    if (simEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'Standardization, Certification & Compliance',
      dataSource: complianceMetadata
        ? formatDataSourceLine(complianceMetadata.filename, complianceMetadata.lastUpdate)
        : undefined,
      onExport: exportTab ? handleTabExport : undefined,
      endorseUrl: buildEndorsementUrl({
        category: 'compliance-endorsement',
        title: 'Endorse: Standardization, Certification & Compliance',
        resourceType: 'Compliance Page',
        resourceId: 'Standardization, Certification & Compliance',
        resourceDetails:
          '**Page:** Standardization, Certification & Compliance — standards bodies, certification schemes, and regulatory frameworks.',
        pageUrl: '/compliance',
      }),
      endorseLabel: 'Compliance Page',
      endorseResourceType: 'Compliance',
      flagUrl: buildFlagUrl({
        category: 'compliance-endorsement',
        title: 'Flag: Standardization, Certification & Compliance',
        resourceType: 'Compliance Page',
        resourceId: 'Standardization, Certification & Compliance',
        resourceDetails:
          '**Page:** Standardization, Certification & Compliance — standards bodies, certification schemes, and regulatory frameworks.',
        pageUrl: '/compliance',
      }),
      flagLabel: 'Compliance Page',
      flagResourceType: 'Compliance',
    })
    return () => clearPageActions()
  }, [simEmbed, exportTab, handleTabExport])

  return (
    <div className={cn('animate-fade-in space-y-6', phoneGutter)}>
      {!simEmbed && (
        <PageHeader
          title="Standardization, Certification & Compliance"
          titleClassName="page-title"
          summary="Learn who defines algorithms, how products are validated or evaluated, and how to investigate which regulatory sources may matter in a real engagement."
          forYou={
            personaForLens
              ? {
                  // eslint-disable-next-line security/detect-object-injection -- the typed PersonaId union
                  role: PERSONAS[personaForLens].label,
                  // eslint-disable-next-line security/detect-object-injection -- the typed PersonaId union
                  content: <p>{FOR_YOU_LINE[personaForLens]}</p>,
                }
              : undefined
          }
        />
      )}

      {!simEmbed && <PersonaPageNote route="/compliance" />}

      {frameworkNotFoundMessage && (
        <DeepLinkNotice
          kind="not-found"
          message={frameworkNotFoundMessage}
          onDismiss={clearFrameworkParam}
        />
      )}
      {certNotice && (
        <DeepLinkNotice
          kind={certNotice.kind}
          message={certNotice.message}
          onUndo={certNotice.kind === 'widened' ? handleUndoCertWiden : undefined}
          onDismiss={handleDismissCertNotice}
        />
      )}

      {/* The learning frame, glossary strip, revisions feed, persona hint,
          control deck and deadline dot-plot used to stack here — five blocks
          before the visitor reached the tab bar, which is why "which rules bind
          me" cost a scroll and a guess. The register answers that on arrival;
          the glossary lives in the page header, the deadlines now have their own
          tab, and the trust-tier filter used to sit inline below.

          REMOVED 2026-08-11: the trust-tier control was the third filter area on
          this page, floating on its own above the tabs with no visual relation
          to the scope it sat beside. Scope now comes from one place — the top
          bar, plus the single Country picker the tier engine needs and the top
          bar cannot supply. `?tier=` deep links still resolve, because
          useTrustTierFilter reads the URL; what is gone is the second on-screen
          place to change it. The other four pages that use it are untouched. */}

      {exportError && exportError.tab === exportStableTab && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-status-error/40 bg-status-error/5 p-3 text-sm"
        >
          <Info size={16} className="mt-0.5 shrink-0 text-status-error" />
          <div className="flex-1">
            <p className="font-medium text-status-error">CSV export failed</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{exportError.message}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExportError(null)}
            className="h-auto px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
            aria-label="Dismiss export error"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Jump-back banner after a CSWP.39 cross-walk navigation. */}
      {cswp39JumpActive && activeTab !== 'cswp39' && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-2.5 text-sm">
          <Workflow size={16} className="shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate text-xs text-foreground/80">
            {cswp39JumpQuery ? (
              <>
                Cross-walk result for{' '}
                <span className="font-medium text-foreground">&ldquo;{cswp39JumpQuery}&rdquo;</span>
              </>
            ) : (
              'Arrived from the CSWP.39 cross-walk.'
            )}
          </span>
          <Button
            variant="ghost"
            onClick={handleReturnToCswp39}
            className="flex h-auto shrink-0 items-center gap-1 px-2 py-1 text-xs text-primary hover:bg-primary/10 hover:text-primary"
          >
            <ArrowLeft size={14} />
            Back to CSWP.39
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setCswp39JumpActive(false)
              setCswp39JumpQuery('')
            }}
            className="h-auto shrink-0 px-1.5 py-1 text-muted-foreground hover:text-foreground"
            aria-label="Dismiss cross-walk banner"
          >
            <X size={14} />
          </Button>
        </div>
      )}

      {/* ── Stable tab bar — same order for every persona ──
          overflow-x-auto already existed here, but with no fade/hint that
          more tabs (e.g. CSWP.39 Agility) are reachable off-screen on a
          phone — ScrollFadeContainer adds that cue without changing the
          scroll behavior itself. */}
      <div id="compliance-tabs">
        {!simEmbed && (
          <div className="mb-3">
            <LearningFrameBanner />
          </div>
        )}
        <PageTabBar
          label="Compliance views"
          tabs={PAGE_TABS}
          value={activePageTab}
          onChange={(slug) => handleStableTabSelect(stableForSlug(slug as PageTabSlug))}
          className="mb-4"
        />

        {error && (
          <div className="mt-4">
            <ErrorAlert message={error} onRetry={refresh} />
          </div>
        )}

        {!error && showComplianceSkeleton && (
          <div className="mt-4 space-y-3" aria-busy="true" role="status">
            <span className="sr-only">Loading compliance data</span>
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-5/6" />
          </div>
        )}

        {/* ── Obligations — the register ── */}
        {activePageTab === 'rules-standards' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="Rules & Standards"
              description="Explore instruments associated with the selected country and sector, why the catalogue included them, and what their sources say about post-quantum cryptography. Inclusion is not an applicability determination."
            />
            <ObligationsTab
              profile={forYouProfile}
              countryValue={lsCountry}
              onCountryChange={handleLsCountryChange}
              sectorValue={lsIndustry}
              persona={personaForLens}
              onOpenDetail={(fw) => openDrawer(fw)}
            />
          </div>
        )}

        {/* ── Requirements — the reading room ── */}
        {activePageTab === 'sources-practices' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="Sources & Practices"
              description="Study machine-extracted passages from cited documents, where they appear, and which model extracted them. Verify the primary source; this is a reading exercise, not a legal checklist."
            />
            <RequirementsTab
              profile={forYouProfile}
              selectedId={reqfwParam}
              onSelect={setReqfwParam}
              onOpenDetail={(fw) => openDrawer(fw)}
            />
          </div>
        )}

        {/* ── Progress — the scoped deadline slice ── */}
        {activePageTab === 'progress' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="Progress"
              description="Compare dates stated by sources associated with the selected profile. A past or upcoming date does not determine your organisation's implementation status."
            />
            <ProgressTab profile={forYouProfile} onOpenDetail={(fw) => openDrawer(fw)} />
          </div>
        )}

        {/* ── Products — inventory to certificate ── */}
        {activePageTab === 'products' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="Products"
              description="Learn to distinguish algorithm validation, module validation, and evaluated-product claims using products selected in Migrate. A record does not prove that a deployment is compliant."
            />
            <ProductsTab
              openProductId={prodParam}
              onOpenProduct={openProdParam}
              onCloseProduct={clearProdParam}
            />
          </div>
        )}

        {/* ── Product Records ── */}
        {activePageTab === 'products' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="Product Certification Records"
              description="Certification records snapshot from NIST CMVP (FIPS 140-3 and entropy source validations), NIST CAVP and Common Criteria sources (CC Portal, ANSSI, ENISA EUCC) — searchable FIPS 140-3 module validations, NIST CAVP algorithm validations, NIST entropy source validations, Common Criteria / EUCC certificates and ANSSI CSPN certificates."
            />
            <ComplianceTable
              data={data}
              onVisibleRecordsChange={setRecordsVisible}
              onRefresh={refresh}
              isRefreshing={loading}
              lastUpdated={lastUpdated}
              meta={meta}
              recordScope={recScope}
              onRecordScopeChange={handleRecScopeChange}
              certType={rtab}
              onCertTypeChange={handleRtabChange}
              filterText={recSearchInput}
              pqcFilters={recPqc}
              categoryFilters={recCat}
              sourceFilters={recSrc}
              tierFilters={tierFilter}
              vendorFilters={recVendor}
              sortColumn={recSortCol}
              sortDirection={recSortDir}
              currentPage={recPage}
              selectedRecordId={certParam}
              onSelectRecord={handleSelectRecord}
              onCloseRecord={handleCloseRecord}
              onFilterTextChange={handleRecSearchChange}
              onPqcFiltersChange={handleRecPqcChange}
              onCategoryFiltersChange={handleRecCatChange}
              onSourceFiltersChange={handleRecSrcChange}
              onVendorFiltersChange={handleRecVendorChange}
              migrateCatFilters={recMcat}
              onMigrateCatFiltersChange={handleRecMcatChange}
              onSortColumnChange={handleRecSortColChange}
              onSortDirectionChange={handleRecSortDirChange}
              onCurrentPageChange={handleRecPageChange}
            />
            {/* Reading aids sit BELOW the search and table: the Records tab opens on the
                search, not on three screens of context (owner request U-5, 22 Oct 2026). */}
            <div className="space-y-4" data-testid="records-reading-aids">
              <RecordsGlossaryStrip />
              <PqcCertificationTrendChart
                data={scopedRecords}
                asOf={lastUpdated}
                recordScope={recScope}
              />
            </div>
          </div>
        )}

        {/* ── Landscape — three-pillar pipeline ── */}
        {activePageTab === 'landscape' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <ComplianceLandscape
              frameworks={tierFilteredFrameworks}
              activePillar={pillar}
              onPillarChange={handlePillarChange}
              {...landscapeProps}
            />
          </div>
        )}

        {/* ── CSWP.39 Agility ── */}
        {activePageTab === 'landscape' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <CSWP39AgilityExplorer
              onNavigateToFramework={handleCswp39Jump}
              onOpenFramework={(id) => {
                if (id !== frameworkParam) openFrameworkParam(id)
              }}
              evref={evref}
              onClearEvref={handleClearEvref}
              params={cswp39Params}
              onParamsChange={setCswp39Params}
            />
          </div>
        )}
        {/* ── For You — stable skeleton, tuned per persona via the shared lens ── */}
        {activePageTab === 'for-you' && !error && !showComplianceSkeleton && (
          <div className="mt-0 space-y-4">
            <SectionHeader
              title="For You"
              description="Standards, threats, library docs, and timeline milestones that apply to your industry, country, and region — tuned by your role (top bar) and your assessment profile."
            />
            <ForYouSection onOpenFramework={openDrawer} />
          </div>
        )}
      </div>

      {/* Drill-down traceability drawer: the framework's side panel, on every tab (For You included). */}
      <FrameworkViewerHost
        framework={drawerFramework}
        pillar={drawerPillar}
        onClose={clearFrameworkParam}
        onOpenCswp39={handleNavigateToCswp39}
        onTrack={(fw) => toggleMyFramework(fw.id)}
        isTracked={drawerFramework ? myFrameworks.includes(drawerFramework.id) : false}
        onSelectRelated={(target) => {
          if (target.kind === 'framework') {
            const match = getFrameworkById(target.id)
            if (match) openDrawer(match)
          } else {
            navigate(`/library?ref=${encodeURIComponent(target.ref)}`)
          }
        }}
      />
    </div>
  )
}

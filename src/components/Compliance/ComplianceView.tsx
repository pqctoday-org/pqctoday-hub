// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { BlockFrame } from '@/components/grammar/BlockFrame'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { useNavigate } from 'react-router'
import { downloadCsv } from '@/utils/csvExport'
import { buildTabCsv, exportTabFor, forYouRowsFor, tabExportFileName } from './tabExport'
import { applyRoleOrder } from './obligations/roleLens'
import { useApplicabilityWithPaths } from '@/hooks/useApplicabilityWithPaths'
import { buildRegister, groupObligations, sectorOptions } from './obligations/obligationsModel'
import { buildProgress } from './progress/progressModel'
import type { ComplianceRecord } from './types'
import { ComplianceLandscape } from './ComplianceLandscape'
import { type FrameworkSortOption } from './landscapeModel'
import { useComplianceRefresh } from './services'
import { Info, Workflow, ArrowLeft, X } from 'lucide-react'
import type { StableTab } from '@/data/complianceStableTabs'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { ALL_JURISDICTIONS } from '@/data/jurisdictionsData'
// TrustTierFilter (the control) is no longer rendered here — see the note at
// its old render site. The hook and matcher stay: `?tier=` deep links still
// filter the page, they just have no second on-screen control.
import { useTrustTierFilter, matchesTrustTierFilter } from '../common/TrustTierFilter'
import type { ComplianceFramework } from '@/data/complianceData'
import { useApplicability } from '@/hooks/useApplicability'
import { logComplianceFilter, logComplianceSearch } from '../../utils/analytics'
import {
  LearningFrame,
  LensBar,
  NextAction,
  PageHeader,
  PageTabBar,
  RoleButton,
  type PageTab,
} from '@/components/grammar'
import { PILOT_COMPLIANCE } from '@/data/pilotGrammarCopy'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { certificateTag } from './certRecordLinks'
import { resolveOpenParam } from './openParam'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONAS } from '@/data/learningPersonas'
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
import {
  useComplianceUrlState,
  isLandscapeTab,
  pillarParamFor,
  CERTIFICATES_LIST,
  type MobileSection,
} from './useComplianceUrlState'
import { useValidatedTab } from '@/hooks/useValidatedTab'
// ── Redesign components ────────────────────────────────────────────────────
import { FrameworkViewerHost } from './redesign/FrameworkViewerHost'
import { CSWP39AgilityExplorer } from './redesign/CSWP39AgilityExplorer'
import { type PillarId, pillarForBodyType } from './redesign/pillarModel'
import { ObligationsTab } from './obligations/ObligationsTab'
import { ProgressTab } from './progress/ProgressTab'
import { RequirementsTab } from './requirements/RequirementsTab'
import { LearningFrameBanner } from './LearningFrameBanner'
import { ComplianceTabFrame, type ComplianceChrome } from './ComplianceTabFrame'
import { CertifiedProductsTab } from './products/ProductsTab'
import { ForYouTab } from './views/ForYouTab'
import { complianceFrameworks as catalogueFrameworks } from '@/data/complianceData'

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

// ── The six tabs of the page (decision 70; handoff 4.1, part C: at most six) ─────────────────
// The eight views group into six tabs: Certified products holds the Products view and the
// certificate register (a switch), Progress & landscape holds the progress view and the three
// Landscape views, and the CSWP.39 explorer is its own tab. The tab keys are the slug of the
// visible label; the old keys keep working as aliases (see useComplianceUrlState).
type PageTabSlug =
  | 'rules-standards'
  | 'sources-practices'
  | 'certified-products'
  | 'progress-landscape'
  | 'for-you'
  | 'cswp-39-agility'

const PAGE_TABS: (PageTab & { slug: PageTabSlug })[] = [
  { slug: 'rules-standards', label: 'Rules & standards' },
  { slug: 'sources-practices', label: 'Sources & practices' },
  { slug: 'certified-products', label: 'Certified products' },
  { slug: 'progress-landscape', label: 'Progress & landscape' },
  { slug: 'for-you', label: 'For you', workshopTarget: 'compliance-tab-foryou' },
  { slug: 'cswp-39-agility', label: 'CSWP.39 agility' },
]

function pageTabFor(stable: StableTab): PageTabSlug {
  switch (stable) {
    case 'obligations':
      return 'rules-standards'
    case 'requirements':
      return 'sources-practices'
    case 'products':
    case 'records':
      return 'certified-products'
    case 'progress':
    case 'landscape':
      return 'progress-landscape'
    case 'cswp39':
      return 'cswp-39-agility'
    case 'foryou':
      return 'for-you'
  }
}

/** The view a tab opens on: Progress & landscape opens on the pillar the reader was last on. */
function stableForSlug(slug: PageTabSlug): StableTab {
  switch (slug) {
    case 'rules-standards':
      return 'obligations'
    case 'sources-practices':
      return 'requirements'
    case 'certified-products':
      return 'products'
    case 'progress-landscape':
      return 'progress'
    case 'for-you':
      return 'foryou'
    case 'cswp-39-agility':
      return 'cswp39'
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
  const recordsVisible = useRef<ComplianceRecord[]>([])
  const setRecordsVisible = useCallback((rows: ComplianceRecord[]) => {
    recordsVisible.current = rows
  }, [])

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
    handleRecScopeChange,
  } = useComplianceUrlState(simEmbed, initialTab, initialCert)

  // Validate `?tab=` against ROUTE_REGISTRY: canonicalize legacy aliases (e.g.
  // `?tab=obligations` → `?tab=rules-standards`) and expose a safe fallback
  // notice for unrecognized `?tab=` values.
  const validatedTab = useValidatedTab<PageTabSlug>({
    routePath: '/compliance',
    defaultTab: 'rules-standards',
  })
  useEffect(() => {
    if (simEmbed || validatedTab.resolution !== 'alias') return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', validatedTab.activeTab)
        if (activeTab === 'records' && !next.get('list')) {
          next.set('list', CERTIFICATES_LIST)
        }
        const pillarParam = pillarParamFor(activeTab)
        if (pillarParam && !next.get('pillar')) {
          next.set('pillar', pillarParam)
        }
        return next
      },
      { replace: true }
    )
  }, [simEmbed, validatedTab.resolution, validatedTab.activeTab, activeTab, setSearchParams])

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

  // The Landscape is a closed section of Progress & landscape; a pillar choice or a CSWP.39
  // cross-walk jump (a Landscape view in the address) opens it.
  const [landscapeOpenByReader, setLandscapeOpenByReader] = useState(false)
  const landscapeOpen = landscapeOpenByReader || isLandscapeTab(activeTab)
  const handleLandscapeOpenChange = (open: boolean) => {
    setLandscapeOpenByReader(open)
    if (!open && isLandscapeTab(activeTab)) {
      setActiveTab('progress')
      syncFiltersToUrl({ tab: 'progress' })
    }
  }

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
    if (pageTabFor(stableTabFor(activeTab)) !== 'certified-products' || data.length === 0) return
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
  const obligationRows = useMemo(() => buildRegister(forYouProfile), [forYouProfile])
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
  // The certificate register is a view of Certified products: its tab exports the certificates.
  const exportStableTab: StableTab = activeStableTab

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
        records: recordsVisible.current,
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
        ? { name: complianceMetadata.filename, updated: complianceMetadata.lastUpdate }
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

  // ── The page's shared slots (decisions 114, 115) ─────────────────────────────────────
  const isPhone = useIsMobileShell()
  const forYou = usePersonaForYou('/compliance')
  const roleOrdered = !!personaForLens && searchParams.get('prefs') !== 'off'
  const setRoleOrdered = useCallback(
    (on: boolean) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (on) next.delete('prefs')
          else next.set('prefs', 'off')
          return next
        },
        { replace: true }
      ),
    [setSearchParams]
  )
  const sectors = useMemo(() => {
    const list = sectorOptions(catalogueFrameworks)
    return lsIndustry !== 'All' && !list.includes(lsIndustry) ? [lsIndustry, ...list] : list
  }, [lsIndustry])
  const countries = useMemo(
    () => ALL_JURISDICTIONS.map((j) => j.name).sort((a, b) => a.localeCompare(b)),
    []
  )
  const selectedCountries = useMemo(
    () =>
      lsCountry === 'All'
        ? []
        : lsCountry
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
    [lsCountry]
  )
  const lensFor = (roleNarrows: boolean) => (
    <LensBar
      groupNotMapped
      order={['Geography', 'Industry', 'Role']}
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        {
          dimension: 'Role',
          available: roleNarrows && !!personaForLens,
          options: [],
          value: null,
          // The reader's chosen role orders the list and annotates its rows; the pill shows it and
          // "All roles" returns to the default order (decision 47: never hidden).
          control:
            roleNarrows && personaForLens ? (
              <FilterDropdown
                pill="Role"
                items={[
                  { id: 'All', label: 'All roles' },
                  { id: personaForLens, label: PERSONAS[personaForLens].label },
                ]}
                selectedId={roleOrdered ? personaForLens : 'All'}
                onSelect={(id) => setRoleOrdered(id !== 'All')}
                defaultLabel="All roles"
                ariaLabel="Role"
              />
            ) : undefined,
        },
        {
          dimension: 'Industry',
          available: true,
          options: [],
          value: null,
          control: (
            <FilterDropdown
              pill="Industry"
              items={['All', ...sectors]}
              selectedId={lsIndustry}
              onSelect={handleLsIndustryChange}
              defaultLabel="All"
              ariaLabel="Industry"
              searchable
            />
          ),
        },
        {
          dimension: 'Geography',
          available: true,
          options: [],
          value: null,
          control: (
            <FilterDropdown
              pill="Geography"
              items={countries}
              selectedId={lsCountry}
              onSelect={handleLsCountryChange}
              multiSelectedIds={selectedCountries}
              onMultiSelect={(ids) =>
                handleLsCountryChange(ids.length === 0 ? 'All' : ids.join(','))
              }
              defaultLabel="All"
              ariaLabel="Geography"
              searchable
            />
          ),
        },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => undefined}
    />
  )

  const recordCount = catalogueFrameworks.length + data.length
  const header = simEmbed ? null : (
    <PageHeader
      title="Standardization, Certification & Compliance"
      titleClassName="page-title"
      decision={PILOT_COMPLIANCE.decision}
      takeaway={PILOT_COMPLIANCE.takeaway}
      count={
        recordCount > 0
          ? {
              value: recordCount,
              unit: 'records',
              title: `${catalogueFrameworks.length.toLocaleString('en-GB')} active rules & standards + ${data.length.toLocaleString('en-GB')} certificate register records`,
            }
          : undefined
      }
      forYou={forYou}
    />
  )

  // The page's notices: the notice band (its More holds the educational-reference text, the density
  // and the catalogue coverage), then a deep-link or export note when one applies.
  const notice = simEmbed ? null : (
    <>
      <LearningFrameBanner />
      <div data-notice>
        <LearningFrame
          variant="light"
          establishes={PILOT_COMPLIANCE.learningFrame.establishes}
          doesNot={PILOT_COMPLIANCE.learningFrame.doesNot}
        />
      </div>
      {frameworkNotFoundMessage && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={frameworkNotFoundMessage}
            onDismiss={clearFrameworkParam}
          />
        </div>
      )}
      {!simEmbed && validatedTab.fallbackNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={validatedTab.fallbackNotice}
            onDismiss={validatedTab.dismissNotice}
          />
        </div>
      )}
      {certNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind={certNotice.kind}
            message={certNotice.message}
            onUndo={certNotice.kind === 'widened' ? handleUndoCertWiden : undefined}
            onDismiss={handleDismissCertNotice}
          />
        </div>
      )}
      {exportError && exportError.tab === exportStableTab && (
        <div
          data-notice
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-status-error/40 bg-status-error/5 p-3 text-sm"
        >
          <Info size={16} className="mt-0.5 shrink-0 text-status-error" />
          <div className="flex-1">
            <p className="font-medium text-status-error">CSV export failed</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{exportError.message}</p>
          </div>
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => setExportError(null)}
            aria-label="Dismiss export error"
          >
            Dismiss
          </RoleButton>
        </div>
      )}
      {/* Jump-back note after a CSWP.39 cross-walk navigation. */}
      {cswp39JumpActive && activeTab !== 'cswp39' && (
        <div
          data-notice
          className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-2.5 text-sm"
        >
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
          <RoleButton emphasis="quiet" dense onClick={handleReturnToCswp39}>
            <ArrowLeft size={14} aria-hidden="true" />
            Back to CSWP.39
          </RoleButton>
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => {
              setCswp39JumpActive(false)
              setCswp39JumpQuery('')
            }}
            aria-label="Dismiss cross-walk banner"
          >
            <X size={14} aria-hidden="true" />
          </RoleButton>
        </div>
      )}
    </>
  )

  const tabs = (
    <div id="compliance-tabs">
      <PageTabBar
        label="Compliance views"
        tabs={PAGE_TABS}
        value={activePageTab}
        onChange={(slug) => handleStableTabSelect(stableForSlug(slug as PageTabSlug))}
      />
    </div>
  )

  // The drill-down traceability drawer: the framework's side panel, on every tab (For You included).
  const frameworkViewer = (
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
  )

  const nextAction = simEmbed ? undefined : (
    <NextAction
      hubStep={
        activePageTab === 'rules-standards'
          ? { label: 'Open the lesson: Compliance strategy', href: '/learn/compliance-strategy' }
          : PILOT_COMPLIANCE.nextAction.hubStep
      }
      ownToolsStep={PILOT_COMPLIANCE.nextAction.ownToolsStep}
    />
  )

  const chrome: ComplianceChrome = {
    header,
    notice,
    tabs,
    lensFor,
    isPhone,
    className: phoneGutter,
    viewer: frameworkViewer,
    nextAction,
    // On a phone the list shape shows the role the Role pill orders by among the filters in force.
    role:
      personaForLens && roleOrdered
        ? {
            role: PERSONAS[personaForLens].label,
            onClear: () => setRoleOrdered(false),
          }
        : null,
  }

  // The page-wide load and error states: the header, notice and tabs stay, the main block says why it is empty.
  if (error || showComplianceSkeleton) {
    return (
      <ComplianceTabFrame
        chrome={chrome}
        main={
          error ? (
            <BlockFrame
              title="Compliance records"
              status="error"
              errorThing="the compliance snapshot"
              onRetry={refresh}
            />
          ) : (
            <div className="space-y-3" aria-busy="true" role="status">
              <span className="sr-only">Loading compliance data</span>
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-5/6" />
            </div>
          )
        }
      />
    )
  }

  const openFrameworkId = frameworkParam
  switch (activePageTab) {
    case 'rules-standards':
      return (
        <ObligationsTab
          chrome={chrome}
          rows={obligationRows}
          persona={personaForLens}
          roleOrdered={roleOrdered}
          onOpenDetail={(fw) => openDrawer(fw)}
          openFrameworkId={openFrameworkId}
        />
      )
    case 'sources-practices':
      return (
        <RequirementsTab
          chrome={chrome}
          rows={obligationRows}
          selectedId={reqfwParam}
          onSelect={setReqfwParam}
          onOpenDetail={(fw) => openDrawer(fw)}
          openFrameworkId={openFrameworkId}
        />
      )
    case 'certified-products':
      return (
        <CertifiedProductsTab
          list={activeTab === 'records' ? 'certificates' : 'products'}
          onListChange={(list) => handleTabChange(list === 'certificates' ? 'records' : 'products')}
          products={{
            chrome,
            certType: rtab,
            onCertTypeChange: handleRtabChange,
            openProductId: prodParam,
            onOpenProduct: openProdParam,
            onCloseProduct: clearProdParam,
          }}
          certificates={{
            chrome,
            data,
            meta,
            lastUpdated,
            loading,
            onRefresh: refresh,
            onVisibleRecordsChange: setRecordsVisible,
            recordScope: recScope,
            onRecordScopeChange: handleRecScopeChange,
            certType: rtab,
            onCertTypeChange: handleRtabChange,
            filterText: recSearchInput,
            onFilterTextChange: handleRecSearchChange,
            pqcFilters: recPqc,
            onPqcFiltersChange: handleRecPqcChange,
            categoryFilters: recCat,
            onCategoryFiltersChange: handleRecCatChange,
            sourceFilters: recSrc,
            onSourceFiltersChange: handleRecSrcChange,
            vendorFilters: recVendor,
            onVendorFiltersChange: handleRecVendorChange,
            migrateCatFilters: recMcat,
            onMigrateCatFiltersChange: handleRecMcatChange,
            tierFilters: tierFilter,
            sortColumn: recSortCol,
            sortDirection: recSortDir,
            onSortColumnChange: handleRecSortColChange,
            onSortDirectionChange: handleRecSortDirChange,
            selectedRecordId: certParam,
            onSelectRecord: handleSelectRecord,
            onCloseRecord: handleCloseRecord,
          }}
        />
      )
    case 'progress-landscape':
      return (
        <ProgressTab
          chrome={chrome}
          rows={obligationRows}
          onOpenDetail={(fw) => openDrawer(fw)}
          landscapeOpen={landscapeOpen}
          onLandscapeOpenChange={handleLandscapeOpenChange}
          landscape={
            <ComplianceLandscape
              frameworks={tierFilteredFrameworks}
              activePillar={pillar}
              onPillarChange={handlePillarChange}
              {...landscapeProps}
            />
          }
        />
      )
    case 'for-you':
      return (
        <ForYouTab
          chrome={chrome}
          onOpenFramework={(fw: ComplianceFramework) => openDrawer(fw)}
          openFrameworkId={openFrameworkId}
          roleOrdered={roleOrdered}
        />
      )
    case 'cswp-39-agility':
      return (
        <CSWP39AgilityExplorer
          chrome={chrome}
          onNavigateToFramework={handleCswp39Jump}
          onOpenFramework={(id) => {
            if (id !== frameworkParam) openFrameworkParam(id)
          }}
          evref={evref}
          onClearEvref={handleClearEvref}
          params={cswp39Params}
          onParamsChange={setCswp39Params}
        />
      )
  }
}

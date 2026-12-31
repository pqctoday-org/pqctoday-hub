// SPDX-License-Identifier: AGPL-3.0-only
/**
 * LibraryViewRedesign — the rebuilt /library page (handoff: design_handoff_library_redesign).
 *
 * Composition (the mockup order): PageHeader → Lens and Type rows → At a glance →
 * Documents beside the facet column → Recently changed strip → Start here (role set) →
 * detail drawer. Filtering/sorting is delegated
 * to useLibraryPipeline (lifted verbatim from the live LibraryView for parity).
 * Persona is read (not written) from usePersonaStore — the shared top-bar role
 * switcher is the app's single global persona/role control (design program
 * cross-cutting rule); this page no longer renders its own persona picker
 * (LibraryRoleLens removed — see IMPLEMENTATION-PLAN-LIBRARY-2026-08-01.md §4/§6).
 * Bookmarks live in useBookmarkStore, the rest of the filter/sort/view/ref state
 * in the URL (?cat/org/q/sort/view/lifecycle/cswp39/qv/ref/prefs plus the
 * geo[]/sector[]/tier params the shared filters own).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { findCollectionReference } from '@/data/referenceCollections'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import {
  LIBRARY_CATEGORIES,
  libraryData,
  libraryCorpusHealth,
  libraryMetadata,
  type LibraryItem,
  type LibraryPurpose,
} from '@/data/libraryData'
import { LIBRARY_OPS_PICKS } from '@/data/libraryOpsPicks'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { GeoFilter, useGeoFilter, type GeoOption } from '@/components/common/GeoFilter'
import { SectorFilter, useSectorFilter, industryLabel } from '@/components/common/SectorFilter'
import { useTrustTierFilter } from '@/components/common/TrustTierFilter'
import {
  AlgorithmFamilyFilter,
  useAlgorithmFamilyFilter,
} from '@/components/common/AlgorithmFamilyFilter'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { LIBRARY_CSV_COLUMNS } from '@/utils/csvExportConfigs'
import {
  LIBRARY_SEARCH_SORT_OPTIONS,
  LIBRARY_SORT_OPTIONS,
  roleRelevanceSortLabel,
  type SortOption,
} from '@/components/Library/SortControl'
import { hasEmphasisPersonaData } from '@/data/emphasisPersonas'
import { libraryDefaultSortForPersona } from '@/data/libraryPersonaConfig'
import { parseLifecycleParam } from '@/utils/libraryLifecycle'
import { useLibraryPipeline, libraryCanonicalOrgs, ORG_OTHER } from './useLibraryPipeline'
import {
  LibraryCitationExport,
  itemsByReferenceIds,
  type CitationScope,
} from './LibraryCitationExport'
import { canonicalRegionCodes, regionLabel } from './libraryRegions'
import { resolveLibraryDeepLink, libraryWideningFor, topicParamAsSearch } from './libraryDeepLink'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { logLibrarySearch } from '@/utils/analytics'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { PERSONAS } from '@/data/learningPersonas'
import { getLibraryStartPicks } from '@/data/libraryStartPicks'
import { LIBRARY_PERSONAS } from '@/data/libraryPersonaConfig'
import { SlidersHorizontal } from 'lucide-react'
import { formatLibDate } from './libraryPills'
import { LIBRARY_DOORS } from '@/data/libraryPurposeDoors'
import { LIFECYCLE_FILTER_OPTIONS } from '@/utils/libraryLifecycle'
import { SemanticSearchHint } from '@/components/common/SemanticSearchHint'
import { StoryInput } from '@/components/storybook'
import { MISSING_REVIEWED_SUMMARY } from '../libraryClaimSemantics'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { EvidenceBundlePanel } from '@/components/shared/EvidenceBundlePanel'
import { BookmarksToCollection } from '@/components/shared/research/BookmarksToCollection'
import { ChangedSinceSaved } from '@/components/shared/research/ChangedSinceSaved'
import {
  RESEARCH_TOPIC_PARAM,
  researchTopicCounts,
  researchTopicLabel,
  resolveResearchTopicParam,
} from '@/data/researchTopics'
import { ResearchTopicFilter } from './ResearchTopicFilter'
import { formatDate } from '@/lib/format'
import {
  Chip,
  CardGrid,
  DataTable,
  FacetColumn,
  FacetStrip,
  FeaturedRow,
  FilterRow,
  LearningFrame,
  LensBar,
  ListFooter,
  NextAction,
  PageHeader,
  RecordList,
  RecordStrip,
  ListPage,
  SortControl,
  StatTiles,
  ViewSwitch,
  ViewToggle,
  type ShapeSection,
  type StatTile,
  slugify,
  type BlockStatus,
  type DataColumn,
  type FacetColumnGroup,
} from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { LibraryRecordViewer, libraryTag } from '../LibraryRecordViewer'
import { PILOT_LIBRARY } from '@/data/pilotGrammarCopy'
import { libraryLifecycleChip } from './libraryChips'
import {
  LibraryRowActions,
  LibraryRowChips,
  LibraryTrustChip,
  libraryDateText,
  libraryIssuer,
  libraryRichRow,
} from './libraryRowParts'
import {
  LENS_PARAMS,
  documentTypeCounts,
  lensOptions,
  pageFilterMisses,
  type LensKey,
} from './libraryLens'

type LibraryQuickView = 'all' | 'new' | 'added' | 'cert' | 'bookmarked'
type LibraryPurposeSelection = 'all' | LibraryPurpose
type ViewMode = 'rows' | 'cards' | 'table'

const FILTER_PARAMS = [
  'type',
  'nice',
  'prof',
  'purpose',
  'cat',
  'org',
  'q',
  'lifecycle',
  'cswp39',
  'qv',
  'prefs',
  'geo',
  'sector',
  'tier',
  'algo',
  'topic',
]

const PURPOSE_LABELS: Record<LibraryPurpose, string> = {
  education: 'Learn',
  reference: 'Reference',
  planning: 'Plan migration',
}

const QUICK_VIEW_LABELS = new Map<string, string>([
  ['new', 'New & updated'],
  ['added', 'New in the Library'],
  ['cert', 'Certification starter set'],
  ['bookmarked', 'Bookmarked'],
])

// region_scope tokens already covered by GeoFilter overlays (after
// canonicalisation, see libraryRegions.ts), so not listed as countries.
const GEO_SKIP = new Set(['PQC-REGION-GLOBAL', 'PQC-REGION-FIVEEYES', 'PQC-REGION-EU'])

/** What the page's two blocks show instead of their records: for stories, tests and the design review. */
export interface LibraryBlockStatus {
  glance?: BlockStatus
  documents?: BlockStatus
}

export function LibraryViewRedesign({
  simEmbed = false,
  simEmbedQuery,
  blockStatus,
}: { simEmbed?: boolean; simEmbedQuery?: string; blockStatus?: LibraryBlockStatus } = {}) {
  // On a phone the page takes its 16 px side gutter; the simulation embed keeps its own layout.
  const phoneGutter = usePhoneGutter(simEmbed)
  // When embedded in the sim, the library must NOT read/write the page URL (it
  // would corrupt /simulation's route) and can't nest its own <Router>. So its
  // filter URL state is backed by local state, kept API-compatible with
  // useSearchParams. (Same pattern as the legacy LibraryView / MigrateView.)
  // `simEmbedQuery` seeds the initial search so a sim step opens the library scoped
  // to its topic (e.g. CycloneDX) instead of the full list.
  const [realParams, realSetParams] = useSearchParams()
  const [embedParams, setEmbedParamsState] = useState(() => {
    const p = new URLSearchParams()
    if (simEmbedQuery) p.set('q', simEmbedQuery)
    return p
  })
  const params = simEmbed ? embedParams : realParams
  const setParams: typeof realSetParams = simEmbed
    ? (nextInit) =>
        setEmbedParamsState((prev) => {
          const next = new URLSearchParams(
            typeof nextInit === 'function'
              ? (nextInit(prev) as URLSearchParams)
              : (nextInit as URLSearchParams)
          )
          // keep object identity when unchanged so params-keyed effects don't loop
          return next.toString() === prev.toString() ? prev : next
        })
    : realSetParams
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const forYou = usePersonaForYou('/library')
  const isPhone = useIsMobileShell()
  // A block that could not load shows its error until the reader tries again.
  const [shownStatus, setShownStatus] = useState(blockStatus)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [cardsShown, setCardsShown] = useState(25)
  const libraryBookmarks = useBookmarkStore((s) => s.libraryBookmarks)
  const toggleLibraryBookmark = useBookmarkStore((s) => s.toggleLibraryBookmark)

  // Pass the (embed-aware) param source so geo/sector/tier/algo filters read from
  // the sim's local state in embed mode instead of the parent page URL (W8).
  const geoFilter = useGeoFilter(params)
  const sectorFilter = useSectorFilter(params)
  const tierFilter = useTrustTierFilter(params)
  const algoFamilyFilter = useAlgorithmFamilyFilter(params)

  // ── URL-derived state ──────────────────────────────────────────────────────
  const activePurpose = (params.get('purpose') as LibraryPurposeSelection | null) ?? 'all'
  // The facet key is ?type=<slug of the category>; ?cat=<name> still reads as the same facet.
  // The Type row is the document type (?type=standard). An older link whose ?type= names a
  // category (?type=kem) still reads as that category.
  const documentTypes = useMemo(() => documentTypeCounts(libraryData), [])
  const typeSlug = params.get('type')
  const activeDocType = documentTypes.find((t) => t.slug === typeSlug)?.name ?? null
  const activeCategory =
    (typeSlug && !activeDocType
      ? LIBRARY_CATEGORIES.find((c) => slugify(c) === typeSlug)
      : undefined) ??
    params.get('cat') ??
    'All'
  const lensValues: Record<LensKey, string | null> = {
    nice: params.get('nice'),
    prof: params.get('prof'),
  }
  const activeOrg = params.get('org') ?? 'All'
  const { text: filterText, update: setFilterText } = useUrlBackedText(
    params.get('q') ?? '',
    (value) => setParam('q', value, { replace: true })
  )
  // Old shared links (?lifecycle=Published) open with the matching new label.
  const lifecycleBucket = parseLifecycleParam(params.get('lifecycle')) ?? 'All'
  // Research topics the Library has documents for — empty until rows are
  // tagged, which hides the facet and makes a ?topic= link filter nothing.
  const libraryTopics = useMemo(() => researchTopicCounts(libraryData), [])
  const topicFilter = resolveResearchTopicParam(params.get(RESEARCH_TOPIC_PARAM), libraryTopics)
  const cswp39Only = params.get('cswp39') === '1'
  const quickView = (params.get('qv') as LibraryQuickView | null) ?? 'all'
  // The list is narrowed to the reader's chosen role (shown in the Role pill) unless ?prefs=off.
  const prefsOff = params.get('prefs') === 'off'
  const viewParam = params.get('view')
  const view: ViewMode = useMemo(() => {
    if (viewParam === 'table') return 'table'
    if (viewParam === 'cards') return 'cards'
    if (viewParam === 'rows') return 'rows'
    try {
      const saved = localStorage.getItem('pqc-dir-view:library')
      if (saved === 'table' || saved === 'cards' || saved === 'rows') return saved
    } catch {
      /* ignore */
    }
    return 'rows'
  }, [viewParam])
  const sortExplicit = params.get('sort') !== null
  // A search is ranked by match quality ("Best match") unless the reader chose a
  // sort; 'relevance' has nothing to rank without a query, so it reads as the
  // default order then.
  const hasQuery = filterText.trim() !== ''
  const hasRoleTags = useMemo(
    () => !prefsOff && hasEmphasisPersonaData(libraryData, selectedPersona),
    [prefsOff, selectedPersona]
  )
  // An unknown ?sort is ignored (the default order applies), not applied.
  const sortParam = params.get('sort')
  const requestedSort: SortOption | null =
    (sortParam === 'roleRelevance' && hasRoleTags) ||
    [...LIBRARY_SORT_OPTIONS, ...LIBRARY_SEARCH_SORT_OPTIONS].some((o) => o.id === sortParam)
      ? (sortParam as SortOption)
      : null
  // A view of what is new or updated opens with the latest first.
  const defaultSort: SortOption =
    quickView === 'new' || quickView === 'added'
      ? 'newest'
      : hasRoleTags
        ? 'roleRelevance'
        : libraryDefaultSortForPersona(selectedPersona)
  const sortBy: SortOption =
    requestedSort === 'relevance' && !hasQuery
      ? defaultSort
      : (requestedSort ?? (hasQuery ? 'relevance' : defaultSort))
  // ?open=LIB:<reference id>; older ?ref= and ?qv= links read as the same record.
  const openParam = params.get('open')
  const detailRef = openParam
    ? openParam.startsWith('LIB:')
      ? openParam.slice(4)
      : openParam
    : params.get('ref')

  const setParam = useCallback(
    (key: string, value: string | null, opts?: { replace?: boolean }) => {
      const next = new URLSearchParams(params)
      if (value == null || value === '' || value === 'All' || value === 'all') next.delete(key)
      else next.set(key, value)
      setParams(next, { replace: opts?.replace })
    },
    [params, setParams]
  )

  // ── Mobile: facet rail open state + table-view URL guard ───────────────────
  const setOpenRef = useCallback(
    (ref: string | null, opts?: { replace?: boolean }) => {
      const next = new URLSearchParams(params)
      next.delete('ref')
      if (ref) next.set('open', `LIB:${ref}`)
      else next.delete('open')
      setParams(next, { replace: opts?.replace })
    },
    [params, setParams]
  )

  // A document that moved to the AI list, the Quantum list or Migrate keeps its id: a Library link to it opens it on
  // its own page.
  const navigate = useNavigate()
  const movedTo = detailRef ? findCollectionReference(detailRef)?.pageLink : undefined
  useEffect(() => {
    if (movedTo) navigate(movedTo, { replace: true })
  }, [movedTo, navigate])

  // An older ?ref= link is rewritten to ?open=LIB:<ref> (phone and desktop share this page).
  useEffect(() => {
    const legacy = params.get('ref')
    if (legacy && !params.get('open') && !movedTo) setOpenRef(legacy, { replace: true })
  }, [params, setOpenRef, movedTo])

  useEffect(() => {
    const moved = topicParamAsSearch(params)
    if (moved) setParams(moved, { replace: true })
  }, [params, setParams])

  // One search event per pause in typing, not one per keystroke.
  useEffect(() => {
    if (filterText.trim().length < 3) return
    const t = window.setTimeout(() => logLibrarySearch(filterText), 600)
    return () => window.clearTimeout(t)
  }, [filterText])

  // ── Quick-view → pipeline flag mapping ─────────────────────────────────────
  const certRelevantOnly = quickView === 'cert'
  const showOnlyLibraryBookmarks = quickView === 'bookmarked'
  const newOnly = quickView === 'new' || quickView === 'added'
  const addedOnly = quickView === 'added'
  const certRelevantIdSet = useMemo(() => new Set(LIBRARY_OPS_PICKS.map((p) => p.referenceId)), [])

  // ── Semantic search supplement ─────────────────────────────────────────────
  const semantic = useSemanticSearch('library', filterText, { limit: 30 })
  const semanticIdSet = useMemo(
    () =>
      semantic.mode === 'semantic' ? new Set(semantic.hits.map((h) => h.id.toLowerCase())) : null,
    [semantic.mode, semantic.hits]
  )

  // ── Pipeline ───────────────────────────────────────────────────────────────
  const pipeline = useLibraryPipeline({
    activePurpose,
    activeCategory,
    activeOrg,
    filterText,
    geoFilter,
    sectorFilter,
    tierFilter,
    algoFamilyFilter,
    showOnlyLibraryBookmarks,
    libraryBookmarks,
    cswp39Only,
    certRelevantOnly,
    certRelevantIdSet,
    lifecycleBucket,
    topicFilter,
    sortBy,
    sortExplicit,
    selectedPersona,
    prefsOff,
    semanticIdSet,
  })

  const pageFilters = useMemo(
    () => ({ docType: activeDocType, lens: lensValues }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lensValues is rebuilt each render from the three strings
    [activeDocType, lensValues.nice, lensValues.prof]
  )
  const displayedItems = useMemo(() => {
    const base = newOnly
      ? pipeline.sortedItems.filter(
          (i) => i.status === 'New' || (!addedOnly && i.status === 'Updated')
        )
      : pipeline.sortedItems
    const filtered = base.filter((i) => pageFilterMisses(i, pageFilters).length === 0)
    return filtered.length === base.length ? base : filtered
  }, [pipeline.sortedItems, newOnly, addedOnly, pageFilters])

  // Door counts: global per-purpose totals from the pipeline, plus the full-catalog
  // count for the "Everything" door.
  const purposeCounts = useMemo<Record<LibraryPurposeSelection, number>>(() => {
    const out: Record<LibraryPurposeSelection, number> = {
      all: libraryData.length,
      education: 0,
      reference: 0,
      planning: 0,
    }
    for (const p of pipeline.purposeInfo) out[p.id] = p.count
    return out
  }, [pipeline.purposeInfo])

  const certificationStarterCount = useMemo(
    () =>
      libraryData.filter(
        (item) =>
          certRelevantIdSet.has(item.referenceId) &&
          (activePurpose === 'all' || item.purpose === activePurpose)
      ).length,
    [activePurpose, certRelevantIdSet]
  )

  // ── Org dropdown options (canonical) ───────────────────────────────────────
  const orgs = useMemo(() => {
    const set = new Set<string>()
    for (const item of libraryData) for (const org of libraryCanonicalOrgs(item)) set.add(org)
    const hasOther = set.delete(ORG_OTHER)
    const sorted = Array.from(set).sort()
    // "Other" last, so documents by unmapped publishers stay reachable.
    if (hasOther) sorted.push(ORG_OTHER)
    return sorted
  }, [])

  // ── Geography dropdown options (derived from data, deduped vs overlays) ──────
  const geoOptions = useMemo<GeoOption[]>(() => {
    const seen = new Set<string>()
    const out: GeoOption[] = []
    for (const item of libraryData) {
      if (!item.regionScope) continue
      for (const code of canonicalRegionCodes(item.regionScope)) {
        if (GEO_SKIP.has(code) || code.includes(':')) continue
        if (seen.has(code)) continue
        seen.add(code)
        out.push({ code, label: regionLabel(code) })
      }
    }
    return out.sort((a, b) => a.label.localeCompare(b.label))
  }, [])

  const detailItem: LibraryItem | null = useMemo(
    () => (detailRef && !movedTo ? (resolveLibraryDeepLink(detailRef)?.item ?? null) : null),
    [detailRef, movedTo]
  )

  const handleExportCsv = useCallback(() => {
    const csv = generateCsv(displayedItems, LIBRARY_CSV_COLUMNS)
    downloadCsv(csv, csvFilename('pqc-library'))
  }, [displayedItems])

  // Citation export reads the lists at click time (refs), so the top-bar
  // registration below does not re-run on every filter or bookmark change.
  const displayedItemsRef = useRef(displayedItems)
  displayedItemsRef.current = displayedItems
  const bookmarksRef = useRef(libraryBookmarks)
  bookmarksRef.current = libraryBookmarks
  const getCitationItems = useCallback(
    (scope: CitationScope) =>
      scope === 'filtered'
        ? displayedItemsRef.current
        : itemsByReferenceIds(libraryData, bookmarksRef.current),
    []
  )
  const bookmarkCount = libraryBookmarks.length
  const filteredCount = displayedItems.length

  const resetFilters = useCallback(() => {
    const next = new URLSearchParams(params)
    for (const p of FILTER_PARAMS) {
      next.delete(p)
      next.delete(p.replace('[]', '')) // tolerate either encoding
    }
    setParams(next, { replace: true })
  }, [params, setParams])

  // A ref opened from this page's own list is already visible; only refs that
  // ARRIVE (link, reload, Back/Forward) go through the deep-link handling below.
  const inPageOpenRef = useRef<string | null>(null)
  const openDetail = useCallback(
    (ref: string) => {
      inPageOpenRef.current = ref
      setOpenRef(ref)
    },
    [setOpenRef]
  )
  // replace, not push: Back should leave the page, not reopen the drawer.
  const closeDetail = useCallback(() => setOpenRef(null, { replace: true }), [setOpenRef])

  // ── Deep-link arrival: successor / not-found / filter widening ─────────────
  const [deepLinkNotice, setDeepLinkNotice] = useState<{
    kind: 'widened' | 'not-found' | 'moved'
    message: string
    /** Params before widening, for Undo. */
    undoParams?: string
    /** Unknown ref: dismissing the notice also drops it from the URL. */
    dropRef?: boolean
  } | null>(null)
  const [scrollTarget, setScrollTarget] = useState<string | null>(null)
  // Carries "X was superseded by Y" across the ref swap into the successor's pass.
  const supersededNoteRef = useRef<string | null>(null)
  useScrollToDeepLinkTarget(
    scrollTarget,
    scrollTarget ? `[data-record-tag="${scrollTarget.replace(/(["\\])/g, '\\$1')}"]` : null
  )

  useEffect(() => {
    // A moved document is on its way to its own page (effect above).
    if (!detailRef || movedTo) return
    if (inPageOpenRef.current === detailRef) {
      inPageOpenRef.current = null
      return
    }
    const resolved = resolveLibraryDeepLink(detailRef)
    if (!resolved) {
      setDeepLinkNotice({
        kind: 'not-found',
        message: `No library document matches “${detailRef}”. It may have been retired, renamed or mistyped.`,
        dropRef: true,
      })
      return
    }
    if (resolved.supersededRef) {
      // Swap the URL to the successor; this effect runs again for it below.
      supersededNoteRef.current = `“${resolved.supersededRef}” has been superseded by ${resolved.item.referenceId}.`
      setOpenRef(resolved.item.referenceId, { replace: true })
      return
    }
    const item = resolved.item
    const supersededNote = supersededNoteRef.current
    supersededNoteRef.current = null
    // A ?topic= subject being moved to ?q= in this same render (effect above):
    // judge and write against the moved params so the two URL writes agree.
    const moved = topicParamAsSearch(params)
    const baseParams = moved ?? params
    const widening = libraryWideningFor(item, {
      activePurpose,
      activeCategory,
      selectedPersona,
      prefsOff,
      activeOrg,
      filterText: moved ? (moved.get('q') ?? '') : filterText,
      geoFilter,
      sectorFilter,
      tierFilter,
      algoFamilyFilter,
      showOnlyLibraryBookmarks,
      libraryBookmarks,
      cswp39Only,
      certRelevantOnly,
      certRelevantIdSet,
      lifecycleBucket,
      topicFilter: moved ? 'All' : topicFilter,
      semanticIdSet,
      newOnly,
      addedOnly,
    })
    const pageMisses = pageFilterMisses(item, pageFilters)
    if (widening || pageMisses.length > 0) {
      const next = new URLSearchParams(baseParams)
      for (const key of [...(widening?.drop ?? []), ...pageMisses]) next.delete(key)
      if (widening?.prefsOff) next.set('prefs', 'off')
      setParams(next, { replace: true })
      const widened = `Filters widened to show ${item.referenceId}.`
      setDeepLinkNotice({
        kind: 'widened',
        message: supersededNote ? `${supersededNote} ${widened}` : widened,
        undoParams: baseParams.toString(),
      })
    } else if (supersededNote) {
      setDeepLinkNotice({ kind: 'moved', message: `${supersededNote} Showing it instead.` })
    }
    setScrollTarget(`LIB:${item.referenceId}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per arriving ref
  }, [detailRef])

  const undoWidening = useCallback(() => {
    if (!deepLinkNotice?.undoParams) return
    // Restore the reader's filters but keep whatever document is open now.
    const restored = new URLSearchParams(deepLinkNotice.undoParams)
    const currentOpen = params.get('open')
    restored.delete('ref')
    if (currentOpen) restored.set('open', currentOpen)
    else restored.delete('open')
    setParams(restored, { replace: true })
    setDeepLinkNotice(null)
  }, [deepLinkNotice, params, setParams])

  const dismissDeepLinkNotice = useCallback(() => {
    if (deepLinkNotice?.dropRef) setOpenRef(null, { replace: true })
    setDeepLinkNotice(null)
  }, [deepLinkNotice, setParam])

  // Clear a single value of a repeated-key (multi-select) filter param.
  const clearMulti = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params)
      const remaining = next.getAll(key).filter((v) => v !== value)
      next.delete(key)
      for (const v of remaining) next.append(key, v)
      setParams(next, { replace: true })
    },
    [params, setParams]
  )

  const lensChoices = useMemo(
    () => ({
      nice: lensOptions(libraryData, 'nice'),
      prof: lensOptions(libraryData, 'prof'),
    }),
    []
  )

  // Every active filter as a removable chip (drives the chip row + empty-state reset).
  const activeFilterChips: { id: string; label: string; onClear: () => void }[] = []
  if (filterText)
    activeFilterChips.push({
      id: 'q',
      label: `“${filterText}”`,
      onClear: () => setParam('q', null),
    })
  if (activePurpose !== 'all')
    activeFilterChips.push({
      id: 'purpose',
      // eslint-disable-next-line security/detect-object-injection
      label: PURPOSE_LABELS[activePurpose],
      onClear: () => setParam('purpose', null),
    })
  if (activeCategory !== 'All')
    activeFilterChips.push({
      id: 'cat',
      label: activeCategory,
      onClear: () => setParam('cat', null),
    })
  if (activeDocType)
    activeFilterChips.push({
      id: 'type',
      label: activeDocType,
      onClear: () => setParam('type', null),
    })
  for (const k of LENS_PARAMS) {
    // eslint-disable-next-line security/detect-object-injection -- k is one of the three lens keys
    const v = lensValues[k]
    if (v)
      activeFilterChips.push({
        id: k,
        // eslint-disable-next-line security/detect-object-injection -- k is one of the three lens keys
        label: lensChoices[k].find((o) => o.id === v)?.label ?? v,
        onClear: () => setParam(k, null),
      })
  }
  if (activeOrg !== 'All')
    activeFilterChips.push({ id: 'org', label: activeOrg, onClear: () => setParam('org', null) })
  if (lifecycleBucket !== 'All')
    activeFilterChips.push({
      id: 'lifecycle',
      label: lifecycleBucket,
      onClear: () => setParam('lifecycle', null),
    })
  if (topicFilter !== 'All')
    activeFilterChips.push({
      id: 'topic',
      label: researchTopicLabel(topicFilter) ?? topicFilter,
      onClear: () => setParam(RESEARCH_TOPIC_PARAM, null),
    })
  if (quickView !== 'all')
    activeFilterChips.push({
      id: 'qv',
      label: QUICK_VIEW_LABELS.get(quickView) ?? quickView,
      onClear: () => setParam('qv', null),
    })
  if (cswp39Only)
    activeFilterChips.push({
      id: 'cswp39',
      label: 'Mapped to NIST CSWP 39',
      onClear: () => setParam('cswp39', null),
    })
  for (const code of geoFilter)
    activeFilterChips.push({
      id: `geo:${code}`,
      label: regionLabel(code),
      onClear: () => clearMulti('geo', code),
    })
  for (const code of sectorFilter)
    activeFilterChips.push({
      id: `sector:${code}`,
      label: industryLabel(code),
      onClear: () => clearMulti('sector', code),
    })
  for (const tier of tierFilter)
    activeFilterChips.push({
      id: `tier:${tier}`,
      label: `Trust: ${tier}`,
      onClear: () => clearMulti('tier', tier),
    })
  for (const fam of algoFamilyFilter)
    activeFilterChips.push({
      id: `algo:${fam}`,
      label: fam,
      onClear: () => clearMulti('algo', fam),
    })

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info/export/endorse/flag render there now, not as
  // a row on the page itself. Mirrors TimelineView.tsx's pattern. Gated on
  // `!simEmbed`, same as the PageHeader render below.
  useEffect(() => {
    if (simEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'PQC Library',
      dataSource: libraryMetadata
        ? { name: libraryMetadata.filename, updated: libraryMetadata.lastUpdate }
        : undefined,
      onExport: handleExportCsv,
      extra: (
        <LibraryCitationExport
          getItems={getCitationItems}
          bookmarkCount={bookmarkCount}
          filteredCount={filteredCount}
        />
      ),
      endorseUrl: buildEndorsementUrl({
        category: 'library-resource-endorsement',
        title: 'Endorse: PQC Library',
        resourceType: 'Library Page',
        resourceId: 'PQC Library',
        resourceDetails:
          '**Page:** PQC Library — the standards, drafts and guidance that define post-quantum cryptography.',
        pageUrl: '/library',
      }),
      endorseLabel: 'Library Page',
      endorseResourceType: 'Library',
      flagUrl: buildFlagUrl({
        category: 'library-resource-endorsement',
        title: 'Flag: PQC Library',
        resourceType: 'Library Page',
        resourceId: 'PQC Library',
        resourceDetails:
          '**Page:** PQC Library — the standards, drafts and guidance that define post-quantum cryptography.',
        pageUrl: '/library',
      }),
      flagLabel: 'Library Page',
      flagResourceType: 'Library',
    })
    return () => clearPageActions()
  }, [simEmbed, handleExportCsv, getCitationItems, bookmarkCount, filteredCount])

  const chipOf = (item: LibraryItem) => {
    return <Chip {...libraryLifecycleChip(item)} />
  }
  const issuer = libraryIssuer
  const published = (item: LibraryItem) =>
    item.initialPublicationDate
      ? formatDate(item.initialPublicationDate, 'day', { relative: false })
      : 'Published date not recorded'
  const tagOf = libraryTag
  const openTag = detailItem ? tagOf(detailItem) : null

  const columns: DataColumn<LibraryItem>[] = [
    { key: 'documentTitle', header: 'Title', phone: 'title' },
    { key: 'issuer', header: 'Issued by', phone: 'meta', render: issuer },
    { key: 'documentType', header: 'Type' },
    { key: 'lifecycleLabel', header: 'Status', phone: 'status', render: chipOf },
    { key: 'initialPublicationDate', header: 'Published', phone: 'meta', render: published },
    {
      key: 'lastUpdateDate',
      header: 'Updated',
      render: (i) =>
        i.lastUpdateDate ? formatDate(i.lastUpdateDate, 'day', { relative: false }) : '',
    },
  ]

  const quickViews: { id: LibraryQuickView; label: string; count: number }[] = [
    { id: 'new', label: QUICK_VIEW_LABELS.get('new')!, count: pipeline.purposeCounts.new },
    {
      id: 'added',
      label: QUICK_VIEW_LABELS.get('added')!,
      count: libraryData.filter(
        (i) => i.status === 'New' && (activePurpose === 'all' || i.purpose === activePurpose)
      ).length,
    },
    { id: 'cert', label: QUICK_VIEW_LABELS.get('cert')!, count: certificationStarterCount },
    {
      id: 'bookmarked',
      label: QUICK_VIEW_LABELS.get('bookmarked')!,
      count: pipeline.purposeCounts.bookmarked,
    },
  ]
  const purposes: LibraryPurposeSelection[] = ['education', 'reference', 'planning']
  const baseSortOptions = hasQuery ? LIBRARY_SEARCH_SORT_OPTIONS : LIBRARY_SORT_OPTIONS
  const sortOptions =
    hasRoleTags && selectedPersona
      ? [
          {
            id: 'roleRelevance' as SortOption,
            // eslint-disable-next-line security/detect-object-injection -- selectedPersona is typed PersonaId
            label: roleRelevanceSortLabel(PERSONAS[selectedPersona]?.label ?? selectedPersona),
          },
          ...baseSortOptions,
        ]
      : baseSortOptions
  const total = displayedItems.length
  const clearAction = activeFilterChips.length > 0 ? resetFilters : undefined
  const recordCount = libraryData.length

  // ── Lens (D): NICE area, Role, Industry, Geography, Proficiency ──────────────
  const lensDimension = (key: LensKey) => {
    // eslint-disable-next-line security/detect-object-injection -- key is one of the three lens keys
    const choices = lensChoices[key]
    // eslint-disable-next-line security/detect-object-injection -- key is one of the three lens keys
    const chosen = choices.find((o) => o.id === lensValues[key])
    return {
      available: choices.length > 0,
      options: choices.map((o) => o.label),
      value: chosen?.label ?? null,
    }
  }
  const lensBar = (
    <LensBar
      dimensions={[
        { dimension: 'NICE area', ...lensDimension('nice') },
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
          // The reader's chosen role narrows the list; the pill shows it and "All roles" clears it.
          control: (
            <FilterDropdown
              pill="Role"
              disabled={!selectedPersona}
              items={[
                { id: 'All', label: 'All roles' },
                ...(selectedPersona
                  ? [{ id: selectedPersona, label: PERSONAS[selectedPersona].label }]
                  : []),
              ]}
              selectedId={
                selectedPersona && pipeline.personaPreferredActive ? selectedPersona : 'All'
              }
              onSelect={(id) => setParam('prefs', id === 'All' ? 'off' : null)}
              defaultLabel="All roles"
              ariaLabel="Role"
            />
          ),
        },
        {
          dimension: 'Industry',
          available: true,
          options: [],
          value: null,
          control: <SectorFilter pill="Industry" params={params} setParams={setParams} />,
        },
        {
          dimension: 'Geography',
          available: true,
          options: [],
          value: null,
          control: (
            <GeoFilter
              pill="Geography"
              options={geoOptions}
              params={params}
              setParams={setParams}
            />
          ),
        },
        { dimension: 'Proficiency', ...lensDimension('prof') },
      ]}
      onChange={(dimension, label) => {
        const key: LensKey = dimension === 'NICE area' ? 'nice' : 'prof'
        // eslint-disable-next-line security/detect-object-injection -- key is one of the three lens keys
        setParam(key, lensChoices[key].find((o) => o.label === label)?.id ?? null)
      }}
    />
  )

  // ── Type (E): the document types with the most documents; the rest are in Filters ──
  const typeFacets = documentTypes
    .slice(0, 5)
    .concat(
      activeDocType && !documentTypes.slice(0, 5).some((t) => t.name === activeDocType)
        ? documentTypes.filter((t) => t.name === activeDocType)
        : []
    )
    .map((t) => ({ slug: t.slug, label: t.name, count: t.count }))
  // ── The ONE filter row (decision 114): lens pills, type pills (the rest behind More filters), search ──
  const librarySearch = {
    value: filterText,
    onChange: setFilterText,
    label: 'Search library',
  }
  const onTypeChange = (slug: string | null) => {
    const next = new URLSearchParams(params)
    if (slug) next.set('type', slug)
    else next.delete('type')
    setParams(next, { replace: true })
  }
  const typeRow = (
    <FilterRow
      facetKey="type"
      label="Type"
      lens={lensBar}
      facets={typeFacets}
      value={activeDocType ? slugify(activeDocType) : null}
      onFacetChange={onTypeChange}
      search={librarySearch}
    />
  )
  // The Filters sheet (phones) holds the lens, the type pills, the quick views and the column.
  const sheetTypeRow = (
    <FilterRow
      facetKey="type"
      label="Type"
      facets={typeFacets}
      value={activeDocType ? slugify(activeDocType) : null}
      onFacetChange={onTypeChange}
    />
  )

  const chooseCategory = (name: string | null) => {
    const next = new URLSearchParams(params)
    // An older ?type=<category slug> link is replaced by ?cat=; a document type stays.
    if (!activeDocType) next.delete('type')
    if (name === null) next.delete('cat')
    else next.set('cat', name)
    setParams(next, { replace: true })
  }

  // ── Left column: quick views, categories, lifecycle, then the groups that start closed ──
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      items: [
        { id: 'all', label: 'All documents', count: pipeline.purposeCounts.all },
        ...quickViews,
      ].map((q) => ({
        id: q.id,
        label: q.label,
        count: q.count,
        pressed: quickView === q.id,
        onToggle: (on: boolean) => setParam('qv', on && q.id !== 'all' ? q.id : null),
      })),
    },
    {
      id: 'categories',
      title: 'Categories',
      items: [
        {
          id: 'All',
          label: 'All categories',
          count: pipeline.purposeCounts.all,
          pressed: activeCategory === 'All',
          onToggle: () => chooseCategory(null),
        },
        ...pipeline.categoryInfo.map((cat) => {
          const preferred =
            activeCategory === 'All' && pipeline.personaPreferredCategories.includes(cat.name)
          return {
            id: cat.name,
            label: cat.name,
            count: cat.count,
            pressed: activeCategory === cat.name,
            title: preferred ? 'Emphasized for your role' : undefined,
            emphasis: preferred,
            mark: cat.hasUpdates ? (
              <span title="Has new or updated documents">
                <span className="block h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                <span className="sr-only">Has new or updated documents</span>
              </span>
            ) : undefined,
            onToggle: (on: boolean) => chooseCategory(on ? cat.name : null),
          }
        }),
      ],
    },
    {
      id: 'lifecycle',
      title: 'Lifecycle status',
      items: LIFECYCLE_FILTER_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        count:
          opt.id === 'All'
            ? pipeline.purposeCounts.all
            : (pipeline.purposeCounts.lifecycle.get(opt.id) ?? 0),
        pressed: lifecycleBucket === opt.id,
        onToggle: (on: boolean) => setParam('lifecycle', on ? opt.id : null),
      })),
    },
    {
      id: 'doctype',
      title: 'Document type',
      defaultOpen: false,
      active: !!activeDocType,
      items: documentTypes.map((t) => ({
        id: t.slug,
        label: t.name,
        count: t.count,
        pressed: activeDocType === t.name,
        onToggle: (on: boolean) => setParam('type', on ? t.slug : null),
      })),
    },
    {
      id: 'purpose',
      title: 'Purpose',
      defaultOpen: false,
      active: activePurpose !== 'all',
      items: purposes.map((p) => ({
        id: p,
        label: PURPOSE_LABELS[p as LibraryPurpose],
        count: purposeCounts[p],
        pressed: activePurpose === p,
        onToggle: (on: boolean) => setParam('purpose', on ? p : null),
      })),
    },
    {
      id: 'org',
      title: 'Organization',
      defaultOpen: false,
      active: activeOrg !== 'All',
      children: (
        <FilterDropdown
          items={[
            { id: 'All', label: 'All organizations' },
            ...orgs.map((o) => ({ id: o, label: o })),
          ]}
          selectedId={activeOrg}
          onSelect={(o) => setParam('org', o)}
          defaultLabel="Organization"
          ariaLabel="Organization"
          searchable
        />
      ),
    },
    {
      id: 'algo',
      title: 'Algorithm family',
      defaultOpen: false,
      active: algoFamilyFilter.length > 0,
      children: <AlgorithmFamilyFilter params={params} setParams={setParams} />,
    },
    ...(libraryTopics.length > 0
      ? [
          {
            id: 'topic',
            title: 'Research topic',
            defaultOpen: false,
            active: topicFilter !== 'All',
            children: (
              <ResearchTopicFilter
                topics={libraryTopics}
                selectedId={topicFilter}
                onSelect={(id) => setParam(RESEARCH_TOPIC_PARAM, id, { replace: true })}
              />
            ),
          },
        ]
      : []),
    {
      id: 'cswp39',
      title: 'NIST CSWP 39',
      defaultOpen: false,
      active: cswp39Only,
      items: [
        {
          id: 'cswp39',
          label: 'Mapped to NIST CSWP 39',
          pressed: cswp39Only,
          onToggle: (on: boolean) => setParam('cswp39', on ? '1' : null),
        },
      ],
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} />

  const quickStrip = (
    <FacetStrip
      label="Quick views"
      items={[
        { id: 'all', label: 'All documents', count: pipeline.purposeCounts.all },
        ...quickViews,
      ].map((q) => ({
        id: q.id,
        label: q.label,
        count: q.count,
        pressed: quickView === q.id,
        onToggle: (on: boolean) => setParam('qv', on && q.id !== 'all' ? q.id : null),
      }))}
    />
  )

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {lensBar}
          {sheetTypeRow}
          {quickStrip}
          {facetColumn}
        </>
      }
      activeFilterCount={activeFilterChips.length}
      onClearAll={resetFilters}
    />
  )

  // ── At a glance: the four doors, each opening its list ──────────────────────
  const newCount = libraryData.filter((i) => i.status === 'New').length
  const tiles: StatTile[] = LIBRARY_DOORS.map((d) => ({
    id: d.id,
    label: d.label,
    value: purposeCounts[d.id].toLocaleString('en-GB'),
    action: 'See the list ›',
    hint: d.hint,
    title: d.hint,
    pressed: d.id !== 'all' && activePurpose === d.id,
    // A door shows the list it counts: every document of its purpose, not only the reader's role.
    onSelect: () => {
      const next = new URLSearchParams(params)
      if (d.id === 'all') next.delete('purpose')
      else next.set('purpose', d.id)
      next.set('prefs', 'off')
      setParams(next, { replace: true })
    },
  }))
  if (newCount > 0)
    tiles.push({
      id: 'new',
      label: 'New in the Library',
      value: newCount.toLocaleString('en-GB'),
      action: 'See what is new ›',
      title: 'Added with the latest update of the Library, or published in the last 30 days.',
      pressed: addedOnly,
      onSelect: () => {
        const next = new URLSearchParams(params)
        if (addedOnly) next.delete('qv')
        else {
          next.set('qv', 'added')
          next.delete('purpose')
        }
        next.set('prefs', 'off')
        setParams(next, { replace: true })
      },
    })
  const documentsStatus = shownStatus?.documents
  const reportProblem = () =>
    window.open(
      buildFlagUrl({
        category: 'library-resource-endorsement',
        title: 'Flag: PQC Library',
        resourceType: 'Library Page',
        resourceId: 'PQC Library',
        resourceDetails: '**Page:** PQC Library — documents did not load.',
        pageUrl: '/library',
      }),
      '_blank',
      'noopener,noreferrer'
    )
  const bookmarkFor = (item: LibraryItem) => ({
    bookmarked: libraryBookmarks.includes(item.referenceId),
    onToggle: toggleLibraryBookmark,
  })
  const viewChoices: { value: ViewMode; label: string }[] = [
    { value: 'rows', label: 'Rows' },
    { value: 'cards', label: 'Cards' },
    { value: 'table', label: 'Table' },
  ]
  // View tools (sort, the view switch, Advanced search) have their own look, not the filter pills'.
  const documentsTools = (
    <>
      {displayedItems.length < libraryData.length && (
        <span className="type-small text-muted-foreground">
          {displayedItems.length.toLocaleString('en-GB')} of{' '}
          {libraryData.length.toLocaleString('en-GB')} in catalog
        </span>
      )}
      <SortControl value={sortBy} onChange={(s) => setParam('sort', s)} options={sortOptions} />
      <ViewSwitch
        options={viewChoices}
        value={view}
        onChange={(v) => {
          try {
            localStorage.setItem('pqc-dir-view:library', v)
          } catch {
            /* ignore */
          }
          setParam('view', v === 'rows' ? null : v)
        }}
      />
      <ViewToggle
        label="Advanced search"
        icon={<SlidersHorizontal size={13} aria-hidden="true" />}
        iconOnlyOnPhone
        pressed={advancedOpen}
        onToggle={setAdvancedOpen}
      />
    </>
  )
  const advancedPanel = advancedOpen ? (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3">
      <StoryInput
        type="search"
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
        placeholder={'Search — try "ML-KEM", "FIPS 203", or "hybrid TLS"'}
        aria-label="Advanced search"
        className="min-h-touch"
      />
      <SemanticSearchHint
        mode={semantic.mode}
        loading={semantic.loading}
        query={filterText}
        semanticHitCount={semantic.hits.length}
      />
    </div>
  ) : undefined
  const documentsAside = documentsStatus === 'error' ? undefined : documentsTools

  const rowsBlock = (
    <RecordList
      title="Documents"
      hideTitle={false}
      aside={documentsAside}
      description={advancedPanel}
      status={documentsStatus}
      rows={displayedItems}
      total={total}
      toRow={(item) => ({
        tag: tagOf(item),
        title: item.documentTitle,
        ladderOrder: true,
        ...libraryRichRow(item, bookmarkFor(item)),
      })}
      onOpen={(tag) => openDetail(tag.slice(4))}
      openTag={openTag}
      emptyThing="library records"
      errorThing="documents"
      onClearFilters={clearAction}
      onRetry={() => setShownStatus(undefined)}
      onReport={reportProblem}
    />
  )
  const cardsBlock = (
    <CardGrid
      title="Documents"
      hideTitle={false}
      aside={documentsAside}
      description={advancedPanel}
      status={documentsStatus}
      emptyThing="library records"
      errorThing="documents"
      onClearFilters={clearAction}
      onRetry={() => setShownStatus(undefined)}
      onReport={reportProblem}
      cards={displayedItems.slice(0, cardsShown).map((item) => ({
        id: item.referenceId,
        tag: tagOf(item),
        title: item.documentTitle,
        selected: openTag === tagOf(item),
        chips: (
          <div className="flex flex-wrap items-center gap-1.5">
            {item.documentType && <Chip family="category" word={item.documentType} />}
            <LibraryRowChips item={item} />
            <LibraryTrustChip item={item} />
          </div>
        ),
        body: (
          <div className="flex flex-col gap-1">
            <p className="type-small text-muted-foreground">
              {[item.referenceId, libraryIssuer(item), libraryDateText(item)].join(' · ')}
            </p>
            <p className="type-small line-clamp-3">
              {item.shortDescription?.trim() || MISSING_REVIEWED_SUMMARY}
            </p>
            <div className="flex flex-wrap items-center gap-1">
              <LibraryRowActions
                item={item}
                bookmarked={libraryBookmarks.includes(item.referenceId)}
                onToggleBookmark={toggleLibraryBookmark}
              />
            </div>
          </div>
        ),
        action: {
          label: 'Open',
          onClick: () => openDetail(item.referenceId),
          ariaLabel: `Open ${item.documentTitle}`,
        },
      }))}
    />
  )
  const tableBlock = (
    <DataTable
      title="Documents"
      hideTitle={false}
      aside={documentsAside}
      description={advancedPanel}
      status={documentsStatus}
      columns={columns}
      rows={displayedItems}
      getTag={tagOf}
      onOpen={(tag) => openDetail(tag.slice(4))}
      openTag={openTag}
      pageSize={25}
      getChildren={(i) => i.children ?? []}
      childrenLabel={(i, open, n) =>
        `${open ? 'Hide' : 'Show'} the ${n} document${n === 1 ? '' : 's'} that build on ${i.documentTitle}`
      }
      emptyThing="library records"
      errorThing="documents"
      onClearFilters={clearAction}
      onRetry={() => setShownStatus(undefined)}
      onReport={reportProblem}
    />
  )

  const recentlyChanged = pipeline.activityItems.slice(0, 16)
  const personaLabel = selectedPersona
    ? (LIBRARY_PERSONAS.find((p) => p.id === selectedPersona)?.label ?? selectedPersona)
    : null
  const startPicks = getLibraryStartPicks(selectedPersona)
  const seeAllNew = () => {
    const next = new URLSearchParams(params)
    next.set('qv', 'new')
    next.set('prefs', 'off')
    setParams(next, { replace: true })
  }

  const header = simEmbed ? null : (
    <PageHeader
      title="PQC Library"
      decision={PILOT_LIBRARY.decision}
      takeaway={PILOT_LIBRARY.takeaway}
      count={{
        value: recordCount,
        unit: 'records',
        // The corpus health moves into the count chip's hover note (no caption line above the list).
        title: [
          `${libraryCorpusHealth.active} active${
            libraryCorpusHealth.deprecated > 0
              ? ` · ${libraryCorpusHealth.deprecated} deprecated`
              : ''
          }`,
          libraryCorpusHealth.reasonCounts.length > 0
            ? `Why: ${libraryCorpusHealth.reasonCounts.map((r) => `${r.reason} (${r.count})`).join(', ')}`
            : '',
        ]
          .filter(Boolean)
          .join('. '),
      }}
      forYou={forYou}
      titleClassName="page-title"
    />
  )

  const notice =
    deepLinkNotice || !simEmbed ? (
      <>
        {deepLinkNotice && (
          <div data-notice>
            <DeepLinkNotice
              kind={deepLinkNotice.kind}
              message={deepLinkNotice.message}
              onUndo={deepLinkNotice.undoParams ? undoWidening : undefined}
              onDismiss={dismissDeepLinkNotice}
            />
          </div>
        )}
        {!simEmbed && (
          <div data-notice className="empty:hidden">
            <ChangedSinceSaved placement="library" />
          </div>
        )}
      </>
    ) : null

  // Phone: one row, the Filters sheet and the search; everything else is in the sheet.
  const filters = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      {filtersSheet}
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={librarySearch}
        />
      </div>
    </div>
  ) : (
    typeRow
  )

  const tilesBlock = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="standards and documents"
      info="Purpose views are pqctoday browsing aids derived from catalog metadata and categories; they are not classifications assigned by the publishers."
      phoneLayout="two-column-actions"
      status={shownStatus?.glance}
      onRetry={() => setShownStatus(undefined)}
      tiles={tiles}
    />
  )

  const main = (
    <>
      {view === 'table' ? tableBlock : view === 'cards' ? cardsBlock : rowsBlock}
      {view === 'cards' && documentsStatus !== 'error' && total > 0 && (
        <ListFooter
          shown={Math.min(cardsShown, total)}
          total={total}
          onShowMore={() => setCardsShown((n) => n + 25)}
        />
      )}
    </>
  )

  const sections: ShapeSection[] = []
  if (!simEmbed && recentlyChanged.length > 0)
    sections.push({
      id: 'recently-changed',
      level: 'evidence',
      title: 'Recently changed',
      summary: 'New and updated documents, newest first',
      count: `${pipeline.activityItems.length} docs`,
      defaultOpen: true,
      content: (
        <RecordStrip
          title="Recently changed"
          hideTitle
          count={`${pipeline.activityItems.length} docs`}
          onSeeAll={seeAllNew}
          onOpen={(tag) => openDetail(tag.slice(4))}
          records={recentlyChanged.map((item) => {
            const isNew = item.status === 'New'
            // A document just added says when it was published, apart from being new here.
            if (item.addedAtMs) {
              const published = item.initialPublicationDate
              return {
                tag: tagOf(item),
                eyebrow: `New in the Library${published ? ` · published ${formatLibDate(published)}` : ''}`,
                id: item.referenceId,
                title: item.documentTitle,
              }
            }
            // Else "New" is set from the publication date, "Updated" from the update date.
            const date = formatLibDate(
              isNew
                ? item.initialPublicationDate || item.lastUpdateDate
                : item.lastUpdateDate || item.initialPublicationDate
            )
            return {
              tag: tagOf(item),
              eyebrow: `${item.status} · ${date}`,
              id: item.referenceId,
              title: item.documentTitle,
            }
          })}
        />
      ),
    })
  if (!simEmbed && personaLabel && startPicks.length > 0)
    sections.push({
      id: 'start-here',
      level: 'related',
      title: `Start here — picked for ${personaLabel}`,
      summary: 'Three documents to read first in your role',
      count: Math.min(3, startPicks.length),
      defaultOpen: true,
      content: (
        <FeaturedRow
          title={`Start here — picked for ${personaLabel}`}
          hideTitle
          onOpen={(tag) => openDetail(tag.slice(4))}
          cards={startPicks.map((pick) => {
            const item = libraryData.find((i) => i.referenceId === pick.referenceId)
            return {
              tag: `LIB:${pick.referenceId}`,
              id: pick.referenceId,
              title: item?.documentTitle ?? pick.label,
              chips: item ? <Chip {...libraryLifecycleChip(item)} /> : undefined,
              body: pick.blurb ? (
                <>
                  <span className="font-semibold text-card-foreground">
                    {pick.derived ? 'Most referenced in this catalog: ' : 'Why start here: '}
                  </span>
                  {pick.blurb}
                </>
              ) : undefined,
            }
          })}
        />
      ),
    })
  if (showOnlyLibraryBookmarks && !simEmbed)
    sections.push({
      id: 'saved-documents',
      title: 'Your saved documents',
      summary: 'Bundle them as evidence or add them to a collection',
      count: pipeline.purposeCounts.bookmarked,
      defaultOpen: true,
      content: (
        <>
          <EvidenceBundlePanel placement="library" />
          <BookmarksToCollection />
        </>
      ),
    })

  // The role narrowing the Role pill shows; on a phone the shared list shape lists it among the
  // filters in force (decision 47). Clear filters then clears it in the same address change.
  const roleNarrowing =
    selectedPersona && pipeline.personaPreferredActive
      ? {
          // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union
          role: PERSONAS[selectedPersona].label,
          onClear: () => setParam('prefs', 'off'),
          onClearAll: () => {
            const next = new URLSearchParams(params)
            for (const p of FILTER_PARAMS) {
              next.delete(p)
              next.delete(p.replace('[]', ''))
            }
            next.set('prefs', 'off')
            setParams(next, { replace: true })
          },
        }
      : null

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      header={header}
      notice={notice}
      learningFrame={
        simEmbed ? undefined : (
          <LearningFrame
            variant="light"
            establishes={PILOT_LIBRARY.learningFrame.establishes}
            doesNot={PILOT_LIBRARY.learningFrame.doesNot}
          />
        )
      }
      filters={filters}
      activeFilters={{ filters: activeFilterChips, onClearAll: resetFilters }}
      roleNarrowing={roleNarrowing}
      tiles={hasQuery ? null : tilesBlock}
      facets={isPhone ? undefined : facetColumn}
      facetsLabel="Filter the documents"
      main={main}
      nextAction={
        simEmbed ? undefined : (
          <NextAction
            hubStep={PILOT_LIBRARY.nextAction.hubStep}
            ownToolsStep={PILOT_LIBRARY.nextAction.ownToolsStep}
          />
        )
      }
      sections={sections}
      viewer={
        <LibraryRecordViewer
          item={detailItem}
          onClose={closeDetail}
          onOpenRef={openDetail}
          onToggleBookmark={toggleLibraryBookmark}
          bookmarked={detailItem ? libraryBookmarks.includes(detailItem.referenceId) : undefined}
        />
      }
    />
  )
}

export default LibraryViewRedesign

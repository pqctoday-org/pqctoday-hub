// SPDX-License-Identifier: AGPL-3.0-only
/**
 * LibraryViewRedesign — the rebuilt /library page (handoff: design_handoff_library_redesign).
 *
 * Composition: PageHeader → Recently-changed strip → Start here →
 * two-pane (facet rail + results) → detail drawer. Filtering/sorting is delegated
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
import { useSearchParams } from 'react-router'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import {
  LIBRARY_CATEGORIES,
  libraryData,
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
  SortControl,
  type SortOption,
} from '@/components/Library/SortControl'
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
import { formatDataSourceLine, formatDate } from '@/lib/format'
import {
  Chip,
  DataTable,
  FacetPill,
  FilterRow,
  LensBar,
  PageHeader,
  RecordList,
  RoleButton,
  StatTiles,
  slugify,
  type BlockStatus,
  type DataColumn,
} from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { LibraryRecordViewer, libraryTag } from '../LibraryRecordViewer'
import { libraryFreshnessChip, libraryLifecycleChip } from './libraryChips'
import {
  LENS_PARAMS,
  STATUS_TILES,
  documentTypeCounts,
  lensOptions,
  pageFilterMisses,
  statusTileOf,
  type LensKey,
  type LibraryStatusTile,
} from './libraryLens'

type LibraryQuickView = 'all' | 'new' | 'cert' | 'bookmarked'
type LibraryPurposeSelection = 'all' | LibraryPurpose
type ViewMode = 'cards' | 'table'

const FILTER_PARAMS = [
  'type',
  'status',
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
  const statusParam = params.get('status')
  const activeStatus: LibraryStatusTile | null = STATUS_TILES.some((t) => t.id === statusParam)
    ? (statusParam as LibraryStatusTile)
    : null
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
  const view: ViewMode = params.get('view') === 'table' ? 'table' : 'cards'
  const sortExplicit = params.get('sort') !== null
  // A search is ranked by match quality ("Best match") unless the reader chose a
  // sort; 'relevance' has nothing to rank without a query, so it reads as the
  // default order then.
  const hasQuery = filterText.trim() !== ''
  // An unknown ?sort is ignored (the default order applies), not applied.
  const sortParam = params.get('sort')
  const requestedSort: SortOption | null = [
    ...LIBRARY_SORT_OPTIONS,
    ...LIBRARY_SEARCH_SORT_OPTIONS,
  ].some((o) => o.id === sortParam)
    ? (sortParam as SortOption)
    : null
  const defaultSort = libraryDefaultSortForPersona(selectedPersona)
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

  // An older ?ref= link is rewritten to ?open=LIB:<ref> (phone and desktop share this page).
  useEffect(() => {
    const legacy = params.get('ref')
    if (legacy && !params.get('open')) setOpenRef(legacy, { replace: true })
  }, [params, setOpenRef])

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
  const newOnly = quickView === 'new'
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
    () => ({ docType: activeDocType, status: activeStatus, lens: lensValues }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lensValues is rebuilt each render from the three strings
    [activeDocType, activeStatus, lensValues.nice, lensValues.prof]
  )
  const displayedItems = useMemo(() => {
    const base = newOnly
      ? pipeline.sortedItems.filter((i) => i.status === 'New' || i.status === 'Updated')
      : pipeline.sortedItems
    const filtered = base.filter((i) => pageFilterMisses(i, pageFilters).length === 0)
    return filtered.length === base.length ? base : filtered
  }, [pipeline.sortedItems, newOnly, pageFilters])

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
    () => (detailRef ? (resolveLibraryDeepLink(detailRef)?.item ?? null) : null),
    [detailRef]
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
    if (!detailRef) return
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
  if (activeStatus)
    activeFilterChips.push({
      id: 'status',
      label: STATUS_TILES.find((t) => t.id === activeStatus)?.label ?? activeStatus,
      onClear: () => setParam('status', null),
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
        ? formatDataSourceLine(libraryMetadata.filename, libraryMetadata.lastUpdate)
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
  // A document new or updated in the recency window carries its freshness chip before its status.
  const rowChips = (item: LibraryItem) => {
    const fresh = libraryFreshnessChip(item)
    return (
      <>
        {fresh && <Chip {...fresh} />}
        {chipOf(item)}
      </>
    )
  }
  const issuer = (item: LibraryItem) => libraryCanonicalOrgs(item)[0] ?? item.authorsOrOrganization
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

  const categoryFacets = pipeline.categoryInfo.map((c) => ({
    slug: slugify(c.name),
    label: c.name,
    count: c.count,
  }))
  const quickViews: { id: LibraryQuickView; label: string; count: number }[] = [
    { id: 'new', label: QUICK_VIEW_LABELS.get('new')!, count: pipeline.purposeCounts.new },
    { id: 'cert', label: QUICK_VIEW_LABELS.get('cert')!, count: certificationStarterCount },
    {
      id: 'bookmarked',
      label: QUICK_VIEW_LABELS.get('bookmarked')!,
      count: pipeline.purposeCounts.bookmarked,
    },
  ]
  const purposes: LibraryPurposeSelection[] = ['education', 'reference', 'planning']
  const lifecycleOptions = [
    { id: 'All', label: 'All lifecycle states' },
    ...Array.from(pipeline.purposeCounts.lifecycle.entries()).map(([id, n]) => ({
      id,
      label: `${id} (${n})`,
    })),
  ]
  const sortOptions = hasQuery ? LIBRARY_SEARCH_SORT_OPTIONS : LIBRARY_SORT_OPTIONS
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
  const typeRow = (
    <FilterRow
      facetKey="type"
      label="Type"
      extra={
        <FacetPill
          label={QUICK_VIEW_LABELS.get('new')!}
          count={pipeline.purposeCounts.new}
          pressed={quickView === 'new'}
          onToggle={(on) => setParam('qv', on ? 'new' : null)}
        />
      }
      facets={typeFacets}
      value={activeDocType ? slugify(activeDocType) : null}
      onFacetChange={(slug) => {
        const next = new URLSearchParams(params)
        if (slug) next.set('type', slug)
        else next.delete('type')
        setParams(next, { replace: true })
      }}
      search={{
        value: filterText,
        onChange: setFilterText,
        label: 'Search library',
      }}
    />
  )

  // Controls the design has no place for on the first screen; they stay in the Filters sheet.
  const moreFilters = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          items={[
            { id: 'All', label: 'All document types' },
            ...documentTypes.map((t) => ({ id: t.slug, label: `${t.name} (${t.count})` })),
          ]}
          selectedId={activeDocType ? slugify(activeDocType) : 'All'}
          onSelect={(slug) => setParam('type', slug)}
          defaultLabel="Document type"
          ariaLabel="Document type"
        />
        <FilterDropdown
          items={[
            { id: 'All', label: 'All categories' },
            ...categoryFacets.map((c) => ({ id: c.label, label: `${c.label} (${c.count})` })),
          ]}
          selectedId={activeCategory}
          onSelect={(name) => {
            const next = new URLSearchParams(params)
            if (!activeDocType) next.delete('type')
            if (name === 'All') next.delete('cat')
            else next.set('cat', name)
            setParams(next, { replace: true })
          }}
          defaultLabel="Category"
          ariaLabel="Category"
        />
      </div>
      <div role="group" aria-label="Quick views" className="flex flex-wrap items-center gap-2">
        {quickViews
          .filter((q) => q.id !== 'new')
          .map((q) => (
            <FacetPill
              key={q.id}
              label={q.label}
              count={q.count}
              pressed={quickView === q.id}
              onToggle={(on) => setParam('qv', on ? q.id : null)}
            />
          ))}
        {purposes.map((p) => (
          <FacetPill
            key={p}
            label={PURPOSE_LABELS[p as LibraryPurpose]}
            count={purposeCounts[p]}
            pressed={activePurpose === p}
            onToggle={(on) => setParam('purpose', on ? p : null)}
          />
        ))}
        <FacetPill
          label="Mapped to NIST CSWP 39"
          pressed={cswp39Only}
          onToggle={(on) => setParam('cswp39', on ? '1' : null)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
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
        <FilterDropdown
          items={lifecycleOptions}
          selectedId={lifecycleBucket}
          onSelect={(b) => setParam('lifecycle', b)}
          defaultLabel="Lifecycle"
          ariaLabel="Lifecycle"
        />
        <AlgorithmFamilyFilter params={params} setParams={setParams} />
        <ResearchTopicFilter
          topics={libraryTopics}
          selectedId={topicFilter}
          onSelect={(id) => setParam(RESEARCH_TOPIC_PARAM, id, { replace: true })}
        />
        <SortControl value={sortBy} onChange={(s) => setParam('sort', s)} options={sortOptions} />
      </div>
      <div role="group" aria-label="View" className="flex gap-2">
        <FacetPill
          label="Cards"
          pressed={view === 'cards'}
          onToggle={() => setParam('view', null)}
        />
        <FacetPill
          label="Table"
          pressed={view === 'table'}
          onToggle={() => setParam('view', 'table')}
        />
      </div>
    </div>
  )

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {isPhone && (
            <>
              {lensBar}
              {typeRow}
            </>
          )}
          {moreFilters}
        </>
      }
      activeFilterCount={activeFilterChips.length}
      onClearAll={resetFilters}
    />
  )

  // ── At a glance: the whole library by catalogue status ───────────────────────
  const statusCounts = new Map<LibraryStatusTile | 'records', number>([['records', recordCount]])
  for (const item of libraryData) {
    const t = statusTileOf(item)
    if (t) statusCounts.set(t, (statusCounts.get(t) ?? 0) + 1)
  }
  const tiles = [
    { id: 'records', label: 'records', value: recordCount },
    ...STATUS_TILES.map((t) => ({ ...t, value: statusCounts.get(t.id) ?? 0 })),
  ].map((t) => ({
    id: t.id,
    label: t.label,
    value: t.value.toLocaleString('en-GB'),
    action: 'See the list ›',
    pressed: t.id === 'records' ? false : activeStatus === t.id,
    // A tile shows the list it counts: all documents, not only the reader's role.
    onSelect: () => {
      const next = new URLSearchParams(params)
      if (t.id === 'records') next.delete('status')
      else next.set('status', t.id)
      next.set('prefs', 'off')
      setParams(next, { replace: true })
    },
  }))
  const sortWords =
    sortBy === 'mostCited'
      ? 'most linked first'
      : (sortOptions.find((o) => o.id === sortBy)?.label ?? '')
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
  const documentsAside =
    documentsStatus === 'error' ? undefined : total === 0 ? '0 results' : sortWords

  return (
    <div className={cn('animate-fade-in flex flex-col gap-2 pb-24', phoneGutter)}>
      {!simEmbed && (
        <PageHeader
          eyebrow="Library"
          title="PQC Library"
          summary="The standards, drafts and guidance that define post-quantum cryptography."
          count={{ value: recordCount, unit: 'records' }}
          forYou={forYou}
          titleClassName="page-title"
        />
      )}

      {deepLinkNotice && (
        <DeepLinkNotice
          kind={deepLinkNotice.kind}
          message={deepLinkNotice.message}
          onUndo={deepLinkNotice.undoParams ? undoWidening : undefined}
          onDismiss={dismissDeepLinkNotice}
        />
      )}

      {isPhone ? (
        <div className="mt-1 flex items-center gap-1.5">{filtersSheet}</div>
      ) : (
        <>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {lensBar}
            {filtersSheet}
          </div>
          {typeRow}
        </>
      )}

      {activeFilterChips.length > 0 && (
        <div role="group" aria-label="Active filters" className="flex flex-wrap items-center gap-2">
          {activeFilterChips.map((chip) => (
            <FacetPill key={chip.id} label={chip.label} pressed onToggle={chip.onClear} />
          ))}
          {activeFilterChips.length > 0 && (
            <RoleButton emphasis="quiet" dense onClick={resetFilters}>
              Clear filters
            </RoleButton>
          )}
        </div>
      )}

      {!simEmbed && <ChangedSinceSaved placement="library" />}

      {showOnlyLibraryBookmarks && !simEmbed && <EvidenceBundlePanel placement="library" />}
      {showOnlyLibraryBookmarks && !simEmbed && <BookmarksToCollection />}

      <StatTiles
        title="At a glance"
        hideTitle={false}
        aside="standards and documents"
        status={shownStatus?.glance}
        onRetry={() => setShownStatus(undefined)}
        tiles={tiles}
        className="mt-3"
      />

      {view === 'table' ? (
        <DataTable
          title="Documents"
          hideTitle={false}
          aside={documentsAside}
          status={documentsStatus}
          columns={columns}
          rows={displayedItems}
          getTag={tagOf}
          onOpen={(tag) => openDetail(tag.slice(4))}
          openTag={openTag}
          pageSize={25}
          emptyThing="library records"
          onClearFilters={clearAction}
          onRetry={() => setShownStatus(undefined)}
          onReport={reportProblem}
          className="mt-3"
        />
      ) : (
        <RecordList
          title="Documents"
          hideTitle={false}
          aside={documentsAside}
          status={documentsStatus}
          rows={displayedItems}
          total={total}
          toRow={(item) => ({
            tag: tagOf(item),
            title: item.documentTitle,
            meta: [issuer(item), published(item)],
            before: item.documentType ? <Chip family="category" word={item.documentType} /> : null,
            chips: rowChips(item),
          })}
          onOpen={(tag) => openDetail(tag.slice(4))}
          openTag={openTag}
          emptyThing="library records"
          errorThing="documents"
          onClearFilters={clearAction}
          onRetry={() => setShownStatus(undefined)}
          onReport={reportProblem}
          className="mt-3"
        />
      )}

      <LibraryRecordViewer
        item={detailItem}
        onClose={closeDetail}
        onOpenRef={openDetail}
        onToggleBookmark={toggleLibraryBookmark}
        bookmarked={detailItem ? libraryBookmarks.includes(detailItem.referenceId) : undefined}
      />
    </div>
  )
}

export default LibraryViewRedesign

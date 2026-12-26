// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Patents page on the list shape (UX grammar 4.229, owner decisions 57 to 59): header (A), the
 * notice band (B: not legal, IP or FTO advice), a tab bar (C: Insights, Explore, Search; the first
 * tab has no `?tab=`), the ONE filter row (the lens with the Corpus pill, and on Explore the filing
 * year pills and the search), the At a glance tiles, then per tab:
 *   Insights: two charts up front, and closed sections for the migration reading, the latest grants
 *             and the other breakdowns;
 *   Explore:  the facet column with every filter and its count, the list (rows or table), the
 *             filters in force;
 *   Search:   the search box and the results (or the latest grants before a query);
 * and the one record viewer (H). Filters, the open patent and the tab live in the address (?tab,
 * ?year, ?view, ?open); older ?patent= and ?filingYear= links keep working.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useEmbedSearchParams } from '@/hooks/useEmbedSearchParams'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { PreviewBanner } from '@/components/common/PreviewBanner'
import { latestGrantsAndPublications, patentsData, patentsMetadata } from '@/data/patentsData'
import { usePersonaStore } from '@/store/usePersonaStore'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { logPatentExport, logPatentInsightsFilter } from '@/utils/analytics'
import { PatentSearchPanel } from '@/components/Patents/PatentSearchPanel'
import { PatentDetail } from '@/components/Patents/PatentDetail'
import { usePatentResults } from '@/components/Patents/usePatentResults'
import {
  COLUMN_LABELS,
  COLUMNS_LS_KEY,
  isPqcPatent,
  PATENTS_CSV_COLUMNS,
  type ColumnId,
  type PresetKey,
  type SortKey,
  type SortDir,
} from '@/components/Patents/patentColumns'
import type { InsightsFilter, PatentItem } from '@/types/PatentTypes'
import { usePatentKpis } from './usePatentKpis'
import { PatentsInsightsCharts, PatentsMoreBreakdowns } from './PatentsInsightsRedesign'
import { migrationRelevantCount, PatentsRoleLens } from '../PatentsRoleLens'
import {
  PQC_ONLY_LS_KEY,
  SCOPE_PARAM,
  findPatentByNumber,
  readPqcOnly,
  readScopeParam,
} from '@/data/patentsScope'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { patentsHeading, patentsNoticeSubject, patentsTabs } from '@/components/cataloguePageCopy'
import { PATENT_FILTER_PARAMS, resolvePatentTab } from '@/components/Patents/patentDeepLink'
import { AGILITY_LABELS } from '@/data/patentAgilityLabels'
import { formatDate } from '@/lib/format'
import { labelFor } from '@/data/recordTypes'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  Chip,
  DataTable,
  FacetColumn,
  FilterRow,
  KnowledgeRecordViewer,
  LensBar,
  ListPage,
  NoticeLine,
  PageHeader,
  PageTabBar,
  RecordList,
  RoleButton,
  SortControl,
  StatTiles,
  ViewSwitch,
  LearningFrame,
  NextAction,
  type ActiveFilter,
  type DataColumn,
  type FacetColumnGroup,
  type PageTab,
  type ShapeSection,
} from '@/components/grammar'
import { PATENT_FACETS, facetValues } from '../patentFacets'
import { PILOT_PATENTS } from '@/data/pilotGrammarCopy'
import { mapsToFips, numberOfTag, patentRichRow, patentTag, tagOfNumber } from '../patentRowParts'

const SORT_LS_KEY = 'pqc-patents-sort'
const VALID_SORT_KEYS: SortKey[] = ['issueDate', 'impactScore', 'title', 'priorityDate']
const VALID_SORT_DIRS: SortDir[] = ['asc', 'desc']
// URL params that carry scope/columns explicitly — when present (e.g. from a
// shared link) they win over the recipient's own saved localStorage state, so
// a shared link shows what the sender configured, not the recipient's prior
// preferences. Set alongside localStorage on every user-initiated change,
// mirroring the existing sort/dir params below.
// PQC_ONLY_LS_KEY / SCOPE_PARAM moved to '@/data/patentsScope' (pure-move
// extraction E-4, IMPLEMENTATION-PLAN.md §5.4) so the mobile Patents screen
// reads/writes the same scope state this page does.
const PATENTS_VIEW_LS_KEY = 'pqc-dir-view:patents'

function readSavedPatentView(params: URLSearchParams): 'cards' | 'table' {
  const v = params.get('view')
  if (v === 'cards') return 'cards'
  if (v === 'table') return 'table'
  try {
    const saved = localStorage.getItem(PATENTS_VIEW_LS_KEY)
    if (saved === 'cards' || saved === 'table') return saved
  } catch {
    /* ignore */
  }
  return 'table'
}

function readSavedSort(): { key: SortKey; dir: SortDir } {
  try {
    const raw = localStorage.getItem(SORT_LS_KEY)
    if (raw) {
      const { key, dir } = JSON.parse(raw)
      if (VALID_SORT_KEYS.includes(key) && VALID_SORT_DIRS.includes(dir)) return { key, dir }
    }
  } catch {
    /* ignore */
  }
  return { key: 'issueDate', dir: 'desc' }
}

const PRESET_CHOICES: { value: PresetKey; label: string }[] = [
  { value: 'essential', label: 'Essential' },
  { value: 'algorithms', label: 'Algorithms' },
  { value: 'full', label: 'Full' },
]
/** The columns of each preset: the live table's three, in the table's own order. */
const TABLE_PRESETS: Record<PresetKey, ColumnId[]> = {
  essential: ['title', 'assignee', 'priorityDate', 'issueDate', 'impact'],
  algorithms: [
    'title',
    'assignee',
    'issueDate',
    'pqcAlgorithms',
    'classicalAlgorithms',
    'quantumRelevance',
    'threatModel',
    'applicationDomain',
  ],
  full: [
    'title',
    'assignee',
    'pqcAlgorithms',
    'classicalAlgorithms',
    'quantumRelevance',
    'threatModel',
    'applicationDomain',
    'agility',
    'impact',
    'issueDate',
    'priorityDate',
    'quantumTechnology',
    'impactScore',
    'inventors',
  ],
}

function readSavedPreset(): PresetKey {
  try {
    const raw = localStorage.getItem(COLUMNS_LS_KEY)
    if (raw === 'essential' || raw === 'algorithms' || raw === 'full') return raw
  } catch {
    /* ignore */
  }
  return 'essential'
}

function exportPatentRows(patents: PatentItem[]) {
  logPatentExport(patents.length)
  downloadCsv(generateCsv(patents, PATENTS_CSV_COLUMNS), csvFilename('pqc-patents'))
}

const RELEVANCE_LABELS: Record<string, string> = {
  core_invention: 'Core invention',
  dependent_claim_only: 'Dependent claim',
  background_only: 'Background only',
  none: 'None',
}

const dateCell = (d: string) => (d ? formatDate(d, 'day', { relative: false }) : '')

/** Every table column of the Patents list, by id; a preset picks which ones show. */
const TABLE_COLUMNS: Record<ColumnId, DataColumn<PatentItem>> = {
  num: { key: 'num', header: COLUMN_LABELS.num, render: (p) => p.patentNumber },
  title: {
    key: 'title',
    header: COLUMN_LABELS.title,
    phone: 'title',
    sortable: true,
    className: 'min-w-[240px]',
    render: (p) => (
      <span className="flex flex-col items-start gap-0.5">
        <span className="type-body font-semibold break-words">{p.title}</span>
        <code className="type-code text-muted-foreground">{p.patentNumber}</code>
        {mapsToFips(p) && <Chip family="category" word="FIPS 203/4/5" />}
      </span>
    ),
    phoneText: (p) => p.title,
  },
  assignee: {
    key: 'assignee',
    header: COLUMN_LABELS.assignee,
    phone: 'meta',
    className: 'min-w-[150px]',
  },
  agility: {
    key: 'cryptoAgilityMode',
    header: COLUMN_LABELS.agility,
    render: (p) => AGILITY_LABELS[p.cryptoAgilityMode],
  },
  impact: {
    key: 'impactScore',
    header: COLUMN_LABELS.impact,
    phone: 'status',
    sortable: true,
    numeric: true,
    render: (p) => <Chip family="severity" word={p.impactLevel} />,
  },
  issueDate: {
    key: 'issueDate',
    header: COLUMN_LABELS.issueDate,
    phone: 'meta',
    sortable: true,
    render: (p) => (
      <span className="flex flex-col items-start gap-0.5">
        {dateCell(p.issueDate)}
        {p.publicationKind === 'published_application' && (
          <Chip family="category" word="Application" />
        )}
      </span>
    ),
    phoneText: (p) => dateCell(p.issueDate),
  },
  priorityDate: {
    key: 'priorityDate',
    header: COLUMN_LABELS.priorityDate,
    sortable: true,
    render: (p) => dateCell(p.priorityDate),
  },
  pqcAlgorithms: {
    key: 'pqcAlgorithms',
    header: COLUMN_LABELS.pqcAlgorithms,
    className: 'min-w-[130px]',
    render: (p) => p.pqcAlgorithms.join(', '),
  },
  classicalAlgorithms: {
    key: 'classicalAlgorithms',
    header: COLUMN_LABELS.classicalAlgorithms,
    className: 'min-w-[130px]',
    render: (p) => p.classicalAlgorithms.join(', '),
  },
  quantumRelevance: {
    key: 'quantumRelevance',
    header: COLUMN_LABELS.quantumRelevance,

    render: (p) => RELEVANCE_LABELS[p.quantumRelevance] ?? p.quantumRelevance,
  },
  threatModel: {
    key: 'threatModel',
    header: COLUMN_LABELS.threatModel,
    render: (p) => p.threatModel.join(', '),
  },
  applicationDomain: {
    key: 'applicationDomain',
    header: COLUMN_LABELS.applicationDomain,
    render: (p) => p.applicationDomain.join(', '),
  },
  quantumTechnology: {
    key: 'quantumTechnology',
    header: COLUMN_LABELS.quantumTechnology,
    render: (p) => p.quantumTechnology.join(', '),
  },
  impactScore: {
    key: 'impactScoreValue',
    header: COLUMN_LABELS.impactScore,
    numeric: true,
    render: (p) => String(p.impactScore),
  },
  inventors: { key: 'inventors', header: COLUMN_LABELS.inventors },
}

const SORT_CHOICES: { id: string; label: string; key: SortKey; dir: SortDir }[] = [
  {
    id: 'issueDate:desc',
    label: 'Granted or published, newest first',
    key: 'issueDate',
    dir: 'desc',
  },
  {
    id: 'issueDate:asc',
    label: 'Granted or published, oldest first',
    key: 'issueDate',
    dir: 'asc',
  },
  {
    id: 'priorityDate:desc',
    label: 'Priority date, newest first',
    key: 'priorityDate',
    dir: 'desc',
  },
  { id: 'priorityDate:asc', label: 'Priority date, oldest first', key: 'priorityDate', dir: 'asc' },
  { id: 'impactScore:desc', label: 'Impact, highest first', key: 'impactScore', dir: 'desc' },
  { id: 'impactScore:asc', label: 'Impact, lowest first', key: 'impactScore', dir: 'asc' },
  { id: 'title:asc', label: 'Title A–Z', key: 'title', dir: 'asc' },
  { id: 'title:desc', label: 'Title Z–A', key: 'title', dir: 'desc' },
]

/** The patents file, as the Data source line at the bottom of the page (Info goes to it). */
const PATENTS_DATA_SOURCE = patentsMetadata
  ? { name: patentsMetadata.filename, updated: patentsMetadata.lastUpdate }
  : undefined

export function PatentsViewRedesign({
  simEmbed = false,
}: {
  /** Rendered inside the simulation: no page header; filters come from the
   *  embed's local params (see EmbedSearchParamsProvider). */
  simEmbed?: boolean
} = {}) {
  const phoneGutter = usePhoneGutter(simEmbed)
  const isPhone = useIsMobileShell()
  const forYou = usePersonaForYou('/patents')
  const [rawParams, setParams] = useEmbedSearchParams()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  // ?year= is the page's facet; older ?filingYear= links read as the same filter.
  const params = useMemo(() => {
    const p = new URLSearchParams(rawParams)
    if (p.get('year') && !p.get('filingYear')) p.set('filingYear', p.get('year')!)
    return p
  }, [rawParams])
  const activeTab = resolvePatentTab(params, [...PATENT_FILTER_PARAMS, 'year'])
  // ?open=PAT:<number> (older ?patent=<number> reads as the same record)
  const selectedPatent = numberOfTag(rawParams.get('open')) ?? rawParams.get('patent')
  const SEARCH_QUERY_PARAM = 'sq'
  const view: 'cards' | 'table' = readSavedPatentView(rawParams)
  const [preset, setPreset] = useState<PresetKey>(readSavedPreset)

  const [savedPqcOnly, setPqcOnly] = useState<boolean>(
    () => readScopeParam(rawParams) ?? readPqcOnly()
  )
  const pqcOnly = readScopeParam(rawParams) ?? savedPqcOnly

  const update = useCallback(
    (fn: (next: URLSearchParams) => void, opts?: { replace?: boolean }) => {
      const next = new URLSearchParams(rawParams)
      fn(next)
      setParams(next, { replace: opts?.replace ?? false })
    },
    [rawParams, setParams]
  )

  const handlePqcOnlyChange = useCallback(
    (value: boolean) => {
      setPqcOnly(value)
      try {
        localStorage.setItem(PQC_ONLY_LS_KEY, String(value))
      } catch {
        /* ignore */
      }
      update((n) => n.set(SCOPE_PARAM, value ? 'pqc' : 'all'), { replace: true })
    },
    [update]
  )

  const quantumSafeOutsideScope = useMemo(
    () => patentsData.filter((p) => !isPqcPatent(p) && p.quantumSafeBasis !== '').length,
    []
  )
  const displayPatents = useMemo(
    () => (pqcOnly ? patentsData.filter(isPqcPatent) : patentsData),
    [pqcOnly]
  )
  const inCorpusIds = useMemo(() => new Set(patentsData.map((p) => p.patentNumber)), [])

  const sortKey = useMemo<SortKey>(() => {
    const s = rawParams.get('sort') as SortKey | null
    if (s && VALID_SORT_KEYS.includes(s)) return s
    if (!localStorage.getItem(SORT_LS_KEY) && selectedPersona === 'executive') return 'impactScore'
    return readSavedSort().key
  }, [rawParams, selectedPersona])
  const sortDir = useMemo<SortDir>(() => {
    const d = rawParams.get('dir') as SortDir | null
    if (d && VALID_SORT_DIRS.includes(d)) return d
    if (!localStorage.getItem(SORT_LS_KEY) && selectedPersona === 'executive') return 'desc'
    return readSavedSort().dir
  }, [rawParams, selectedPersona])

  const exploreResults = usePatentResults(displayPatents, params, sortKey, sortDir)
  const kpis = usePatentKpis(displayPatents)
  const recentlyAdded = useMemo(() => latestGrantsAndPublications(displayPatents), [displayPatents])
  const [searchResults, setSearchResults] = useState<PatentItem[]>([])
  const searchQuery = rawParams.get(SEARCH_QUERY_PARAM) ?? ''

  const setTab = useCallback(
    (tab: string) =>
      update((n) => {
        // The first tab has no key.
        if (tab === 'insights') n.delete('tab')
        else n.set('tab', tab)
        n.delete('open')
        n.delete('patent')
      }),
    [update]
  )

  const setSort = useCallback(
    (key: SortKey, dir: SortDir) => {
      try {
        localStorage.setItem(SORT_LS_KEY, JSON.stringify({ key, dir }))
      } catch {
        /* ignore */
      }
      update(
        (n) => {
          n.set('sort', key)
          n.set('dir', dir)
        },
        { replace: true }
      )
    },
    [update]
  )
  const handleSort = useCallback(
    (key: string) => {
      const k = key as SortKey
      setSort(k, sortKey === k ? (sortDir === 'asc' ? 'desc' : 'asc') : 'desc')
    },
    [sortKey, sortDir, setSort]
  )

  const setOpen = useCallback(
    (tag: string | null, opts?: { replace?: boolean }) =>
      update(
        (n) => {
          n.delete('patent')
          if (tag) n.set('open', tag)
          else n.delete('open')
        },
        { replace: opts?.replace ?? !tag }
      ),
    [update]
  )

  const handleSearchSelect = useCallback(
    (id: string) =>
      update((n) => {
        n.set('tab', 'search')
        n.delete('patent')
        n.set('open', tagOfNumber(id))
      }),
    [update]
  )

  const handleSearchQueryChange = useCallback(
    (q: string) => {
      const value = q.trim()
      if ((rawParams.get(SEARCH_QUERY_PARAM) ?? '') === value) return
      update(
        (n) => {
          if (value) n.set(SEARCH_QUERY_PARAM, value)
          else n.delete(SEARCH_QUERY_PARAM)
        },
        { replace: true }
      )
    },
    [rawParams, update]
  )

  const [deepLinkNotice, setDeepLinkNotice] = useState<{
    kind: 'widened' | 'not-found'
    message: string
    /** Scope param value before widening (null = absent), restored by Undo. */
    priorScopeParam?: string | null
  } | null>(null)
  const handledPatentRef = useRef<string | null>(null)

  // ?patent=<number> or ?open=PAT:<number>: find the patent, widen the PQC scope when it hides it,
  // and write the canonical ?open= tag.
  useEffect(() => {
    if (!selectedPatent) {
      handledPatentRef.current = null
      return
    }
    if (handledPatentRef.current === selectedPatent) return
    handledPatentRef.current = selectedPatent
    const match = findPatentByNumber(selectedPatent)
    const next = new URLSearchParams(rawParams)
    next.delete('patent')
    if (!match) {
      setDeepLinkNotice({
        kind: 'not-found',
        message: `Patent ${selectedPatent} isn't in the catalog — it may have been retired or the link is mistyped.`,
      })
      next.delete('open')
      setParams(next, { replace: true })
      return
    }
    let changed = rawParams.has('patent')
    const canonical = patentTag(match)
    if (next.get('open') !== canonical) {
      next.set('open', canonical)
      changed = true
    }
    if (!next.get('tab') && activeTab === 'explore') {
      next.set('tab', 'explore')
      changed = true
    }
    if (pqcOnly && !isPqcPatent(match)) {
      setDeepLinkNotice({
        kind: 'widened',
        message: `Showing all patents to include ${match.patentNumber}.`,
        priorScopeParam: rawParams.get(SCOPE_PARAM),
      })
      setPqcOnly(false)
      next.set(SCOPE_PARAM, 'all')
      changed = true
    }
    if (changed) setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPatent])

  const undoWiden = useCallback(() => {
    const prior = deepLinkNotice?.priorScopeParam
    setPqcOnly(true)
    update(
      (n) => {
        if (prior) n.set(SCOPE_PARAM, prior)
        else n.delete(SCOPE_PARAM)
        n.delete('open')
        n.delete('patent')
      },
      { replace: true }
    )
    setDeepLinkNotice(null)
  }, [deepLinkNotice, update])

  const applyDrill = useCallback(
    (filter: InsightsFilter) => {
      Object.entries(filter).forEach(([k, v]) => {
        if (v != null && v !== '') logPatentInsightsFilter(k, String(v))
      })
      update((n) => {
        Object.entries(filter).forEach(([k, v]) => {
          const key = k === 'filingYear' ? 'year' : k
          if (k === 'filingYear') n.delete('filingYear')
          if (v != null && v !== '') n.set(key, String(v))
          else n.delete(key)
        })
        n.set('tab', 'explore')
        n.delete('open')
        n.delete('patent')
      })
    },
    [update]
  )
  const handleFilterTag = useCallback(
    (param: string, value: string) => applyDrill({ [param]: value } as InsightsFilter),
    [applyDrill]
  )

  const clearFilters = useCallback(
    () =>
      update(
        (n) => {
          for (const k of [...PATENT_FILTER_PARAMS, 'year']) n.delete(k)
          n.delete('from')
        },
        { replace: true }
      ),
    [update]
  )
  const removeFilter = useCallback(
    (key: string) =>
      update(
        (n) => {
          n.delete(key)
          if (key === 'year') n.delete('filingYear')
        },
        { replace: true }
      ),
    [update]
  )
  // A facet value chosen or cleared in place: the tab stays Explore.
  const setFacet = useCallback(
    (param: string, value: string | null) =>
      update(
        (n) => {
          if (value) n.set(param, value)
          else n.delete(param)
          n.delete('open')
          n.delete('patent')
        },
        { replace: true }
      ),
    [update]
  )

  const exportPatents =
    activeTab === 'search'
      ? searchResults
      : activeTab === 'explore'
        ? exploreResults
        : displayPatents
  const handleExport = useCallback(() => {
    exportPatentRows(exportPatents)
  }, [exportPatents])

  const openPatent = useMemo(() => findPatentByNumber(selectedPatent), [selectedPatent])
  const openTag = openPatent ? patentTag(openPatent) : null
  const viewerResults = activeTab === 'search' ? searchResults : exploreResults
  const viewerIndex = openPatent
    ? viewerResults.findIndex((patent) => patent.patentNumber === openPatent.patentNumber)
    : -1
  const previousPatent = viewerIndex > 0 ? viewerResults.at(viewerIndex - 1) : undefined
  const nextPatent = viewerIndex >= 0 ? viewerResults.at(viewerIndex + 1) : undefined

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const details =
      '**Page:** PQC Patents — USPTO PQC & hybrid patent filings relevant to post-quantum migration.'
    setPageActions({
      title: 'PQC Patents',
      dataSource: PATENTS_DATA_SOURCE,
      onExport: handleExport,
      endorseUrl: buildEndorsementUrl({
        category: 'patent-endorsement',
        title: 'Endorse: PQC Patents',
        resourceType: 'Patents Page',
        resourceId: 'PQC Patents',
        resourceDetails: details,
        pageUrl: '/patents',
      }),
      endorseLabel: 'Patents Page',
      endorseResourceType: 'Patents',
      flagUrl: buildFlagUrl({
        category: 'patent-endorsement',
        title: 'Flag: PQC Patents',
        resourceType: 'Patents Page',
        resourceId: 'PQC Patents',
        resourceDetails: details,
        pageUrl: '/patents',
      }),
      flagLabel: 'Patents Page',
      flagResourceType: 'Patents',
    })
    return () => clearPageActions()
  }, [handleExport])

  const viewerExtra = useCallback(
    (rec: { id: string }) => {
      const p = findPatentByNumber(numberOfTag(rec.id))
      if (!p) return undefined
      return {
        sourceHref: `https://patents.google.com/patent/${p.patentNumber}/en`,
        detail: (
          <PatentDetail
            patent={p}
            inCorpusIds={inCorpusIds}
            onClose={() => setOpen(null)}
            onNavigate={(id) => setOpen(tagOfNumber(id), { replace: true })}
            onOpenCitation={(id) => setOpen(tagOfNumber(id))}
            onFilterTag={handleFilterTag}
          />
        ),
      }
    },
    [inCorpusIds, setOpen, handleFilterTag]
  )

  const explore = activeTab === 'explore'
  const insights = activeTab === 'insights'
  const years = Array.from(
    displayPatents.reduce(
      (m, p) =>
        p.filingYear ? m.set(String(p.filingYear), (m.get(String(p.filingYear)) ?? 0) + 1) : m,
      new Map<string, number>()
    )
  ).sort((a, b) => b[0].localeCompare(a[0]))
  // Every filter in force on Explore, as one removable pill each: the facet groups' words, then the rest.
  const facetTitle = new Map(PATENT_FACETS.map((f) => [f.param, f]))
  const activeFilters: ActiveFilter[] = [...PATENT_FILTER_PARAMS, 'year']
    .filter((k) => k !== 'search' && k !== 'filingYear' && params.get(k))
    .map((k) => {
      const def = facetTitle.get(k)
      const raw = params.get(k) ?? ''
      const displayValue =
        k === 'year' && raw === 'undated'
          ? 'Without filing year'
          : def?.label
            ? def.label(raw)
            : raw
      return {
        id: k,
        label: `${def ? def.title : labelFor(k)}: ${displayValue}`,
        onClear: () => removeFilter(k),
      }
    })
  const tabs: PageTab[] = patentsTabs.map((tab) =>
    tab.slug === 'explore'
      ? { ...tab, label: `${tab.label} (${exploreResults.length.toLocaleString('en-GB')})` }
      : tab
  )
  const tiles = [
    {
      id: 'scope',
      label: 'Patents in scope',
      value: kpis.inScope.toLocaleString('en-GB'),
      hint: 'click to clear filters',
      action: 'See the list ›',
      onSelect: () => {
        clearFilters()
        setTab('explore')
      },
    },
    {
      id: 'impact',
      label: 'High migration impact',
      value: kpis.highImpact.count.toLocaleString('en-GB'),
      hint: `${kpis.highImpact.pct}% of corpus`,
      action: 'See the list ›',
      onSelect: () => applyDrill({ impact: 'High' }),
    },
    {
      id: 'quantum',
      label: 'Core-invention quantum',
      value: kpis.coreQuantum.toLocaleString('en-GB'),
      hint: 'quantum is the invention',
      action: 'See the list ›',
      onSelect: () => applyDrill({ quantumRelevance: 'core_invention' }),
    },
    {
      id: 'fips',
      label: 'Map to FIPS 203/4/5',
      value: kpis.fipsMapped.toLocaleString('en-GB'),
      hint: 'standardized algorithms',
      action: 'See the list ›',
      onSelect: () => applyDrill({ fips: '1' }),
    },
  ]

  // ── Lens (D): the Patents records have a filing office; the other dimensions are not mapped ──
  const offices = facetValues(displayPatents, new URLSearchParams(), PATENT_FACETS[0])
  const lensBar = (
    <LensBar
      groupNotMapped
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        { dimension: 'Role', available: false, options: [], value: null },
        { dimension: 'Industry', available: false, options: [], value: null },
        {
          dimension: 'Geography',
          available: true,
          options: [],
          value: null,
          // The filing office of the publication: "Geography" here is where it was filed.
          control: (
            <FilterDropdown
              pill="Geography"
              items={offices.map((o) => ({ id: o.value, label: o.label }))}
              selectedId={params.get('region') ?? 'All'}
              onSelect={(id) => setFacet('region', id === 'All' ? null : id)}
              defaultLabel="All offices"
              ariaLabel="Geography (filing office)"
            />
          ),
        },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => {}}
    />
  )
  // The corpus choice applies to all three tabs: PQC and hybrid patents, or all cryptography.
  const corpusPill = (
    <FilterDropdown
      pill="Corpus"
      hideDefaultOption
      items={[
        { id: 'pqc', label: 'PQC & hybrid' },
        { id: 'all', label: 'All crypto' },
      ]}
      selectedId={pqcOnly ? 'pqc' : 'all'}
      onSelect={(id) => handlePqcOnlyChange(id === 'pqc')}
      defaultLabel="PQC & hybrid"
      ariaLabel="Corpus scope"
    />
  )
  const lens = (
    <>
      {lensBar}
      {corpusPill}
    </>
  )
  const patentSearch = {
    value: rawParams.get('search') ?? '',
    onChange: (q: string) =>
      update(
        (n) => {
          if (q) n.set('search', q)
          else n.delete('search')
        },
        { replace: true }
      ),
    label: 'Search patents',
    placeholder: 'Search patents (title, assignee, number)',
  }
  const yearFacets = years.map(([y, n]) => ({ slug: y, label: y, count: n }))
  // ── The ONE filter row (decision 114): the lens; on Explore also the years and the search ──
  const filterRow = (
    <FilterRow
      facetKey="year"
      allLabel="All years"
      lens={lens}
      maxVisible={5}
      facets={explore ? yearFacets : []}
      value={params.get('filingYear')}
      onFacetChange={(slug) => (slug ? applyDrill({ filingYear: slug }) : removeFilter('year'))}
      search={explore ? patentSearch : undefined}
    />
  )

  // ── The left column of Explore: every filter with its count (decision 59), live's "More filters" closed ──
  const facetGroups: FacetColumnGroup[] = PATENT_FACETS.map((def) => {
    const values = facetValues(displayPatents, params, def)
    const chosen = params.get(def.param)
    const group: FacetColumnGroup = {
      id: def.param,
      title: def.title,
      defaultOpen: !def.more,
      active: !!chosen,
    }
    // A long list (an assignee, an application domain) is a searchable menu; a short one is pills.
    if (values.length > 12) {
      group.children = (
        <FilterDropdown
          items={[
            { id: 'All', label: `All (${values.reduce((n, v) => n + v.count, 0)})` },
            ...values.map((v) => ({ id: v.value, label: `${v.label} (${v.count})` })),
          ]}
          selectedId={chosen ?? 'All'}
          onSelect={(id) => setFacet(def.param, id === 'All' ? null : id)}
          defaultLabel={`All ${def.title.toLowerCase()}`}
          ariaLabel={def.title}
          searchable
        />
      )
    } else {
      group.items = values.map((v) => ({
        id: v.value,
        label: v.label,
        count: v.count,
        pressed: chosen === v.value,
        onToggle: (on: boolean) => setFacet(def.param, on ? v.value : null),
      }))
    }
    return group
  }).filter((g) => (g.items?.length ?? 0) > 0 || g.children)
  // Live's "More filters": the groups past the first four sit in one closed group, so the column
  // shows four open groups and one heading instead of thirteen.
  const moreIds = new Set(PATENT_FACETS.filter((f) => f.more).map((f) => f.param))
  const moreGroups = facetGroups.filter((g) => moreIds.has(g.id))
  const columnGroups: FacetColumnGroup[] = [
    ...facetGroups.filter((g) => !moreIds.has(g.id)),
    ...(moreGroups.length > 0
      ? [
          {
            id: 'more-filters',
            title: `Other filters (${moreGroups.length})`,
            defaultOpen: false,
            active: moreGroups.some((g) => g.active),
            children: <FacetColumn groups={moreGroups} label="Other filters" />,
          },
        ]
      : []),
  ]
  const facetColumn = <FacetColumn groups={columnGroups} label="Filter the patents" />

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {lens}
          {explore && (
            <FilterRow
              facetKey="year"
              allLabel="All years"
              facets={yearFacets}
              value={params.get('filingYear')}
              onFacetChange={(slug) =>
                slug ? applyDrill({ filingYear: slug }) : removeFilter('year')
              }
            />
          )}
          {explore && facetColumn}
          {(insights || explore) && (
            <RoleButton emphasis="quiet" disabled={!exportPatents.length} onClick={handleExport}>
              Export matching patents
            </RoleButton>
          )}
        </>
      }
      activeFilterCount={explore ? activeFilters.length : 0}
      onClearAll={clearFilters}
    />
  )
  // Phone: one row, the Filters sheet and the search; everything else is in the sheet.
  const filters = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      {filtersSheet}
      {explore && (
        <div className="min-w-0 flex-1">
          <FilterRow
            facetKey="q"
            facets={[]}
            value={null}
            onFacetChange={() => {}}
            search={patentSearch}
          />
        </div>
      )}
    </div>
  ) : (
    filterRow
  )

  // ── The Explore list, in the heading's tools: sort, rows or table, and for the table its columns ──
  const exploreTools = (
    <>
      <SortControl
        value={`${sortKey}:${sortDir}`}
        onChange={(id) => {
          const c = SORT_CHOICES.find((o) => o.id === id)
          if (c) setSort(c.key, c.dir)
        }}
        options={SORT_CHOICES.map((o) => ({ id: o.id, label: o.label }))}
      />
      <ViewSwitch
        options={[
          { value: 'cards', label: 'Rows' },
          { value: 'table', label: 'Table' },
        ]}
        value={view}
        onChange={(v) => {
          try {
            localStorage.setItem(PATENTS_VIEW_LS_KEY, v)
          } catch {
            /* ignore */
          }
          update(
            (n) => {
              if (v === 'cards') n.set('view', 'cards')
              else n.delete('view')
            },
            { replace: true }
          )
        }}
      />
      {view === 'table' && !isPhone && (
        <ViewSwitch
          label="Columns"
          options={PRESET_CHOICES}
          value={preset}
          onChange={(p) => {
            setPreset(p)
            try {
              localStorage.setItem(COLUMNS_LS_KEY, p)
            } catch {
              /* ignore */
            }
          }}
        />
      )}
    </>
  )
  const exploreBlock =
    view === 'table' ? (
      <DataTable
        title="Explore"
        hideTitle={false}
        aside={exploreTools}
        columns={TABLE_PRESETS[preset].map((id) => TABLE_COLUMNS[id])}
        rows={exploreResults}
        getTag={patentTag}
        onOpen={setOpen}
        openTag={openTag}
        sort={{ key: sortKey, dir: sortDir }}
        onSort={handleSort}
        pageSize={25}
        rowAttrs={(p) => ({ 'data-deeplink-id': p.patentNumber })}
        emptyThing="patents"
        onClearFilters={activeFilters.length > 0 ? clearFilters : undefined}
      />
    ) : (
      <RecordList
        title="Explore"
        hideTitle={false}
        aside={exploreTools}
        rows={exploreResults}
        total={exploreResults.length}
        toRow={(p) => patentRichRow(p)}
        onOpen={setOpen}
        openTag={openTag}
        emptyThing="patents"
        onClearFilters={activeFilters.length > 0 ? clearFilters : undefined}
      />
    )

  // ── The header, and the notice band: not legal, IP or freedom-to-operate advice ──
  const header = simEmbed ? null : (
    <PageHeader
      title={patentsHeading.title}
      decision={PILOT_PATENTS.decision}
      takeaway={PILOT_PATENTS.takeaway}
      titleClassName="page-title"
      count={{ value: displayPatents.length, unit: pqcOnly ? 'PQC patents' : 'patents' }}
      forYou={forYou}
    />
  )
  const notice = simEmbed ? null : (
    <>
      <NoticeLine
        compact
        notA={patentsNoticeSubject}
        more={
          <div className="flex flex-col gap-2">
            <p>
              {pqcOnly
                ? `Showing patents that use post-quantum or hybrid cryptography.${
                    quantumSafeOutsideScope > 0
                      ? ` ${quantumSafeOutsideScope} more are quantum-safe without a PQC algorithm — AES-256 or SHA-2/3 strength, lattice homomorphic encryption, or quantum key distribution — and appear under “All crypto”.`
                      : ''
                  }`
                : 'Showing the full corpus, including classical-only patents.'}
            </p>
            <p>
              Chart and filters count the same displayed records by their sourced
              publication/application office. They do not count every family filing, assignee
              headquarters or grant status. EP identifies the European Patent Office; WO identifies
              a PCT international publication, not a country. Records without established
              bibliography remain Unassigned.
            </p>
            <p>
              Patent data sourced from USPTO (US-jurisdiction skew) with an ~18-month publication
              lag, so recent years appear lower than actual filing activity. For research and
              education — not legal, IP, or freedom-to-operate (FTO) advice.
            </p>
            {selectedPersona === 'curious' && (
              <PreviewBanner pageContext="Researcher, Architect, Developer" variant="suggestion" />
            )}
          </div>
        }
      />
      {deepLinkNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind={deepLinkNotice.kind}
            message={deepLinkNotice.message}
            onUndo={deepLinkNotice.kind === 'widened' ? undoWiden : undefined}
            onDismiss={() => setDeepLinkNotice(null)}
          />
        </div>
      )}
    </>
  )

  const glance =
    insights && !simEmbed ? (
      <StatTiles
        title="At a glance"
        hideTitle={false}
        aside={`from ${displayPatents.length.toLocaleString('en-GB')} patent records`}
        tiles={tiles}
      />
    ) : null

  // ── Insights: the other panels as closed sections after the two charts ──
  const insightsFilter = (filter: InsightsFilter) => applyDrill(filter)
  const sections: ShapeSection[] = []
  if (insights) {
    const relevant = migrationRelevantCount(displayPatents)
    if (relevant > 0)
      sections.push({
        id: 'migration-reading',
        title: 'What this means for your migration',
        count: relevant.toLocaleString('en-GB'),
        content: (
          <PatentsRoleLens
            patents={displayPatents}
            onSelectAssignee={(assignee) => applyDrill({ assignee })}
          />
        ),
      })
    if (recentlyAdded.length > 0)
      sections.push({
        id: 'latest-grants',
        title: 'Latest grants and publications',
        count: recentlyAdded.length.toLocaleString('en-GB'),
        content: (
          <RecordList
            title="Latest grants and publications"
            hideTitle
            description={`${recentlyAdded.length} in the last 90 days of the catalog · by date, not when added`}
            rows={recentlyAdded}
            total={recentlyAdded.length}
            toRow={(p) => patentRichRow(p)}
            onOpen={(tag) => setOpen(tag)}
            openTag={openTag}
            pageSize={5}
          />
        ),
      })
    sections.push({
      id: 'more-breakdowns',
      title: 'More breakdowns',
      count: 13,
      content: <PatentsMoreBreakdowns patents={displayPatents} onFilter={insightsFilter} />,
    })
  }

  const main = insights ? (
    <PatentsInsightsCharts
      patents={displayPatents}
      onFilter={insightsFilter}
      selectedYear={params.get('filingYear') ? Number(params.get('filingYear')) : null}
    />
  ) : explore ? (
    exploreBlock
  ) : (
    <PatentSearchPanel
      patents={displayPatents}
      recent={recentlyAdded}
      onSelectPatent={handleSearchSelect}
      onResults={setSearchResults}
      onExport={exportPatentRows}
      urlQuery={searchQuery}
      onQueryChange={handleSearchQueryChange}
    />
  )

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      header={header}
      notice={notice}
      learningFrame={
        simEmbed ? undefined : (
          <LearningFrame
            variant="light"
            establishes={PILOT_PATENTS.learningFrame.establishes}
            doesNot={PILOT_PATENTS.learningFrame.doesNot}
          />
        )
      }
      tabs={<PageTabBar tabs={tabs} value={activeTab} onChange={setTab} label="Patents views" />}
      filters={filters}
      activeFilters={explore ? { filters: activeFilters, onClearAll: clearFilters } : undefined}
      tiles={glance}
      facets={explore && !isPhone ? facetColumn : undefined}
      facetsLabel="Filter the patents"
      main={main}
      nextAction={
        simEmbed ? undefined : (
          <NextAction
            hubStep={PILOT_PATENTS.nextAction.hubStep}
            ownToolsStep={PILOT_PATENTS.nextAction.ownToolsStep}
          />
        )
      }
      sections={sections}
      viewer={
        <KnowledgeRecordViewer
          tag={openTag}
          onClose={() => setOpen(null)}
          onOpenRelated={(tag) => {
            if (tag.startsWith('PAT:')) setOpen(tag)
            else window.location.assign(`/go/${encodeURIComponent(tag)}`)
          }}
          extra={viewerExtra}
          navigation={
            viewerIndex >= 0 && viewerResults.length > 1
              ? {
                  noun: 'patent',
                  position: viewerIndex + 1,
                  total: viewerResults.length,
                  onPrevious: previousPatent
                    ? () => setOpen(patentTag(previousPatent), { replace: true })
                    : undefined,
                  onNext: nextPatent
                    ? () => setOpen(patentTag(nextPatent), { replace: true })
                    : undefined,
                }
              : undefined
          }
          feedbackCategory="patent-endorsement"
          pagePath="/patents"
        />
      }
    />
  )
}

export default PatentsViewRedesign

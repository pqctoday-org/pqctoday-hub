// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Patents page, composed from the UX grammar: header (A), the scope pills and four stat tiles
 * (block 4), a tab bar (C: Insights, Explore, Search; the first tab has no `?tab=`), and per tab:
 * charts and the assignees list, the Explore table (block 2) or list (block 1) with the year facet
 * and search (E), and the one record viewer (H). Filters, the open patent and the tab live in the
 * address (?tab, ?year, ?view, ?open); older ?patent= and ?filingYear= links keep working.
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
  isPqcPatent,
  PATENTS_CSV_COLUMNS,
  type SortKey,
  type SortDir,
} from '@/components/Patents/patentColumns'
import type { InsightsFilter, PatentItem } from '@/types/PatentTypes'
import { usePatentKpis } from './usePatentKpis'
import { PatentsInsightsRedesign } from './PatentsInsightsRedesign'
import { PatentsRoleLens } from '../PatentsRoleLens'
import {
  PQC_ONLY_LS_KEY,
  SCOPE_PARAM,
  findPatentByNumber,
  readPqcOnly,
  readScopeParam,
} from '@/data/patentsScope'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { MobilePatentsView } from '@/components/Mobile/screens/MobilePatentsView'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { resolvePatentTab } from '@/components/Patents/patentDeepLink'
import { AGILITY_LABELS } from '@/data/patentAgilityLabels'
import { formatDate, formatDateStamp } from '@/lib/format'
import { labelFor } from '@/data/recordTypes'
import {
  Chip,
  DataTable,
  FacetPill,
  FilterRow,
  KnowledgeRecordViewer,
  PageHeader,
  PageTabBar,
  RecordList,
  RoleButton,
  StatTiles,
  type DataColumn,
  type PageTab,
} from '@/components/grammar'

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
const SEARCH_QUERY_PARAM = 'sq'
const FILTER_PARAMS = [
  'search',
  'assignee',
  'inventor',
  'patentIds',
  'agility',
  'domain',
  'impact',
  'quantumTech',
  'quantumRelevance',
  'region',
  'protocol',
  'classicalAlgorithm',
  'hardwareComponent',
  'nistStatus',
  'pqc',
  'fips',
  'filingYear',
  'publication',
  'quantumSafeBasis',
  'threatModel',
  'standard',
  'migrationStrategy',
]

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

function exportPatentRows(patents: PatentItem[]) {
  logPatentExport(patents.length)
  downloadCsv(generateCsv(patents, PATENTS_CSV_COLUMNS), csvFilename('pqc-patents'))
}

/** The tag is `PAT:` and the bare number (the knowledge file has no `US` prefix). */
const tagOfNumber = (n: string) => `PAT:${n.replace(/^US/i, '')}`
const patentTag = (p: PatentItem) => tagOfNumber(p.patentNumber)
const numberOfTag = (tag: string | null) => (tag?.startsWith('PAT:') ? tag.slice(4) : null)

const RELEVANCE_LABELS: Record<string, string> = {
  core_invention: 'Core invention',
  dependent_claim_only: 'Dependent claim',
  background_only: 'Background only',
  none: 'None',
}

const COLUMNS: DataColumn<PatentItem>[] = [
  { key: 'title', header: 'Title', phone: 'title', sortable: true },
  { key: 'assignee', header: 'Assignee', phone: 'meta' },
  { key: 'patentNumber', header: 'Number', phone: 'meta' },
  {
    key: 'issueDate',
    header: 'Issued',
    sortable: true,
    render: (p) => (p.issueDate ? formatDate(p.issueDate, 'day', { relative: false }) : ''),
  },
  {
    key: 'priorityDate',
    header: 'Priority',
    sortable: true,
    render: (p) => (p.priorityDate ? formatDate(p.priorityDate, 'day', { relative: false }) : ''),
  },
  {
    key: 'impactScore',
    header: 'Impact',
    phone: 'status',
    sortable: true,
    numeric: true,
    render: (p) => <Chip family="severity" word={p.impactLevel} />,
  },
  {
    key: 'cryptoAgilityMode',
    header: 'Crypto agility',
    render: (p) => AGILITY_LABELS[p.cryptoAgilityMode],
  },
  {
    key: 'quantumRelevance',
    header: 'Quantum relevance',
    // eslint-disable-next-line security/detect-object-injection -- typed union key
    render: (p) => RELEVANCE_LABELS[p.quantumRelevance] ?? p.quantumRelevance,
  },
  { key: 'pqcAlgorithms', header: 'PQC algorithms', render: (p) => p.pqcAlgorithms.join(', ') },
]

export function PatentsViewRedesign({
  simEmbed = false,
}: {
  /** Rendered inside the simulation: no page header; filters come from the
   *  embed's local params (see EmbedSearchParamsProvider). */
  simEmbed?: boolean
} = {}) {
  const isMobileShell = useIsMobileShell() && !simEmbed
  const [rawParams, setParams] = useEmbedSearchParams()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  // ?year= is the page's facet; older ?filingYear= links read as the same filter.
  const params = useMemo(() => {
    const p = new URLSearchParams(rawParams)
    if (p.get('year') && !p.get('filingYear')) p.set('filingYear', p.get('year')!)
    return p
  }, [rawParams])
  const activeTab = resolvePatentTab(params, [...FILTER_PARAMS, 'year'])
  // ?open=PAT:<number> (older ?patent=<number> reads as the same record)
  const selectedPatent = numberOfTag(rawParams.get('open')) ?? rawParams.get('patent')
  const view: 'cards' | 'table' = rawParams.get('view') === 'cards' ? 'cards' : 'table'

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

  const handleSort = useCallback(
    (key: string) => {
      const k = key as SortKey
      const nextDir: SortDir = sortKey === k ? (sortDir === 'asc' ? 'desc' : 'asc') : 'desc'
      try {
        localStorage.setItem(SORT_LS_KEY, JSON.stringify({ key: k, dir: nextDir }))
      } catch {
        /* ignore */
      }
      update(
        (n) => {
          n.set('sort', k)
          n.set('dir', nextDir)
        },
        { replace: true }
      )
    },
    [sortKey, sortDir, update]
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
    if (isMobileShell) return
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
  }, [selectedPatent, isMobileShell])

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
          for (const k of [...FILTER_PARAMS, 'year']) n.delete(k)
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

  const dataSource = patentsMetadata
    ? `${displayPatents.length} patents · enriched ${formatDateStamp(patentsMetadata.lastUpdate)}`
    : `${displayPatents.length} patents`

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const details =
      '**Page:** PQC Patents — cryptographic patents relevant to post-quantum migration.'
    setPageActions({
      title: 'PQC Patents',
      dataSource,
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
  }, [dataSource, handleExport])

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

  if (isMobileShell) {
    return <MobilePatentsView />
  }

  const years = Array.from(
    displayPatents.reduce(
      (m, p) =>
        p.filingYear ? m.set(String(p.filingYear), (m.get(String(p.filingYear)) ?? 0) + 1) : m,
      new Map<string, number>()
    )
  ).sort((a, b) => a[0].localeCompare(b[0]))
  const activeFilters = [...FILTER_PARAMS, 'year'].filter(
    (k) => k !== 'search' && k !== 'filingYear' && params.get(k)
  )
  const tabs: PageTab[] = [
    { slug: 'insights', label: 'Insights' },
    { slug: 'explore', label: `Explore (${exploreResults.length.toLocaleString('en-GB')})` },
    { slug: 'search', label: 'Search' },
  ]
  const tiles = [
    {
      id: 'scope',
      label: 'Patents in scope',
      value: kpis.inScope.toLocaleString('en-GB'),
      onSelect: clearFilters,
    },
    {
      id: 'impact',
      label: 'High migration impact',
      value: kpis.highImpact.count.toLocaleString('en-GB'),
      hint: `${kpis.highImpact.pct}% of corpus`,
      onSelect: () => applyDrill({ impact: 'High' }),
    },
    {
      id: 'quantum',
      label: 'Core-invention quantum',
      value: kpis.coreQuantum.toLocaleString('en-GB'),
      onSelect: () => applyDrill({ quantumRelevance: 'core_invention' }),
    },
    {
      id: 'fips',
      label: 'Map to FIPS 203/4/5',
      value: kpis.fipsMapped.toLocaleString('en-GB'),
      onSelect: () => applyDrill({ fips: '1' }),
    },
  ]
  const toRow = (p: PatentItem) => ({
    tag: patentTag(p),
    title: p.title,
    meta: [
      p.assignee,
      p.issueDate ? formatDate(p.issueDate, 'day', { relative: false }) : p.patentNumber,
    ].filter(Boolean),
    chips: <Chip family="severity" word={p.impactLevel} />,
  })

  return (
    <div className="animate-fade-in flex flex-col gap-4 pb-24">
      {!simEmbed && (
        <PageHeader
          title="PQC Patents"
          summary="Cryptographic patents relevant to post-quantum migration, enriched across 25 technical dimensions. For research and education — not legal, IP, or freedom-to-operate (FTO) advice."
          count={{ value: displayPatents.length, unit: 'patents' }}
          titleClassName="page-title"
        />
      )}

      {!simEmbed && <PersonaPageNote route="/patents" />}

      {deepLinkNotice && (
        <DeepLinkNotice
          kind={deepLinkNotice.kind}
          message={deepLinkNotice.message}
          onUndo={deepLinkNotice.kind === 'widened' ? undoWiden : undefined}
          onDismiss={() => setDeepLinkNotice(null)}
        />
      )}

      <div role="group" aria-label="Corpus scope" className="flex flex-wrap items-center gap-2">
        <FacetPill
          label="PQC & hybrid"
          pressed={pqcOnly}
          onToggle={() => handlePqcOnlyChange(true)}
        />
        <FacetPill
          label="All crypto"
          pressed={!pqcOnly}
          onToggle={() => handlePqcOnlyChange(false)}
        />
        <span className="type-small text-muted-foreground">
          {pqcOnly
            ? `Showing patents that use post-quantum or hybrid cryptography.${
                quantumSafeOutsideScope > 0
                  ? ` ${quantumSafeOutsideScope} more are quantum-safe without a PQC algorithm — AES-256 or SHA-2/3 strength, lattice homomorphic encryption, or quantum key distribution — and appear under “All crypto”.`
                  : ''
              }`
            : 'Showing the full corpus, including classical-only patents.'}
        </span>
      </div>

      <StatTiles title="Patents at a glance" tiles={tiles} />

      {selectedPersona === 'curious' && (
        <PreviewBanner pageContext="Researcher, Architect, Developer" variant="suggestion" />
      )}

      <PatentsRoleLens
        patents={displayPatents}
        onSelectAssignee={(assignee) => applyDrill({ assignee })}
      />

      <RecordList
        title="Latest grants and publications"
        rows={recentlyAdded.slice(0, 5)}
        total={recentlyAdded.length}
        toRow={toRow}
        onOpen={(tag) => setOpen(tag)}
        openTag={openTag}
        status={recentlyAdded.length === 0 ? 'ready' : undefined}
      />

      <PageTabBar tabs={tabs} value={activeTab} onChange={setTab} label="Patents views" />

      {activeTab === 'insights' && (
        <PatentsInsightsRedesign
          patents={displayPatents}
          onFilter={applyDrill}
          selectedYear={params.get('filingYear') ? Number(params.get('filingYear')) : null}
        />
      )}

      {activeTab === 'explore' && (
        <div className="flex flex-col gap-3">
          <FilterRow
            facetKey="year"
            facets={years.map(([y, n]) => ({ slug: y, label: y, count: n }))}
            value={params.get('filingYear')}
            onFacetChange={(slug) =>
              slug ? applyDrill({ filingYear: slug }) : removeFilter('year')
            }
            search={{
              value: rawParams.get('search') ?? '',
              onChange: (q) =>
                update(
                  (n) => {
                    if (q) n.set('search', q)
                    else n.delete('search')
                  },
                  { replace: true }
                ),
              label: 'Search patents',
            }}
            view={{
              value: view,
              onChange: (v) =>
                update(
                  (n) => {
                    if (v === 'cards') n.set('view', 'cards')
                    else n.delete('view')
                  },
                  { replace: true }
                ),
            }}
          />
          {activeFilters.length > 0 && (
            <div
              role="group"
              aria-label="Active filters"
              className="flex flex-wrap items-center gap-2"
            >
              {activeFilters.map((k) => (
                <FacetPill
                  key={k}
                  label={`${labelFor(k)}: ${params.get(k)}`}
                  pressed
                  onToggle={() => removeFilter(k)}
                />
              ))}
              <RoleButton emphasis="quiet" dense onClick={clearFilters}>
                Clear filters
              </RoleButton>
            </div>
          )}
          {view === 'table' ? (
            <DataTable
              title="Patents"
              hideTitle
              columns={COLUMNS}
              rows={exploreResults}
              getTag={patentTag}
              onOpen={setOpen}
              openTag={openTag}
              sort={{ key: sortKey, dir: sortDir }}
              onSort={handleSort}
              emptyThing="patents"
              onClearFilters={activeFilters.length > 0 ? clearFilters : undefined}
            />
          ) : (
            <RecordList
              title="Patents"
              hideTitle
              rows={exploreResults}
              total={exploreResults.length}
              toRow={toRow}
              onOpen={setOpen}
              openTag={openTag}
              emptyThing="patents"
              onClearFilters={activeFilters.length > 0 ? clearFilters : undefined}
            />
          )}
        </div>
      )}

      {activeTab === 'search' && (
        <PatentSearchPanel
          patents={displayPatents}
          onSelectPatent={handleSearchSelect}
          onResults={setSearchResults}
          onExport={exportPatentRows}
          urlQuery={searchQuery}
          onQueryChange={handleSearchQueryChange}
        />
      )}

      <KnowledgeRecordViewer
        tag={openTag}
        onClose={() => setOpen(null)}
        onOpenRelated={(tag) => {
          if (tag.startsWith('PAT:')) setOpen(tag)
          else window.location.assign(`/go/${encodeURIComponent(tag)}`)
        }}
        extra={viewerExtra}
        feedbackCategory="patent-endorsement"
        pagePath="/patents"
      />
    </div>
  )
}

export default PatentsViewRedesign

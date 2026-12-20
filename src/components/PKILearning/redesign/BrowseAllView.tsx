// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import {
  CardGrid,
  Chip,
  FacetColumn,
  FilterRow,
  ListPage,
  RecordList,
  SortControl,
  StatTiles,
  ViewSwitch,
  type ActiveFilter,
  type FacetColumnGroup,
  type GridCard,
} from '@/components/grammar'
import { FirstVisitPrompt } from '@/components/Journey/FirstVisitPrompt'
import { NICE_COMPETENCY_AREAS } from '@/data/niceFramework'
import { STAGES } from '@/services/journey/lessons'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { NO_LEARN_FRAME, type LearnFrame } from './learnFrame'
import type { PersonaId } from '@/data/learningPersonas'
import { useModuleStore } from '@/store/useModuleStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { WorkshopSearchMatches } from '@/components/ui/WorkshopSearchMatches'
import { useModuleTopicKeywords } from '@/hooks/useModuleTopicKeywords'
import { lessonHasFacets, parseFacets } from '@/data/learnFacets'
import { NiceView } from '../NiceView'
import { ResearcherTaxonomyFilter, type TaxonomySelection } from '../ResearcherTaxonomyFilter'
import { modulesByAlgorithm, modulesByStandard } from '../moduleEnrichment'
import { MODULE_TRACKS, MODULE_TO_TRACK } from '../moduleData'
import {
  BROWSE_ALL,
  BROWSE_SORT_ITEMS,
  NICE_AFFINITY_PERSONAS,
  TOTAL_MODULE_COUNT,
  filterAndSortModules,
  resolveBrowseTrack,
  type BrowseSortMode,
} from './learnRedesign.helpers'
import { LearnStartResumeBar } from './LearnStartResumeBar'
import { moduleRichRow, moduleStatusChip } from '../moduleRowParts'

/**
 * "All modules": the whole catalogue as module rows, narrowed by the page's lens (proficiency, NICE
 * area), the track chips, the search words, a status tile and the saved ones. Cards show the same
 * modules with their progress bars. The power-user axes (the workforce lens, algorithm and standard
 * for a researcher or certification engineer) sit behind Advanced. The workforce (NICE) lens is
 * auto-surfaced in the main bar for the Executive, GRC and Researcher roles (Decision 1).
 */
/** Router state a module opened from this catalogue carries, so the module's Back returns here. */
const ALL_MODULES_ORIGIN = { journeyOrigin: 'all-modules' } as const

type Status = 'All' | 'not-started' | 'in-progress' | 'completed'

export const BrowseAllView = ({
  frame = NO_LEARN_FRAME,
  personaId,
  initialNiceMode = false,
  initialTrack,
  isVisible,
}: {
  /** The header, tab bar and lens the Learn page draws on every tab. */
  frame?: LearnFrame
  personaId: PersonaId | null
  /** Land directly on the workforce (NICE) lens — used by the ?view=nice redirect. */
  initialNiceMode?: boolean
  /** Preset the track filter (from the ?track= deep link). Ignored if unknown. */
  initialTrack?: string
  /** The page's lens: whether a module passes the proficiency and NICE area the reader chose. */
  isVisible?: (moduleId: string) => boolean
}) => {
  const navigate = useNavigate()
  const isEmbedded = useIsEmbedded()
  const modules = useModuleStore((s) => s.modules)
  const myLearnModules = useBookmarkStore((s) => s.myLearnModules)

  const [params, setParams] = useSearchParams()
  const facets = useMemo(() => parseFacets(params), [params])
  const clearFacet = (key: 'stage' | 'area') =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete(key)
        return next
      },
      { replace: true }
    )
  const {
    text: search,
    update: setSearch,
    reset: resetSearch,
  } = useUrlBackedText(params.get('q') ?? '', (next) => {
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev)
        if (next) updated.set('q', next)
        else updated.delete('q')
        return updated
      },
      { replace: true }
    )
  })
  // Curated per-module topic keywords (e.g. "Purdue model" for IoT & OT), loaded lazily on the
  // first search; until they arrive, title + description still match.
  const hasSearch = search.trim().length > 0
  const topicKeywords = useModuleTopicKeywords(hasSearch)
  const [status, setStatus] = useState<Status>('All')
  const [sort, setSort] = useState<BrowseSortMode>('default')
  const [track, setTrack] = useState(() => resolveBrowseTrack(initialTrack))
  const [savedOnly, setSavedOnly] = useState(false)
  const [view, setViewState] = useState<'rows' | 'cards'>(() => {
    try {
      return localStorage.getItem('pqc-dir-view:learn') === 'cards' ? 'cards' : 'rows'
    } catch {
      return 'rows'
    }
  })
  const setView = (next: 'rows' | 'cards') => {
    setViewState(next)
    try {
      localStorage.setItem('pqc-dir-view:learn', next)
    } catch {
      // ignore blocked storage
    }
  }
  const [niceMode, setNiceMode] = useState(initialNiceMode)
  const [taxonomy, setTaxonomy] = useState<TaxonomySelection>({ algorithm: null, standard: null })

  const niceAffinity = personaId != null && NICE_AFFINITY_PERSONAS.has(personaId)
  // The browse-by-algorithm / standard taxonomy serves both roles that read
  // modules against a specification: researcher and cert-engineer.
  const showTaxonomyFilter = personaId === 'researcher' || personaId === 'cert-engineer'

  const taxonomyIds = useMemo<Set<string> | null>(() => {
    if (taxonomy.algorithm) return new Set(modulesByAlgorithm(taxonomy.algorithm))
    if (taxonomy.standard) return new Set(modulesByStandard(taxonomy.standard))
    return null
  }, [taxonomy])

  const savedSet = useMemo(() => new Set(myLearnModules), [myLearnModules])

  const matches = useMemo(
    () =>
      filterAndSortModules({
        tracks: MODULE_TRACKS,
        search,
        topicKeywords,
        track,
        status,
        sort,
        savedOnly,
        savedIds: savedSet,
        progress: modules,
        extraFilter: (id) =>
          (!isVisible || isVisible(id)) &&
          (!taxonomyIds || taxonomyIds.has(id)) &&
          lessonHasFacets(id, facets),
      }),
    [
      search,
      status,
      sort,
      track,
      savedOnly,
      savedSet,
      isVisible,
      taxonomyIds,
      modules,
      topicKeywords,
      facets,
    ]
  )
  const listed = useMemo(() => matches.flatMap((g) => g.modules), [matches])

  const clearFilters = () => {
    resetSearch('')
    if (!isEmbedded) {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          updated.delete('q')
          updated.delete('track')
          updated.delete('stage')
          updated.delete('area')
          updated.delete('prof')
          return updated
        },
        { replace: true }
      )
    }
    setTrack(BROWSE_ALL)
    setStatus('All')
    setSavedOnly(false)
    setTaxonomy({ algorithm: null, standard: null })
  }

  const statusOf = (id: string) => modules[id]?.status ?? 'not-started'
  const count = (s: Status) =>
    s === 'All'
      ? TOTAL_MODULE_COUNT
      : MODULE_TRACKS.flatMap((t) => t.modules).filter((m) => statusOf(m.id) === s).length
  const tile = (id: Status, label: string) => ({
    id,
    label,
    value: String(count(id)),
    action: 'See the list ›',
    pressed: status === id && id !== 'All',
    onSelect: () => setStatus(id),
  })

  const openModule = (id: string) => navigate(`/learn/${id}`, { state: ALL_MODULES_ORIGIN })

  const stageCounts = useMemo(() => {
    const out = new Map<number, number>()
    for (const m of LEARN_MODULES)
      if (m.stage !== undefined) out.set(m.stage, (out.get(m.stage) ?? 0) + 1)
    return out
  }, [])

  const trackFacets = MODULE_TRACKS.map((t) => ({
    slug: t.track,
    label: t.track,
    count: t.modules.length,
  }))

  const toggleSaved = useBookmarkStore((s) => s.toggleMyLearnModule)
  const rowParts = (id: string) =>
    moduleRichRow(id, {
      state: modules[id],
      saved: savedSet.has(id),
      onToggleSaved: toggleSaved,
      onOpenReviews: (id) => navigate(`/revisions?domain=module&entity=${encodeURIComponent(id)}`),
    })

  const cards: GridCard[] =
    view !== 'cards'
      ? []
      : listed.map((m) => {
          const parts = rowParts(m.id)
          return {
            id: m.id,
            tag: m.id,
            title: m.title,
            chips: (
              <>
                <Chip family="category" word={MODULE_TO_TRACK[m.id] ?? 'Module'} />
                {moduleStatusChip(statusOf(m.id))}
              </>
            ),
            body: (
              <div className="grid gap-2">
                <p>{m.description}</p>
                <p className="type-small">
                  {parts.progress?.map((bar) => `${bar.label} ${bar.pct}%`).join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-2">{parts.actions}</div>
              </div>
            ),
            action: {
              label: 'Open module',
              ariaLabel: `Open module: ${m.title}`,
              onClick: () => openModule(m.id),
            },
          }
        })

  const stageFacets = STAGES.map((st) => ({
    slug: String(st.stage),
    label: st.name,
    count: stageCounts.get(st.stage) ?? 0,
  }))
  const setFacet = (key: 'stage' | 'area', value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true }
    )

  const searchProps = { value: search, onChange: setSearch, label: 'Search modules' }

  // ── The left column: saved, track, status, then the power-user axes (opt-in, closed) ──
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      items: [
        {
          id: 'saved',
          label: 'Saved',
          count: myLearnModules.length,
          pressed: savedOnly,
          onToggle: setSavedOnly,
        },
      ],
    },
    {
      id: 'track',
      title: 'Track',
      items: [
        {
          id: BROWSE_ALL,
          label: 'All tracks',
          count: TOTAL_MODULE_COUNT,
          pressed: track === BROWSE_ALL,
          onToggle: () => setTrack(BROWSE_ALL),
        },
        ...trackFacets.map((t) => ({
          id: t.slug,
          label: t.label,
          count: t.count,
          pressed: track === t.slug,
          onToggle: (on: boolean) => setTrack(on ? t.slug : BROWSE_ALL),
        })),
      ],
    },
    {
      id: 'status',
      title: 'Status',
      items: (
        [
          ['All', 'All statuses'],
          ['not-started', 'Not started'],
          ['in-progress', 'In progress'],
          ['completed', 'Completed'],
        ] as [Status, string][]
      ).map(([id, label]) => ({
        id,
        label,
        count: count(id),
        pressed: status === id,
        onToggle: (on: boolean) => setStatus(on ? id : 'All'),
      })),
    },
    {
      id: 'workforce',
      title: 'Workforce lens',
      defaultOpen: false,
      active: niceMode,
      items: [
        {
          id: 'workforce-view',
          label: 'Workforce view',
          pressed: niceMode,
          onToggle: setNiceMode,
          title: niceAffinity ? 'Shown first for your role' : undefined,
        },
      ],
    },
    ...(showTaxonomyFilter
      ? [
          {
            id: 'taxonomy',
            title: 'Algorithm and standard',
            defaultOpen: false,
            active: !!(taxonomy.algorithm || taxonomy.standard),
            children: <ResearcherTaxonomyFilter selection={taxonomy} onChange={setTaxonomy} />,
          },
        ]
      : []),
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the modules" />

  const activeFilters: ActiveFilter[] = [
    ...(track !== BROWSE_ALL
      ? [{ id: 'track', label: `Track: ${track}`, onClear: () => setTrack(BROWSE_ALL) }]
      : []),
    ...(status !== 'All'
      ? [{ id: 'status', label: `Status: ${status}`, onClear: () => setStatus('All') }]
      : []),
    ...(savedOnly ? [{ id: 'saved', label: 'Saved', onClear: () => setSavedOnly(false) }] : []),
    ...(facets.area !== null
      ? [
          {
            id: 'area',
            label: `NICE area: ${NICE_COMPETENCY_AREAS[facets.area].title}`,
            onClear: () => clearFacet('area'),
          },
        ]
      : []),
    ...(taxonomy.algorithm || taxonomy.standard
      ? [
          {
            id: 'taxonomy',
            label: `${taxonomy.algorithm ? 'Algorithm' : 'Standard'}: ${taxonomy.algorithm ?? taxonomy.standard}`,
            onClear: () => setTaxonomy({ algorithm: null, standard: null }),
          },
        ]
      : []),
  ]

  // The one filter row: lens, stage pills, search. On a phone the Filters sheet and the search.
  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {frame.lensBar}
            <FilterRow
              facetKey="stage"
              label="Stage"
              allLabel="All"
              facets={stageFacets}
              value={facets.stage === null ? null : String(facets.stage)}
              onFacetChange={(slug) => setFacet('stage', slug)}
            />
            {facetColumn}
          </>
        }
        activeFilterCount={
          activeFilters.length + (facets.stage !== null ? 1 : 0) + frame.activeLens
        }
        onClearAll={() => {
          clearFilters()
          frame.clearLens()
        }}
      />
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={searchProps}
        />
      </div>
    </div>
  ) : (
    <FilterRow
      facetKey="stage"
      label="Stage"
      allLabel="All"
      lens={frame.lensBar}
      facets={stageFacets}
      value={facets.stage === null ? null : String(facets.stage)}
      onFacetChange={(slug) => setFacet('stage', slug)}
      search={searchProps}
    />
  )

  // Beside the list heading: how many show, the order, and how the list shows.
  const listAside = (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      <span role="status">
        Showing {listed.length} of {TOTAL_MODULE_COUNT}
      </span>
      <SortControl value={sort} onChange={setSort} options={BROWSE_SORT_ITEMS} />
      <ViewSwitch
        options={[
          { value: 'rows', label: 'Rows' },
          { value: 'cards', label: 'Cards' },
        ]}
        value={view}
        onChange={setView}
      />
    </span>
  )

  const main = (
    <>
      <LearnStartResumeBar personaId={personaId} hidden={hasSearch || isEmbedded} />
      {!isEmbedded && !niceMode && (
        <WorkshopSearchMatches groups={matches} search={search} track={track} />
      )}
      {niceMode ? (
        <NiceView navigate={(id: string) => navigate(id)} activePersonaId={personaId} />
      ) : view === 'cards' ? (
        <CardGrid
          title="Modules"
          aside={listAside}
          cards={cards}
          emptyThing="modules"
          onClearFilters={clearFilters}
        />
      ) : (
        <RecordList
          title="Modules"
          aside={listAside}
          rows={listed}
          groupBy={sort === 'default' ? (m) => MODULE_TO_TRACK[m.id] ?? 'Other modules' : undefined}
          emptyThing="modules"
          onClearFilters={clearFilters}
          toRow={(m) => ({
            tag: m.id,
            title: m.title,
            ...rowParts(m.id),
          })}
          onOpen={openModule}
        />
      )}
    </>
  )

  const completedCount = useMemo(
    () =>
      Object.entries(modules).filter(([id, m]) => MODULE_TO_TRACK[id] && m?.status === 'completed')
        .length,
    [modules]
  )

  return (
    <ListPage
      header={frame.header}
      notice={<FirstVisitPrompt />}
      tabs={frame.tabs}
      filters={filters}
      activeFilters={{
        filters: activeFilters,
        onClearAll: () => {
          clearFilters()
        },
      }}
      facets={frame.isPhone ? undefined : facetColumn}
      facetsLabel="Filter the modules"
      main={main}
      sections={[
        {
          id: 'detailed-progress',
          title: 'Detailed progress',
          summary: 'Completed, in-progress, and not-started breakdown across the catalogue',
          count: `${completedCount} / ${TOTAL_MODULE_COUNT} completed`,
          content: (
            <StatTiles
              title="At a glance"
              hideTitle
              tiles={[
                tile('All', 'modules'),
                tile('not-started', 'not started'),
                tile('in-progress', 'in progress'),
                tile('completed', 'completed'),
              ]}
            />
          ),
        },
      ]}
    />
  )
}

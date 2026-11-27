// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  CardGrid,
  Chip,
  FacetPill,
  FilterRow,
  RecordList,
  StatTiles,
  type GridCard,
} from '@/components/grammar'
import type { PersonaId } from '@/data/learningPersonas'
import { useModuleStore } from '@/store/useModuleStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useIsEmbedded } from '@/embed/EmbedProvider'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { WorkshopSearchMatches } from '@/components/ui/WorkshopSearchMatches'
import { useModuleTopicKeywords } from '@/hooks/useModuleTopicKeywords'
import { FacetChips } from '@/components/ui/FacetChips'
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
import { moduleMeta } from './learnPath'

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
  personaId,
  initialNiceMode = false,
  initialTrack,
  isVisible,
}: {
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
  const [view, setView] = useState<'cards' | 'table'>('table')
  const [advancedOpen, setAdvancedOpen] = useState(initialNiceMode)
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

  const trackFacets = MODULE_TRACKS.map((t) => ({
    slug: t.track,
    label: t.track,
    count: t.modules.length,
  }))

  const statusChip = (id: string) => {
    const st = statusOf(id)
    return st === 'completed' ? (
      <Chip family="category" word="Completed" />
    ) : st === 'in-progress' ? (
      <Chip family="category" word="In progress" />
    ) : undefined
  }

  // Beside the list heading: how many show, and the order.
  const listAside = (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      <span role="status">
        Showing {listed.length} of {TOTAL_MODULE_COUNT}
      </span>
      <FilterDropdown
        pill="Sort"
        items={BROWSE_SORT_ITEMS}
        selectedId={sort}
        onSelect={(id) => setSort(id as BrowseSortMode)}
        defaultLabel="Recommended"
      />
    </span>
  )

  const cards: GridCard[] = listed.map((m) => ({
    id: m.id,
    tag: m.id,
    title: m.title,
    chips: (
      <>
        <Chip family="category" word={MODULE_TO_TRACK[m.id] ?? 'Module'} />
        {statusChip(m.id)}
      </>
    ),
    body: m.description,
    action: {
      label: 'Open module',
      ariaLabel: `Open module: ${m.title}`,
      onClick: () => openModule(m.id),
    },
  }))

  return (
    <div className="flex flex-col gap-4">
      <FacetChips facets={facets} onClear={clearFacet} />

      <StatTiles
        title="At a glance"
        aside="your progress in the catalogue"
        tiles={[
          tile('All', 'modules'),
          tile('not-started', 'not started'),
          tile('in-progress', 'in progress'),
          tile('completed', 'completed'),
        ]}
      />

      <FilterRow
        facetKey="track"
        label="Track"
        allLabel="All tracks"
        facets={trackFacets}
        value={track === BROWSE_ALL ? null : track}
        onFacetChange={(slug) => setTrack(slug ?? BROWSE_ALL)}
        search={{ value: search, onChange: setSearch, label: 'Search modules' }}
        view={{ value: view, onChange: setView }}
        extra={
          <>
            <FacetPill
              label={`Saved (${myLearnModules.length})`}
              pressed={savedOnly}
              onToggle={setSavedOnly}
            />
            <FacetPill label="Advanced" pressed={advancedOpen} onToggle={setAdvancedOpen} />
          </>
        }
      />

      {advancedOpen && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-eyebrow">Workforce lens</span>
            <FacetPill
              label="Workforce view"
              pressed={niceMode}
              onToggle={setNiceMode}
              title={niceAffinity ? 'Shown first for your role' : undefined}
            />
          </div>
          {showTaxonomyFilter && (
            <ResearcherTaxonomyFilter selection={taxonomy} onChange={setTaxonomy} />
          )}
          <p className="type-small text-muted-foreground">
            These power-user filters are opt-in, so newcomers never meet the jargon on first paint.
          </p>
        </div>
      )}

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
          pageSize={TOTAL_MODULE_COUNT}
          emptyThing="modules"
          onClearFilters={clearFilters}
          toRow={(m) => ({
            tag: m.id,
            title: m.title,
            meta: [
              MODULE_TO_TRACK[m.id] ?? '',
              [...moduleMeta(m.id).slice(1), m.duration].join(' · '),
            ].filter(Boolean),
            before: <Chip family="category" word="Module" />,
            chips: statusChip(m.id),
          })}
          onOpen={openModule}
        />
      )}
    </div>
  )
}

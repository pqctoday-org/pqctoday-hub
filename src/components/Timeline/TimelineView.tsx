// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Timeline page on the LIST shape (decisions 113 to 118): header (eyebrow, count chip, For-you
 * line) · notice (deep-link notes) · ONE filter row (Geography and Role lens, Milestone / Phase
 * pills, search; on a phone the Filters sheet and the search) · At a glance tiles · the facet
 * column beside the Countries chart (or the eight phase lanes) and the newest-first list of rich
 * rows · closed sections (Compare, the executive deadline readout, "what is recorded for my
 * country", the calendar download) · the one record viewer. Filters live in the address:
 * `?region=`, `?country=`, `?q=`, `?kind=`, `?phase=`, `?deadlines=`, `?cat=`, `?sort=`, `?view=`
 * and `?open=`.
 */
import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router'
import {
  AlertTriangle,
  Bookmark,
  CalendarPlus,
  Check,
  Flag,
  Lightbulb,
  Link2,
  Stamp,
} from 'lucide-react'
import {
  timelineData,
  timelineMetadata,
  transformToGanttData,
  findTimelineEvent,
  resolveCountryParam,
  readGanttViewParams,
  GANTT_PHASE_TYPES,
} from '../../data/timelineData'
import { filterGanttView, eventsInView, type GanttViewFilter } from '@/data/timelineViewFilter'
import { laneInTimelineRegion } from '@/data/timelineRegionCountries'
import { applyTimelineScope, applyTierFilter } from '@/data/timelineScope'
import type { CountryData, GanttCountryData, TimelineEvent } from '../../types/timeline'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONA_TIMELINE_REGION, REGION_COUNTRY_MAP } from '../../data/personaConfig'
import { TimelineExecutiveDeadline } from './TimelineExecutiveDeadline'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { useTrustTierFilter, matchesTrustTierFilter } from '../common/TrustTierFilter'
import { CATEGORY_DEFAULT, useCategoryFilter } from './CategoryFilter'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { TIMELINE_CSV_COLUMNS } from '@/utils/csvExportConfigs'
import { useWorkflowPhaseTracker } from '@/hooks/useWorkflowPhaseTracker'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { eventsToIcs, downloadIcs } from '../../utils/timelineIcs'
import { WhenDoesThisReachMe } from './WhenDoesThisReachMe'
import { TimelineMilestoneComparison } from './TimelineMilestoneComparison'
import { periodLabel } from '@/utils/timelinePeriod'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { ChartBlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { JurisdictionFlags, JurisdictionLabel } from '@/components/common/JurisdictionFlags'
import { PILOT_TIMELINE } from '@/data/pilotGrammarCopy'
import { cn } from '@/lib/utils'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { TIMELINE_REGION_LABELS as REGION_LABELS } from './timelineRegions'
import { formatDate } from '@/lib/format'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { Button } from '@/components/ui/button'
import {
  Chip,
  FacetColumn,
  FilterRow,
  KnowledgeRecordViewer,
  LanesChart,
  LensBar,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  RoleButton,
  SortControl,
  StatTiles,
  ViewSwitch,
  useGrammarUrl,
  LearningFrame,
  NextAction,
  type ActiveFilter,
  type BlockStatus,
  type FacetColumnGroup,
  type LaneRow,
  type LensDimensionState,
  type ShapeSection,
  type StatTile,
} from '@/components/grammar'
import {
  countryRows,
  fractionalYear,
  laneRows,
  regionDetail,
  relativeYear,
  sortEvents,
  timelineTag,
  TIMELINE_SORT_LABELS,
  TIMELINE_SORTS,
  yearWindow,
  type TimelineSort,
} from './timelinePresenter'
import { timelineViewerExtra } from './timelineViewerExtra'
import { CommunityEvents } from './CommunityEvents'
import { EVENTS } from '@/data/eventsData'
import { PERSONAS } from '@/data/learningPersonas'
import { hasEmphasisPersonaData } from '@/data/emphasisPersonas'

export const TIMELINE_PERSONA_HINTS: Record<string, string> = {
  executive:
    'Start with reviewed deadlines, then open the cited source to determine whether its scope reaches your organization before making a procurement decision.',
  developer:
    'Use testing and migration records to find implementation guidance worth reading; a country phase is context, not proof that a library is production-ready.',
  architect:
    'Compare testing, proof-of-concept, and migration records, then inspect their sources before treating them as reusable architecture patterns.',
  researcher:
    'Toggle the region filter to compare recorded policy activity. Different publication coverage means the chart does not measure migration velocity.',
  ops: 'Use migration and deadline records as planning signals, then verify applicability and exact dates before changing fleet schedules.',
  curious:
    'Each row groups published records for one country or international body. Bars show stated phases and dates, not a readiness score.',
}

/** Per-block states a test or a storybook frame can hold (loading, empty, error); live data is always ready. */
export interface TimelineBlockStatus {
  glance?: BlockStatus
  regions?: BlockStatus
  countries?: BlockStatus
  events?: BlockStatus
}

export interface TimelineViewProps {
  blockStatus?: TimelineBlockStatus
}

/**
 * A STORED region preference ('global' is the persona store's default for
 * every new visitor) means "no region filter" on the timeline — the reader
 * never asked for anything narrower. Only an explicit `?region=global` (the
 * GLOBAL coverage tile) narrows the lanes to the international bodies.
 */
export function storedRegionDefault(region: string | null | undefined): string | null {
  return region && region !== 'global' ? region : null
}

const KIND_FACETS = [
  { slug: 'milestone', label: 'Milestone' },
  { slug: 'phase', label: 'Phase' },
]
/** The page's one facet key (handoff 3.2). `?etype=Phase|Milestone` still reads as the same facet. */
const KIND_KEY = 'kind'
/** `?country=` stays a filter on this page, so it is not rewritten to `?open=`. */
const KEEP_KEYS = ['country'] as const
const EVENT_NOT_FOUND = (key: string) =>
  `The timeline event "${key}" linked here was not found — it may have been retired or renamed.`
const GRAMMAR_OPEN = 'open'
const CHART_VIEWS = [
  { value: 'countries', label: 'Countries' },
  { value: 'phases', label: 'Phases' },
]
const CATEGORY_LABELS: Record<string, string> = {
  government: 'Government',
  standards: 'Standards and consortia',
}

/** Every record of the data set, once (the counts the tiles and the facets are read from). */
const ALL_EVENTS: TimelineEvent[] = (timelineData ?? []).flatMap((c) =>
  c.bodies.flatMap((b) => b.events)
)
const ALL_LANES: GanttCountryData[] = transformToGanttData(timelineData ?? [])
const COUNTRY_BY_NAME = new Map<string, CountryData>(
  (timelineData ?? []).map((c) => [c.countryName, c])
)
const YEARS = yearWindow(ALL_EVENTS)
const countryData = (name: string) => COUNTRY_BY_NAME.get(name)

/** The kind facet read from `?kind=` (or the older `?etype=`): 'Milestone', 'Phase' or 'All'. */
function readKind(sp: URLSearchParams): string {
  const raw = (sp.get(KIND_KEY) ?? sp.get('etype') ?? '').toLowerCase()
  return KIND_FACETS.find((f) => f.slug === raw)?.label ?? 'All'
}

/** The list's sort from `?sort=`: role relevance when a persona is active, else newest first. */
function readSort(sp: URLSearchParams, defaultSort: TimelineSort = 'newest'): TimelineSort {
  const raw = sp.get('sort')
  if (!raw) return defaultSort
  return (TIMELINE_SORTS as readonly string[]).includes(raw) ? (raw as TimelineSort) : defaultSort
}

/** The kind of an event, read per record: a lane can hold both kinds, so the group's type is not enough. */
const kindMatches = (e: TimelineEvent, etype: string) => etype === 'All' || e.type === etype
const eventsOfLane = (lane: GanttCountryData) => eventsInView([lane])

/** The Endorse and Flag addresses of one country's timeline. */
function countryFeedbackUrls(name: string): { endorse: string; flag: string } {
  const base = {
    category: 'timeline-endorsement' as const,
    resourceType: 'Timeline Country',
    resourceId: name,
    resourceDetails: `**Country:** ${name}`,
    pageUrl: `/timeline?country=${encodeURIComponent(name)}`,
  }
  return {
    endorse: buildEndorsementUrl({ ...base, title: `Endorse: ${name} timeline` }),
    flag: buildFlagUrl({ ...base, title: `Flag: ${name} timeline` }),
  }
}

const fmt = (n: number) => n.toLocaleString('en-GB')

/** The years pill of a row: the start year, or the range a phase runs (an open end shows "2030+"). */
const yearsWord = (e: TimelineEvent) =>
  e.openEnded
    ? `${e.startYear}+`
    : e.endYear > e.startYear
      ? `${e.startYear}–${e.endYear}`
      : String(e.startYear)

export const TimelineView = ({ blockStatus }: TimelineViewProps = {}) => {
  const phoneGutter = usePhoneGutter()
  const isPhone = useIsMobileShell()
  useWorkflowPhaseTracker('timeline')
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const storeSelectedRegion = usePersonaStore((s) => s.selectedRegion)
  const forYou = usePersonaForYou('/timeline')
  const myCountries = useBookmarkStore((s) => s.myTimelineCountries)
  const toggleMyCountry = useBookmarkStore((s) => s.toggleMyTimelineCountry)
  const showOnlyStored = useBookmarkStore((s) => s.showOnlyTimelineCountries)
  const setShowOnlyStored = useBookmarkStore((s) => s.setShowOnlyTimelineCountries)
  const showOnlyMy = showOnlyStored && myCountries.length > 0
  const [searchParams, setSearchParams] = useSearchParams()
  const grammar = useGrammarUrl(KIND_KEY, KEEP_KEYS)

  const tierFilter = useTrustTierFilter()
  const categoryFilter = useCategoryFilter()
  const categoryKey = categoryFilter.join('|')

  const knownCountries = useMemo(() => timelineData?.map((d) => d.countryName) ?? [], [])
  const industryOptions = useMemo(
    () => Array.from(new Set(ALL_EVENTS.flatMap((e) => e.industries ?? []).filter(Boolean))).sort(),
    []
  )
  const countryParam = searchParams.get('country')
  const countryFilter = resolveCountryParam(countryParam, knownCountries).resolved
  const industryParam = searchParams.get('industry')
  const industryFilter =
    industryParam && industryOptions.includes(industryParam) ? industryParam : 'All'
  const searchText = searchParams.get('q') ?? ''
  const kind = readKind(searchParams)
  const viewParams = readGanttViewParams(searchParams)
  const defaultSort: TimelineSort =
    selectedPersona && hasEmphasisPersonaData(ALL_EVENTS, selectedPersona)
      ? 'roleRelevance'
      : 'newest'
  const sort = readSort(searchParams, defaultSort)
  const chart = useMemo<'countries' | 'phases'>(() => {
    const v = searchParams.get('view')
    if (v === 'phases') return 'phases'
    if (v === 'countries') return 'countries'
    try {
      const saved = localStorage.getItem('pqc-dir-view:timeline')
      if (saved === 'phases' || saved === 'countries') return saved
    } catch {
      /* ignore */
    }
    return 'countries'
  }, [searchParams])

  // A milestone pick in the address opens the comparison section on arrival.
  // `?ev=<event_id>` opens the PQC events section at that edition (a search result's link).
  const eventParam = searchParams.get('ev')
  const [eventsOpen, setEventsOpen] = useState(() => Boolean(eventParam))
  useEffect(() => {
    if (eventParam) setEventsOpen(true)
  }, [eventParam])
  const [compareOpen, setCompareOpen] = useState(
    () =>
      searchParams.has('milestoneA') ||
      searchParams.has('milestoneB') ||
      window.location.hash === '#compare'
  )
  const [localStatus, setLocalStatus] = useState<TimelineBlockStatus | undefined>(blockStatus)
  const [copied, setCopied] = useState(false)

  // Region: ?region=, else All for a country link or ?prefs=off, else the stored or persona default.
  const regionFilter = useMemo(() => {
    const explicit = searchParams.get('region')
    if (explicit) return explicit
    if (countryParam || searchParams.get('prefs') === 'off') return 'All'
    const stored = storedRegionDefault(storeSelectedRegion)
    if (stored) return stored
    if (!storeSelectedRegion && selectedPersona)
      return storedRegionDefault(PERSONA_TIMELINE_REGION[selectedPersona]) ?? 'All'
    return 'All'
  }, [searchParams, countryParam, storeSelectedRegion, selectedPersona])

  const update = useCallback(
    (fn: (next: URLSearchParams) => void) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          fn(next)
          return next
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  // A ?country= value the page does not know falls back to All, with an inline notice.
  useEffect(() => {
    const { wasUnknown } = resolveCountryParam(countryParam, knownCountries)
    if (wasUnknown && countryParam)
      setNotice({
        kind: 'not-found',
        message: `Country "${countryParam}" not found — showing All.`,
      })
  }, [countryParam, knownCountries])

  const setRegion = useCallback(
    (region: string) =>
      update((next) => {
        next.delete('country')
        if (region === 'All') {
          next.delete('region')
          // Without the parameter a stored default would come back; say the reader chose All.
          if (storedRegionDefault(storeSelectedRegion) || selectedPersona) next.set('prefs', 'off')
        } else {
          next.set('region', region)
          next.delete('prefs')
        }
      }),
    [update, storeSelectedRegion, selectedPersona]
  )
  const setCountry = useCallback(
    (country: string | null) =>
      update((next) => {
        if (country && country !== 'All') next.set('country', country)
        else next.delete('country')
      }),
    [update]
  )
  const setIndustry = useCallback(
    (industry: string | null) =>
      update((next) => {
        if (industry && industry !== 'All') next.set('industry', industry)
        else next.delete('industry')
      }),
    [update]
  )
  const setSearch = useCallback(
    (q: string) =>
      update((next) => {
        if (q) next.set('q', q)
        else next.delete('q')
      }),
    [update]
  )
  const setKind = useCallback(
    (slug: string | null) =>
      update((next) => {
        next.delete('etype')
        if (slug) next.set(KIND_KEY, slug)
        else next.delete(KIND_KEY)
      }),
    [update]
  )
  const setPhase = useCallback(
    (phase: string | null) =>
      update((next) => {
        next.delete('phase')
        next.delete('deadlines')
        if (phase === 'Deadline') next.set('deadlines', '1')
        else if (phase) next.set('phase', phase)
      }),
    [update]
  )
  const setCategories = useCallback(
    (cats: string[]) =>
      update((next) => {
        next.delete('cat')
        for (const c of cats) next.append('cat', c)
      }),
    [update]
  )
  const setSort = useCallback(
    (s: TimelineSort) =>
      update((next) => {
        if (s === defaultSort) next.delete('sort')
        else next.set('sort', s)
      }),
    [update, defaultSort]
  )
  const setChart = useCallback(
    (v: string) => {
      try {
        localStorage.setItem('pqc-dir-view:timeline', v)
      } catch {
        /* ignore */
      }
      update((next) => {
        if (v === 'phases') next.set('view', 'phases')
        else next.delete('view')
      })
    },
    [update]
  )
  const setRoleNarrowing = useCallback(
    (on: boolean) =>
      update((next) => {
        if (on) next.delete('prefs')
        else next.set('prefs', 'off')
      }),
    [update]
  )

  const clearAllFilters = useCallback(
    () =>
      update((next) => {
        for (const k of [
          'region',
          'country',
          'industry',
          'q',
          'tier',
          'cat',
          KIND_KEY,
          'phase',
          'deadlines',
          'etype',
          'sort',
        ])
          next.delete(k)
        next.set('prefs', 'off')
      }),
    [update]
  )

  const ganttData = useMemo(() => {
    if (!timelineData || timelineData.length === 0) return []
    const byCategory = applyTimelineScope(timelineData, { categories: categoryFilter })
    const scoped = applyTierFilter(byCategory, tierFilter)
    return transformToGanttData(scoped)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tierFilter, categoryKey])

  // Semantic supplement: a hit whose title names a country keeps that country in view.
  const semantic = useSemanticSearch('timeline', searchText, { limit: 50 })
  const semanticTitlesLc = useMemo(
    () => (semantic.mode === 'semantic' ? semantic.hits.map((h) => h.id.toLowerCase()) : null),
    [semantic.mode, semantic.hits]
  )

  const baseFilter = useMemo<GanttViewFilter>(
    () => ({
      query: searchText,
      semanticHits: semanticTitlesLc,
      phase: viewParams.phase,
      etype: 'All',
      industry: industryFilter,
      onlyMyCountries: showOnlyMy,
      myCountries,
    }),
    [searchText, semanticTitlesLc, viewParams.phase, industryFilter, showOnlyMy, myCountries]
  )
  const viewData = useMemo(
    () =>
      filterGanttView(ganttData, { ...baseFilter, region: regionFilter, country: countryFilter }),
    [ganttData, baseFilter, regionFilter, countryFilter]
  )
  const etype = kind !== 'All' ? kind : viewParams.etype
  const events = useMemo(
    () => eventsInView(viewData).filter((e) => kindMatches(e, etype)),
    [viewData, etype]
  )
  const hasRoleTags = useMemo(
    () => hasEmphasisPersonaData(events, selectedPersona),
    [events, selectedPersona]
  )
  const effectiveSort: TimelineSort = sort === 'roleRelevance' && !hasRoleTags ? 'newest' : sort
  const sortedEvents = useMemo(
    () => sortEvents(events, effectiveSort, selectedPersona),
    [events, effectiveSort, selectedPersona]
  )

  // ?open= (or an older ?event=, rewritten to it): one tag, resolved against the unscoped data.
  // ?event= is rewritten to ?open= on arrival (the grammar hook), so the open value is the one to read.
  const openRaw = grammar.open
  const [notice, setNotice] = useState<{
    kind: 'widened' | 'not-found' | 'moved'
    message: string
    undo?: () => void
  } | null>(null)
  const handledOpenRef = useRef<string | null>(null)
  useEffect(() => {
    if (!openRaw || handledOpenRef.current === openRaw) return
    handledOpenRef.current = openRaw
    const key = openRaw.startsWith('TL:') ? openRaw.slice(3) : openRaw
    const event = findTimelineEvent(timelineData ?? [], key)
    if (!event) {
      setNotice({ kind: 'not-found', message: EVENT_NOT_FOUND(key) })
      update((next) => {
        next.delete('event')
        next.delete(GRAMMAR_OPEN)
      })
      return
    }
    const canonical = timelineTag(event)
    const reasons: string[] = []
    const lane = transformToGanttData(
      (timelineData ?? []).filter((c) => c.countryName === event.countryName)
    )
    const hiddenByCategory = !categoryFilter.includes(event.entityType)
    const hiddenByTier =
      tierFilter.length > 0 && !matchesTrustTierFilter(tierFilter, 'timeline', event.title)
    const hiddenByMine = showOnlyMy && !myCountries.includes(event.countryName)
    const hiddenByPlace =
      (countryFilter !== 'All' && countryFilter !== event.countryName) ||
      (countryFilter === 'All' && !laneInTimelineRegion(event.countryName, regionFilter))
    const hiddenBySearch =
      !!searchText && !eventsInView(filterGanttView(lane, { query: searchText })).includes(event)
    const hiddenByKind =
      (kind !== 'All' && kind !== event.type) ||
      (viewParams.phase !== 'All' && viewParams.phase !== event.phase)
    const hiddenByIndustry =
      industryFilter !== 'All' && !(event.industries ?? []).includes(industryFilter)
    if (hiddenByCategory) reasons.push('added its category')
    if (hiddenByTier) reasons.push('cleared the trust-tier filter')
    if (hiddenByMine) reasons.push('turned off "My countries only"')
    if (hiddenByPlace) reasons.push(`switched to ${event.countryName}`)
    if (hiddenBySearch) reasons.push('cleared the search')
    if (hiddenByKind) reasons.push('cleared the phase/type filter')
    if (hiddenByIndustry) reasons.push('cleared the industry filter')
    const before = new URLSearchParams(searchParams)
    if (reasons.length > 0) {
      update((next) => {
        if (hiddenByCategory) {
          next.delete('cat')
          for (const c of [...categoryFilter, event.entityType]) next.append('cat', c)
        }
        if (hiddenByTier) next.delete('tier')
        if (hiddenByPlace) {
          next.set('country', event.countryName)
          next.delete('region')
        }
        if (hiddenBySearch) next.delete('q')
        if (hiddenByKind) {
          next.delete(KIND_KEY)
          next.delete('etype')
          next.delete('phase')
          next.delete('deadlines')
        }
        if (hiddenByIndustry) next.delete('industry')
        next.delete('event')
        next.set('open', canonical)
      })
      if (hiddenByMine) setShowOnlyStored(false)
      setNotice({
        kind: 'widened',
        message: `"${event.title}" was hidden by your filters, so we ${reasons.join(', ')} to show it.`,
        undo: () => {
          handledOpenRef.current = null
          before.delete('open')
          setSearchParams(before, { replace: true })
          setNotice(null)
        },
      })
    } else if (canonical !== openRaw) {
      // The old ?event= key is dropped with the write: left in, it would rewrite ?open= back to the title.
      update((next) => {
        next.delete('event')
        next.set(GRAMMAR_OPEN, canonical)
      })
      if (eventTagKey(event) !== key)
        setNotice({
          kind: 'moved',
          message: `The record this link named was retired; "${event.title}" replaced it, so it is shown instead.`,
        })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per ?open value
  }, [openRaw])

  // The global top bar carries Export, Endorse and Flag for this page.
  const exportViewRef = useRef<TimelineEvent[]>([])
  exportViewRef.current = sortedEvents
  const handleExportCsv = useCallback(() => {
    if (exportViewRef.current.length === 0) return
    downloadCsv(
      generateCsv(exportViewRef.current, TIMELINE_CSV_COLUMNS),
      csvFilename('pqc-timeline')
    )
  }, [])
  const handleExportIcs = useCallback(() => {
    if (events.length === 0) return
    downloadIcs('pqc-timeline.ics', eventsToIcs(events))
  }, [events])

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const details =
      '**Page:** Global Migration Timeline — Compare PQC migration roadmaps across nations.'
    setPageActions({
      title: 'Global Migration Timeline',
      dataSource: timelineMetadata
        ? { name: timelineMetadata.filename, updated: timelineMetadata.lastUpdate }
        : undefined,
      dataSourceLoading: !timelineMetadata,
      onExport: () => handleExportCsv(),
      endorseUrl: buildEndorsementUrl({
        category: 'timeline-endorsement',
        title: 'Endorse: Global PQC Migration Timeline',
        resourceType: 'Timeline Page',
        resourceId: 'Global Migration Timeline',
        resourceDetails: details,
        pageUrl: '/timeline',
      }),
      endorseLabel: 'Timeline Page',
      endorseResourceType: 'Timeline',
      flagUrl: buildFlagUrl({
        category: 'timeline-endorsement',
        title: 'Flag: Global PQC Migration Timeline',
        resourceType: 'Timeline Page',
        resourceId: 'Global Migration Timeline',
        resourceDetails: details,
        pageUrl: '/timeline',
      }),
      flagLabel: 'Timeline Page',
      flagResourceType: 'Timeline',
    })
    return () => clearPageActions()
  }, [handleExportCsv])

  // Counts for the facets: each facet counts what it would show, with every other filter in place.
  const countWith = useCallback(
    (patch: Partial<GanttViewFilter> & { kindOf?: string }) => {
      const { kindOf, ...rest } = patch
      const wanted = kindOf ?? etype
      return eventsInView(
        filterGanttView(ganttData, {
          ...baseFilter,
          region: regionFilter,
          country: countryFilter,
          ...rest,
        })
      ).filter((e) => kindMatches(e, wanted)).length
    },
    [ganttData, baseFilter, regionFilter, countryFilter, etype]
  )
  const facetCounts = useMemo(() => {
    const regionCounts: Record<string, number> = {}
    for (const id of Object.keys(REGION_LABELS))
      regionCounts[id] = countWith({ region: id, country: 'All' })
    const countryCounts: Record<string, number> = {}
    for (const name of new Set(ALL_LANES.map((l) => l.country.countryName)))
      countryCounts[name] = countWith({ country: name })
    const phaseCounts: Record<string, number> = {}
    for (const p of GANTT_PHASE_TYPES) phaseCounts[p] = countWith({ phase: p })
    return {
      all: countWith({ region: 'All', country: 'All' }),
      regions: regionCounts,
      countries: countryCounts,
      phases: phaseCounts,
      Milestone: countWith({ kindOf: 'Milestone' }),
      Phase: countWith({ kindOf: 'Phase' }),
      deadlines: countWith({ phase: 'Deadline' }),
    }
  }, [countWith])

  const categoryCounts = useMemo(() => {
    const out: Record<string, number> = { government: 0, standards: 0, vendor: 0 }
    for (const e of ALL_EVENTS) out[e.entityType] = (out[e.entityType] ?? 0) + 1
    return out
  }, [])

  // The Countries chart (or the eight phase lanes), with the record tools on each row.
  const chartRows = useMemo<LaneRow[]>(() => {
    const rows =
      chart === 'phases'
        ? laneRows(events)
        : countryRows(
            viewData,
            (lane) => eventsOfLane(lane).filter((e) => kindMatches(e, etype)),
            countryData
          )
    return rows.map((row) => {
      if (chart === 'phases') return row
      const name = row.label
      const { endorse, flag } = countryFeedbackUrls(name)
      const mine = myCountries.includes(name)
      const bookmark = (
        <Button
          variant="ghost"
          aria-label={mine ? `Remove ${name} from My countries` : `Add ${name} to My countries`}
          aria-pressed={mine}
          onClick={() => toggleMyCountry(name)}
          className="h-6 min-h-6 w-6 min-w-6 p-0 max-md:min-h-touch max-md:min-w-touch"
        >
          <Bookmark
            size={14}
            aria-hidden="true"
            className={mine ? 'fill-primary text-primary' : 'text-muted-foreground'}
          />
        </Button>
      )
      return {
        ...row,
        icon: <JurisdictionFlags label={name} />,
        phoneActions: bookmark,
        actions: (
          <>
            {bookmark}
            <a
              href={endorse}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Endorse ${name} timeline`}
              className="inline-flex h-6 min-w-6 items-center justify-center rounded-md text-primary-legible hover:bg-muted max-md:h-touch max-md:min-w-touch"
            >
              <Stamp size={14} aria-hidden="true" />
            </a>
            <a
              href={flag}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Flag ${name} timeline`}
              className="inline-flex h-6 min-w-6 items-center justify-center rounded-md text-primary-legible hover:bg-muted max-md:h-touch max-md:min-w-touch"
            >
              <Flag size={14} aria-hidden="true" />
            </a>
          </>
        ),
      }
    })
  }, [chart, events, viewData, myCountries, toggleMyCountry, etype])

  const countryOptions = useMemo(() => {
    const all = Array.from(new Set(ganttData.map((r) => r.country.countryName))).sort()
    if (regionFilter === 'All') return all
    return all.filter((c) => laneInTimelineRegion(c, regionFilter))
  }, [ganttData, regionFilter])

  // The reader's own country: an explicit country, else the stored region's representative country.
  const readerCountry = useMemo<string | null>(() => {
    if (countryFilter !== 'All') return countryFilter
    return storeSelectedRegion ? (REGION_COUNTRY_MAP[storeSelectedRegion] ?? null) : null
  }, [countryFilter, storeSelectedRegion])

  // "At a glance": the four quick views, counted over the whole data set.
  const glanceTiles: StatTile[] = useMemo(() => {
    const milestones = ALL_EVENTS.filter((e) => e.type === 'Milestone').length
    const phases = ALL_EVENTS.length - milestones
    return [
      {
        id: 'events',
        label: 'events',
        value: fmt(ALL_EVENTS.length),
        action: 'See the list ›',
        onSelect: () => setKind(null),
        pressed: kind === 'All',
      },
      {
        id: 'milestones',
        label: 'milestones',
        value: fmt(milestones),
        action: 'Filter the list ›',
        onSelect: () => setKind('milestone'),
        pressed: kind === 'Milestone',
      },
      {
        id: 'phases',
        label: 'phases',
        value: fmt(phases),
        action: 'Filter the list ›',
        onSelect: () => setKind('phase'),
        pressed: kind === 'Phase',
      },
      {
        id: 'countries',
        label: 'countries and bodies',
        value: fmt(timelineData?.length ?? 0),
        action: 'See the list ›',
        onSelect: () =>
          document.getElementById('timeline-all-events')?.scrollIntoView?.({ block: 'start' }),
      },
    ]
  }, [kind, setKind])

  // The lens row: Geography (with the copy link of a chosen country), the reader's Role, and the dimensions with no data.
  const lensDimensions: LensDimensionState[] = [
    {
      dimension: 'Geography',
      available: true,
      options: countryOptions,
      value: countryFilter === 'All' ? null : countryFilter,
      control: (
        <>
          <FilterDropdown
            pill="Geography"
            items={[
              { id: 'All', label: 'All countries' },
              ...countryOptions.map((c) => ({
                id: c,
                label: c,
                icon: <JurisdictionFlags label={c} />,
              })),
            ]}
            selectedId={countryFilter === 'All' ? 'All' : countryFilter}
            onSelect={(id) => setCountry(id === 'All' ? null : id)}
            defaultLabel="Geography"
            ariaLabel="Geography"
            searchable
          />
          {countryFilter !== 'All' && (
            <Button
              variant="ghost"
              type="button"
              aria-label={copied ? 'Country timeline link copied' : 'Copy country timeline link'}
              onClick={() => {
                navigator.clipboard?.writeText(
                  `${window.location.origin}/timeline?country=${encodeURIComponent(countryFilter)}`
                )
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
              className="h-auto px-1.5 py-1 max-md:min-h-touch max-md:min-w-touch"
            >
              {copied ? (
                <Check size={14} className="text-accent" aria-hidden="true" />
              ) : (
                <Link2 size={14} aria-hidden="true" />
              )}
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? 'Link copied' : ''}
              </span>
            </Button>
          )}
          {countryFilter !== 'All' && (
            <>
              <a
                href={countryFeedbackUrls(countryFilter).endorse}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Endorse ${countryFilter} timeline`}
                className="inline-flex h-6 min-w-6 items-center justify-center rounded-md text-primary-legible hover:bg-muted max-md:h-touch max-md:min-w-touch"
              >
                <Stamp size={14} aria-hidden="true" />
              </a>
              <a
                href={countryFeedbackUrls(countryFilter).flag}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Flag ${countryFilter} timeline`}
                className="inline-flex h-6 min-w-6 items-center justify-center rounded-md text-primary-legible hover:bg-muted max-md:h-touch max-md:min-w-touch"
              >
                <Flag size={14} aria-hidden="true" />
              </a>
            </>
          )}
        </>
      ),
    },
    {
      dimension: 'Role',
      available: true,
      options: [],
      value: null,
      // The reader's chosen role is the preset; "All roles" clears its narrowing.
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
            selectedPersona && searchParams.get('prefs') !== 'off' ? selectedPersona : 'All'
          }
          onSelect={(id) => setRoleNarrowing(id !== 'All')}
          defaultLabel="All roles"
          ariaLabel="Role"
        />
      ),
    },
    {
      dimension: 'Industry',
      available: industryOptions.length > 0,
      options: industryOptions,
      value: industryFilter === 'All' ? null : industryFilter,
      control: (
        <FilterDropdown
          pill="Industry"
          items={[
            { id: 'All', label: 'All industries' },
            ...industryOptions.map((ind) => ({ id: ind, label: ind })),
          ]}
          selectedId={industryFilter}
          onSelect={(id) => setIndustry(id === 'All' ? null : id)}
          defaultLabel="Industry"
          ariaLabel="Industry"
          searchable
        />
      ),
    },
    { dimension: 'NICE area', available: false, options: [], value: null },
    { dimension: 'Proficiency', available: false, options: [], value: null },
  ]
  const lensBar = <LensBar dimensions={lensDimensions} onChange={() => {}} />

  // The ONE filter row (decision 114): the lens pills, the Milestone / Phase pills, the search.
  const kindFacets = KIND_FACETS.map((f) => ({
    ...f,
    count: facetCounts[f.label as 'Milestone' | 'Phase'],
  }))
  const kindValue = KIND_FACETS.find((f) => f.label === kind)?.slug ?? null
  const timelineSearch = { value: searchText, onChange: setSearch, label: 'Search timeline' }
  const filterRow = (
    <FilterRow
      facetKey={KIND_KEY}
      label="Kind"
      lens={lensBar}
      facets={kindFacets}
      value={kindValue}
      onFacetChange={setKind}
      search={timelineSearch}
    />
  )
  // The Filters sheet (phones) holds the lens, the kind pills and the facet groups.
  const sheetKindRow = (
    <FilterRow
      facetKey={KIND_KEY}
      label="Kind"
      facets={kindFacets}
      value={kindValue}
      onFacetChange={setKind}
    />
  )

  /** What a region holds: one visible line (size and migration records), the latest check as its hover note. */
  const regionDetailFor = (id: string) => {
    const d = regionDetail(id, ALL_LANES, countryData, eventsOfLane)
    const latest = d.latest ? formatDate(d.latest, 'day', { relative: false }) : null
    return {
      line: `${d.lanes} ${d.lanes === 1 ? 'country or body' : 'countries and bodies'} · ${d.migration} with migration records`,
      title: `${latest ? `Latest sources check ${latest}. ` : ''}${d.migration} of ${d.lanes} with Migration/Standardization records.`,
    }
  }

  // The facet column: quick views, region, category, country, phase and type, each with counts.
  const categoriesNarrowed = searchParams.has('cat')
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      items: [
        {
          id: 'all',
          label: 'All events',
          count: facetCounts.all,
          pressed:
            kind === 'All' &&
            viewParams.phase === 'All' &&
            !showOnlyMy &&
            !searchText &&
            countryFilter === 'All' &&
            regionFilter === 'All',
          onToggle: () => clearAllFilters(),
        },
        {
          id: 'deadlines',
          label: 'Deadlines',
          count: facetCounts.deadlines,
          pressed: viewParams.phase === 'Deadline',
          title: 'Only the deadline phases',
          onToggle: (on) => setPhase(on ? 'Deadline' : null),
        },
        {
          id: 'mine',
          label: 'My countries',
          count: myCountries.length,
          pressed: showOnlyMy,
          title: 'Only the countries you bookmarked',
          onToggle: (on) => setShowOnlyStored(on),
        },
      ],
    },
    {
      id: 'region',
      title: 'Region',
      items: [
        {
          id: 'All',
          label: 'All regions',
          count: facetCounts.all,
          pressed: regionFilter === 'All',
          onToggle: () => setRegion('All'),
        },
        ...Object.entries(REGION_LABELS).map(([id, label]) => ({
          id,
          label,
          count: facetCounts.regions[id] ?? 0,
          pressed: regionFilter === id,
          onToggle: (on: boolean) => setRegion(on ? id : 'All'),
          detail: regionDetailFor(id).line,
          title: regionDetailFor(id).title,
        })),
      ],
    },
    {
      id: 'category',
      title: 'Category',
      items: (['government', 'standards'] as const).map((c) => ({
        id: c,
        label: CATEGORY_LABELS[c] ?? c,
        count: categoryCounts[c] ?? 0,
        // The default scope (government and standards) is no choice: a pill is on only once the reader narrows.
        pressed: categoriesNarrowed && categoryFilter.includes(c),
        onToggle: (on: boolean) => {
          if (!categoriesNarrowed) return setCategories([c])
          const current = categoryFilter.filter((x) => x !== c)
          setCategories(on ? [...current, c] : current.length > 0 ? current : CATEGORY_DEFAULT)
        },
      })),
    },
    {
      id: 'country',
      title: 'Country',
      defaultOpen: false,
      active: countryFilter !== 'All',
      items: [
        {
          id: 'All',
          label: 'All countries',
          count: facetCounts.all,
          pressed: countryFilter === 'All',
          onToggle: () => setCountry(null),
        },
        ...countryOptions.map((name) => ({
          id: name,
          label: name,
          mark: <JurisdictionFlags label={name} />,
          count: facetCounts.countries[name] ?? 0,
          pressed: countryFilter === name,
          onToggle: (on: boolean) => setCountry(on ? name : null),
        })),
      ],
    },
    {
      id: 'phase',
      title: 'Phase',
      defaultOpen: false,
      active: viewParams.phase !== 'All',
      items: GANTT_PHASE_TYPES.map((p) => ({
        id: p,
        label: p,
        count: facetCounts.phases[p] ?? 0,
        pressed: viewParams.phase === p,
        onToggle: (on: boolean) => setPhase(on ? p : null),
      })),
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the timeline" />

  // Active filters, named in words, each cleared by a click.
  const activeChips: ActiveFilter[] = []
  if (regionFilter !== 'All')
    activeChips.push({
      id: 'region',
      label: `Region: ${REGION_LABELS[regionFilter] ?? regionFilter}`,
      onClear: () => setRegion('All'),
    })
  if (countryFilter !== 'All')
    activeChips.push({
      id: 'country',
      label: `Country: ${countryFilter}`,
      targetId: `timeline-toc-${countryFilter}`,
      onClear: () => setCountry(null),
    })
  if (industryFilter !== 'All')
    activeChips.push({
      id: 'industry',
      label: `Industry: ${industryFilter}`,
      onClear: () => setIndustry(null),
    })
  if (viewParams.phase !== 'All')
    activeChips.push({
      id: 'phase',
      label: `Phase: ${viewParams.phase}`,
      onClear: () => setPhase(null),
    })
  if (kind !== 'All')
    activeChips.push({ id: 'kind', label: `Kind: ${kind}`, onClear: () => setKind(null) })
  if (showOnlyMy)
    activeChips.push({
      id: 'mine',
      label: 'My countries only',
      onClear: () => setShowOnlyStored(false),
    })
  if (searchText)
    activeChips.push({ id: 'q', label: `Search: "${searchText}"`, onClear: () => setSearch('') })
  const activeFilterLabels = activeChips.map((c) => c.label)

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {lensBar}
          {sheetKindRow}
          {facetColumn}
        </>
      }
      activeFilterCount={activeChips.length}
      onClearAll={clearAllFilters}
    />
  )

  const openTag = grammar.open?.startsWith('TL:') ? grammar.open : null
  const openRecord = useCallback((tag: string) => grammar.setOpen(tag), [grammar])
  const nowYear = useMemo(() => new Date().getUTCFullYear(), [])
  const today = useMemo(() => fractionalYear(), [])

  const listTools = (
    <>
      <RoleButton
        dense
        aria-pressed={showOnlyMy}
        disabled={!myCountries.length}
        onClick={() => setShowOnlyStored(!showOnlyMy)}
      >
        My countries
      </RoleButton>
      <RoleButton
        dense
        aria-controls="compare-panel"
        onClick={() => {
          setCompareOpen(true)
          document.getElementById('compare')?.querySelector('button')?.focus()
        }}
      >
        Compare
      </RoleButton>
      <RoleButton dense onClick={handleExportCsv} disabled={!sortedEvents.length}>
        Export CSV
      </RoleButton>
      <SortControl
        value={effectiveSort}
        onChange={setSort}
        options={TIMELINE_SORTS.filter((id) => id !== 'roleRelevance' || hasRoleTags).map((id) => ({
          id,
          label:
            id === 'roleRelevance' && selectedPersona
              ? // eslint-disable-next-line security/detect-object-injection -- selectedPersona is typed PersonaId
                `Most relevant to ${PERSONAS[selectedPersona]?.label ?? selectedPersona}, then newest`
              : TIMELINE_SORT_LABELS[id],
        }))}
      />
    </>
  )

  const chartLegend = (
    <>
      ● milestone · ▬ phase · dashed line: today. Click a milestone to open it. Dates are each
      record&rsquo;s start and end years.
    </>
  )

  // timelineData is parsed synchronously from a bundled CSV: empty means a parse failure.
  if (!timelineData || timelineData.length === 0) {
    return (
      <div className={cn('py-8', phoneGutter)} role="alert">
        <AlertTriangle size={28} aria-hidden="true" />
        <p className="type-body font-semibold">Timeline data failed to load.</p>
        <RoleButton onClick={() => window.location.reload()}>Try again</RoleButton>
      </div>
    )
  }

  const persona = forYou
    ? {
        role: forYou.role,
        content: (
          <>
            {forYou.content}
            {selectedPersona && TIMELINE_PERSONA_HINTS[selectedPersona] && (
              <span className="mt-1 flex items-start gap-2 type-small text-muted-foreground">
                <Lightbulb size={13} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                {/* eslint-disable-next-line security/detect-object-injection */}
                <span>{TIMELINE_PERSONA_HINTS[selectedPersona]}</span>
              </span>
            )}
          </>
        ),
      }
    : undefined

  const reportProblem = () =>
    window.open(
      buildFlagUrl({
        category: 'timeline-endorsement',
        title: 'Flag: Global PQC Migration Timeline',
        resourceType: 'Timeline Page',
        resourceId: 'Global Migration Timeline',
        resourceDetails: '**Page:** Global Migration Timeline — the chart did not load.',
        pageUrl: '/timeline',
      }),
      '_blank',
      'noopener,noreferrer'
    )
  const regionEmpty = {
    emptyNote: activeFilterLabels.length === 0 ? 'Nothing has been recorded here yet.' : undefined,
  }
  const clearAction = activeFilterLabels.length > 0 ? clearAllFilters : undefined
  const activeFilterText = activeFilterLabels.join(' · ') || undefined

  const header = (
    <div data-testid="timeline-header">
      <PageHeader
        title="Global Migration Timeline"
        decision={PILOT_TIMELINE.decision}
        takeaway={PILOT_TIMELINE.takeaway}
        count={{
          value: ALL_EVENTS.length,
          unit: 'records',
          title:
            'Open each record to inspect its source, scope, and evidence status. Compare published post-quantum migration milestones across jurisdictions and international bodies.',
        }}
        forYou={persona}
        titleClassName="page-title"
      />
    </div>
  )

  const notices = (
    <>
      <NoticeLine
        compact
        text={`${ALL_LANES.length} countries and bodies tracked. ${ALL_LANES.filter((lane) => eventsOfLane(lane).some((event) => event.phase === 'Migration' || event.phase === 'Standardization')).length} have a recorded migration or standardization phase.`}
        more="Open each record to inspect its source, scope, and evidence status."
      />
      {notice && (
        <div data-notice>
          <DeepLinkNotice
            kind={notice.kind}
            message={notice.message}
            onUndo={notice.undo}
            onDismiss={() => setNotice(null)}
          />
        </div>
      )}
    </>
  )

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
          search={timelineSearch}
        />
      </div>
    </div>
  ) : (
    filterRow
  )

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={`from ${fmt(ALL_EVENTS.length)} event records`}
      phoneLayout="two-column-actions"
      status={localStatus?.glance}
      onRetry={() => setLocalStatus(undefined)}
      tiles={glanceTiles}
    />
  )

  const chartBlock = (
    <ChartBlockBoundary
      title={chart === 'phases' ? 'Phases' : 'Countries'}
      errorThing={(chart === 'phases' ? 'Phases' : 'Countries').toLowerCase()}
      reportUrl={buildFlagUrl({
        category: 'timeline-endorsement',
        title: 'Flag: Countries and phases',
        resourceType: 'Timeline Page',
        resourceId: 'Timeline',
        resourceDetails: 'The chart could not load.',
        pageUrl: '/timeline',
      })}
    >
      <LanesChart
        title={chart === 'phases' ? 'Phases' : 'Countries'}
        hideTitle={false}
        aside={
          <ViewSwitch label="Chart view" options={CHART_VIEWS} value={chart} onChange={setChart} />
        }
        description={chart === 'countries' ? 'Top 10 by number of events' : undefined}
        status={localStatus?.countries}
        errorThing="countries"
        onRetry={() => setLocalStatus(undefined)}
        onReport={reportProblem}
        rows={chartRows}
        yearFrom={YEARS.from}
        yearTo={YEARS.to}
        today={today}
        rowWord={chart === 'phases' ? 'Phase lane' : 'Country'}
        countWord="dated items"
        openTag={openTag}
        onOpen={openRecord}
        onSelectRow={chart === 'countries' ? (id) => setCountry(id) : undefined}
        legend={chartLegend}
        table={{
          columns: [
            chart === 'phases' ? 'Phase lane' : 'Country',
            'Records',
            'Milestones',
            'Phases',
          ],
          rows: chartRows.map((r) => [
            chart === 'countries' ? <JurisdictionLabel label={r.label} /> : r.label,
            r.count,
            r.marks.length,
            r.bars.length,
          ]),
        }}
        emptyThing="timeline records"
        emptyNote={regionEmpty.emptyNote}
        activeFilter={activeFilterText}
        onClearFilters={clearAction}
      />
    </ChartBlockBoundary>
  )

  const listBlock = (
    <div id="timeline-all-events" className="flex min-w-0 flex-col">
      <RecordList
        title="All events"
        hideTitle={false}
        aside={listTools}
        rows={sortedEvents}
        total={sortedEvents.length}
        toRow={(e) => ({
          tag: timelineTag(e),
          title: e.title,
          before: <Chip family="category" word={e.type} />,
          meta: [e.orgName, <JurisdictionLabel label={e.countryName} />],
          metaLimit: 2,
          summary: e.description || undefined,
          topics: [e.phase],
          details: (
            <span className="type-small text-muted-foreground">
              {periodLabel(e.startYear, e.endYear, e.openEnded)}
              <span className="md:hidden"> · {relativeYear(e.startYear, nowYear)}</span>
            </span>
          ),
          chips: (
            <span className="flex items-center gap-1.5">
              <Chip family="category" word={yearsWord(e)} />
              <span className="type-small text-muted-foreground max-md:hidden">
                {relativeYear(e.startYear, nowYear)}
              </span>
            </span>
          ),
        })}
        onOpen={openRecord}
        openTag={openTag}
        status={localStatus?.events}
        errorThing="timeline records"
        emptyThing="timeline records"
        activeFilter={activeFilterText}
        onClearFilters={clearAction}
        {...regionEmpty}
        onRetry={() => setLocalStatus(undefined)}
      />
    </div>
  )

  const main = (
    <div className="flex min-w-0 flex-col gap-4">
      {!isPhone && chartBlock}
      {listBlock}
    </div>
  )

  // Closed sections after the list: nothing 4.228.2 shows is dropped (decision 48).
  const sections: ShapeSection[] = [
    ...(isPhone
      ? [
          {
            id: 'directory-chart',
            title: 'Countries and phases',
            content: chartBlock,
            defaultOpen: chart === 'phases',
          },
        ]
      : []),
    {
      id: 'by-region',
      title: 'Coverage by region',
      content: (
        <StatTiles
          title="Events by region"
          columns={3}
          tiles={Object.entries(REGION_LABELS).map(([id, label]) => {
            const detail = regionDetailFor(id)
            return {
              id,
              label,
              value: fmt(facetCounts.regions[id] ?? 0),
              hint: detail.line,
              extra: detail.title,
              pressed: regionFilter === id,
              onSelect: () => setRegion(regionFilter === id ? 'All' : id),
              action: 'Filter the list',
            }
          })}
        />
      ),
    },
    {
      id: 'compare',
      title: 'Compare published milestones',
      summary: 'Compare dates, issuers and binding status.',
      open: compareOpen,
      onOpenChange: setCompareOpen,
      content: <TimelineMilestoneComparison bare />,
    },
    {
      id: 'events',
      title: 'PQC events',
      summary: 'Conferences, workshops and standards meetings, by year',
      count: EVENTS.length,
      open: eventsOpen,
      onOpenChange: setEventsOpen,
      content: <CommunityEvents focusId={eventParam} />,
    },
  ]
  if (selectedPersona === 'executive')
    sections.push({
      id: 'nearest-deadline',
      title: 'Nearest confirmed-binding milestone in this view',
      summary: 'The soonest enforceable milestone, with the next steps',
      content: (
        <TimelineExecutiveDeadline
          bare
          ganttData={ganttData}
          regionFilter={regionFilter}
          regionLabel={REGION_LABELS[regionFilter] ?? regionFilter}
          selectedCountry={countryFilter}
          searchText={searchText}
          phaseFilter={viewParams.phase}
          eventTypeFilter={kind !== 'All' ? kind : viewParams.etype}
          industryFilter={industryFilter}
          semanticHits={semanticTitlesLc}
          myCountries={myCountries}
          showOnlyMyCountries={showOnlyMy}
        />
      ),
    })
  if (selectedPersona === 'curious' && readerCountry)
    sections.push({
      id: 'reach-me',
      title: `What is recorded for ${readerCountry}?`,
      summary: 'The phases recorded for the country, in date order',
      content: (
        <WhenDoesThisReachMe
          bare
          data={filterGanttView(ganttData, {
            region: regionFilter,
            country: countryFilter,
            query: searchText,
            semanticHits: semanticTitlesLc,
          })}
          countryName={readerCountry}
        />
      ),
    })
  if (selectedPersona === 'ops' && events.length > 0)
    sections.push({
      id: 'calendar',
      title: 'Calendar download',
      summary: 'The matching records as an .ics file',
      count: events.length,
      content: (
        <div className="flex flex-wrap items-center gap-2">
          <CalendarPlus size={14} className="shrink-0 text-primary" aria-hidden="true" />
          <RoleButton dense onClick={handleExportIcs}>
            Download {events.length} matching records as .ics
          </RoleButton>
        </div>
      ),
    })

  // The role the Role pill is preset to; on a phone the list shape shows it among the filters in
  // force (decision 47). Clear filters already writes ?prefs=off, so it clears the role too.
  const roleNarrowing =
    selectedPersona && searchParams.get('prefs') !== 'off'
      ? {
          // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union
          role: PERSONAS[selectedPersona].label,
          onClear: () => setRoleNarrowing(false),
          onClearAll: clearAllFilters,
        }
      : null

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      header={header}
      notice={notices}
      learningFrame={
        <LearningFrame
          variant="light"
          establishes={PILOT_TIMELINE.learningFrame.establishes}
          doesNot={PILOT_TIMELINE.learningFrame.doesNot}
        />
      }
      filters={filters}
      activeFilters={{ filters: activeChips, onClearAll: clearAllFilters }}
      roleNarrowing={roleNarrowing}
      tiles={tiles}
      facets={isPhone ? undefined : facetColumn}
      facetsLabel="Filter the timeline"
      main={main}
      nextAction={
        <NextAction
          hubStep={PILOT_TIMELINE.nextAction.hubStep}
          ownToolsStep={PILOT_TIMELINE.nextAction.ownToolsStep}
        />
      }
      sections={sections}
      viewer={
        <KnowledgeRecordViewer
          tag={openTag}
          onClose={() => grammar.setOpen(null)}
          feedbackCategory="timeline-endorsement"
          pagePath="/timeline"
          extra={timelineViewerExtra}
          onNotFound={(tag) =>
            setNotice({ kind: 'not-found', message: EVENT_NOT_FOUND(tag.replace(/^TL:/, '')) })
          }
        />
      }
    />
  )
}

/** The key the record's link carries (its event id, else its title). */
function eventTagKey(e: Pick<TimelineEvent, 'eventId' | 'title'>): string {
  return e.eventId || e.title
}

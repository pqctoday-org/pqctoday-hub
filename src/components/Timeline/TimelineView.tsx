// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Timeline page, composed from the UX grammar: header (A), tiles by region (block 4), filter
 * row (E) with the Milestone / Phase facet, lens bar (D) with the country, lanes by phase
 * (block 8), the legend as prose (block 11) and the record viewer (H). Filters live in the
 * address: `?region=`, `?country=`, `?q=`, `?kind=` and `?open=`.
 */
import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { AlertTriangle, CalendarPlus, Lightbulb } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  timelineData,
  timelineMetadata,
  transformToGanttData,
  eventLinkKey,
  findTimelineEvent,
  resolveCountryParam,
  readGanttViewParams,
  GANTT_VIEW_PARAM_KEYS,
  TIMELINE_PHASE_LANES,
  timelineLaneOfPhase,
} from '../../data/timelineData'
import { filterGanttView, eventsInView } from '@/data/timelineViewFilter'
import {
  laneInTimelineRegion,
  timelineRegionCountries,
  timelineRegionOfLane,
} from '@/data/timelineRegionCountries'
import { applyTimelineScope, applyTierFilter } from '@/data/timelineScope'
import type { TimelineEvent } from '../../types/timeline'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONA_TIMELINE_REGION } from '../../data/personaConfig'
import { TimelineExecutiveDeadline } from './TimelineExecutiveDeadline'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { useTrustTierFilter, matchesTrustTierFilter } from '../common/TrustTierFilter'
import { useCategoryFilter } from './CategoryFilter'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { TIMELINE_CSV_COLUMNS } from '@/utils/csvExportConfigs'
import { useWorkflowPhaseTracker } from '@/hooks/useWorkflowPhaseTracker'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { eventsToIcs, downloadIcs } from '../../utils/timelineIcs'
import { WhenDoesThisReachMe } from './WhenDoesThisReachMe'
import { TimelineMilestoneComparison } from './TimelineMilestoneComparison'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { TIMELINE_REGION_LABELS as REGION_LABELS } from './timelineRegions'
import { formatDataSourceLine } from '@/lib/format'
import {
  FilterRow,
  KnowledgeRecordViewer,
  LensBar,
  PageHeader,
  ProseBlock,
  RoleButton,
  StatTiles,
  TimelineLanes,
  useGrammarUrl,
  type LaneItem,
  type StatTile,
  type TimelineLane,
  type ViewerExtra,
} from '@/components/grammar'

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

const eventTag = (e: TimelineEvent) => (e.eventId ? `TL:${e.eventId}` : undefined)

/** The kind facet read from `?kind=` (or the older `?etype=`): 'Milestone', 'Phase' or 'All'. */
function readKind(sp: URLSearchParams): string {
  const raw = (sp.get(KIND_KEY) ?? sp.get('etype') ?? '').toLowerCase()
  return KIND_FACETS.find((f) => f.slug === raw)?.label ?? 'All'
}

/** The event's own phase, shown in its details (a lane can hold more than one phase). */
function phaseFact(rec: { id: string }): ViewerExtra | undefined {
  const key = rec.id.startsWith('TL:') ? rec.id.slice(3) : rec.id
  const event = findTimelineEvent(timelineData ?? [], key)
  return event ? { facts: [{ key: 'phase', label: 'Phase', value: event.phase }] } : undefined
}

export const TimelineView = () => {
  const phoneGutter = usePhoneGutter()
  useWorkflowPhaseTracker('timeline')
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const storeSelectedRegion = usePersonaStore((s) => s.selectedRegion)
  const [searchParams, setSearchParams] = useSearchParams()
  const grammar = useGrammarUrl(KIND_KEY, KEEP_KEYS)

  const tierFilter = useTrustTierFilter()
  const categoryFilter = useCategoryFilter()
  const categoryKey = categoryFilter.join('|')

  const knownCountries = useMemo(() => timelineData?.map((d) => d.countryName) ?? [], [])
  const countryParam = searchParams.get('country')
  const countryFilter = resolveCountryParam(countryParam, knownCountries).resolved
  const searchText = searchParams.get('q') ?? ''
  const kind = readKind(searchParams)
  const viewParams = readGanttViewParams(searchParams)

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

  // A ?country= value the page does not know falls back to All, with a notice.
  useEffect(() => {
    const { wasUnknown } = resolveCountryParam(countryParam, knownCountries)
    if (wasUnknown && countryParam)
      toast(`Country "${countryParam}" not found — showing All.`, { icon: '⚠️', duration: 4000 })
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

  const clearAllFilters = useCallback(
    () =>
      update((next) => {
        for (const k of ['region', 'country', 'q', 'tier', 'cat', KIND_KEY]) next.delete(k)
        for (const k of GANTT_VIEW_PARAM_KEYS) next.delete(k)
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

  const baseFilter = useMemo(
    () => ({
      query: searchText,
      semanticHits: semanticTitlesLc,
      phase: viewParams.phase,
      etype: kind !== 'All' ? kind : viewParams.etype,
    }),
    [searchText, semanticTitlesLc, viewParams.phase, viewParams.etype, kind]
  )
  const viewData = useMemo(
    () =>
      filterGanttView(ganttData, { ...baseFilter, region: regionFilter, country: countryFilter }),
    [ganttData, baseFilter, regionFilter, countryFilter]
  )
  const events = useMemo(() => eventsInView(viewData), [viewData])

  // ?open= (or an older ?event=, rewritten to it): one tag, resolved against the unscoped data.
  // An older ?event= link reads as the same record (the address helper rewrites it to ?open=).
  const openRaw = grammar.open ?? searchParams.get('event')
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
      grammar.setOpen(null)
      return
    }
    const canonical = eventTag(event) ?? openRaw
    const reasons: string[] = []
    const lane = transformToGanttData(
      (timelineData ?? []).filter((c) => c.countryName === event.countryName)
    )
    const hiddenByCategory = !categoryFilter.includes(event.entityType)
    const hiddenByTier =
      tierFilter.length > 0 && !matchesTrustTierFilter(tierFilter, 'timeline', event.title)
    const hiddenByPlace =
      (countryFilter !== 'All' && countryFilter !== event.countryName) ||
      (countryFilter === 'All' && !laneInTimelineRegion(event.countryName, regionFilter))
    const hiddenBySearch =
      !!searchText && !eventsInView(filterGanttView(lane, { query: searchText })).includes(event)
    const hiddenByKind =
      (kind !== 'All' && kind !== event.type) ||
      (viewParams.phase !== 'All' && viewParams.phase !== event.phase)
    if (hiddenByCategory) reasons.push('added its category')
    if (hiddenByTier) reasons.push('cleared the trust-tier filter')
    if (hiddenByPlace) reasons.push(`switched to ${event.countryName}`)
    if (hiddenBySearch) reasons.push('cleared the search')
    if (hiddenByKind) reasons.push('cleared the phase/type filter')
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
        next.set('open', canonical)
      })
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
      grammar.setOpen(canonical)
      if (eventLinkKey(event) !== key)
        setNotice({
          kind: 'moved',
          message: `The record this link named was retired; "${event.title}" replaced it, so it is shown instead.`,
        })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per ?open value
  }, [openRaw])

  // The global top bar carries Export, Endorse and Flag for this page.
  const exportViewRef = useRef<TimelineEvent[]>([])
  exportViewRef.current = events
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
        ? formatDataSourceLine(timelineMetadata.filename, timelineMetadata.lastUpdate)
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

  // Tiles: the events of each region, counted over the lanes with every filter but the region.
  const regionTiles = useMemo<StatTile[]>(() => {
    const rows = filterGanttView(ganttData, { ...baseFilter, country: 'All', region: 'All' })
    const total: Record<string, { events: number; lanes: number }> = {}
    for (const row of rows) {
      const r = timelineRegionOfLane(row.country.countryName) ?? 'other'
      const n = eventsInView([row]).length
      total[r] = { events: (total[r]?.events ?? 0) + n, lanes: (total[r]?.lanes ?? 0) + 1 }
    }
    const tile = (id: string, label: string): StatTile => ({
      id,
      label,
      value: (total[id]?.events ?? 0).toLocaleString('en-GB'),
      hint: `${total[id]?.lanes ?? 0} ${total[id]?.lanes === 1 ? 'country or body' : 'countries and bodies'}`,
      onSelect: id === 'other' ? undefined : () => setRegion(regionFilter === id ? 'All' : id),
      pressed: id === 'other' ? undefined : regionFilter === id,
    })
    return [
      ...Object.entries(REGION_LABELS).map(([id, label]) => tile(id, label)),
      ...(total.other ? [tile('other', 'Other places')] : []),
    ]
  }, [ganttData, baseFilter, regionFilter, setRegion])

  // Lanes: eight (Testing and proof of concept share one, Regulation joins Policy); each lane that
  // has records in view, in the order of the Gantt phases. An event keeps its own phase in its details.
  const lanes = useMemo<TimelineLane[]>(() => {
    const byLane = new Map<string, LaneItem[]>()
    for (const e of events) {
      const laneId = timelineLaneOfPhase(e.phase)?.id ?? e.phase
      const item: LaneItem = {
        id: `${e.countryName}:${eventLinkKey(e)}`,
        label: e.title,
        date: String(e.startYear),
        tag: eventTag(e),
      }
      byLane.set(laneId, [...(byLane.get(laneId) ?? []), item])
    }
    return TIMELINE_PHASE_LANES.filter((l) => byLane.has(l.id)).map((l) => ({
      id: l.id,
      label: l.label,
      items: byLane.get(l.id)!,
    }))
  }, [events])

  const countryOptions = useMemo(() => {
    const all = Array.from(new Set(ganttData.map((r) => r.country.countryName))).sort()
    if (regionFilter === 'All') return all
    const inRegion = new Set(timelineRegionCountries(regionFilter))
    return all.filter((c) => inRegion.has(c))
  }, [ganttData, regionFilter])

  const kindCounts = useMemo(() => {
    const rows = filterGanttView(ganttData, {
      ...baseFilter,
      etype: 'All',
      region: regionFilter,
      country: countryFilter,
    })
    const all = eventsInView(rows)
    return {
      Milestone: all.filter((e) => e.type === 'Milestone').length,
      Phase: all.filter((e) => e.type === 'Phase').length,
    }
  }, [ganttData, baseFilter, regionFilter, countryFilter])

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
  const activeFilterLabels: string[] = []
  if (regionFilter !== 'All')
    activeFilterLabels.push(`Region: ${REGION_LABELS[regionFilter] ?? regionFilter}`)
  if (countryFilter !== 'All') activeFilterLabels.push(`Country: ${countryFilter}`)
  if (kind !== 'All') activeFilterLabels.push(`Kind: ${kind}`)
  if (searchText) activeFilterLabels.push(`Query: "${searchText}"`)
  const openTag = grammar.open?.startsWith('TL:') ? grammar.open : null

  const legend = [
    {
      id: 'phases',
      heading: 'Phases',
      body: (
        <ul className="flex flex-col gap-1">
          {lanes.map((l) => (
            <li key={l.id}>
              {l.label}: {l.items.length}
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'kinds',
      heading: 'Milestone and Phase',
      body: (
        <ul className="flex flex-col gap-1">
          {KIND_FACETS.map((f) => (
            <li key={f.slug}>
              {f.label}: {kindCounts[f.label as 'Milestone' | 'Phase']}
            </li>
          ))}
        </ul>
      ),
    },
  ]

  return (
    <div data-testid="timeline-view-root" className={cn('flex flex-col gap-4', phoneGutter)}>
      <div data-testid="timeline-header">
        <PageHeader
          title="Global Migration Timeline"
          summary="Compare published post-quantum migration milestones across jurisdictions and international bodies. Open each record to inspect its source, scope, and evidence status."
          count={{ value: events.length, unit: 'events' }}
          titleClassName="page-title"
        />
      </div>

      <PersonaPageNote route="/timeline" />

      {notice && (
        <DeepLinkNotice
          kind={notice.kind}
          message={notice.message}
          onUndo={notice.undo}
          onDismiss={() => setNotice(null)}
        />
      )}

      {/* eslint-disable-next-line security/detect-object-injection */}
      {selectedPersona && TIMELINE_PERSONA_HINTS[selectedPersona] && (
        <p className="type-small flex items-start gap-2 text-muted-foreground">
          <Lightbulb size={13} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          {/* eslint-disable-next-line security/detect-object-injection */}
          <span>{TIMELINE_PERSONA_HINTS[selectedPersona]}</span>
        </p>
      )}

      <TimelineMilestoneComparison />

      {selectedPersona === 'executive' && (
        <TimelineExecutiveDeadline
          ganttData={ganttData}
          regionFilter={regionFilter}
          regionLabel={REGION_LABELS[regionFilter] ?? regionFilter}
          selectedCountry={countryFilter}
          searchText={searchText}
          phaseFilter={viewParams.phase}
          eventTypeFilter={kind !== 'All' ? kind : viewParams.etype}
          semanticHits={semanticTitlesLc}
          myCountries={[]}
          showOnlyMyCountries={false}
        />
      )}

      <StatTiles title="Events by region" tiles={regionTiles} />

      <FilterRow
        facetKey={KIND_KEY}
        facets={KIND_FACETS.map((f) => ({
          ...f,
          count: kindCounts[f.label as 'Milestone' | 'Phase'],
        }))}
        value={KIND_FACETS.find((f) => f.label === kind)?.slug ?? null}
        onFacetChange={setKind}
        search={{
          value: searchText,
          onChange: setSearch,
          label: 'Search countries or organizations',
        }}
      />

      <LensBar
        dimensions={[
          {
            dimension: 'Geography',
            available: true,
            options: countryOptions,
            value: countryFilter === 'All' ? null : countryFilter,
          },
        ]}
        onChange={(_d, value) => setCountry(value)}
      />

      {selectedPersona === 'curious' && (
        <WhenDoesThisReachMe
          data={filterGanttView(ganttData, {
            region: regionFilter,
            country: countryFilter,
            query: searchText,
            semanticHits: semanticTitlesLc,
          })}
          countryName={countryFilter !== 'All' ? countryFilter : null}
        />
      )}

      {selectedPersona === 'ops' && events.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <CalendarPlus size={14} className="shrink-0 text-primary" aria-hidden="true" />
          <RoleButton dense onClick={handleExportIcs}>
            Download {events.length} matching records as .ics
          </RoleButton>
        </div>
      )}

      <TimelineLanes
        title="Timeline"
        lanes={lanes}
        status={events.length === 0 ? 'empty' : 'ready'}
        activeFilter={activeFilterLabels.join(' · ')}
        onClearFilters={clearAllFilters}
        onOpen={(tag) => grammar.setOpen(tag)}
      />

      <ProseBlock title="Legend" sections={legend} />

      <KnowledgeRecordViewer
        tag={openTag}
        onClose={() => grammar.setOpen(null)}
        feedbackCategory="timeline-endorsement"
        pagePath="/timeline"
        extra={phaseFact}
        onNotFound={(tag) =>
          setNotice({ kind: 'not-found', message: EVENT_NOT_FOUND(tag.replace(/^TL:/, '')) })
        }
      />
    </div>
  )
}

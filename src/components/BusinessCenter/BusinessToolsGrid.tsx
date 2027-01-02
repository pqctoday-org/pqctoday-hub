// SPDX-License-Identifier: AGPL-3.0-only
/**
 * /business/tools on the list shape (owner decisions 99, 100, 114 to 116):
 *   header (eyebrow, title, one line, count chip, one For-you line)
 *   · ONE filter row (the Role lens pill, the Category pills, search)
 *   · At a glance (the role's essentials, each opening its tool)
 *   · the facet column (Zone, Framework phase, Audience, Saved) beside the one flat grid of tools
 * Group by is a view tool beside the grid's heading. Everything else a reader can do is kept.
 */
import { businessToolsHeading } from './BusinessToolsRouteState'
import { useMemo, useEffect, useCallback, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { businessToolRank } from '@/data/businessToolRank'
import { filterBusinessTools, getEffectiveToolAudience } from '@/data/businessToolFilters'
import { useCatalogResultFocus } from '@/hooks/useCatalogResultFocus'
import type { BusinessToolsLinkState } from './lib/businessToolsBackLink'
import {
  BUSINESS_TOOLS,
  BUSINESS_CATEGORIES,
  type BusinessToolAudience,
} from './businessToolsRegistry'
import {
  CardGrid,
  Chip,
  FacetColumn,
  FilterRow,
  LearningFrame,
  LensBar,
  ListFooter,
  ListPage,
  NextAction,
  OutputKindChip,
  PageHeader,
  StatTiles,
  ViewSwitch,
  type FacetColumnGroup,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { PERSONAS } from '@/data/learningPersonas'
import { PILOT_BUSINESS_TOOLS } from '@/data/pilotGrammarCopy'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { Cswp39SectionBadge } from './widgets/Cswp39SectionBadge'
import { CSWP39_ZONE_ORDER, CSWP39_ZONE_DETAILS, type ZoneId } from '@/data/cswp39ZoneData'
import { PHASE_ORDER, FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import { logBusinessToolsSearch, logBusinessToolsFilter } from '@/utils/analytics'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { PHONE_DROPPED_BUSINESS_TOOL_IDS } from './lib/phoneDroppedTools'
import { usePersonaStore } from '@/store/usePersonaStore'
import { getBusinessRoleSequence } from '@/data/businessRoleConfig'

// Badge shown only for the non-default (technical) audiences, so an executive can
// tell at a glance which tools are meant for architects/developers. Business/GRC
// tools (the vast majority) carry no badge: they are the expected default.
const AUDIENCE_BADGE: Record<Exclude<BusinessToolAudience, 'business'>, string> = {
  architect: 'For architects',
  developer: 'For developers',
  ops: 'For IT Ops / DevOps',
}

const AUDIENCE_ITEMS: { id: BusinessToolAudience; label: string }[] = [
  { id: 'business', label: 'Business / GRC' },
  { id: 'architect', label: 'Architect' },
  { id: 'developer', label: 'Developer' },
  { id: 'ops', label: 'IT Ops / DevOps' },
]

const STEP_COUNT_WORDS: Record<number, string> = {
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
}

/** Query-param names for the grid's facets, the grouping mode and the saved view. */
const PARAM = {
  q: 'q',
  category: 'cat',
  zone: 'zone',
  phase: 'phase',
  audience: 'audience',
  group: 'group',
  /** `off` lists the tools in plain order instead of ranked for the reader's role. */
  prefs: 'prefs',
  /** `1` shows only the tools the reader saved. */
  saved: 'saved',
} as const

/** The 25-at-a-time rule for a flat list. */
const PAGE_SIZE = 25

// Flat grid by default (owner decision 100): the category pills filter it and Group by is an
// option, never the default. `none` is the flat list.
type GroupMode = 'none' | 'category' | 'phase' | 'zone'
const GROUP_MODE_ITEMS: { value: GroupMode; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'category', label: 'Category' },
  { value: 'phase', label: 'Phase' },
  { value: 'zone', label: 'Zone' },
]

export const BusinessToolsGrid = () => {
  const isMobileShell = useIsMobileShell()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const startHere = getBusinessRoleSequence(selectedPersona)
  const savedTools = useBookmarkStore((s) => s.myBusinessTools)
  const toggleSavedTool = useBookmarkStore((s) => s.toggleMyBusinessTool)
  // All facets live in the URL (WS6b): linkable, shareable, restored on reload. Filters write
  // with `replace` so they do not stack history entries.
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  useCatalogResultFocus(location.state?.focusBusinessTool, 'business')
  const [shownCount, setShownCount] = useState(PAGE_SIZE)

  const urlSearchQuery = searchParams.get(PARAM.q) ?? ''
  const [searchQuery, setLocalSearchQuery] = useState(urlSearchQuery)
  const [pushedQuery, setPushedQuery] = useState(urlSearchQuery)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlSearchQuery)
  if (urlSearchQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlSearchQuery)
    if (urlSearchQuery !== pushedQuery) {
      setPushedQuery(urlSearchQuery)
      setLocalSearchQuery(urlSearchQuery)
    }
  }
  const activeCategory = searchParams.get(PARAM.category)
  const zoneFilter = (searchParams.get(PARAM.zone) ?? 'all') as 'all' | ZoneId
  const phaseFilter = (searchParams.get(PARAM.phase) ?? 'all') as 'all' | PhaseId
  const audienceFilter = (searchParams.get(PARAM.audience) ?? 'all') as 'all' | BusinessToolAudience
  const groupBy = (searchParams.get(PARAM.group) ?? 'none') as GroupMode
  const savedOnly = searchParams.get(PARAM.saved) === '1'
  // The list is ranked for the reader's chosen role (shown in the Role pill) unless ?prefs=off.
  const rankedForRole = selectedPersona !== null && searchParams.get(PARAM.prefs) !== 'off'

  const update = useCallback(
    (updates: Record<string, string | null>) => {
      setShownCount(PAGE_SIZE)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(updates)) {
            // `all` and empty string are the defaults: omit them so a default view has a clean URL.
            if (v === null || v === '' || v === 'all') next.delete(k)
            else next.set(k, v)
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const setSearchQuery = useCallback(
    (v: string) => {
      setPushedQuery(v)
      setLocalSearchQuery(v)
      update({ [PARAM.q]: v })
    },
    [update]
  )
  const setActiveCategory = useCallback(
    (v: string | null) => update({ [PARAM.category]: v }),
    [update]
  )
  const setZoneFilter = useCallback((v: 'all' | ZoneId) => update({ [PARAM.zone]: v }), [update])
  const setPhaseFilter = useCallback((v: 'all' | PhaseId) => update({ [PARAM.phase]: v }), [update])
  const setAudienceFilter = useCallback(
    (v: 'all' | BusinessToolAudience) => update({ [PARAM.audience]: v }),
    [update]
  )
  // 'none' is the flat list and is omitted from the URL.
  const setGroupBy = useCallback(
    (v: GroupMode) => update({ [PARAM.group]: v === 'none' ? null : v }),
    [update]
  )

  useEffect(() => {
    if (!searchQuery.trim()) return
    const t = window.setTimeout(() => logBusinessToolsSearch(searchQuery), 600)
    return () => window.clearTimeout(t)
  }, [searchQuery])

  const effectiveSearchParams = useMemo(() => {
    const p = new URLSearchParams(searchParams)
    if (searchQuery) p.set(PARAM.q, searchQuery)
    else p.delete(PARAM.q)
    return p
  }, [searchParams, searchQuery])

  const filteredTools = useMemo(() => {
    const found = filterBusinessTools(BUSINESS_TOOLS, effectiveSearchParams)
    return savedOnly ? found.filter((t) => savedTools.includes(t.id)) : found
  }, [effectiveSearchParams, savedOnly, savedTools])

  // Facet counts: each facet counts the tools the OTHER filters leave, so a count is what a click
  // would show.
  const countWithout = useCallback(
    (drop: string, pick: (t: (typeof BUSINESS_TOOLS)[number]) => boolean): number => {
      const p = new URLSearchParams(effectiveSearchParams)
      p.delete(drop)
      return filterBusinessTools(BUSINESS_TOOLS, p).filter(
        (t) => pick(t) && (!savedOnly || savedTools.includes(t.id))
      ).length
    },
    [effectiveSearchParams, savedOnly, savedTools]
  )

  // Section order + label per grouping mode.
  const groupSections: { key: string; label: string }[] = useMemo(() => {
    if (groupBy === 'phase') {
      return PHASE_ORDER.map((p) => ({ key: p, label: FRAMEWORK_PHASES[p].name }))
    }
    if (groupBy === 'zone') {
      return CSWP39_ZONE_ORDER.map((z) => ({ key: z, label: CSWP39_ZONE_DETAILS[z].title }))
    }
    return BUSINESS_CATEGORIES.map((c) => ({ key: c, label: c }))
  }, [groupBy])

  const groupKeyFor = useCallback(
    (t: (typeof filteredTools)[number]): string =>
      groupBy === 'phase' ? t.frameworkPhase : groupBy === 'zone' ? t.cswp39Zone : t.category,
    [groupBy]
  )

  // Persona-ranked: the role's recommended sequence first (in sequence order), then tools whose
  // audience is the role's, then the rest. The rule lives in data/businessToolRank so the phone
  // catalogue ranks the same way. The Role pill shows the ranking and "All roles" clears it (47).
  const rankFor = useCallback(
    (t: (typeof filteredTools)[number]): number =>
      rankedForRole ? businessToolRank(t, selectedPersona, startHere) : 1,
    [rankedForRole, selectedPersona, startHere]
  )
  // A tool opened from here remembers the catalogue's filters, so its back
  // button returns to the same filtered view (BusinessToolRoute reads it).
  const filterSearch = searchParams.toString()
  const toolLinkState: BusinessToolsLinkState = {
    fromToolsSearch: filterSearch ? `?${filterSearch}` : '',
  }
  // Flat list: the role's tools first, then A to Z. A grouped list keeps the registry order inside
  // each group (the order the tools were authored in).
  const rankedTools = useMemo(
    () =>
      filteredTools
        .map((t, i) => ({ t, i }))
        .sort(
          (a, b) =>
            rankFor(a.t) - rankFor(b.t) ||
            (groupBy === 'none' ? a.t.name.localeCompare(b.t.name) : a.i - b.i)
        )
        .map(({ t }) => t),
    [filteredTools, rankFor, groupBy]
  )
  const flatShown = rankedTools.slice(0, shownCount)
  const groupedTools: Record<string, typeof filteredTools> = {}
  if (groupBy !== 'none') {
    for (const section of groupSections) {
      const tools = rankedTools.filter((t) => groupKeyFor(t) === section.key)
      if (tools.length > 0) groupedTools[section.key] = tools
    }
  }

  const resetFilters = () => {
    setPushedQuery('')
    setLocalSearchQuery('')
    update({
      [PARAM.q]: null,
      [PARAM.category]: null,
      [PARAM.zone]: null,
      [PARAM.phase]: null,
      [PARAM.audience]: null,
      [PARAM.saved]: null,
    })
  }

  // The filters in force, as removable pills.
  const activeFilterChips: { id: string; label: string; onClear: () => void }[] = [
    searchQuery.trim()
      ? { id: 'q', label: `Search: “${searchQuery.trim()}”`, onClear: () => setSearchQuery('') }
      : null,
    activeCategory
      ? { id: 'cat', label: activeCategory, onClear: () => setActiveCategory(null) }
      : null,
    zoneFilter !== 'all'
      ? {
          id: 'zone',
          label: CSWP39_ZONE_DETAILS[zoneFilter].title,
          onClear: () => setZoneFilter('all'),
        }
      : null,
    phaseFilter !== 'all'
      ? {
          id: 'phase',
          label: FRAMEWORK_PHASES[phaseFilter].name,
          onClear: () => setPhaseFilter('all'),
        }
      : null,
    audienceFilter !== 'all'
      ? {
          id: 'audience',
          label: AUDIENCE_ITEMS.find((i) => i.id === audienceFilter)?.label ?? audienceFilter,
          onClear: () => setAudienceFilter('all'),
        }
      : null,
    savedOnly
      ? { id: 'saved', label: 'Saved tools', onClear: () => update({ [PARAM.saved]: null }) }
      : null,
  ].filter((c): c is { id: string; label: string; onClear: () => void } => c !== null)
  const activeFilterWords = activeFilterChips.map((c) => c.label).join(' · ')

  const cardsFor = (tools: typeof filteredTools) =>
    tools.map((tool) => {
      const ToolIcon = tool.icon
      const phase = FRAMEWORK_PHASES[tool.frameworkPhase]
      const saved = savedTools.includes(tool.id)
      // A tool whose own screen does not fit a phone is listed with its answer and no
      // way to open it there (the phone catalogue's rule, kept on the one grid).
      const phoneDropped = isMobileShell && PHONE_DROPPED_BUSINESS_TOOL_IDS.has(tool.id)
      return {
        id: tool.id,
        title: tool.name,
        icon: <ToolIcon size={18} aria-hidden="true" />,
        dataAttrs: { 'data-business-result': tool.id },
        chips: (
          <div className="flex flex-wrap items-center gap-1.5">
            <OutputKindChip word={tool.outputKind} />
            <Cswp39SectionBadge
              sectionRef={tool.cswp39SectionRef}
              subSection={tool.cswp39SubSection}
            />
            {getEffectiveToolAudience(tool) !== 'business' && (
              <Chip
                family="category"
                word={
                  AUDIENCE_BADGE[
                    getEffectiveToolAudience(tool) as Exclude<BusinessToolAudience, 'business'>
                  ]
                }
              />
            )}
            {phoneDropped && <Chip family="category" word="Needs a desktop" />}
          </div>
        ),
        // One short description (two lines at most, cut at a word) and the phase it belongs to.
        body: (
          <>
            <p className="line-clamp-2">{phoneDropped ? tool.goodAnswer : tool.description}</p>
            <p className="mt-1 type-chip">
              {phase.number === null ? phase.name : `Phase ${phase.number} · ${phase.name}`}
            </p>
          </>
        ),
        bookmark: {
          label: saved ? `Remove ${tool.name} from saved tools` : `Save ${tool.name}`,
          pressed: saved,
          onToggle: () => toggleSavedTool(tool.id),
        },
        action: phoneDropped
          ? undefined
          : {
              label: 'Open tool',
              ariaLabel: `Open ${tool.name}`,
              href: `/business/tools/${tool.id}`,
              state: toolLinkState,
              dataAttrs: { 'data-business-open': '' },
            },
      }
    })

  // The facet column: Zone, Framework phase and Audience, each with counts, and the saved tools.
  // On a phone the same groups sit in the Filters sheet.
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'zone',
      title: 'CSWP.39 zone',
      active: zoneFilter !== 'all',
      items: CSWP39_ZONE_ORDER.map((z) => ({
        id: z,
        label: CSWP39_ZONE_DETAILS[z].title,
        count: countWithout(PARAM.zone, (t) => t.cswp39Zone === z),
        pressed: zoneFilter === z,
        onToggle: (next) => {
          logBusinessToolsFilter(next ? `zone:${z}` : null)
          setZoneFilter(next ? z : 'all')
        },
      })),
    },
    {
      id: 'phase',
      title: 'Framework phase',
      defaultOpen: false,
      active: phaseFilter !== 'all',
      items: PHASE_ORDER.map((p) => ({
        id: p,
        label: FRAMEWORK_PHASES[p].name,
        count: countWithout(PARAM.phase, (t) => t.frameworkPhase === p),
        pressed: phaseFilter === p,
        onToggle: (next) => {
          logBusinessToolsFilter(next ? `phase:${p}` : null)
          setPhaseFilter(next ? p : 'all')
        },
      })),
    },
    {
      id: 'audience',
      title: 'Audience',
      active: audienceFilter !== 'all',
      items: AUDIENCE_ITEMS.map((a) => ({
        id: a.id,
        label: a.label,
        count: countWithout(PARAM.audience, (t) => getEffectiveToolAudience(t) === a.id),
        pressed: audienceFilter === a.id,
        onToggle: (next) => {
          logBusinessToolsFilter(next ? `audience:${a.id}` : null)
          setAudienceFilter(next ? a.id : 'all')
        },
      })),
    },
    {
      id: 'saved',
      title: 'Your list',
      active: savedOnly,
      items: [
        {
          id: 'saved',
          label: 'Saved tools',
          count: savedTools.length,
          pressed: savedOnly,
          onToggle: (next) => update({ [PARAM.saved]: next ? '1' : null }),
        },
      ],
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the tools" />

  // ── Lens: the Role pill ranks the list for the reader's role ("All roles" clears it, owner
  // decision 47); the dimensions the tools do not carry are named once as "Not mapped".
  const lensBar = (
    <LensBar
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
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
              selectedId={rankedForRole && selectedPersona ? selectedPersona : 'All'}
              onSelect={(id) => update({ [PARAM.prefs]: id === 'All' ? 'off' : null })}
              defaultLabel="All roles"
              ariaLabel="Role"
            />
          ),
        },
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Geography', available: false, options: [], value: null },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => {}}
      groupNotMapped
    />
  )

  const searchProps = {
    value: searchQuery,
    onChange: setSearchQuery,
    label: 'Search business tools',
    placeholder: 'Search tools or keywords…',
    dataAttrs: { 'data-business-search': '' } as Record<`data-${string}`, string>,
  }
  const categoryFacets = BUSINESS_CATEGORIES.map((cat) => ({
    slug: cat,
    label: cat,
    count: BUSINESS_TOOLS.filter((t) => t.category === cat).length,
  }))
  const onCategoryChange = (next: string | null) => {
    if (next !== activeCategory) logBusinessToolsFilter(next)
    setActiveCategory(next)
  }

  // ── The ONE filter row (decision 114): lens, category pills, search. On a phone the Filters
  // sheet button and the search; the sheet holds the lens, the categories, the facets and Group by.
  const groupByControl = (
    <ViewSwitch
      label="Group by"
      options={GROUP_MODE_ITEMS}
      value={groupBy}
      onChange={(v) => setGroupBy(v)}
    />
  )
  const filters = isMobileShell ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <div className="flex flex-col gap-4">
            {lensBar}
            <FilterRow
              facetKey={PARAM.category}
              label="Category"
              facets={categoryFacets}
              value={activeCategory}
              onFacetChange={onCategoryChange}
            />
            {facetColumn}
            <div className="flex flex-col gap-1.5">
              <span className="type-eyebrow">Group by</span>
              {groupByControl}
            </div>
          </div>
        }
        activeFilterCount={activeFilterChips.length + (groupBy !== 'none' ? 1 : 0)}
        onClearAll={resetFilters}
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
      facetKey={PARAM.category}
      label="Category"
      lens={lensBar}
      facets={categoryFacets}
      value={activeCategory}
      onFacetChange={onCategoryChange}
      search={searchProps}
    />
  )

  // ── At a glance: the reader's essentials, one tile each, each opening its tool. ──
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      columns={Math.min(Math.max(startHere.steps.length, 3), 6) as 3 | 4 | 5 | 6}
      phoneLayout="two-column-actions"
      description={startHere.heading}
      info={startHere.guidance}
      tiles={startHere.steps.map((st) => ({
        id: st.id,
        label: st.label,
        value: String(st.step),
        hint: BUSINESS_TOOLS.find((t) => t.id === st.id)?.name,
        action: 'Open tool ›',
        // Each essential opens another page, so it is a link (it can open in a new tab).
        href: `/business/tools/${st.id}`,
        hrefState: toolLinkState,
      }))}
    />
  )

  const countText = `${filteredTools.length} ${filteredTools.length === 1 ? 'tool' : 'tools'}`
  const listAside = (
    <>
      <span>{countText}</span>
      {!isMobileShell && (
        <>
          <span className="type-eyebrow">Group by</span>
          {groupByControl}
        </>
      )}
    </>
  )

  const main =
    filteredTools.length === 0 ? (
      <CardGrid
        title="All tools"
        aside={listAside}
        cards={[]}
        emptyThing="tools"
        activeFilter={activeFilterWords}
        onClearFilters={activeFilterChips.length > 0 ? resetFilters : undefined}
      />
    ) : groupBy === 'none' ? (
      // Flat grid (default): the first page of the filtered tools, 25 at a time.
      <div data-testid="tool-group-all" className="flex flex-col gap-3">
        <CardGrid title="All tools" aside={listAside} cards={cardsFor(flatShown)} />
        <ListFooter
          shown={flatShown.length}
          total={filteredTools.length}
          onShowMore={() => setShownCount((n) => n + PAGE_SIZE)}
        />
      </div>
    ) : (
      // Tool cards, sectioned per the active Group-by mode.
      <>
        {groupSections
          .filter((section) => groupedTools[section.key])
          .map((section, i) => (
            <div key={section.key} data-testid={`tool-group-${section.key}`}>
              <CardGrid
                title={section.label}
                aside={i === 0 ? listAside : undefined}
                cards={cardsFor(groupedTools[section.key])}
              />
            </div>
          ))}
      </>
    )

  const heroTakeaway = useMemo(() => {
    const count = startHere.steps.length
    if (count === 0) return PILOT_BUSINESS_TOOLS.takeaway
    const word = STEP_COUNT_WORDS[count] ?? String(count) // eslint-disable-line security/detect-object-injection
    const trail = startHere.steps.map((s) => s.label).join(' → ')
    return `Follow the ${word}-step sequence (${trail}); every tool starts with fictional sample data.`
  }, [startHere.steps])

  return (
    <ListPage
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6"
      header={
        <PageHeader
          title={businessToolsHeading.title}
          decision={PILOT_BUSINESS_TOOLS.decision}
          takeaway={heroTakeaway}
          titleClassName="page-title"
          count={{ value: BUSINESS_TOOLS.length, unit: 'tools' }}
          forYou={
            selectedPersona
              ? {
                  role: PERSONAS[selectedPersona].label,
                  content: <p data-testid="persona-page-note">{startHere.guidance}</p>,
                }
              : undefined
          }
        />
      }
      learningFrame={
        <LearningFrame
          variant="light"
          establishes={PILOT_BUSINESS_TOOLS.learningFrame.establishes}
          doesNot={PILOT_BUSINESS_TOOLS.learningFrame.doesNot}
        />
      }
      filters={filters}
      activeFilters={{ filters: activeFilterChips, onClearAll: resetFilters }}
      tiles={activeFilterChips.length === 0 ? tiles : undefined}
      facets={isMobileShell ? undefined : facetColumn}
      facetsLabel="Filter the tools"
      main={main}
      nextAction={
        <NextAction
          hubStep={PILOT_BUSINESS_TOOLS.nextAction.hubStep}
          ownToolsStep={PILOT_BUSINESS_TOOLS.nextAction.ownToolsStep}
        />
      }
    />
  )
}

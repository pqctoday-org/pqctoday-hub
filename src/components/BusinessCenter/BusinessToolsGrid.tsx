// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, useEffect, useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { businessToolRank } from '@/data/businessToolRank'
import { filterBusinessTools } from '@/data/businessToolFilters'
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
  FacetPill,
  FilterRow,
  OutputKindChip,
  PageHeader,
  StepStrip,
  verbLabel,
} from '@/components/grammar'
import { outputKindOf } from './lib/outputKind'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { CSWP39_ZONE_ORDER, CSWP39_ZONE_DETAILS, type ZoneId } from '@/data/cswp39ZoneData'
import { PHASE_ORDER, FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import { logBusinessToolsSearch, logBusinessToolsFilter } from '@/utils/analytics'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { MobileBusinessToolsView } from '@/components/Mobile/screens/MobileBusinessToolsView'
import { usePersonaStore } from '@/store/usePersonaStore'
import { getBusinessRoleSequence } from '@/data/businessRoleConfig'

// Badge shown only for the non-default (technical) audiences, so an executive can
// tell at a glance which tools are meant for architects/developers. Business/GRC
// tools — the vast majority — carry no badge (they are the expected default).
const AUDIENCE_BADGE: Record<Exclude<BusinessToolAudience, 'business'>, string> = {
  architect: 'For architects',
  developer: 'For developers',
}

// Every tool already carries CSWP.39 zone / framework-phase / audience metadata
// in the registry — these facets expose it in the grid's filter UI (additive,
// on top of the existing category + text search).
const ZONE_FILTER_ITEMS = [
  { id: 'all', label: 'All Zones' },
  ...CSWP39_ZONE_ORDER.map((z) => ({ id: z, label: CSWP39_ZONE_DETAILS[z].title })),
]
const PHASE_FILTER_ITEMS = [
  { id: 'all', label: 'All Phases' },
  ...PHASE_ORDER.map((p) => ({ id: p, label: FRAMEWORK_PHASES[p].name })),
]
const AUDIENCE_FILTER_ITEMS: { id: string; label: string }[] = [
  { id: 'all', label: 'All Audiences' },
  { id: 'business', label: 'Business / GRC' },
  { id: 'architect', label: 'Architect' },
  { id: 'developer', label: 'Developer' },
]

/** Query-param names for the grid's five facets, plus the grouping mode. */
const PARAM = {
  q: 'q',
  category: 'cat',
  zone: 'zone',
  phase: 'phase',
  audience: 'audience',
  group: 'group',
} as const

// WS6c: the zone/phase metadata every tool already carries was only ever
// exposed as a *filter* (narrow to one zone, lose everything else). Grouping
// is the other half — see the whole catalogue organized by zone or phase at
// once, the same way it's always been organized by category. `groupBy`
// defaults to 'category' so today's view is unchanged unless a visitor
// explicitly asks for the other lens.
type GroupMode = 'category' | 'phase' | 'zone'
const GROUP_MODE_ITEMS: { id: GroupMode; label: string }[] = [
  { id: 'category', label: 'Category' },
  { id: 'phase', label: 'Framework phase' },
  { id: 'zone', label: 'CSWP.39 zone' },
]

export const BusinessToolsGrid = () => {
  const isMobileShell = useIsMobileShell()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const startHere = getBusinessRoleSequence(selectedPersona)
  // WS6b (2026-08-02) — all five facets live in the URL. They were local
  // useState, so no filtered view of the Command Center was linkable,
  // shareable, or reachable from another surface: the grid filtered correctly
  // and then threw the result away on navigation. Mirrors the `update()`
  // pattern in Algorithms/IndustryLandscapeView.tsx, including `replace: true`
  // so filtering does not stack history entries.
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  useCatalogResultFocus(!isMobileShell && location.state?.focusBusinessTool, 'business')

  const searchQuery = searchParams.get(PARAM.q) ?? ''
  const activeCategory = searchParams.get(PARAM.category)
  const zoneFilter = (searchParams.get(PARAM.zone) ?? 'all') as 'all' | ZoneId
  const phaseFilter = (searchParams.get(PARAM.phase) ?? 'all') as 'all' | PhaseId
  const audienceFilter = (searchParams.get(PARAM.audience) ?? 'all') as 'all' | BusinessToolAudience
  const groupBy = (searchParams.get(PARAM.group) ?? 'category') as GroupMode

  const update = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(updates)) {
            // `all` and empty string are the defaults — omit them so a default
            // view has a clean URL rather than ?zone=all&phase=all&...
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

  const setSearchQuery = useCallback((v: string) => update({ [PARAM.q]: v }), [update])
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
  // 'category' is the default lens (matches every prior release), so it is
  // omitted from the URL the same way 'all' is for the other facets — a
  // default view keeps a clean URL.
  const setGroupBy = useCallback(
    (v: GroupMode) => update({ [PARAM.group]: v === 'category' ? null : v }),
    [update]
  )

  useEffect(() => {
    if (!searchQuery.trim()) return
    const t = window.setTimeout(() => logBusinessToolsSearch(searchQuery), 600)
    return () => window.clearTimeout(t)
  }, [searchQuery])

  const filteredTools = useMemo(
    () => filterBusinessTools(BUSINESS_TOOLS, searchParams),
    [searchParams]
  )

  // Section order + label per grouping mode. `frameworkPhase`/`cswp39Zone` are
  // required (non-optional) fields on every BusinessTool — verified against
  // businessToolsRegistry.tsx — so grouping by either needs no "uncategorized"
  // fallback bucket the way an optional field would.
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

  // Round 9, wave 1.4 (2026-09-19) — persona-ranked inside each group: the
  // role's recommended sequence first (in sequence order), then tools whose
  // audience is the role's, then registry order. Grid position was the
  // strongest predictor of a business tool being found (WS17: r = 0.81) and
  // it was the same fixed order for every visitor; now nobody is "position 19
  // of 19" for the role the tool was written for. No persona: registry order.
  // The rule itself lives in data/businessToolRank so the phone catalogue ranks
  // the same way.
  const rankFor = useCallback(
    (t: (typeof filteredTools)[number]): number => businessToolRank(t, selectedPersona, startHere),
    [selectedPersona, startHere]
  )
  // A tool opened from here remembers the catalogue's filters, so its back
  // button returns to the same filtered view (BusinessToolRoute reads it).
  const filterSearch = searchParams.toString()
  const toolLinkState: BusinessToolsLinkState = {
    fromToolsSearch: filterSearch ? `?${filterSearch}` : '',
  }
  const isUnfilteredView =
    !searchQuery.trim() &&
    !activeCategory &&
    zoneFilter === 'all' &&
    phaseFilter === 'all' &&
    audienceFilter === 'all'
  const groupedTools: Record<string, typeof filteredTools> = {}
  for (const section of groupSections) {
    const tools = filteredTools
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => groupKeyFor(t) === section.key)
      .sort((a, b) => rankFor(a.t) - rankFor(b.t) || a.i - b.i)
      .map(({ t }) => t)
    if (tools.length > 0) groupedTools[section.key] = tools
  }

  // mobile-ux-layer Phase 9: placed after every hook above (React rules; the
  // desktop-only ones just run and are discarded) but before the desktop
  // JSX — a pure early return with zero risk to the flag-off path (Rule 1).
  // BusinessToolsGrid takes no simEmbed-style prop and is never rendered
  // inside the simulation, so this needs no second guard.
  if (isMobileShell) {
    return <MobileBusinessToolsView />
  }

  const emptyFilters =
    searchQuery.trim() || zoneFilter !== 'all' || phaseFilter !== 'all' || audienceFilter !== 'all'
  const activeFilterWords = [
    searchQuery.trim() ? `Search: “${searchQuery.trim()}”` : null,
    activeCategory ? `Category: ${activeCategory}` : null,
    zoneFilter !== 'all' ? `Zone: ${CSWP39_ZONE_DETAILS[zoneFilter].title}` : null,
    phaseFilter !== 'all' ? `Phase: ${FRAMEWORK_PHASES[phaseFilter].name}` : null,
    audienceFilter !== 'all'
      ? `Audience: ${AUDIENCE_FILTER_ITEMS.find((i) => i.id === audienceFilter)?.label}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <PageHeader
        title="Business Tools"
        titleClassName="page-title"
        summary="Interactive planning and governance tools for PQC migration — ROI calculators, RACI builders, vendor scorecards, and more."
        count={{ value: filteredTools.length, unit: filteredTools.length === 1 ? 'tool' : 'tools' }}
      />

      {/* Search + category facet (?cat=) */}
      <FilterRow
        facetKey={PARAM.category}
        facets={BUSINESS_CATEGORIES.map((cat) => ({
          slug: cat,
          label: cat,
          count: BUSINESS_TOOLS.filter((t) => t.category === cat).length,
        }))}
        value={activeCategory}
        onFacetChange={(next) => {
          if (next !== activeCategory) logBusinessToolsFilter(next)
          setActiveCategory(next)
        }}
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          label: 'Search business tools',
          dataAttrs: { 'data-business-search': '' },
        }}
      />

      {/* Zone / phase / audience facets — same registry metadata each tool card
          already carries, just exposed as filters (additive to category + text). */}
      <div
        role="group"
        aria-label="Filter by zone, phase, or audience"
        className="flex flex-wrap items-center gap-2"
      >
        <FilterDropdown
          items={ZONE_FILTER_ITEMS}
          selectedId={zoneFilter}
          onSelect={(id) => {
            logBusinessToolsFilter(id === 'all' ? null : `zone:${id}`)
            setZoneFilter(id as 'all' | ZoneId)
          }}
          label="Zone"
          size="sm"
          noContainer
          className="max-md:[&_button]:min-h-[44px]"
        />
        <FilterDropdown
          items={PHASE_FILTER_ITEMS}
          selectedId={phaseFilter}
          onSelect={(id) => {
            logBusinessToolsFilter(id === 'all' ? null : `phase:${id}`)
            setPhaseFilter(id as 'all' | PhaseId)
          }}
          label="Phase"
          size="sm"
          noContainer
          className="max-md:[&_button]:min-h-[44px]"
        />
        <FilterDropdown
          items={AUDIENCE_FILTER_ITEMS}
          selectedId={audienceFilter}
          onSelect={(id) => {
            logBusinessToolsFilter(id === 'all' ? null : `audience:${id}`)
            setAudienceFilter(id as 'all' | BusinessToolAudience)
          }}
          label="Audience"
          size="sm"
          noContainer
          className="max-md:[&_button]:min-h-[44px]"
        />
      </div>

      {/* WS6c: how the grid is sectioned — independent of the facets above,
          which narrow WHICH tools show; this changes how the remaining
          ones are organized into headed groups. */}
      <div role="group" aria-label="Group tools by" className="flex flex-wrap items-center gap-2">
        <span className="type-eyebrow">Group by</span>
        {GROUP_MODE_ITEMS.map((mode) => (
          <FacetPill
            key={mode.id}
            label={mode.label}
            pressed={groupBy === mode.id}
            onToggle={() => setGroupBy(mode.id)}
          />
        ))}
      </div>

      {/* Start-here sequence — only on the unfiltered view, so it reads as a
          suggested path without fighting an active search, category, zone,
          phase or audience filter. */}
      {isUnfilteredView && (
        <section className="flex flex-col gap-2">
          <h2 className="type-eyebrow">{startHere.heading}</h2>
          <StepStrip
            label={startHere.heading}
            steps={startHere.steps.map((st) => ({ id: st.id, label: st.label }))}
            currentId=""
            onSelect={(id) => navigate(`/business/tools/${id}`, { state: toolLinkState })}
          />
        </section>
      )}

      {/* Empty state */}
      {Object.keys(groupedTools).length === 0 && (
        <CardGrid
          title="Business tools"
          hideTitle
          cards={[]}
          emptyThing="tools"
          activeFilter={activeFilterWords}
          onClearFilters={
            emptyFilters || activeCategory
              ? () =>
                  update({
                    [PARAM.q]: null,
                    [PARAM.category]: null,
                    [PARAM.zone]: null,
                    [PARAM.phase]: null,
                    [PARAM.audience]: null,
                  })
              : undefined
          }
        />
      )}

      {/* Tool cards, sectioned per the active Group-by mode */}
      {groupSections.map((section) => {
        const tools = groupedTools[section.key]
        if (!tools) return null
        return (
          <div key={section.key} data-testid={`tool-group-${section.key}`}>
            <CardGrid
              title={section.label}
              cards={tools.map((tool) => {
                const kind = outputKindOf(tool.id)
                return {
                  id: tool.id,
                  title: tool.name,
                  dataAttrs: { 'data-business-result': tool.id },
                  chips: (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {kind && <OutputKindChip word={kind} />}
                      {tool.audience && tool.audience !== 'business' && (
                        <Chip family="category" word={AUDIENCE_BADGE[tool.audience]} />
                      )}
                      <Chip family="category" word={`CSWP.39 ${tool.cswp39SectionRef}`} />
                    </div>
                  ),
                  body: tool.description,
                  action: {
                    label: verbLabel('open'),
                    ariaLabel: `${verbLabel('open')} ${tool.name}`,
                    href: `/business/tools/${tool.id}`,
                    state: toolLinkState,
                    dataAttrs: { 'data-business-open': '' },
                  },
                }
              })}
            />
          </div>
        )
      })}
    </div>
  )
}

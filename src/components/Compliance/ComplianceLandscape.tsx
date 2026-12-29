// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Landscape tab (handoff 5.2, row 9): one card per jurisdiction (block 6), the three pillars as
 * the page's one facet (`scheme`), three stat tiles (block 4), and the entries as a record list
 * (block 1) or a data table (block 2), 25 at a time. A row opens the one record viewer.
 *
 * Presentation only: the filters, the sort, the role reduction and the semantic search keep the
 * logic they had (landscapeModel.ts); the framework's detail lives in the viewer.
 */
import { JurisdictionFlags, JurisdictionList } from '@/components/common/JurisdictionFlags'
import { useEffect, useMemo, useState } from 'react'
import { Info } from 'lucide-react'
import {
  CardGrid,
  Chip,
  DataTable,
  FacetPill,
  FilterRow,
  RecordList,
  RoleButton,
  StatTiles,
  verbLabel,
  type DataColumn,
  type GridCard,
  type StatTile,
} from '@/components/grammar'
import {
  complianceFrameworks,
  type ComplianceFramework,
  type DeadlinePhase,
  type RegionBloc,
} from '@/data/complianceData'
import { usePersonaStore } from '@/store/usePersonaStore'
import { isComplianceFrameworkEmphasized } from '@/data/personaConfig'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { NAICS_LABELS, resolveToNaicsSet } from '@/components/common/SectorFilter'
import { type ViewMode } from '@/components/Library/ViewToggle'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { SemanticSearchHint } from '@/components/common/SemanticSearchHint'
import { useTrustTierFilter } from '@/components/common/TrustTierFilter'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { extractYear } from '@/utils/deadlineUrgency'
import {
  DEADLINE_FILTER_OPTIONS,
  FRAMEWORK_SORT_OPTIONS,
  FULL_LANDSCAPE_KEY,
  PQC_WORD_NOTE,
  REGION_CONTEXT,
  deadlineLine,
  filterFrameworks,
  hasPQCMandate,
  jurisdictionSummaries,
  pqcRequirementWord,
  type FrameworkSortOption,
  type LandscapeFilterState,
} from './landscapeModel'
import {
  PILLAR_DEFS,
  frameworksForPillar,
  pillarCounts,
  type PillarId,
} from './redesign/pillarModel'

export type { FrameworkSortOption } from './landscapeModel'

const frameworkTag = (id: string) => `CMP:${id}`
const NO_REGION_SCOPE: readonly RegionBloc[] = []

interface ComplianceLandscapeProps {
  /** Pre-filtered set of frameworks to display. Defaults to all complianceFrameworks. */
  frameworks?: ComplianceFramework[]
  /** The pillar (`scheme` facet) the list shows; without it the list shows every pillar. */
  activePillar?: PillarId
  onPillarChange?: (pillar: PillarId) => void
  /** Controlled filter state (lifted to ComplianceView for URL sync) */
  orgFilter?: string
  industryFilter?: string
  regionFilter?: RegionBloc | 'All'
  /** Persona-default region blocs, applied only while `regionFilter` is 'All'.
   *  Shown as a dismissible control; a deep-linked framework outside it still shows. */
  regionScope?: readonly RegionBloc[]
  onDismissRegionScope?: () => void
  countryFilter?: string
  deadlineFilter?: 'All' | DeadlinePhase
  searchText?: string
  searchInputValue?: string
  sortBy?: FrameworkSortOption
  viewMode?: ViewMode
  onOrgFilterChange?: (org: string) => void
  onIndustryFilterChange?: (ind: string) => void
  onRegionFilterChange?: (region: RegionBloc | 'All') => void
  onCountryFilterChange?: (country: string) => void
  onDeadlineFilterChange?: (phase: 'All' | DeadlinePhase) => void
  onSearchTextChange?: (text: string) => void
  onSortByChange?: (sort: FrameworkSortOption) => void
  onViewModeChange?: (mode: ViewMode) => void
  /** When set, scroll to and ring-highlight this framework's row for 3 s */
  highlightFrameworkId?: string | null
  /** The framework whose viewer is open: its row is marked. */
  openFrameworkId?: string | null
  /** A row opens the framework in the one record viewer. */
  onSelectFramework?: (fw: ComplianceFramework) => void
  /** Reports the rows this landscape shows now, after its own filters and role set. */
  onVisibleFrameworksChange?: (frameworks: ComplianceFramework[]) => void
}

export function ComplianceLandscape({
  frameworks: frameworksProp,
  activePillar,
  onPillarChange,
  onVisibleFrameworksChange,
  orgFilter: orgFilterProp,
  industryFilter: industryFilterProp,
  regionFilter: regionFilterProp,
  regionScope = NO_REGION_SCOPE,
  onDismissRegionScope,
  countryFilter: countryFilterProp,
  deadlineFilter: deadlineFilterProp,
  searchText: searchTextProp,
  searchInputValue: searchInputValueProp,
  sortBy: sortByProp,
  viewMode: viewModeProp,
  highlightFrameworkId,
  openFrameworkId,
  onOrgFilterChange,
  onIndustryFilterChange,
  onRegionFilterChange,
  onCountryFilterChange,
  onDeadlineFilterChange,
  onSearchTextChange,
  onSortByChange,
  onViewModeChange,
  onSelectFramework,
}: ComplianceLandscapeProps = {}) {
  const allFrameworks = frameworksProp ?? complianceFrameworks
  const sourceFrameworks = useMemo(
    () => (activePillar ? frameworksForPillar(activePillar, allFrameworks) : allFrameworks),
    [activePillar, allFrameworks]
  )
  const pillarTotals = useMemo(() => pillarCounts(allFrameworks), [allFrameworks])
  const { selectedIndustries, selectedPersona } = usePersonaStore()
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const showOnlyMine = useComplianceSelectionStore((s) => s.showOnlyMine)
  const setShowOnlyMine = useComplianceSelectionStore((s) => s.setShowOnlyMine)

  // Filter state: controlled from the parent when props are given, local otherwise.
  const [localOrg, setLocalOrg] = useState<string>('All')
  const [localIndustry, setLocalIndustry] = useState<string>(
    selectedIndustries.length === 1 ? selectedIndustries[0] : 'All'
  )
  const [localRegion, setLocalRegion] = useState<RegionBloc | 'All'>('All')
  const [localCountry, setLocalCountry] = useState<string>('All')
  const [localDeadline, setLocalDeadline] = useState<'All' | DeadlinePhase>('All')
  const [localSearch, setLocalSearch] = useState<string>('')
  const [localSort, setLocalSort] = useState<FrameworkSortOption>('deadline')
  const [localView, setLocalView] = useState<ViewMode>('cards')
  const [showMoreFilters, setShowMoreFilters] = useState(
    () =>
      (orgFilterProp ?? 'All') !== 'All' ||
      (industryFilterProp ?? 'All') !== 'All' ||
      (countryFilterProp ?? 'All') !== 'All'
  )
  const [pqcRequiredOnly, setPqcRequiredOnly] = useState(false)
  const [hasDeadlineOnly, setHasDeadlineOnly] = useState(false)
  const tierFilter = useTrustTierFilter()

  const orgFilter = orgFilterProp ?? localOrg
  const industryFilter = industryFilterProp ?? localIndustry
  const regionFilter = regionFilterProp ?? localRegion
  const countryFilter = countryFilterProp ?? localCountry
  const deadlineFilter = deadlineFilterProp ?? localDeadline
  const searchInputVal = searchInputValueProp ?? localSearch
  const searchFilterText = searchTextProp ?? localSearch
  const sortBy = sortByProp ?? localSort
  const viewMode = viewModeProp ?? localView
  const secondaryFilterCount =
    (orgFilter !== 'All' ? 1 : 0) +
    (industryFilter !== 'All' ? 1 : 0) +
    (countryFilter !== 'All' ? 1 : 0)

  // Semantic supplement: "banking sector cryptographic resilience" surfaces DORA, PCI-DSS and MAS
  // without the reader recalling the framework name.
  const semantic = useSemanticSearch('compliance', searchFilterText, { limit: 30 })
  const semanticIds = useMemo(
    () =>
      semantic.mode === 'semantic' ? new Set(semantic.hits.map((h) => h.id.toLowerCase())) : null,
    [semantic.mode, semantic.hits]
  )

  const setOrgFilter = onOrgFilterChange ?? setLocalOrg
  const setIndustryFilter = onIndustryFilterChange ?? setLocalIndustry
  const setRegionFilter = onRegionFilterChange ?? setLocalRegion
  const setCountryFilter = onCountryFilterChange ?? setLocalCountry
  const setDeadlineFilter = onDeadlineFilterChange ?? setLocalDeadline
  const setSearchText = onSearchTextChange ?? setLocalSearch
  const setSortBy = onSortByChange ?? setLocalSort
  const setViewMode = onViewModeChange ?? setLocalView

  // Organization, industry and country options come from the full dataset, so a non-empty facet is
  // never hidden by the active pillar.
  const orgItems = useMemo(() => {
    const orgs = new Set<string>()
    for (const fw of complianceFrameworks) if (fw.enforcementBody) orgs.add(fw.enforcementBody)
    return [
      { id: 'All', label: 'All Organizations' },
      ...[...orgs].sort().map((o) => ({ id: o, label: o })),
    ]
  }, [])

  // Industry options are grouped BY DISPLAY LABEL, not by NAICS code, and the option id is the
  // label: NAICS splits some sectors across two codes that share one name (retail is 44 and 45),
  // and keying by code showed two identical-looking choices that matched different rows.
  // `resolveToNaicsSet` resolves a label back to every code it covers, and a legacy `?ind=52`
  // link still works.
  const industryItems = useMemo(() => {
    const labelToCodes = new Map<string, string[]>()
    for (const fw of complianceFrameworks) {
      for (const c of fw.naicsCodes ?? []) {
        // eslint-disable-next-line security/detect-object-injection
        const label = NAICS_LABELS[c] ?? c
        if (!labelToCodes.has(label)) labelToCodes.set(label, [])
        const codes = labelToCodes.get(label)!
        if (!codes.includes(c)) codes.push(c)
      }
    }
    const items = [...labelToCodes.entries()]
      .map(([label, codes]) => ({ id: label, label: `${label} (${codes.sort().join('/')})` }))
      .sort((a, b) => a.label.localeCompare(b.label))
    // Surface an active value the vocabulary does not know rather than falling back to "Industry".
    const activeLabel = NAICS_LABELS[industryFilter] ?? industryFilter
    if (industryFilter !== 'All' && !items.some((i) => i.id === activeLabel)) {
      items.push({ id: activeLabel, label: activeLabel })
    }
    return [{ id: 'All', label: 'All Industries' }, ...items]
  }, [industryFilter])

  // Normalise the active value to the option id it belongs to, so a legacy code link or an alias
  // link highlights the canonical option. Only when the value resolves to exactly ONE sector.
  const industryFilterId = useMemo(() => {
    if (industryFilter === 'All') return 'All'
    // eslint-disable-next-line security/detect-object-injection
    const direct = NAICS_LABELS[industryFilter]
    if (direct) return direct
    const codes = resolveToNaicsSet(industryFilter)
    if (codes.length === 1) {
      const label = NAICS_LABELS[codes[0]]
      if (label) return label
    }
    return industryFilter
  }, [industryFilter])

  const countryItems = useMemo(() => {
    const counts = new Map<string, number>()
    for (const fw of complianceFrameworks) {
      const seen = new Set<string>()
      for (const c of fw.countries) {
        const trimmed = c.trim()
        if (!trimmed || seen.has(trimmed)) continue
        counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1)
        seen.add(trimmed)
      }
    }
    return [
      { id: 'All', label: 'All Countries' },
      ...[...counts.keys()].sort().map((c) => ({
        id: c,
        label: `${c} (${counts.get(c) ?? 0})`,
        icon: <JurisdictionFlags label={c} />,
      })),
    ]
  }, [])

  // The persona's default region blocs arrive as a fresh array each render; the key says when they change.
  const regionScopeKey = regionScope.join('|')
  const filterState = useMemo<LandscapeFilterState>(
    () => ({
      org: orgFilter,
      industry: industryFilter,
      region: regionFilter,
      regionScope,
      highlightId: highlightFrameworkId,
      country: countryFilter,
      deadline: deadlineFilter,
      search: searchFilterText,
      semanticIds,
      showOnlyMine,
      myFrameworks,
      sort: sortBy,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- regionScope is keyed by regionScopeKey
    [
      orgFilter,
      industryFilter,
      regionFilter,
      regionScopeKey,
      highlightFrameworkId,
      countryFilter,
      deadlineFilter,
      searchFilterText,
      semanticIds,
      showOnlyMine,
      myFrameworks,
      sortBy,
    ]
  )
  const baseFrameworks = useMemo(
    () => filterFrameworks(sourceFrameworks, filterState),
    [sourceFrameworks, filterState]
  )
  // The jurisdiction cards count every region, so the one picked still shows its neighbours.
  const forCards = useMemo(
    () => filterFrameworks(sourceFrameworks, filterState, { skipRegion: true }),
    [sourceFrameworks, filterState]
  )

  // Quick-filter toggles applied on top of the base result.
  const displayedFrameworks = useMemo(
    () =>
      pqcRequiredOnly
        ? baseFrameworks.filter((f) => hasPQCMandate(f.pqcRequirement))
        : hasDeadlineOnly
          ? baseFrameworks.filter((f) => extractYear(f.deadline) !== null)
          : baseFrameworks,
    [baseFrameworks, pqcRequiredOnly, hasDeadlineOnly]
  )

  /**
   * Role reduction (B+ remediation 4.6): a persona with an emphasis set sees that set, and the
   * rest sits behind one control. Two limits: it applies only when no other filter is narrowing
   * (a second invisible filter would make the count lie), and EXPANSION STICKS (owner decision,
   * 10 Aug 2026): once a reader opens the full landscape it stays open across visits.
   */
  const [fullLandscapeOpen, setFullLandscapeOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(FULL_LANDSCAPE_KEY) === '1'
    } catch {
      return false
    }
  })
  const emphasisSet = selectedPersona
    ? displayedFrameworks.filter((f) => isComplianceFrameworkEmphasized(selectedPersona, f.id))
    : []
  // Any other narrowing (an org, region, country, deadline, search, "mine", or a PQC or deadline
  // switch) counts as the reader having narrowed it. The industry filter is left out: it defaults
  // to the persona's own industry, so it is not something the reader picked here.
  const readerNarrowed =
    orgFilter !== 'All' ||
    regionFilter !== 'All' ||
    countryFilter !== 'All' ||
    deadlineFilter !== 'All' ||
    searchFilterText.trim() !== '' ||
    showOnlyMine ||
    pqcRequiredOnly ||
    hasDeadlineOnly
  const roleReductionActive =
    !fullLandscapeOpen &&
    !readerNarrowed &&
    emphasisSet.length > 0 &&
    emphasisSet.length < displayedFrameworks.length
  const gridFrameworks = roleReductionActive ? emphasisSet : displayedFrameworks
  const hiddenByRole = displayedFrameworks.length - gridFrameworks.length

  // Report the rows shown, keyed by their ids so an unchanged list does not re-report. The objects
  // follow the data: a refresh that keeps the ids still reports the new rows.
  const visibleKey = gridFrameworks.map((f) => f.id).join('|')
  useEffect(() => {
    onVisibleFrameworksChange?.(roleReductionActive ? emphasisSet : displayedFrameworks)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by visibleKey and the displayed set
  }, [visibleKey, displayedFrameworks, onVisibleFrameworksChange])

  const openFullLandscape = () => {
    setFullLandscapeOpen(true)
    try {
      localStorage.setItem(FULL_LANDSCAPE_KEY, '1')
    } catch {
      /* storage unavailable: the reduction simply reapplies next visit */
    }
  }

  // Scroll to and briefly ring a framework's row when deep-linked via ?framework=<id>.
  useScrollToDeepLinkTarget(
    highlightFrameworkId ?? null,
    highlightFrameworkId
      ? `[data-record-tag="${CSS.escape(frameworkTag(highlightFrameworkId))}"]`
      : null
  )

  const pqcCount = displayedFrameworks.filter((f) => hasPQCMandate(f.pqcRequirement)).length
  const deadlineCount = displayedFrameworks.filter((f) => extractYear(f.deadline) !== null).length

  const byTag = useMemo(
    () => new Map(gridFrameworks.map((f) => [frameworkTag(f.id), f])),
    [gridFrameworks]
  )
  const open = (tag: string) => {
    const fw = byTag.get(tag)
    if (fw) onSelectFramework?.(fw)
  }
  const openTag = openFrameworkId ? frameworkTag(openFrameworkId) : null

  const pqcChip = (fw: ComplianceFramework) => (
    <Chip
      family="category"
      word={pqcRequirementWord(fw.pqcRequirement)}
      title={PQC_WORD_NOTE[pqcRequirementWord(fw.pqcRequirement)]}
    />
  )
  const forYouChip = (fw: ComplianceFramework) =>
    isComplianceFrameworkEmphasized(selectedPersona, fw.id) ? (
      <Chip family="category" word="For you" title="Highly relevant to your role" />
    ) : null

  const clearFilters = () => {
    setPqcRequiredOnly(false)
    setHasDeadlineOnly(false)
    setSearchText('')
    setRegionFilter('All')
    setDeadlineFilter('All')
    setOrgFilter('All')
    setIndustryFilter('All')
    setCountryFilter('All')
    if (showOnlyMine) setShowOnlyMine(false)
  }
  const anyFilter = readerNarrowed || secondaryFilterCount > 0 || pqcRequiredOnly || hasDeadlineOnly

  const tiles: StatTile[] = [
    {
      id: 'entries',
      label: pqcRequiredOnly || hasDeadlineOnly ? 'Shown' : 'Entries',
      value: String(displayedFrameworks.length),
    },
    {
      id: 'pqc',
      label: 'Requires or expects PQC',
      value: String(pqcCount),
      title: pqcRequiredOnly
        ? 'Clear PQC filter'
        : 'Show only entries that require PQC (yes), require it for part of their scope (partial), or are expected to require it (expected, not yet codified)',
      pressed: pqcRequiredOnly,
      onSelect: () => {
        setPqcRequiredOnly((v) => !v)
        setHasDeadlineOnly(false)
      },
    },
    {
      id: 'deadlines',
      label: 'Explicit deadlines',
      value: String(deadlineCount),
      title: hasDeadlineOnly
        ? 'Clear deadline filter'
        : 'Show only entries with explicit deadlines',
      pressed: hasDeadlineOnly,
      onSelect: () => {
        setHasDeadlineOnly((v) => !v)
        setPqcRequiredOnly(false)
      },
    },
  ]

  // One card per jurisdiction. The picked one carries its short paragraph of context.
  const regionCards: GridCard[] = jurisdictionSummaries(forCards).map((s) => {
    const selected = regionFilter === s.region
    const context = selected ? REGION_CONTEXT[s.region] : undefined
    return {
      id: s.region,
      title: s.region,
      selected,
      body: (
        <div className="flex flex-col gap-2">
          <p className="type-small text-muted-foreground">
            {s.total} {s.total === 1 ? 'entry' : 'entries'} · {s.pqc} require or expect PQC
          </p>
          {context && <p className="type-small">{context.body}</p>}
        </div>
      ),
      action: {
        label: verbLabel('open'),
        ariaLabel: `Show only ${s.region}`,
        pressed: selected,
        onClick: () => setRegionFilter(selected ? 'All' : s.region),
      },
    }
  })

  const rowMeta = (fw: ComplianceFramework) =>
    [
      fw.enforcementBody,
      fw.countries.length ? <JurisdictionList countries={fw.countries} /> : null,
      deadlineLine(fw),
    ].filter(Boolean)

  const columns: DataColumn<ComplianceFramework>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (fw) => <span className="type-body font-semibold break-words">{fw.label}</span>,
      phone: 'title',
      phoneText: (fw) => fw.label,
    },
    {
      key: 'publisher',
      header: 'Publisher / scheme body',
      render: (fw) => fw.enforcementBody,
      phone: 'meta',
      phoneText: (fw) => fw.enforcementBody,
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (fw) => deadlineLine(fw) ?? '',
      phone: 'meta',
      phoneText: (fw) => deadlineLine(fw) ?? '',
    },
    {
      key: 'countries',
      header: 'Countries',
      render: (fw) => <JurisdictionList countries={fw.countries} />,
    },
    {
      key: 'pqc',
      header: 'PQC',
      render: (fw) => (
        <span className="flex flex-wrap gap-1">
          {pqcChip(fw)}
          {forYouChip(fw)}
        </span>
      ),
      phone: 'status',
    },
  ]

  const emptyNote = searchFilterText.trim()
    ? semantic.loading
      ? 'Semantic search is still loading — results may update in a moment.'
      : semantic.mode === 'semantic'
        ? `Neither keyword nor semantic matching found a framework for “${searchFilterText.trim()}”. Try rephrasing, or clear a Region or Deadline filter to widen the scope.`
        : `No keyword match for “${searchFilterText.trim()}”. Semantic search is not yet available — try different terms, or clear a filter.`
    : undefined
  const listStatus = displayedFrameworks.length === 0 ? ('empty' as const) : undefined

  return (
    <div className="space-y-4">
      {activePillar && (
        <p className="type-small text-muted-foreground" data-testid="pillar-blurb">
          {PILLAR_DEFS.find((p) => p.id === activePillar)?.blurb}
        </p>
      )}

      <StatTiles title="Landscape counts" tiles={tiles} />
      {tierFilter.length > 0 && (
        <p className="flex items-center gap-1.5 type-small text-muted-foreground">
          <Info size={12} aria-hidden="true" />
          Trust tier filter active — some entries are hidden.
        </p>
      )}

      <FilterRow
        facetKey="scheme"
        facets={PILLAR_DEFS.map((p) => ({
          slug: p.id,
          label: p.title,
          count: pillarTotals[p.id],
        }))}
        value={activePillar ?? null}
        onFacetChange={(slug) => {
          if (slug) onPillarChange?.(slug as PillarId)
        }}
        search={{
          value: searchInputVal,
          onChange: setSearchText,
          label: 'Search standards',
        }}
        view={{ value: viewMode, onChange: setViewMode }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          items={DEADLINE_FILTER_OPTIONS}
          selectedId={deadlineFilter}
          onSelect={(id) => setDeadlineFilter(id as 'All' | DeadlinePhase)}
          defaultLabel="Deadline"
          noContainer
          opaque
        />
        <FilterDropdown
          items={FRAMEWORK_SORT_OPTIONS}
          selectedId={sortBy}
          onSelect={(id) => setSortBy(id as FrameworkSortOption)}
          defaultLabel="Sort"
          noContainer
          opaque
        />
        <RoleButton
          dense
          aria-expanded={showMoreFilters}
          onClick={() => setShowMoreFilters((v) => !v)}
        >
          {secondaryFilterCount > 0 ? `Filters (${secondaryFilterCount})` : 'More'}
        </RoleButton>
        {myFrameworks.length > 0 && (
          <FacetPill
            label={`My (${myFrameworks.length})`}
            pressed={showOnlyMine}
            onToggle={setShowOnlyMine}
          />
        )}
        {regionFilter === 'All' && regionScope.length > 0 && (
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => onDismissRegionScope?.()}
            aria-label="Show all regions"
            title="Narrowed to your region from your profile — click to show every region"
          >
            Your region: {regionScope.join(' + ')} · {verbLabel('showAll')}
          </RoleButton>
        )}
      </div>

      {(showMoreFilters || secondaryFilterCount > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            items={orgItems}
            selectedId={orgFilter}
            onSelect={setOrgFilter}
            defaultLabel="Organization"
            noContainer
            opaque
          />
          <FilterDropdown
            items={industryItems}
            selectedId={industryFilterId}
            onSelect={setIndustryFilter}
            defaultLabel="Industry"
            noContainer
            opaque
          />
          <FilterDropdown
            items={countryItems}
            selectedId={countryFilter}
            onSelect={setCountryFilter}
            defaultLabel="Country"
            noContainer
            opaque
          />
          {secondaryFilterCount > 0 && (
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => {
                setOrgFilter('All')
                setIndustryFilter('All')
                setCountryFilter('All')
              }}
            >
              Clear secondary
            </RoleButton>
          )}
        </div>
      )}

      <CardGrid
        title="Regions"
        cards={regionCards}
        emptyThing="regions"
        onClearFilters={anyFilter ? clearFilters : undefined}
      />

      <SemanticSearchHint
        mode={semantic.mode}
        loading={semantic.loading}
        query={searchFilterText}
        semanticHitCount={semantic.hits.length}
        noun="related frameworks"
      />

      {viewMode === 'cards' ? (
        <RecordList
          title="Entries"
          hideTitle
          rows={gridFrameworks}
          total={gridFrameworks.length}
          toRow={(fw) => ({
            tag: frameworkTag(fw.id),
            title: fw.label,
            meta: rowMeta(fw),
            metaLimit: 3,
            chips: (
              <span className="flex flex-wrap gap-1">
                {pqcChip(fw)}
                {forYouChip(fw)}
              </span>
            ),
          })}
          onOpen={open}
          openTag={openTag}
          status={listStatus}
          emptyThing="entries"
          activeFilter={emptyNote}
          onClearFilters={anyFilter ? clearFilters : undefined}
        />
      ) : (
        <DataTable
          title="Entries"
          hideTitle
          columns={columns}
          rows={gridFrameworks}
          getTag={(fw) => frameworkTag(fw.id)}
          onOpen={open}
          openTag={openTag}
          pageSize={25}
          status={listStatus}
          emptyThing="entries"
          activeFilter={emptyNote}
          onClearFilters={anyFilter ? clearFilters : undefined}
        />
      )}

      {/* The reduction says what it did and offers the way out, straight under the list. A page
          that quietly shows you 6 of 197 is worse than one that shows all 197: the count and the
          control are what make this a lens rather than a silent omission. */}
      {roleReductionActive && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="flex-1 type-small text-muted-foreground">
            Showing the {gridFrameworks.length} frameworks that matter most for your role.{' '}
            <span className="text-foreground">{hiddenByRole}</span> more are tracked and still
            searchable.
          </p>
          <RoleButton onClick={openFullLandscape}>{verbLabel('showAll')}</RoleButton>
        </div>
      )}

      {/* Once opened it stays open, so say so rather than leaving the reader wondering why the
          reduction stopped happening. */}
      {fullLandscapeOpen && emphasisSet.length > 0 && (
        <p className="type-small text-muted-foreground">
          Showing every framework, because you opened the full landscape earlier.{' '}
          <RoleButton
            emphasis="quiet"
            dense
            className="min-h-0 px-1 py-0 align-baseline"
            onClick={() => {
              setFullLandscapeOpen(false)
              try {
                localStorage.removeItem(FULL_LANDSCAPE_KEY)
              } catch {
                /* storage unavailable */
              }
            }}
          >
            Narrow it back to my role
          </RoleButton>
        </p>
      )}
    </div>
  )
}

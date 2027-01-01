// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The filter slots the Transition Guide and the Detailed Comparison share (decisions 63 and 114):
 * ONE filter row (the Role and Geography lens pills, the Region pills with counts, the search), the
 * filters in force, and the left facet column (Quick views, Family, Function, Security level, Status,
 * the CNSA 2.0 lens and Research needed). On a phone the row is the Filters sheet button and the
 * search, and the sheet holds the same groups.
 */
import { useMemo, useState, type ReactNode } from 'react'
import {
  FacetColumn,
  FilterRow,
  LensBar,
  type ActiveFilter,
  type FacetColumnGroup,
  type FacetOption,
} from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import type { AlgorithmDefaults } from '@/data/personaConfig'
import {
  CRYPTO_FAMILY_ITEMS,
  FUNCTION_ITEMS,
  REGION_ITEMS,
  STATUS_ITEMS,
  filterValueLabel,
  listedRegions,
} from './algorithmFilterOptions'
import { renamedIn } from './algorithmSearch'
import { transitionGroupKey } from './transitionGroups'
import { useIsNarrowDesktop } from './useIsNarrowDesktop'
import {
  passesAlgoFilterState,
  type ExplorerFilterState,
  type useAlgorithmExplorer,
} from './useAlgorithmExplorer'

export type AlgorithmExplorer = ReturnType<typeof useAlgorithmExplorer>
export type CatalogueTab = 'transition' | 'detailed'

const QUICK_VIEW_LABELS = {
  'nist-picks': 'NIST picks',
  'final-nist-standards': 'Final NIST standards',
} as const

/** The Region pills that show in the row; the rest are behind its More pill. */
const VISIBLE_REGIONS = 6

export interface CatalogueSlots {
  /** The ONE filter row (desktop) or the Filters sheet button and the search (phone). */
  filters: ReactNode
  activeFilters: { filters: ActiveFilter[]; onClearAll: () => void }
  /**
   * Clear filters: every filter off, then focus moves to the search box, so a keyboard reader whose
   * Clear filters button disappears with the filters is not dropped at the top of the page.
   */
  clearFilters: () => void
  /** The left facet column; undefined on a phone (its groups are in the Filters sheet). */
  facets: ReactNode
  /** How many rows each filter value would show (for the At a glance tiles). */
  countWith: (patch: Partial<ExplorerFilterState>) => number
  filterState: ExplorerFilterState
}

export function useCatalogueSlots({
  x,
  tab,
  selectedPersona,
  personaDefaults,
}: {
  x: AlgorithmExplorer
  tab: CatalogueTab
  selectedPersona: PersonaId | null
  personaDefaults: AlgorithmDefaults
}): CatalogueSlots {
  const isPhone = useIsMobileShell()
  const isNarrow = useIsNarrowDesktop()
  const [searchFocusToken, setSearchFocusToken] = useState(0)
  const clearFilters = () => {
    x.handleClearAllFilters()
    setSearchFocusToken((n) => n + 1)
  }
  const {
    quickView,
    filterCryptoFamily,
    filterFunction,
    filterSecurityLevel,
    filterRegion,
    filterStatus,
    cnsaLens,
    researchGapOnly,
    searchQuery,
    semanticAlgoNameSet,
  } = x

  const filterState = useMemo<ExplorerFilterState>(
    () => ({
      quickView,
      family: filterCryptoFamily,
      fn: filterFunction,
      level: filterSecurityLevel,
      region: filterRegion,
      status: filterStatus,
      cnsa: cnsaLens,
      gap: researchGapOnly,
      q: searchQuery,
    }),
    [
      quickView,
      filterCryptoFamily,
      filterFunction,
      filterSecurityLevel,
      filterRegion,
      filterStatus,
      cnsaLens,
      researchGapOnly,
      searchQuery,
    ]
  )

  const countWith = (patch: Partial<ExplorerFilterState>): number => {
    const f = { ...filterState, ...patch }
    // The Transition Guide lists one row per classical algorithm (decision 64): count those, not paths.
    return tab === 'transition'
      ? new Set(x.transitionData.filter((t) => x.matchesTransition(t, f)).map(transitionGroupKey))
          .size
      : x.algorithmData.filter((a) => passesAlgoFilterState(a, f, semanticAlgoNameSet)).length
  }

  // ── The Region pills, with counts, most rows first. A joint BSI/ANSSI row counts under both ──
  const regions = useMemo(() => {
    const names = new Set<string>()
    const rows: { region: string }[] = tab === 'transition' ? x.transitionData : x.algorithmData
    for (const r of rows) if (r.region) for (const name of listedRegions(r.region)) names.add(name)
    return Array.from(names)
  }, [tab, x.transitionData, x.algorithmData])
  const regionFacets: FacetOption[] = regions
    .map((region) => {
      const count = countWith({ region })
      return {
        slug: region,
        label: filterValueLabel('region', region),
        count,
        disabled: count === 0,
      }
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  const regionsWithRows = new Set(regionFacets.filter((f) => !f.disabled).map((f) => f.slug))

  // ── Lens: the Role pill (decision 47) and Geography (the same Region choice as the pills) ──
  const roleKeys = new Set(x.roleDefaultFilters.map((r) => r.key))
  const roleNarrowing = roleKeys.size > 0
  // Only some roles preset a filter here; for the others the Role pill would have nothing to do.
  const rolePresets = Object.values(personaDefaults.filters).some((v) => v && v !== 'All')
  const personaLabel = selectedPersona ? PERSONAS[selectedPersona].label : null
  const clearByKey: Record<string, (id: string) => void> = {
    family: x.handleCryptoFamilyChange,
    fn: x.handleFunctionChange,
    level: x.handleSecurityLevelChange,
    region: x.handleRegionChange,
    status: x.handleStatusChange,
  }
  const pickRole = (id: string) => {
    if (id === 'All') {
      for (const { key } of x.roleDefaultFilters) clearByKey[key]?.('All')
      return
    }
    for (const [key, value] of Object.entries(personaDefaults.filters)) {
      if (value && value !== 'All') clearByKey[key]?.(value)
    }
  }
  const lensBar = (
    <LensBar
      groupNotMapped
      order={['Role', 'Geography']}
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        {
          dimension: 'Role',
          available: rolePresets,
          options: [],
          value: null,
          // The reader's role narrows the list; the pill shows it and "All roles" clears it.
          control: rolePresets && (
            <FilterDropdown
              pill="Role"
              items={[
                { id: 'All', label: 'All roles' },
                ...(selectedPersona && personaLabel
                  ? [{ id: selectedPersona, label: personaLabel }]
                  : []),
              ]}
              selectedId={selectedPersona && roleNarrowing ? selectedPersona : 'All'}
              onSelect={pickRole}
              defaultLabel="All roles"
              ariaLabel="Role"
            />
          ),
        },
        { dimension: 'Industry', available: false, options: [], value: null },
        {
          dimension: 'Geography',
          available: true,
          options: [],
          value: null,
          control: (
            <FilterDropdown
              pill="Geography"
              items={REGION_ITEMS.filter((r) => regionsWithRows.has(r.id))}
              selectedId={filterRegion === 'All' ? '' : filterRegion}
              onSelect={(id) => x.handleRegionChange(id || 'All')}
              defaultLabel="All regions"
              ariaLabel="Geography"
            />
          ),
        },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => undefined}
    />
  )

  const search = {
    value: x.searchQuery,
    onChange: x.handleSearchChange,
    label: 'Search algorithms',
    placeholder: 'Search algorithms',
    focusToken: searchFocusToken,
  }
  const regionRow = (withSearch: boolean) => (
    <FilterRow
      facetKey="region"
      label="Region"
      lens={withSearch ? lensBar : undefined}
      maxVisible={withSearch ? undefined : VISIBLE_REGIONS}
      facets={regionFacets}
      value={filterRegion === 'All' ? null : filterRegion}
      onFacetChange={(slug) => x.handleRegionChange(slug ?? 'All')}
      search={withSearch ? search : undefined}
    />
  )

  // ── The facet column ──
  const levels = tab === 'transition' ? [1, 2, 3, 4, 5] : x.availableLevels
  const toggle = (current: string, id: string, set: (v: string) => void) => (on: boolean) =>
    set(on ? id : current === id ? 'All' : current)
  const groups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      active: quickView !== 'none',
      items: (['nist-picks', 'final-nist-standards'] as const).map((id) => ({
        id,
        label: QUICK_VIEW_LABELS[id],
        count: countWith({ quickView: id, family: 'All', fn: 'All', status: 'All' }),
        pressed: quickView === id,
        title:
          id === 'nist-picks'
            ? 'FIPS 203/204/205: ML-KEM, ML-DSA, and hash-based SLH-DSA'
            : 'Algorithms published in final NIST FIPS standards; this does not validate a product or module',
        onToggle: (on: boolean) => (on ? x.handleQuickView(id) : x.handleQuickViewOff()),
      })),
    },
    {
      id: 'family',
      title: 'Family',
      active: filterCryptoFamily !== 'All',
      items: CRYPTO_FAMILY_ITEMS.filter((i) => i.id !== 'All').map((i) => ({
        id: i.id,
        label: i.label,
        count: countWith({ family: i.id }),
        pressed: filterCryptoFamily === i.id,
        onToggle: toggle(filterCryptoFamily, i.id, x.handleCryptoFamilyChange),
      })),
    },
    {
      id: 'function',
      title: 'Function',
      active: filterFunction !== 'All',
      items: FUNCTION_ITEMS.filter((i) => i.id !== 'All').map((i) => ({
        id: i.id,
        label: i.label,
        count: countWith({ fn: i.id }),
        pressed: filterFunction === i.id,
        onToggle: toggle(filterFunction, i.id, x.handleFunctionChange),
      })),
    },
    {
      id: 'level',
      title: 'Security level',
      active: filterSecurityLevel !== 'All',
      items: levels.map((l) => ({
        id: String(l),
        label: `Level ${l}`,
        count: countWith({ level: String(l) }),
        pressed: filterSecurityLevel === String(l),
        onToggle: toggle(filterSecurityLevel, String(l), x.handleSecurityLevelChange),
      })),
    },
    {
      id: 'status',
      title: 'Status',
      active: filterStatus !== 'All',
      items: STATUS_ITEMS.filter((i) => i.id !== 'All').map((i) => ({
        id: i.id,
        label: i.label,
        count: countWith({ status: i.id }),
        pressed: filterStatus === i.id,
        onToggle: toggle(filterStatus, i.id, x.handleStatusChange),
      })),
    },
    {
      id: 'show-only',
      title: 'More filters',
      active: cnsaLens || researchGapOnly,
      defaultOpen: false,
      items: [
        {
          id: 'cnsa',
          label: 'CNSA 2.0 suite',
          count: countWith({ cnsa: true }),
          pressed: cnsaLens,
          title:
            'Filter to the NSA CNSA 2.0 suite: ML-KEM-1024 / ML-DSA-87 required; SLH-DSA excluded',
          onToggle: () => x.handleToggleCnsaLens(),
        },
        {
          id: 'gap',
          label: 'Research needed',
          count: countWith({ gap: true }),
          pressed: researchGapOnly,
          title: "Filter to algorithms with at least one 'Research needed' field",
          onToggle: () => x.handleToggleResearchGapOnly(),
        },
      ],
    },
  ]
  // A filter that would show nothing cannot be chosen; one in force can always be turned off. Before
  // the list is there, no count says anything.
  const listed = (tab === 'transition' ? x.transitionData : x.algorithmData).length > 0
  const facetColumn = (
    <FacetColumn
      groups={groups.map((g) => ({
        ...g,
        items: g.items?.map((i) => ({ ...i, disabled: listed && i.count === 0 })),
      }))}
    />
  )

  // ── The filters in force (a role's preset is named as one) ──
  const roleLabel = (key: string) => x.roleDefaultFilters.find((r) => r.key === key)?.label
  const active: ActiveFilter[] = []
  const add = (
    id: string,
    label: string,
    onClear: () => void,
    roleKey?: 'family' | 'fn' | 'level' | 'region' | 'status'
  ) =>
    active.push({
      id,
      label: roleKey && roleKeys.has(roleKey) ? `Role default: ${roleLabel(roleKey)}` : label,
      onClear,
    })
  if (quickView !== 'none')
    add('quick', `Quick view: ${QUICK_VIEW_LABELS[quickView]}`, x.handleQuickViewOff)
  if (filterRegion !== 'All')
    add(
      'region',
      `Region: ${filterValueLabel('region', filterRegion)}`,
      () => x.handleRegionChange('All'),
      'region'
    )
  if (filterCryptoFamily !== 'All')
    add(
      'family',
      `Family: ${filterValueLabel('family', filterCryptoFamily)}`,
      () => x.handleCryptoFamilyChange('All'),
      'family'
    )
  if (filterFunction !== 'All')
    add(
      'fn',
      `Function: ${filterValueLabel('fn', filterFunction)}`,
      () => x.handleFunctionChange('All'),
      'fn'
    )
  if (filterSecurityLevel !== 'All')
    add(
      'level',
      `Security: ${filterValueLabel('level', filterSecurityLevel)}`,
      () => x.handleSecurityLevelChange('All'),
      'level'
    )
  if (filterStatus !== 'All')
    add(
      'status',
      `Status: ${filterValueLabel('status', filterStatus)}`,
      () => x.handleStatusChange('All'),
      'status'
    )
  if (cnsaLens) add('cnsa', 'CNSA 2.0 suite', () => x.handleToggleCnsaLens())
  if (researchGapOnly) add('gap', 'Research needed', () => x.handleToggleResearchGapOnly())
  const renamed = renamedIn(searchQuery)
  if (searchQuery)
    add(
      'q',
      `Search: ${searchQuery}${renamed ? ` (${renamed.from} is now ${renamed.to})` : ''}`,
      () => x.handleSearchChange('')
    )

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {isPhone && lensBar}
          {isPhone && regionRow(false)}
          {facetColumn}
        </>
      }
      activeFilterCount={active.length}
      onClearAll={clearFilters}
    />
  )

  // Phone: one row, the Filters sheet and the search; the lens, the pills and the groups are in the sheet.
  const filters = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      {filtersSheet}
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => undefined}
          search={search}
        />
      </div>
    </div>
  ) : isNarrow ? (
    // The table needs the width, so the facet groups wait behind the Filters button.
    <div data-filter-part className="flex items-start gap-1.5">
      {filtersSheet}
      <div className="min-w-0 flex-1">{regionRow(true)}</div>
    </div>
  ) : (
    regionRow(true)
  )

  return {
    filters,
    activeFilters: { filters: active, onClearAll: clearFilters },
    clearFilters,
    facets: isPhone || isNarrow ? undefined : facetColumn,
    countWith,
    filterState,
  }
}

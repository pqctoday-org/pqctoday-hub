// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Community page on the LIST shape (decisions 113 to 118): header (eyebrow, count chip, For-you
 * line) · notice band (the caveat; More holds the role guidance and the consent and removal
 * actions) · ONE filter row (Geography lens, Category pills, search; on a phone the Filters sheet
 * and the search) · At a glance tiles · the facet column (Quick views, Sector, Region, Country)
 * beside the chart "Where they are" and the People list (sort; Rows, Cards, Table, By sector;
 * 25 at a time) · a closed section for the executive overview · the one record viewer. Filters
 * and the open person live in the address (?cat, ?country, ?region, ?sector, ?q, ?view, ?sort,
 * ?curated, ?open); ?leader= links still land on the person.
 */
import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import type { useSearchParams } from 'react-router'
import { useEmbedSearchParams } from '@/hooks/useEmbedSearchParams'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { Award, ShieldX } from 'lucide-react'

import { usePersonaStore } from '@/store/usePersonaStore'
import { leadersData, leadersMetadata, deprecatedLeaderSuccessors } from '../../data/leadersData'
import type { Leader } from '../../data/leadersData'
import { logEvent, logLeadersSearch } from '../../utils/analytics'
import {
  PERSONA_LEADER_GUIDANCE,
  LEADER_CATEGORIES,
  LEADERS_REGION_COUNTRIES,
  LEADERS_REGION_LABELS,
  leaderMatchesCategory,
} from './leadersConstants'
import { PERSONAS } from '@/data/learningPersonas'
import { LeadersExecutivePanel } from './LeadersExecutivePanel'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { LEADERS_CSV_COLUMNS } from '@/utils/csvExportConfigs'
import { LeaderConsentModal } from './LeaderConsentModal'
import { LeaderRemovalModal } from './LeaderRemovalModal'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { ChartBlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { leaderForwardedMessage, matchesLeaderSearch, planLeaderDeepLink } from './leaderDeepLink'
import { compareLeaderCountries, compareLeaderNames, leaderMatchesIndustries } from './leadersSort'
import { canonicalLeaderCountry } from '@/data/leaderCountry'
import { formatDataSourceLine } from '@/lib/format'
import {
  ChartPanel,
  CardGrid,
  DataTable,
  FacetColumn,
  FilterRow,
  KnowledgeRecordViewer,
  LearningFrame,
  LensBar,
  ListFooter,
  ListPage,
  NextAction,
  NoticeLine,
  PageHeader,
  RecordList,
  RoleButton,
  SortControl,
  StatTiles,
  ViewSwitch,
  type ActiveFilter,
  type FacetColumnGroup,
  type ShapeSection,
  type StatTile,
} from '@/components/grammar'
import {
  LEADER_COLUMNS,
  LEADER_SECTORS,
  isCuratedLeader,
  leaderCard,
  leaderRichRow,
  leaderTag,
  leaderViewerExtra,
} from './leadersPageParts'
import { PILOT_COMMUNITY } from '@/data/pilotGrammarCopy'

type FilterKey = 'region' | 'country' | 'sector' | 'category'

interface FilterSpec {
  defaultValue: string
  urlParam: string
}

const LEADER_FILTERS: Record<FilterKey, FilterSpec> = {
  region: { defaultValue: 'All', urlParam: 'region' },
  country: { defaultValue: 'All', urlParam: 'country' },
  sector: { defaultValue: 'All', urlParam: 'sector' },
  category: { defaultValue: 'All', urlParam: 'cat' },
}

const FILTER_KEYS = Object.keys(LEADER_FILTERS) as FilterKey[]
type FilterValues = Record<FilterKey, string>
type SetSearchParams = ReturnType<typeof useSearchParams>[1]

function useLeaderFilters(
  searchParams: URLSearchParams,
  setSearchParams: SetSearchParams
): {
  values: FilterValues
  set: (changes: Partial<FilterValues>) => void
  reset: (opts?: { alsoDelete?: string[] }) => void
} {
  const [values, setValues] = useState<FilterValues>(
    () =>
      Object.fromEntries(
        FILTER_KEYS.map((k) => {
          const { urlParam, defaultValue } = LEADER_FILTERS[k]
          return [k, searchParams.get(urlParam) ?? defaultValue]
        })
      ) as FilterValues
  )

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync is the purpose of this effect
    setValues((prev) => {
      const next = { ...prev }
      let changed = false
      for (const k of FILTER_KEYS) {
        const { urlParam, defaultValue } = LEADER_FILTERS[k]
        const urlVal = searchParams.get(urlParam) ?? defaultValue
        if (prev[k] !== urlVal) {
          next[k] = urlVal
          changed = true
        }
      }
      return changed ? next : prev
    })
  }, [searchParams])

  const set = useCallback(
    (changes: Partial<FilterValues>) => {
      setValues((prev) => ({ ...prev, ...changes }))
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(changes) as [FilterKey, string][]) {
            const { urlParam, defaultValue } = LEADER_FILTERS[k]
            if (v !== defaultValue) next.set(urlParam, v)
            else next.delete(urlParam)
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const reset = useCallback(
    ({ alsoDelete = [] }: { alsoDelete?: string[] } = {}) => {
      setValues(
        Object.fromEntries(
          FILTER_KEYS.map((k) => [k, LEADER_FILTERS[k].defaultValue])
        ) as FilterValues
      )
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const k of FILTER_KEYS) next.delete(LEADER_FILTERS[k].urlParam)
          for (const p of alsoDelete) next.delete(p)
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  return { values, set, reset }
}

type LeaderSortOption = 'name' | 'country' | 'category' | 'relevance'
type LeaderView = 'rows' | 'cards' | 'table' | 'sector'

// Executive lens: rank governance-relevant categories (regulators, standards
// authors, suppliers) ahead of pure research contributors when 'relevance' is the
// chosen sort. Lower = higher. Selectable, not a float applied on top of every sort.
const EXEC_CATEGORY_PRIORITY: Record<string, number> = {
  Government: 0,
  Standards: 1,
  'Industry Vendor': 2,
  'Industry Adopter': 3,
  'Algorithm Inventor': 4,
  'Patent Inventor': 5,
  'Open Source Maintainer': 6,
  'Skeptic/Critic': 7,
}

// Spellings that name one country. When the data holds two of them, the chart says so.
const COUNTRY_ALIASES: [string, string][] = [
  ['US', 'United States'],
  ['USA', 'United States'],
  ['UK', 'United Kingdom'],
  ['GB', 'United Kingdom'],
]

const VIEW_CHOICES: { value: LeaderView; label: string }[] = [
  { value: 'rows', label: 'Rows' },
  { value: 'cards', label: 'Cards' },
  { value: 'table', label: 'Table' },
  { value: 'sector', label: 'By sector' },
]

/** Reads ?view=, with the 4.228 names (?mode=table, ?mode=stack) still working. */
function viewOf(searchParams: URLSearchParams): LeaderView {
  const v = searchParams.get('view') ?? searchParams.get('mode')
  if (v === 'table') return 'table'
  if (v === 'cards') return 'cards'
  if (v === 'sector' || v === 'stack') return 'sector'
  return 'rows'
}

export const LeadersGrid = ({
  simEmbed = false,
}: {
  /** Rendered inside the simulation: no page header, filters kept local. */
  simEmbed?: boolean
} = {}) => {
  // On a phone the page takes its 16 px side gutter; the simulation embed keeps its own layout.
  const phoneGutter = usePhoneGutter(simEmbed)
  const isPhone = useIsMobileShell()
  const [searchParams, setSearchParams] = useEmbedSearchParams()
  const filters = useLeaderFilters(searchParams, setSearchParams)
  const selectedRegion = filters.values.region
  // Rows carry one spelling per country, so an old ?country=USA link selects United States.
  const selectedCountry = canonicalLeaderCountry(filters.values.country)
  const selectedSector = filters.values.sector
  const activeCategory = filters.values.category
  const {
    text: searchQuery,
    update: handleSearchChange,
    reset: resetSearch,
  } = useUrlBackedText(searchParams.get('q') ?? '', (value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true }
    )
  })
  const [deepLinkNotice, setDeepLinkNotice] = useState<{
    kind: 'widened' | 'not-found' | 'moved'
    message: string
    undoParams?: string
  } | null>(null)
  const view = viewOf(searchParams)
  const { selectedIndustries, selectedPersona, experienceLevel } = usePersonaStore()
  const forYou = usePersonaForYou('/leaders')
  const sortBy = ((): LeaderSortOption => {
    const s = searchParams.get('sort')
    return s === 'name' || s === 'country' || s === 'category' || s === 'relevance'
      ? s
      : selectedPersona === 'executive'
        ? 'relevance'
        : 'name'
  })()
  // Every person is listed by default (the owner's "All 361" default); ?curated=1 narrows to the
  // hand-written profiles.
  const curatedView =
    searchParams.get('curated') === '1'
      ? 'curated'
      : searchParams.get('curated') === '0'
        ? 'contributors'
        : null
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false)
  const [isRemovalModalOpen, setIsRemovalModalOpen] = useState(false)
  const open = searchParams.get('open')
  const openLeader = useMemo(
    () => (open?.startsWith('LDR:') ? leadersData.find((l) => leaderTag(l) === open) : undefined),
    [open]
  )

  const activeFilterCount =
    ['region', 'country', 'sector', 'category'].filter(
      (k) => filters.values[k as FilterKey] !== LEADER_FILTERS[k as FilterKey].defaultValue
    ).length +
    (searchQuery ? 1 : 0) +
    (curatedView ? 1 : 0)

  // ONE navigation: filters.reset() and a second functional setSearchParams in the same tick would
  // each start from this render's URL, and the second would restore the filter params the first removed.
  const [chartOpen, setChartOpen] = useState(() => window.location.hash === '#directory-chart')
  const [searchFocus, setSearchFocus] = useState(0)
  const handleClearAll = useCallback(() => {
    filters.reset({ alsoDelete: ['q', 'curated', 'layer'] })
    resetSearch('')
    setSearchFocus((n) => n + 1)
  }, [filters, resetSearch])

  const setOpen = useCallback(
    (tag: string | null) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('leader')
          if (tag) next.set('open', tag)
          else next.delete('open')
          return next
        },
        { replace: !tag }
      ),
    [setSearchParams]
  )

  const setParam = useCallback(
    (key: string, value: string | null) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value === null) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true }
      ),
    [setSearchParams]
  )

  // ?leader=<id or name> (an older link) and ?open=LDR:<id>: resolve against the full dataset, widen
  // only the filters that hide the person, and open the record, in ONE replace-navigation.
  const resolvedRef = useRef<string | null>(null)
  useEffect(() => {
    const raw = searchParams.get('leader') ?? (open && !open.startsWith('LDR:') ? open : null)
    const tagged = open?.startsWith('LDR:') ? open : null
    const key = raw ?? tagged
    if (key === resolvedRef.current) return
    resolvedRef.current = key
    if (!key) return
    const synthetic = new URLSearchParams(searchParams)
    synthetic.set('leader', raw ?? key.slice(4))
    const plan = planLeaderDeepLink(leadersData, synthetic, deprecatedLeaderSuccessors)
    if (!plan) return
    if (plan.kind === 'not-found') {
      setDeepLinkNotice({
        kind: 'not-found',
        message: `"${plan.name}" was not found in the Community list.`,
      })
      setOpen(null)
      return
    }
    const forwarded = plan.forwardedFrom
      ? `${leaderForwardedMessage(plan.forwardedFrom, plan.leader)} `
      : ''
    if (plan.nextParams) {
      setDeepLinkNotice({
        kind: 'widened',
        message: `${forwarded}Filters widened to show ${plan.leader.name} (cleared ${plan.widened.join(', ')}).`,
        undoParams: searchParams.toString(),
      })
    } else if (forwarded) {
      setDeepLinkNotice({ kind: 'moved', message: forwarded.trim() })
    } else {
      setDeepLinkNotice(null)
    }
    const next = plan.nextParams ?? new URLSearchParams(searchParams)
    next.delete('leader')
    next.set('open', leaderTag(plan.leader))
    resolvedRef.current = leaderTag(plan.leader)
    setSearchParams(next, { replace: true })
    // Keyed on the URL only: the plan reads everything else at arrival time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const handleUndoWiden = useCallback(() => {
    const undo = deepLinkNotice?.undoParams
    setDeepLinkNotice(null)
    if (undo === undefined) return
    // Restore the reader's filters; the person they hid is closed with them.
    const restored = new URLSearchParams(undo)
    restored.delete('leader')
    restored.delete('open')
    setSearchParams(restored, { replace: true })
  }, [deepLinkNotice, setSearchParams])

  // Country options scoped by the selected region
  const countryOptions = useMemo(() => {
    // A blank country is no choice to offer (17 rows have none).
    const unique = new Set(leadersData.map((l) => l.country).filter((c) => c.trim()))
    let countries = Array.from(unique).sort()
    if (selectedRegion !== 'All') {
      // eslint-disable-next-line security/detect-object-injection
      const regionSet = new Set(LEADERS_REGION_COUNTRIES[selectedRegion] ?? [])
      countries = countries.filter((c) => regionSet.has(c))
    }
    return countries
  }, [selectedRegion])

  const curatedCount = useMemo(() => leadersData.filter(isCuratedLeader).length, [])
  const contributorCount = leadersData.length - curatedCount
  const tierScopedLeaders = useMemo(
    () =>
      curatedView === 'curated'
        ? leadersData.filter(isCuratedLeader)
        : curatedView === 'contributors'
          ? leadersData.filter((l) => !isCuratedLeader(l))
          : leadersData,
    [curatedView]
  )

  // Semantic supplement: queries like "academic lattice researchers" surface relevant profiles.
  const semantic = useSemanticSearch('leaders', searchQuery, { limit: 30 })
  const semanticNameSet = useMemo(
    () =>
      semantic.mode === 'semantic' ? new Set(semantic.hits.map((h) => h.id.toLowerCase())) : null,
    [semantic.mode, semantic.hits]
  )

  const filterLeaders = useCallback(
    (ignoreCountry: boolean) => {
      let result = tierScopedLeaders
      if (activeCategory !== 'All')
        result = result.filter((l) => leaderMatchesCategory(l, activeCategory))
      if (!ignoreCountry && selectedCountry !== 'All') {
        result = result.filter((l) => l.country === selectedCountry)
      } else if (selectedRegion !== 'All') {
        // eslint-disable-next-line security/detect-object-injection
        const regionSet = new Set(LEADERS_REGION_COUNTRIES[selectedRegion] ?? [])
        result = result.filter((l) => regionSet.has(l.country))
      }
      if (selectedSector !== 'All') result = result.filter((l) => l.type === selectedSector)
      if (searchQuery.trim()) {
        result = result.filter(
          (l) =>
            matchesLeaderSearch(l, searchQuery) ||
            (semanticNameSet !== null && semanticNameSet.has(l.name.toLowerCase()))
        )
      }
      return result
    },
    [
      tierScopedLeaders,
      selectedRegion,
      selectedCountry,
      selectedSector,
      activeCategory,
      searchQuery,
      semanticNameSet,
    ]
  )
  const filteredLeaders = useMemo(() => filterLeaders(false), [filterLeaders])

  // Profiles whose own text names one of the reader's industries (see leadersSort.ts).
  const industryRelevant = useMemo(() => {
    const relevant = new Set<string>()
    if (selectedIndustries.length === 0) return relevant
    for (const leader of leadersData) {
      if (leaderMatchesIndustries(leader, selectedIndustries)) relevant.add(leader.id)
    }
    return relevant
  }, [selectedIndustries])

  const visibleLeaders = useMemo(() => {
    const items = [...filteredLeaders]
    switch (sortBy) {
      case 'name':
        items.sort((a, b) => compareLeaderNames(a.name, b.name))
        break
      case 'country':
        items.sort(
          (a, b) =>
            compareLeaderCountries(a.country, b.country) || compareLeaderNames(a.name, b.name)
        )
        break
      case 'category':
        items.sort(
          (a, b) => a.category.localeCompare(b.category) || compareLeaderNames(a.name, b.name)
        )
        break
      case 'relevance': {
        // Executive-only sort: governance-relevant categories first, then the reader's industries.
        const rank = (c: string) =>
          // eslint-disable-next-line security/detect-object-injection -- c is a leader category string
          EXEC_CATEGORY_PRIORITY[c] ?? 99
        const industryRank = (l: Leader) => (industryRelevant.has(l.id) ? 0 : 1)
        items.sort(
          (a, b) =>
            rank(a.category) - rank(b.category) ||
            industryRank(a) - industryRank(b) ||
            compareLeaderNames(a.name, b.name)
        )
        break
      }
    }
    return items
  }, [filteredLeaders, sortBy, industryRelevant])

  // The chart: people by country over the current filters, except the country itself.
  const countryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const l of filterLeaders(true)) {
      const c = l.country.trim()
      if (c) counts.set(c, (counts.get(c) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [filterLeaders])

  // Two spellings of one country (the data as recorded): named in the chart, never merged silently.
  const aliasSplit = useMemo(() => {
    const names = new Set(countryCounts.map(([c]) => c))
    return COUNTRY_ALIASES.find(([a, b]) => names.has(a) && names.has(b)) ?? null
  }, [countryCounts])

  // Facet counts: the same scope as the list's quick view, not narrowed by the other facets.
  const categoryFacets = useMemo(
    () =>
      LEADER_CATEGORIES.map((c) => ({
        slug: c,
        label: c,
        count: tierScopedLeaders.filter((l) => leaderMatchesCategory(l, c)).length,
      })),
    [tierScopedLeaders]
  )
  const sectorFacets = useMemo(
    () =>
      LEADER_SECTORS.map((s) => ({
        id: s,
        label: `${s} sector`,
        count: tierScopedLeaders.filter((l) => l.type === s).length,
      })),
    [tierScopedLeaders]
  )
  const regionFacets = useMemo(
    () =>
      Object.keys(LEADERS_REGION_LABELS).map((r) => {
        // eslint-disable-next-line security/detect-object-injection -- r comes from the region label map
        const set = new Set(LEADERS_REGION_COUNTRIES[r] ?? [])
        return {
          id: r,
          // eslint-disable-next-line security/detect-object-injection -- r comes from the region label map
          label: LEADERS_REGION_LABELS[r],
          count: tierScopedLeaders.filter((l) => set.has(l.country)).length,
        }
      }),
    [tierScopedLeaders]
  )
  const countryFacets = useMemo(() => {
    const counts = new Map<string, number>()
    for (const l of tierScopedLeaders) {
      const c = l.country.trim()
      if (c) counts.set(c, (counts.get(c) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [tierScopedLeaders])

  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'quick',
      title: 'Quick views',
      items: [
        {
          id: 'curated',
          label: 'Curated profiles',
          count: curatedCount,
          pressed: curatedView === 'curated',
          title: 'Hand-written profiles only; the rest are document contributors',
          onToggle: (on) => setParam('curated', on ? '1' : null),
        },
        {
          id: 'contributors',
          label: 'Document contributors',
          count: contributorCount,
          pressed: curatedView === 'contributors',
          onToggle: (on) => setParam('curated', on ? '0' : null),
        },
      ],
    },
    {
      id: 'sector',
      title: 'Sector',
      active: selectedSector !== 'All',
      items: sectorFacets.map((s) => ({
        id: s.id,
        label: s.label,
        count: s.count,
        pressed: selectedSector === s.id,
        onToggle: (on) => {
          filters.set({ sector: on ? s.id : 'All' })
          logEvent('Leaders', 'Filter Sector', on ? s.id : 'All')
        },
      })),
    },
    {
      id: 'region',
      title: 'Region',
      active: selectedRegion !== 'All',
      items: regionFacets.map((r) => ({
        id: r.id,
        label: r.label,
        count: r.count,
        pressed: selectedRegion === r.id,
        onToggle: (on) => filters.set({ region: on ? r.id : 'All', country: 'All' }),
      })),
    },
    {
      id: 'country',
      title: 'Country',
      defaultOpen: false,
      active: selectedCountry !== 'All',
      items: countryFacets.map(([c, n]) => ({
        id: c,
        label: c,
        count: n,
        pressed: selectedCountry === c,
        onToggle: (on) => {
          filters.set({ country: on ? c : 'All' })
          logEvent('Leaders', 'Filter Country', on ? c : 'All')
        },
      })),
    },
  ]
  const handleCategorySelect = (category: string) => {
    filters.set({ category })
    logEvent('Leaders', 'Filter Category', category)
  }
  // On a phone the Category facet sits in the Filters sheet with the others.
  const phoneFacetGroups: FacetColumnGroup[] = [
    {
      id: 'category',
      title: 'Category',
      active: activeCategory !== 'All',
      items: categoryFacets.map((c) => ({
        id: c.slug,
        label: c.label,
        count: c.count,
        pressed: activeCategory === c.slug,
        onToggle: (on) => handleCategorySelect(on ? c.slug : 'All'),
      })),
    },
    ...facetGroups,
  ]

  const handleExportCsv = useCallback(() => {
    downloadCsv(generateCsv(visibleLeaders, LEADERS_CSV_COLUMNS), csvFilename('pqc-leaders'))
  }, [visibleLeaders])

  // The global top bar carries Export, Endorse and Flag for this page.
  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const details =
      '**Page:** PQC Community — People contributing to the advances of post-quantum cryptography.'
    setPageActions({
      title: 'Community',
      dataSource: leadersMetadata
        ? formatDataSourceLine(leadersMetadata.filename, leadersMetadata.lastUpdate)
        : undefined,
      onExport: handleExportCsv,
      endorseUrl: buildEndorsementUrl({
        category: 'leader-endorsement',
        title: 'Endorse: PQC Community',
        resourceType: 'Leaders Page',
        resourceId: 'PQC Community',
        resourceDetails: details,
        pageUrl: '/leaders',
      }),
      endorseLabel: 'Community Page',
      endorseResourceType: 'Community',
      flagUrl: buildFlagUrl({
        category: 'leader-endorsement',
        title: 'Flag: PQC Community',
        resourceType: 'Leaders Page',
        resourceId: 'PQC Community',
        resourceDetails: details,
        pageUrl: '/leaders',
      }),
      flagLabel: 'Community Page',
      flagResourceType: 'Community',
    })
    return () => clearPageActions()
  }, [handleExportCsv])

  const viewerExtra = useCallback((rec: { id: string }) => {
    const leader = leadersData.find((l) => leaderTag(l) === rec.id)
    return leader ? leaderViewerExtra(leader) : undefined
  }, [])

  const total = visibleLeaders.length
  const [cardsShown, setCardsShown] = useState(25)
  const rowToggle = (v: LeaderView) => setParam('view', v === 'rows' ? null : v)
  const sortOptions = [
    { id: 'name' as LeaderSortOption, label: 'Name A–Z' },
    { id: 'country' as LeaderSortOption, label: 'Country' },
    { id: 'category' as LeaderSortOption, label: 'Category' },
    ...(sortBy === 'relevance' || selectedPersona === 'executive'
      ? [{ id: 'relevance' as LeaderSortOption, label: 'Relevance' }]
      : []),
  ]
  const peopleTools = (
    <>
      <SortControl<LeaderSortOption>
        value={sortBy}
        onChange={(s) => setParam('sort', s)}
        options={sortOptions}
      />
      <ViewSwitch options={VIEW_CHOICES} value={view} onChange={rowToggle} />
    </>
  )
  const peopleEmptyClear = activeFilterCount > 0 ? handleClearAll : undefined
  const rowsBlock = (
    <RecordList
      title="People"
      hideTitle={false}
      aside={peopleTools}
      rows={visibleLeaders}
      total={total}
      toRow={leaderRichRow}
      onOpen={setOpen}
      openTag={openLeader ? leaderTag(openLeader) : null}
      pageSize={25}
      initialSize={12}
      emptyThing="people"
      onClearFilters={peopleEmptyClear}
    />
  )
  const cardsBlock = (
    <>
      <CardGrid
        title="People"
        hideTitle={false}
        aside={peopleTools}
        emptyThing="people"
        onClearFilters={peopleEmptyClear}
        cards={visibleLeaders
          .slice(0, cardsShown)
          .map((l) => leaderCard(l, setOpen, openLeader?.leaderId === l.leaderId))}
      />
      {total > 0 && (
        <ListFooter
          shown={Math.min(cardsShown, total)}
          total={total}
          onShowMore={() => setCardsShown((n) => n + 25)}
        />
      )}
    </>
  )
  const tableBlock = (
    <DataTable
      title="People"
      hideTitle={false}
      aside={peopleTools}
      columns={LEADER_COLUMNS}
      rows={visibleLeaders}
      getTag={leaderTag}
      onOpen={setOpen}
      openTag={openLeader ? leaderTag(openLeader) : null}
      pageSize={25}
      emptyThing="people"
      onClearFilters={peopleEmptyClear}
    />
  )
  const sectorBlock = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-end gap-2">{peopleTools}</div>
      {LEADER_SECTORS.map((s) => {
        const rows = visibleLeaders.filter((l) => l.type === s)
        return (
          <RecordList
            key={s}
            title={`${s} sector`}
            hideTitle={false}
            rows={rows}
            total={rows.length}
            toRow={leaderRichRow}
            onOpen={setOpen}
            openTag={openLeader ? leaderTag(openLeader) : null}
            pageSize={25}
            initialSize={12}
            emptyThing={`${s.toLowerCase()} people`}
            onClearFilters={peopleEmptyClear}
          />
        )
      })}
    </div>
  )

  const lensBar = (
    <LensBar
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        { dimension: 'Role', available: false, options: [], value: null },
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Proficiency', available: false, options: [], value: null },
        {
          dimension: 'Geography',
          available: true,
          options: countryOptions,
          value: selectedCountry === 'All' ? null : selectedCountry,
        },
      ]}
      onChange={(_d, value) => {
        filters.set({ country: value ?? 'All' })
        logEvent('Leaders', 'Filter Country', value ?? 'All')
      }}
    />
  )

  const guidance =
    selectedPersona && (PERSONA_LEADER_GUIDANCE[selectedPersona]?.length ?? 0) > 0 ? (
      <div className="flex flex-col gap-2">
        <p className="type-eyebrow">Where to start as {PERSONAS[selectedPersona].label}</p>
        <ul className="flex flex-col gap-1">
          {PERSONA_LEADER_GUIDANCE[selectedPersona].map((g) => (
            <li key={g.category} className="type-small">
              <RoleButton emphasis="quiet" dense onClick={() => handleCategorySelect(g.category)}>
                {g.category}
              </RoleButton>
              <span className="text-muted-foreground"> — {g.why}</span>
            </li>
          ))}
        </ul>
      </div>
    ) : null
  const curiousNote =
    selectedPersona === 'curious' || experienceLevel === 'curious' ? (
      <div className="type-small flex flex-col gap-1">
        <p className="font-semibold">Who are these people?</p>
        <p className="text-muted-foreground">
          These are the researchers, engineers, and policymakers contributing to the advances of
          post-quantum cryptography — authoring algorithms and standards, shipping implementations,
          and shaping government policy.
        </p>
      </div>
    ) : null

  const clearCategory = () => handleCategorySelect('All')
  const activeFilters: ActiveFilter[] = []
  if (activeCategory !== 'All')
    activeFilters.push({ id: 'cat', label: `Category: ${activeCategory}`, onClear: clearCategory })
  if (selectedSector !== 'All')
    activeFilters.push({
      id: 'sector',
      label: `Sector: ${selectedSector}`,
      onClear: () => filters.set({ sector: 'All' }),
    })
  if (selectedRegion !== 'All')
    activeFilters.push({
      id: 'region',
      label: `Region: ${LEADERS_REGION_LABELS[selectedRegion] ?? selectedRegion}`,
      onClear: () => filters.set({ region: 'All' }),
    })
  if (selectedCountry !== 'All')
    activeFilters.push({
      id: 'country',
      label: `Country: ${selectedCountry}`,
      onClear: () => filters.set({ country: 'All' }),
    })
  if (curatedView)
    activeFilters.push({
      id: 'curated',
      label: curatedView === 'curated' ? 'Curated profiles' : 'Document contributors',
      onClear: () => setParam('curated', null),
    })
  if (searchQuery)
    activeFilters.push({
      id: 'q',
      label: `Search: "${searchQuery}"`,
      onClear: () => handleSearchChange(''),
    })

  const tiles: StatTile[] = [
    {
      id: 'people',
      label: 'people',
      value: leadersData.length.toLocaleString('en-GB'),
      action: 'See the list ›',
      pressed: !curatedView,
      onSelect: () => setParam('curated', null),
    },
    {
      id: 'curated',
      label: 'curated profiles',
      value: curatedCount.toLocaleString('en-GB'),
      action: 'Filter the list ›',
      pressed: curatedView === 'curated',
      onSelect: () => setParam('curated', '1'),
    },
    {
      id: 'contributors',
      label: 'document contributors',
      value: contributorCount.toLocaleString('en-GB'),
      action: 'Filter the list ›',
      pressed: curatedView === 'contributors',
      onSelect: () => setParam('curated', '0'),
    },
    {
      id: 'countries',
      label: 'countries',
      value: new Set(
        leadersData.map((l) => canonicalLeaderCountry(l.country)).filter(Boolean)
      ).size.toLocaleString('en-GB'),
      action: 'See the chart ›',
      onSelect: () => {
        if (isPhone) {
          setChartOpen(true)
          document.querySelector<HTMLButtonElement>('#directory-chart button')?.focus()
        } else {
          document.querySelector('[data-people-chart]')?.scrollIntoView?.({ block: 'start' })
        }
      },
    },
  ]

  const searchBox = {
    value: searchQuery,
    onChange: (q: string) => {
      handleSearchChange(q)
      if (q.length > 2) logLeadersSearch(q)
    },
    label: 'Search community by name or role',
    placeholder: 'Search people',
    focusToken: searchFocus,
  }
  const categoryRow = (
    <FilterRow
      facetKey="cat"
      label="Category"
      allLabel="All"
      lens={lensBar}
      maxVisible={1}
      facets={categoryFacets}
      value={activeCategory === 'All' ? null : activeCategory}
      onFacetChange={(slug) => handleCategorySelect(slug ?? 'All')}
      search={searchBox}
    />
  )

  const header = simEmbed ? null : (
    <PageHeader
      title="Community"
      decision={PILOT_COMMUNITY.decision}
      takeaway={PILOT_COMMUNITY.takeaway}
      count={{ value: total, unit: total === 1 ? 'person' : 'people' }}
      forYou={forYou}
      titleClassName="page-title"
    />
  )

  const consentActions = (
    <div
      id="community-listing-options"
      data-testid="leader-consent-strip"
      className="flex flex-wrap items-center gap-2"
    >
      <RoleButton
        onClick={() => {
          setIsConsentModalOpen(true)
          logEvent('Leaders', 'Open Consent Modal')
        }}
      >
        <Award size={16} aria-hidden="true" />I consent to be listed in the PQC Community
      </RoleButton>
      <RoleButton
        emphasis="quiet"
        onClick={() => {
          setIsRemovalModalOpen(true)
          logEvent('Leaders', 'Open Removal Modal')
        }}
      >
        <ShieldX size={16} aria-hidden="true" />
        Request removal
      </RoleButton>
    </div>
  )

  const notice = simEmbed ? null : (
    <>
      <NoticeLine
        about="a curated, evidence-linked directory of people and organizations"
        notA="a census, a ranking or an endorsement"
        more={
          <div className="flex flex-col gap-3">
            {guidance}
            {curiousNote}
            <a href="#community-listing-options" className="text-primary-legible underline">
              Listing consent and removal options
            </a>
          </div>
        }
      />
      {deepLinkNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind={deepLinkNotice.kind}
            message={deepLinkNotice.message}
            onUndo={deepLinkNotice.undoParams !== undefined ? handleUndoWiden : undefined}
            onDismiss={() => setDeepLinkNotice(null)}
          />
        </div>
      )}
    </>
  )

  // Phone: one row, the Filters sheet and the search; the lens, the category and the groups are in the sheet.
  const filtersRow = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {lensBar}
            <FacetColumn groups={phoneFacetGroups} label="Filter the people" />
          </>
        }
        activeFilterCount={activeFilterCount}
        onClearAll={handleClearAll}
      />
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="cat"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={searchBox}
        />
      </div>
    </div>
  ) : (
    categoryRow
  )

  const tilesBlock = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="people in the directory"
      phoneLayout="two-column-actions"
      tiles={tiles}
    />
  )

  const chartBlock = (
    <ChartBlockBoundary
      title="Where they are"
      errorThing="country chart"
      reportUrl={buildFlagUrl({
        category: 'leader-endorsement',
        title: 'Flag: Where they are',
        resourceType: 'Community Page',
        resourceId: 'Community',
        resourceDetails: 'The chart could not load.',
        pageUrl: '/leaders',
      })}
    >
      <ChartPanel
        title="Where they are"
        hideTitle={false}
        dataAttrs={{ 'data-people-chart': '' }}
        aside={
          aliasSplit
            ? `country as recorded: "${aliasSplit[0]}" and "${aliasSplit[1]}" are separate values today`
            : undefined
        }
        bars={countryCounts.slice(0, 8).map(([label, value]) => ({ label, value }))}
        layout="columns"
        table={{ columns: ['Country', 'People'], rows: countryCounts }}
        source="From the Country field"
        note={aliasSplit ? 'Two spellings of one country split the largest group.' : undefined}
        onSelectBar={(label) => filters.set({ country: selectedCountry === label ? 'All' : label })}
        selectedBar={selectedCountry === 'All' ? null : selectedCountry}
        status={countryCounts.length === 0 ? 'empty' : 'ready'}
        emptyThing="countries"
      />
    </ChartBlockBoundary>
  )

  const main = (
    <div className="flex min-w-0 flex-col gap-4">
      {!isPhone && chartBlock}
      {view === 'table'
        ? tableBlock
        : view === 'cards'
          ? cardsBlock
          : view === 'sector'
            ? sectorBlock
            : rowsBlock}
      {!simEmbed && consentActions}
    </div>
  )

  const sections: ShapeSection[] = [
    ...(isPhone
      ? [
          {
            id: 'directory-chart',
            title: 'Where they are',
            content: chartBlock,
            open: chartOpen,
            onOpenChange: setChartOpen,
          },
        ]
      : []),
  ]
  if (!simEmbed && selectedPersona === 'executive')
    sections.push({
      id: 'executive-overview',
      title: 'Representation in this directory',
      summary: 'Why each group matters to you',
      content: (
        <LeadersExecutivePanel
          leaders={leadersData}
          onSelectCategory={handleCategorySelect}
          onSelectOrganization={handleSearchChange}
        />
      ),
    })

  return (
    <>
      <ListPage
        className={cn(phoneGutter)}
        header={header}
        notice={notice}
        learningFrame={
          simEmbed ? undefined : (
            <LearningFrame
              variant="light"
              establishes={PILOT_COMMUNITY.learningFrame.establishes}
              doesNot={PILOT_COMMUNITY.learningFrame.doesNot}
            />
          )
        }
        filters={filtersRow}
        activeFilters={{ filters: activeFilters, onClearAll: handleClearAll }}
        tiles={tilesBlock}
        facets={
          isPhone ? undefined : <FacetColumn groups={facetGroups} label="Filter the people" />
        }
        facetsLabel="Filter the people"
        main={main}
        nextAction={
          simEmbed ? undefined : (
            <NextAction
              hubStep={PILOT_COMMUNITY.nextAction.hubStep}
              ownToolsStep={PILOT_COMMUNITY.nextAction.ownToolsStep}
            />
          )
        }
        sections={sections}
        viewer={
          <KnowledgeRecordViewer
            tag={openLeader ? leaderTag(openLeader) : null}
            onClose={() => setOpen(null)}
            onOpenRelated={(tag) => {
              if (tag.startsWith('LDR:')) setOpen(tag)
              else window.location.assign(`/go/${encodeURIComponent(tag)}`)
            }}
            extra={viewerExtra}
            feedbackCategory="leader-endorsement"
            pagePath="/leaders"
          />
        }
      />
      <LeaderConsentModal
        isOpen={isConsentModalOpen}
        onClose={() => setIsConsentModalOpen(false)}
      />
      <LeaderRemovalModal
        isOpen={isRemovalModalOpen}
        onClose={() => setIsRemovalModalOpen(false)}
      />
    </>
  )
}

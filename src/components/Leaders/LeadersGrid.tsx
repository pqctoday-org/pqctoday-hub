// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Community page, composed from the UX grammar: header (A), the country chart (block 5), the
 * category facet and search with the cards / table switch (E), the people as one list (block 1) or
 * table (block 2), 25 at a time (G), and the one record viewer (H). Filters and the open person
 * live in the address (?cat, ?country, ?q, ?view, ?open); ?leader= links still land on the person.
 */
import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import type { useSearchParams } from 'react-router'
import { useEmbedSearchParams } from '@/hooks/useEmbedSearchParams'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { Award, Info, ShieldX } from 'lucide-react'

import { usePersonaStore } from '@/store/usePersonaStore'
import { leadersData, leadersMetadata, deprecatedLeaderSuccessors } from '../../data/leadersData'
import type { Leader } from '../../data/leadersData'
import { logEvent, logLeadersSearch } from '../../utils/analytics'
import { PERSONA_LEADER_GUIDANCE } from './leadersConstants'
import { PERSONAS } from '@/data/learningPersonas'
import { LeadersExecutivePanel } from './LeadersExecutivePanel'
import {
  LEADERS_REGION_COUNTRIES,
  LEADER_CATEGORIES,
  leaderMatchesCategory,
} from './leadersConstants'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { generateCsv, downloadCsv, csvFilename } from '@/utils/csvExport'
import { LEADERS_CSV_COLUMNS } from '@/utils/csvExportConfigs'
import { LeaderConsentModal } from './LeaderConsentModal'
import { LeaderRemovalModal } from './LeaderRemovalModal'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { LeaderKeyResources } from '@/components/common/LeaderKeyResources'
import { leaderForwardedMessage, matchesLeaderSearch, planLeaderDeepLink } from './leaderDeepLink'
import { compareLeaderCountries, compareLeaderNames, leaderMatchesIndustries } from './leadersSort'
import { canonicalLeaderCountry } from '@/data/leaderCountry'
import { formatDataSourceLine } from '@/lib/format'
import {
  ChartPanel,
  Chip,
  DataTable,
  FacetPill,
  FilterRow,
  KnowledgeRecordViewer,
  LensBar,
  PageHeader,
  RecordList,
  RoleButton,
  type DataColumn,
} from '@/components/grammar'

type FilterKey = 'region' | 'country' | 'sector' | 'category' | 'layer'

interface FilterSpec {
  defaultValue: string
  urlParam: string // '' = not URL-synced
}

const LEADER_FILTERS: Record<FilterKey, FilterSpec> = {
  region: { defaultValue: 'All', urlParam: 'region' },
  country: { defaultValue: 'All', urlParam: 'country' },
  sector: { defaultValue: 'All', urlParam: 'sector' },
  category: { defaultValue: 'All', urlParam: 'cat' },
  // Stack-view sector layer (Leader.type). Written with replace like the others;
  // unknown values render as 'All' (see activeLayer).
  layer: { defaultValue: 'All', urlParam: 'layer' },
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
          return [k, urlParam ? (searchParams.get(urlParam) ?? defaultValue) : defaultValue]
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
        if (!urlParam) continue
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
            if (!urlParam) continue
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
          for (const k of FILTER_KEYS) {
            const { urlParam } = LEADER_FILTERS[k]
            if (urlParam) next.delete(urlParam)
          }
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

const leaderTag = (l: Leader) => `LDR:${l.leaderId}`

const COLUMNS: DataColumn<Leader>[] = [
  { key: 'name', header: 'Name', phone: 'title' },
  {
    key: 'organizations',
    header: 'Organisation',
    phone: 'meta',
    render: (l) => l.organizations.join(', '),
  },
  { key: 'country', header: 'Country', phone: 'meta' },
  {
    key: 'category',
    header: 'Category',
    phone: 'status',
    render: (l) => <Chip family="category" word={l.category} />,
  },
]

export const LeadersGrid = ({
  simEmbed = false,
}: {
  /** Rendered inside the simulation: no page header, filters kept local. */
  simEmbed?: boolean
} = {}) => {
  // On a phone the page takes its 16 px side gutter; the simulation embed keeps its own layout.
  const phoneGutter = usePhoneGutter(simEmbed)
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
  const view: 'cards' | 'table' =
    (searchParams.get('view') ?? searchParams.get('mode')) === 'table' ? 'table' : 'cards'
  const { selectedIndustries, selectedPersona, experienceLevel } = usePersonaStore()
  const sortBy = ((): LeaderSortOption => {
    const s = searchParams.get('sort')
    return s === 'name' || s === 'country' || s === 'category' || s === 'relevance'
      ? s
      : selectedPersona === 'executive'
        ? 'relevance'
        : 'name'
  })()
  // Default view leads with the hand-curated profiles; the single-sentence library-authorship
  // stubs are opt-in, so they do not dilute browsing.
  const showAllContributors = searchParams.get('all') === '1'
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
    ).length + (searchQuery ? 1 : 0)

  // ONE navigation: filters.reset() and a second functional setSearchParams in the same tick would
  // each start from this render's URL, and the second would restore the filter params the first removed.
  const [searchFocus, setSearchFocus] = useState(0)
  const handleClearAll = useCallback(() => {
    filters.reset({ alsoDelete: ['q'] })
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

  const curatedCount = useMemo(
    () => leadersData.filter((l) => l.sourceKind === 'curated').length,
    []
  )
  const tierScopedLeaders = useMemo(
    () =>
      showAllContributors ? leadersData : leadersData.filter((l) => l.sourceKind === 'curated'),
    [showAllContributors]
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

  const categoryFacets = useMemo(
    () =>
      LEADER_CATEGORIES.map((c) => ({
        slug: c,
        label: c,
        count: tierScopedLeaders.filter((l) => leaderMatchesCategory(l, c)).length,
      })),
    [tierScopedLeaders]
  )

  const handleExportCsv = useCallback(() => {
    downloadCsv(generateCsv(visibleLeaders, LEADERS_CSV_COLUMNS), csvFilename('pqc-leaders'))
  }, [visibleLeaders])

  const handleToggleShowAllContributors = useCallback(() => {
    const next = !showAllContributors
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        if (next) params.set('all', '1')
        else params.delete('all')
        return params
      },
      { replace: true }
    )
    logEvent('Leaders', 'Toggle Show All Contributors', next ? 'all' : 'curated')
  }, [showAllContributors, setSearchParams])

  const handleCategorySelect = (category: string) => {
    filters.set({ category })
    logEvent('Leaders', 'Filter Category', category)
  }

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
    if (!leader) return undefined
    return {
      sourceHref: leader.roleSource?.url,
      facts: [
        ...(leader.title ? [{ key: 'Role', value: leader.title }] : []),
        ...(leader.organizations.length
          ? [{ key: 'Organization', value: leader.organizations.join(', ') }]
          : []),
        ...(leader.peerReviewed === 'yes'
          ? [
              {
                key: 'Review',
                label: 'Review',
                value:
                  'Review flag recorded in the source data; this does not establish endorsement.',
              },
            ]
          : []),
      ],
      detail: <LeaderKeyResources leader={leader} />,
      sourceAndTrust:
        leader.vettingBody && leader.vettingBody.length > 0 ? (
          <div className="flex flex-col gap-1" data-testid="leader-source-limits">
            <p className="type-eyebrow">Institutions in source metadata</p>
            <p className="type-small">{leader.vettingBody.join(', ')}</p>
            <p className="type-small text-muted-foreground">
              These recorded names do not establish institutional review or endorsement of this
              profile.
            </p>
          </div>
        ) : undefined,
    }
  }, [])

  const toRow = (l: Leader) => ({
    tag: leaderTag(l),
    title: l.name,
    meta: [l.organizations[0] ?? l.title, l.country].filter(Boolean),
    chips: <Chip family="category" word={l.category} />,
  })
  const total = visibleLeaders.length

  return (
    <div className={cn('flex flex-col gap-4', phoneGutter)}>
      {!simEmbed && (
        <PageHeader
          title="Community"
          summary="An evidence-linked directory of people and organizations appearing in post-quantum research, standards, policy, and implementation sources. Inclusion is not an endorsement or a ranking."
          count={{ value: total, unit: total === 1 ? 'person' : 'people' }}
          titleClassName="page-title"
        />
      )}

      {!simEmbed && <PersonaPageNote route="/leaders" />}

      {/* Exec only; other roles see the directory unchanged. */}
      {selectedPersona === 'executive' && (
        <LeadersExecutivePanel
          leaders={leadersData}
          onSelectCategory={handleCategorySelect}
          onSelectOrganization={handleSearchChange}
        />
      )}

      {selectedPersona && (PERSONA_LEADER_GUIDANCE[selectedPersona]?.length ?? 0) > 0 && (
        <section aria-label={`Where to start as ${PERSONAS[selectedPersona].label}`}>
          <h2 className="type-eyebrow mb-2">Where to start as {PERSONAS[selectedPersona].label}</h2>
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
        </section>
      )}

      {(selectedPersona === 'curious' || experienceLevel === 'curious') && (
        <div className="type-small flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
          <div>
            <p className="font-semibold">Who are these people?</p>
            <p className="text-muted-foreground">
              These are the researchers, engineers, and policymakers contributing to the advances of
              post-quantum cryptography — authoring algorithms and standards, shipping
              implementations, and shaping government policy.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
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

      <ChartPanel
        title="People by country"
        bars={countryCounts.slice(0, 12).map(([label, value]) => ({ label, value }))}
        table={{ columns: ['Country', 'People'], rows: countryCounts }}
        source={`Data source: ${leadersMetadata ? formatDataSourceLine(leadersMetadata.filename, leadersMetadata.lastUpdate) : 'Community directory'}`}
        status={countryCounts.length === 0 ? 'empty' : 'ready'}
        emptyThing="countries"
      />

      <FilterRow
        facetKey="cat"
        facets={categoryFacets}
        value={activeCategory === 'All' ? null : activeCategory}
        onFacetChange={(slug) => handleCategorySelect(slug ?? 'All')}
        search={{
          value: searchQuery,
          onChange: (q) => {
            handleSearchChange(q)
            if (q.length > 2) logLeadersSearch(q)
          },
          label: 'Search community by name or role',
          focusToken: searchFocus,
        }}
        view={{
          value: view,
          onChange: (v) =>
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev)
                next.delete('mode')
                if (v === 'table') next.set('view', 'table')
                else next.delete('view')
                return next
              },
              { replace: true }
            ),
        }}
      />

      <div className="flex flex-wrap items-center gap-3">
        <LensBar
          dimensions={[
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
        <FacetPill
          label="Curated profiles only"
          count={curatedCount}
          pressed={!showAllContributors}
          onToggle={handleToggleShowAllContributors}
        />
        {activeFilterCount > 0 && (
          <RoleButton emphasis="quiet" dense onClick={handleClearAll}>
            Clear filters
          </RoleButton>
        )}
      </div>

      {deepLinkNotice && (
        <DeepLinkNotice
          kind={deepLinkNotice.kind}
          message={deepLinkNotice.message}
          onUndo={deepLinkNotice.undoParams !== undefined ? handleUndoWiden : undefined}
          onDismiss={() => setDeepLinkNotice(null)}
        />
      )}

      {view === 'table' ? (
        <DataTable
          title="People"
          hideTitle
          columns={COLUMNS}
          rows={visibleLeaders}
          getTag={leaderTag}
          onOpen={setOpen}
          openTag={openLeader ? leaderTag(openLeader) : null}
          emptyThing="people"
          onClearFilters={activeFilterCount > 0 ? handleClearAll : undefined}
        />
      ) : (
        <RecordList
          title="People"
          hideTitle
          rows={visibleLeaders}
          total={total}
          toRow={toRow}
          onOpen={setOpen}
          openTag={openLeader ? leaderTag(openLeader) : null}
          emptyThing="people"
          onClearFilters={activeFilterCount > 0 ? handleClearAll : undefined}
        />
      )}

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

      <LeaderConsentModal
        isOpen={isConsentModalOpen}
        onClose={() => setIsConsentModalOpen(false)}
      />
      <LeaderRemovalModal
        isOpen={isRemovalModalOpen}
        onClose={() => setIsRemovalModalOpen(false)}
      />
    </div>
  )
}

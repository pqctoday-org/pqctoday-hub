// SPDX-License-Identifier: AGPL-3.0-only
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Info,
  Network,
  Briefcase,
  ShieldHalf,
  FileSignature,
  ShieldAlert,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { useLocation, useSearchParams } from 'react-router'
import {
  draftThreatIndustries,
  knownThreatIndustries,
  retiredThreats,
  threatsData,
  threatsMetadata,
} from '../../data/threatsData'
import { criticalityLevelsPresent } from '../../data/threatRowRules'
import type { ThreatItem } from '../../data/threatsData'
import { FilterDropdown } from '../common/FilterDropdown'
import { useTrustTierFilter, matchesTrustTierFilter } from '../common/TrustTierFilter'
import { logEvent, personaLabel } from '../../utils/analytics'
import { usePersonaStore } from '../../store/usePersonaStore'
import type { PersonaId } from '../../data/learningPersonas'
import { useBookmarkStore } from '../../store/useBookmarkStore'
import {
  INDUSTRY_TO_THREATS_MAP,
  PERSONA_THREATS_DEFAULT_INDUSTRIES,
} from '../../data/personaConfig'
import { PersonaDefaultsBanner } from '../common/PersonaDefaultsBanner'
import { PersonaSwitchModal } from '../Persona/PersonaSwitchModal'
import { usePersonaDefaults } from '@/hooks/usePersonaDefaults'
import {
  CardGrid,
  Chip,
  ChipRow,
  DataTable,
  FacetPill,
  FilterRow,
  ListFooter,
  PageHeader,
  RoleButton,
  StatTiles,
  chipWordSpec,
  verbLabel,
  type DataColumn,
  type GridCard,
  type StatTile,
} from '@/components/grammar'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { CollapsibleSection } from '../ui/CollapsibleSection'

// B+ remediation 4.3 (2026-08-10): 'evidence' added. "The researcher corpus
// sorts by recency rather than evidence strength". Since ruling R2
// (2026-09-24) the ordering is lineage only — source confirmed, claims the
// cited document states, trusted-source id (see `evidenceStrength`).

const PERSONA_SHORT_LABELS: Record<PersonaId, string> = {
  executive: 'Executive',
  grc: 'GRC',
  developer: 'Developer',
  architect: 'Architect',
  ops: 'IT Ops',
  researcher: 'Researcher',
  'cert-engineer': 'Certification',
  curious: 'Curious',
}

import { getIndustryIcon } from './threatsHelper'
import {
  SEVERITY_WORDS,
  classChipProps,
  severityChipProps,
  severityFromParam,
  severitySlug,
  threatTitle,
} from './threatGrammar'

// Lazy: keeps the implementation-attack data the viewer's dossier pulls in out of the
// Threats route chunk until a user opens a threat.
const ThreatViewerHost = lazy(() =>
  import('./ThreatViewerHost').then((m) => ({ default: m.ThreatViewerHost }))
)
import { ThreatEconomicsHeader } from './ThreatEconomicsHeader'
import { CrqcCapabilityStrip } from './CrqcCapabilityStrip'
import { CrqcTrajectoryChart } from './CrqcTrajectoryChart'
import { SectorExposureHero } from './SectorExposureHero'
import { InlineScopeStep } from '@/components/common/InlineScopeStep'
import { RetiredThreatNotice } from './RetiredThreatNotice'
import { DeepLinkNotice } from '../common/DeepLinkNotice'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { compareThreats, type SortDirection, type SortField } from './threatSort'
import {
  threatExclusions,
  sectorAwaitingSourceMessage,
  threatNotFoundMessage,
  threatWidenedMessage,
  type ThreatExclusion,
} from './threatDeepLink'
import {
  canonicalThreatParams,
  industryAnchorFromHash,
  industryAnchorSlug,
  isShortThreatQuery,
  matchesThreatQuery,
  protocolLensSlug,
  resolveIndustryParam,
  resolveProtocolParam,
  threatDetailTabParam,
  threatIdParam,
  threatsViewModeParam,
  wantsHorizonView,
  type ThreatDetailTab,
  type ThreatsViewMode,
} from './threatsUrlParams'
import { THREAT_CLASS_DEFS, threatMatchesClass, type ThreatClass } from './threatClassification'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { MobileThreatsView } from '@/components/Mobile/screens/MobileThreatsView'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import {
  lensProtocolsFor,
  protocolBasisFor,
  protocolsForThreat,
  threatTouchesProtocol,
} from '../../data/threatProtocolLens'
import {
  getThreatRecordType,
  parseThreatRecordType,
  THREAT_RECORD_TYPE_LABELS,
  THREAT_RECORD_TYPES,
  type ThreatRecordType,
} from '@/data/threatRecordTypes'
import { formatDataSourceLine } from '@/lib/format'

// Threat Detail Dialog Component - Moved outside to ./ThreatDetailDialog.tsx

type ThreatsTab = 'list' | 'horizon'

/** The criticality levels some published row carries, in the page's order. */
const CRITICALITY_LEVELS = criticalityLevelsPresent(threatsData)

/** `?severity=` (or the old `?criticality=`) as the criticality it names; 'All' when absent or unknown. */
const criticalityParam = (params: URLSearchParams): string =>
  severityFromParam(params.get('severity') ?? params.get('criticality'), CRITICALITY_LEVELS) ??
  'All'

/** The protocol chips worth offering: only those that match a published threat. */
const lensProtocols = lensProtocolsFor(threatsData)

/** The Threats industry for records that apply to every sector. */
const CROSS_INDUSTRY = 'Cross-Industry'
const CROSS_INDUSTRY_COUNT = threatsData.filter((t) => t.industry === CROSS_INDUSTRY).length

/** The notice for an `?industry=` value naming sectors the page knows but
 *  has no published threat for (every record drafted, awaiting a source);
 *  null when any named sector has published threats, or none is known. */
function awaitingSourceNotice(param: string | null): string | null {
  if (!param) return null
  const known = resolveIndustryParam(
    param,
    [...knownThreatIndustries].map((industry) => ({ industry }))
  )
  const awaiting = known.filter((ind) => !threatsData.some((t) => t.industry === ind))
  // Only when NONE of the named sectors has a published threat — the case the
  // page used to answer by silently showing everything. A mixed list (Energy's
  // links name Water / Wastewater too) filters to the published ones as asked.
  return awaiting.length > 0 && awaiting.length === known.length
    ? sectorAwaitingSourceMessage(awaiting)
    : null
}

export const ThreatsDashboard: React.FC<{
  simEmbed?: boolean
  /** Which tab to open on mount. The real page also seeds this from ?view=. */
  initialTab?: ThreatsTab
}> = ({ simEmbed = false, initialTab = 'list' }) => {
  // Mobile UX layer (Phase 7). `!simEmbed` matters here specifically —
  // ThreatsEmbed.tsx renders this same component inside the simulation at
  // whatever viewport the player is on, and O-3 (IMPLEMENTATION-PLAN.md)
  // keeps /simulation entirely outside the mobile shell (its own separate
  // phone handling). Without this guard a narrow-viewport sim player would
  // get the distilled mobile screen instead of the sim-embedded dashboard,
  // which has no simEmbed support of its own.
  const isMobileShell = useIsMobileShell() && !simEmbed
  // When embedded in the sim, the dashboard must NOT read/write the page URL (it
  // would corrupt /simulation's route) and can't nest its own <Router>. So its
  // filter URL state is backed by local state, kept API-compatible with
  // useSearchParams. (Same pattern as MigrateView / LibraryView.)
  const [realSearchParams, realSetSearchParams] = useSearchParams()
  const [embedSearchParams, setEmbedSearchParamsState] = useState(() => new URLSearchParams())
  const searchParams = simEmbed ? embedSearchParams : realSearchParams
  const setSearchParams: typeof realSetSearchParams = simEmbed
    ? (nextInit) =>
        setEmbedSearchParamsState((prev) => {
          const next = new URLSearchParams(
            typeof nextInit === 'function'
              ? (nextInit(prev) as URLSearchParams)
              : (nextInit as URLSearchParams)
          )
          return next.toString() === prev.toString() ? prev : next
        })
    : realSetSearchParams
  // The Threat Catalog and the CRQC Threat Horizon used to be two separate tabs;
  // they're now one continuous page (the horizon content — the deadline math —
  // is the single most decision-forcing thing here, so it shouldn't require a
  // click to discover). `initialTab` is kept only so existing embed call sites
  // (ThreatsEmbed / SimulationView's CRQC-horizon step) can still ask the page
  // to open scrolled to the Horizon section instead of at the top.
  // The standalone page reads the same request from `?view=horizon` — the link
  // the simulation's CRQC-horizon steps (and their navigate-away links) use,
  // which the page used to ignore.
  const horizonRequested = initialTab === 'horizon' || (!simEmbed && wantsHorizonView(searchParams))
  useEffect(() => {
    if (!horizonRequested) return
    document.getElementById('crqc-threat-horizon')?.scrollIntoView({ block: 'start' })
    // Runs when the request appears (mount, or a same-route link adding
    // ?view=horizon) — an initial scroll position, not a state to keep syncing.
  }, [horizonRequested])

  const { selectedIndustries: storeIndustries, selectedPersona } = usePersonaStore()

  const initialIndustries = useMemo(() => {
    const param = searchParams.get('industry')
    // URL param takes precedence — supports comma-separated multi-industry
    if (param) return resolveIndustryParam(param, threatsData)
    // Map all home-page selected industries through the threats name mapping
    return (
      storeIndustries
        // eslint-disable-next-line security/detect-object-injection
        .flatMap((ind) => INDUSTRY_TO_THREATS_MAP[ind] ?? [])
        .filter((mapped) => threatsData.some((d) => d.industry === mapped))
    )
  }, [searchParams, storeIndustries])

  const {
    myThreats,
    showOnlyThreats: savedShowOnlyThreats,
    setShowOnlyThreats: saveShowOnlyThreats,
  } = useBookmarkStore()
  // "Show only my threats" is a SAVED preference. A deep link to a threat it
  // hides turns it off for this visit only — the saved value is left alone,
  // so the reader's preference is back next time (same model as Timeline's
  // "My countries only"). An explicit toggle is a real choice and is saved.
  const [myThreatsSessionOff, setMyThreatsSessionOff] = useState(false)
  const showOnlyThreats = savedShowOnlyThreats && !myThreatsSessionOff
  const setShowOnlyThreats = useCallback(
    (val: boolean) => {
      setMyThreatsSessionOff(false)
      saveShowOnlyThreats(val)
    },
    [saveShowOnlyThreats]
  )

  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(initialIndustries)
  const [selectedCriticality, setSelectedCriticality] = useState<string>(() =>
    criticalityParam(searchParams)
  )
  const [selectedClass, setSelectedClass] = useState<string>(
    () => searchParams.get('class') ?? 'All'
  )
  const [selectedRecordType, setSelectedRecordType] = useState<ThreatRecordType | null>(() =>
    parseThreatRecordType(searchParams.get('type'))
  )
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '')
  // UX-4: a sector filter used to hide every Cross-Industry record (NIST IR
  // 8547, OpenSSH, DNSSEC, …) with no way back short of clearing the sector.
  // `?cross=1` adds them to a sector-scoped view.
  const [includeCrossIndustry, setIncludeCrossIndustry] = useState(
    () => searchParams.get('cross') === '1'
  )
  const [sortField, setSortField] = useState<SortField>(
    () => (searchParams.get('sort') as SortField | null) ?? 'industry'
  )
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    () => (searchParams.get('dir') as SortDirection | null) ?? 'asc'
  )
  const [selectedThreat, setSelectedThreat] = useState<ThreatItem | null>(() => {
    const idParam = threatIdParam(searchParams)
    if (idParam) {
      return threatsData.find((t) => t.threatId === idParam) ?? null
    }
    return null
  })
  // B+ remediation 4.3 (2026-08-10): the developer protocol lens. Null = off.
  // Backed by `?protocol=<slug>` (deep-link PR 2); an unknown value leaves it off.
  const [protocolLens, setProtocolLens] = useState<string | null>(() =>
    resolveProtocolParam(searchParams.get('protocol'), lensProtocols)
  )
  const [personaModalOpen, setPersonaModalOpen] = useState(false)
  const tierFilter = useTrustTierFilter()
  // A bookmarked/shared `?mode=stack` link (the removed Industry Stack view)
  // falls back to Table rather than rendering nothing.
  const [viewMode, setViewMode] = useState<ThreatsViewMode>(() =>
    threatsViewModeParam(searchParams)
  )
  // CRQC Threat Horizon detail toggle (2026-pages Phase 7 item 2): the headline
  // Z-estimate stays always-visible, but the per-source estimate list, the
  // hardware-trajectory chart, and the technology-track breakdown all sit
  // behind this single "Full detail" collapse instead of loading open.
  const [detailOpen, setDetailOpen] = useState(false)

  // The ?industry= value the URL carried on the previous sync. A persona or
  // home-page sector seeds the filter on mount without writing the URL, so
  // "no ?industry=" alone must not clear it — only the URL DROPPING a value it
  // had (Back, or a same-route link to plain /threats) does.
  const prevIndustryParamRef = useRef<string | null>(searchParams.get('industry'))
  // A link or sector pick that names only sectors with no published threat
  // yet (all drafted, awaiting a source) says so instead of silently showing
  // every industry.
  const [sectorNotice, setSectorNoticeState] = useState<string | null>(() =>
    awaitingSourceNotice(searchParams.get('industry'))
  )
  // Whether the notice describes the URL's sectors (vs. a pick or the store).
  const sectorNoticeFromUrlRef = useRef(sectorNotice !== null)
  const setSectorNotice = useCallback(
    (next: string | null | ((prev: string | null) => string | null), fromUrl = false) => {
      setSectorNoticeState(next)
      sectorNoticeFromUrlRef.current = fromUrl
    },
    []
  )

  // The reader's sector set in the top bar AFTER the page loaded used to be
  // ignored until a reload (the store was read once, on mount). Follow it
  // unless the URL names an industry, which wins as it does on arrival.
  const prevStoreIndustriesRef = useRef(storeIndustries)
  useEffect(() => {
    if (prevStoreIndustriesRef.current === storeIndustries) return
    prevStoreIndustriesRef.current = storeIndustries
    if (searchParams.get('industry')) return
    const mapped = storeIndustries
      .flatMap((ind) => INDUSTRY_TO_THREATS_MAP[ind] ?? []) // eslint-disable-line security/detect-object-injection
      .filter((ind, i, all) => all.indexOf(ind) === i)
    const published = mapped.filter((ind) => threatsData.some((d) => d.industry === ind))
    setSelectedIndustries((prev) =>
      JSON.stringify(prev) !== JSON.stringify(published) ? published : prev
    )
    const awaiting = mapped.filter((ind) => !published.includes(ind))
    setSectorNotice(
      published.length === 0 && awaiting.length > 0 ? sectorAwaitingSourceMessage(awaiting) : null
    )
    // Keyed on the store only; the URL is read at change time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeIndustries])

  // Sync all filter params on same-route navigations (e.g. chatbot deep links).
  // Functional setters prevent infinite loops when syncFiltersToUrl triggers a searchParams update.
  useEffect(() => {
    const indParam = searchParams.get('industry')
    const idParam = threatIdParam(searchParams)
    const nextCrit = criticalityParam(searchParams)
    const nextClass = searchParams.get('class') ?? 'All'
    const nextRecordType = parseThreatRecordType(searchParams.get('type'))
    const nextQ = searchParams.get('q') ?? ''
    const nextSort = (searchParams.get('sort') as SortField | null) ?? 'industry'
    const nextDir = (searchParams.get('dir') as SortDirection | null) ?? 'asc'
    const nextMode = threatsViewModeParam(searchParams)
    const nextLens = resolveProtocolParam(searchParams.get('protocol'), lensProtocols)
    const nextCross = searchParams.get('cross') === '1'

    if (indParam) {
      const matches = resolveIndustryParam(indParam, threatsData)
      if (matches.length > 0) {
        setSelectedIndustries((prev) =>
          JSON.stringify(prev) !== JSON.stringify(matches) ? matches : prev
        )
      }
      // Only when ?industry= itself changed, so a dismissed notice stays
      // dismissed while the reader changes other filters.
      if (indParam !== prevIndustryParamRef.current)
        setSectorNotice(awaitingSourceNotice(indParam), true)
    } else if (prevIndustryParamRef.current) {
      // Drop a notice about the sectors the URL named; keep one about a sector
      // just picked on the exposure card (that pick is what removed ?industry=).
      setSectorNotice((prev) => (prev && sectorNoticeFromUrlRef.current ? null : prev))
      // The URL had an industry and no longer does: the page shows every
      // industry again instead of keeping a filter the address bar dropped.
      setSelectedIndustries((prev) => (prev.length > 0 ? [] : prev))
    }
    prevIndustryParamRef.current = indParam
    if (idParam) {
      const found = threatsData.find((t) => t.threatId === idParam)
      if (found) setSelectedThreat(found)
    } else {
      // Removing ?id on the same route (Back after opening, a link without it)
      // closes the dialog — it used to stay open with the URL no longer saying so.
      setSelectedThreat((prev) => (prev ? null : prev))
    }
    setSelectedCriticality((prev) => (prev !== nextCrit ? nextCrit : prev))
    setSelectedClass((prev) => (prev !== nextClass ? nextClass : prev))
    setSelectedRecordType((prev) => (prev !== nextRecordType ? nextRecordType : prev))
    setSearchQuery((prev) => (prev !== nextQ ? nextQ : prev))
    setSortField((prev) => (prev !== nextSort ? nextSort : prev))
    setSortDirection((prev) => (prev !== nextDir ? nextDir : prev))
    setViewMode((prev) => (prev !== nextMode ? nextMode : prev))
    setProtocolLens((prev) => (prev !== nextLens ? nextLens : prev))
    setIncludeCrossIndustry((prev) => (prev !== nextCross ? nextCross : prev))
  }, [searchParams])

  /** Write all current filter state back to URL. Call with overrides for the value that just
   *  changed so the URL reflects it immediately. Uses replace:true to avoid history spam. */
  const syncFiltersToUrl = useCallback(
    (
      overrides: {
        industry?: string[]
        criticality?: string
        threatClass?: string
        recordType?: ThreatRecordType | null
        q?: string
        sort?: SortField
        dir?: SortDirection
        id?: string | null
        mode?: ThreatsViewMode
        protocol?: string | null
        cross?: boolean
      },
      { push = false }: { push?: boolean } = {}
    ) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const inds = overrides.industry ?? selectedIndustries
          const crit = overrides.criticality ?? selectedCriticality
          const cls = overrides.threatClass ?? selectedClass
          const recordType =
            overrides.recordType !== undefined ? overrides.recordType : selectedRecordType
          const q = overrides.q ?? searchQuery
          const sort = overrides.sort ?? sortField
          const dir = overrides.dir ?? sortDirection
          const id = overrides.id !== undefined ? overrides.id : (selectedThreat?.threatId ?? null)
          const mode = overrides.mode ?? viewMode
          const protocol = overrides.protocol !== undefined ? overrides.protocol : protocolLens
          const cross = overrides.cross ?? includeCrossIndustry

          if (inds.length > 0) next.set('industry', inds.join(','))
          else next.delete('industry')
          // `?severity=` is the one key; the old `?criticality=` is dropped on every write.
          if (crit !== 'All') next.set('severity', severitySlug(crit))
          else next.delete('severity')
          next.delete('criticality')
          if (cls !== 'All') next.set('class', cls)
          else next.delete('class')
          if (recordType) next.set('type', recordType)
          else next.delete('type')
          if (q) next.set('q', q)
          else next.delete('q')
          if (sort !== 'industry') next.set('sort', sort)
          else next.delete('sort')
          if (dir !== 'asc') next.set('dir', dir)
          else next.delete('dir')
          // `?open=` is the one record key; the old `?id=` and `?threat=` are dropped on every write.
          if (id) next.set('open', id)
          else next.delete('open')
          next.delete('id')
          next.delete('threat')
          // The dialog's inner tab belongs to the threat it was picked on:
          // opening another threat or closing the dialog drops it.
          if (overrides.id !== undefined || !id) next.delete('threattab')
          if (protocol) next.set('protocol', protocolLensSlug(protocol))
          else next.delete('protocol')
          if (mode !== 'table') next.set('mode', mode)
          else next.delete('mode')
          // Only meaningful under a sector filter; dropped with it.
          if (cross && inds.length > 0) next.set('cross', '1')
          else next.delete('cross')
          return next
        },
        // Filter changes replace; opening a threat pushes, so Back closes it.
        { replace: !push }
      )
    },
    [
      selectedIndustries,
      selectedCriticality,
      selectedClass,
      selectedRecordType,
      searchQuery,
      sortField,
      sortDirection,
      selectedThreat,
      viewMode,
      protocolLens,
      includeCrossIndustry,
      setSearchParams,
    ]
  )

  // Extract unique industries for filter
  const industryItems = useMemo(() => {
    const unique = new Set(threatsData.map((d) => d.industry))
    return Array.from(unique)
      .sort()
      .map((ind) => {
        return { id: ind, label: ind, icon: getIndustryIcon(ind, 16) }
      })
  }, [])

  // Threat-class items (HNDL decrypt-later vs HNFL/TNFL forge-later) — Threats #2
  const threatClassItems = useMemo(() => {
    return [
      { id: 'All', label: 'All Classes', icon: null },
      {
        id: 'hndl',
        label: THREAT_CLASS_DEFS.hndl.label,
        icon: <ShieldHalf size={16} className="text-secondary" />,
      },
      {
        id: 'hnfl',
        label: THREAT_CLASS_DEFS.hnfl.label,
        icon: <FileSignature size={16} className="text-status-warning" />,
      },
    ]
  }, [])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      const newDir: SortDirection = sortDirection === 'asc' ? 'desc' : 'asc'
      setSortDirection(newDir)
      syncFiltersToUrl({ dir: newDir })
    } else {
      setSortField(field)
      setSortDirection('asc')
      syncFiltersToUrl({ sort: field, dir: 'asc' })
    }
  }

  // Phase 3 — semantic supplement. Queries like "email tampering risk"
  // surface relevant threats regardless of source vocabulary.
  // A short acronym query ("PCI", "HSM") is matched lexically at word starts
  // only (UX-16); the semantic supplement would bring back the near-misses
  // the word-start rule exists to exclude.
  const semantic = useSemanticSearch('threats', searchQuery, {
    limit: 30,
    disabled: isShortThreatQuery(searchQuery),
  })
  const semanticIdSet = useMemo(
    () =>
      semantic.mode === 'semantic' ? new Set(semantic.hits.map((h) => h.id.toLowerCase())) : null,
    [semantic.mode, semantic.hits]
  )

  // Persona-aware default industries — applies when the user has a persona
  // set but no explicit industry picked, and hasn't opted out via ?prefs=off.
  // The persona's PERSONA_THREATS_DEFAULT_INDUSTRIES list (e.g. executive →
  // ['Finance & Banking', 'Government & Defense']) is mapped through
  // INDUSTRY_TO_THREATS_MAP to threat-industry strings, which then act as
  // a filter on the threats corpus. Researcher + curious have empty default
  // sets → no narrowing.

  const personaDefaults = usePersonaDefaults()
  // A deep-linked threat outside the persona-default scope adds its own
  // industry to that scope (rather than dropping the scope), so the row behind
  // the dialog is there when it closes. Undo clears it.
  const [personaScopeExtra, setPersonaScopeExtra] = useState<string | null>(null)
  const personaDefaultThreatIndustries = useMemo<string[]>(() => {
    if (personaDefaults.prefsOff) return []
    if (!selectedPersona) return []
    if (selectedIndustries.length > 0) return []
    if (storeIndustries.length > 0) return []
    const personaIndustryKeys = PERSONA_THREATS_DEFAULT_INDUSTRIES[selectedPersona] ?? [] // eslint-disable-line security/detect-object-injection
    const scope = personaIndustryKeys
      .flatMap((key) => INDUSTRY_TO_THREATS_MAP[key] ?? []) // eslint-disable-line security/detect-object-injection
      .filter((ind) => threatsData.some((d) => d.industry === ind))
    return personaScopeExtra && scope.length > 0 && !scope.includes(personaScopeExtra)
      ? [...scope, personaScopeExtra]
      : scope
  }, [
    selectedPersona,
    selectedIndustries,
    storeIndustries,
    personaDefaults.prefsOff,
    personaScopeExtra,
  ])
  const personaDefaultActive = personaDefaultThreatIndustries.length > 0

  // Every filter except the severity: the severity tiles count over this set, so a tile's number is
  // the number of rows its press leaves.
  const filteredBase = useMemo(() => {
    let data = [...threatsData]

    // Filter by Industry (multi-select: empty = all)
    if (selectedIndustries.length > 0) {
      data = data.filter(
        (item) =>
          selectedIndustries.includes(item.industry) ||
          (includeCrossIndustry && item.industry === CROSS_INDUSTRY)
      )
    } else if (personaDefaultActive) {
      // Persona-default narrowing — applies only when no explicit industry is
      // picked (above branch) and the user hasn't opted out via ?prefs=off.
      data = data.filter((item) => personaDefaultThreatIndustries.includes(item.industry))
    }

    // Protocol lens (developer) — applied like any other filter so the count
    // the page reports stays true.
    if (protocolLens) {
      data = data.filter((item) => threatTouchesProtocol(item, protocolLens))
    }

    // Filter by Threat Class (HNDL / HNFL-TNFL) — derived dimension, Threats #2
    if (selectedClass !== 'All') {
      data = data.filter((item) => threatMatchesClass(item, selectedClass as ThreatClass))
    }

    if (selectedRecordType) {
      data = data.filter((item) => getThreatRecordType(item) === selectedRecordType)
    }

    // Filter by Search Query — lexical floor + semantic supplement
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      data = data.filter((item) => {
        if (matchesThreatQuery(item, query)) return true
        if (semanticIdSet && semanticIdSet.has(item.threatId.toLowerCase())) return true
        return false
      })
    }

    // Sort
    data.sort((a, b) => compareThreats(a, b, sortField, sortDirection))

    // My Threats filter
    if (showOnlyThreats) {
      data = data.filter((item) => myThreats.includes(item.threatId))
    }

    // Trust tier filter (multi-select, URL param: tier)
    if (tierFilter.length > 0) {
      data = data.filter((item) => matchesTrustTierFilter(tierFilter, 'threats', item.threatId))
    }

    return data
  }, [
    selectedIndustries,
    selectedClass,
    selectedRecordType,
    searchQuery,
    semanticIdSet,
    sortField,
    sortDirection,
    showOnlyThreats,
    myThreats,
    tierFilter,
    personaDefaultActive,
    personaDefaultThreatIndustries,
    protocolLens,
    includeCrossIndustry,
  ])
  const filteredAndSortedData = useMemo(
    () =>
      selectedCriticality === 'All'
        ? filteredBase
        : filteredBase.filter((item) => item.criticality === selectedCriticality),
    [filteredBase, selectedCriticality]
  )

  /**
   * How the active lens's matches were arrived at — counted over the rows on
   * screen (every other filter applied), so it adds up to the "Showing N"
   * count. Each row also carries its own stated/inferred mark.
   */
  const lensBasisSplit = useMemo(() => {
    if (!protocolLens) return null
    let stated = 0
    let inferred = 0
    for (const t of filteredAndSortedData) {
      const hit = protocolsForThreat(t).find((m) => m.protocol === protocolLens)
      if (!hit) continue
      if (hit.basis === 'stated') stated += 1
      else inferred += 1
    }
    return { stated, inferred }
  }, [protocolLens, filteredAndSortedData])

  // Curious gets a plain-language intro card regardless of industry selection —
  // the only persona with no PersonaDefaultsBanner (its default industry set is
  // empty by design), so this is its sole in-page framing. Other personas'
  // equivalent framing now comes from PersonaDefaultsBanner alone (previously
  // duplicated here via a separate criticality-count sentence).
  const personaSummary = useMemo(() => {
    if (selectedPersona !== 'curious') return null
    return `${threatsData.length} known quantum-era threats — each one is a place where today's encryption could be broken once a large quantum computer exists. Pick an industry below to see the ones closest to you.`
  }, [selectedPersona])

  // Effective industries the page is scoped to (explicit selection, else persona default).
  const heroScopedIndustries = useMemo<string[]>(
    () =>
      selectedIndustries.length > 0
        ? selectedIndustries
        : personaDefaultActive
          ? personaDefaultThreatIndustries
          : [],
    [selectedIndustries, personaDefaultActive, personaDefaultThreatIndustries]
  )
  // The site sector a scope corresponds to, when it is exactly one sector's
  // mapping (Finance & Banking → its four threat industries), so the hero can
  // say "N threats apply to Finance & Banking" instead of "your 4 sectors".
  const heroSectorName = useMemo<string | undefined>(() => {
    const key = heroScopedIndustries.join('|')
    if (!key) return undefined
    for (const [sector, mapped] of Object.entries(INDUSTRY_TO_THREATS_MAP)) {
      const present = mapped.filter((ind) => threatsData.some((d) => d.industry === ind))
      // The sector's own label (first in its map) must be among them, so a lone
      // "Payment Card Industry" pick is not named "Retail & E-Commerce", whose
      // own threats are all still awaiting a source.
      if (!present.includes(mapped[0])) continue
      if (present.join('|') === key) return sector
    }
    return undefined
  }, [heroScopedIndustries])

  // A sector picked on the empty exposure card: the shared write (persona store
  // + assessment answer) happens inside InlineScopeStep; this narrows the page
  // the same way the "Your sector" filter does, URL included.
  const handleHeroSector = useCallback(
    (sector: string) => {
      // eslint-disable-next-line security/detect-object-injection
      const mapped = (INDUSTRY_TO_THREATS_MAP[sector] ?? []).filter((ind) =>
        threatsData.some((d) => d.industry === ind)
      )
      setSelectedIndustries(mapped)
      syncFiltersToUrl({ industry: mapped })
      setSectorNotice(
        mapped.length > 0
          ? null
          : sectorAwaitingSourceMessage(
              // eslint-disable-next-line security/detect-object-injection
              (INDUSTRY_TO_THREATS_MAP[sector] ?? []).length > 0
                ? INDUSTRY_TO_THREATS_MAP[sector] // eslint-disable-line security/detect-object-injection
                : [sector]
            )
      )
      logEvent('Threats', 'Filter Industry', mapped.join(','))
    },
    [syncFiltersToUrl]
  )

  // Threats applicable to the scoped sector(s) — the hero's exposure set (sector
  // scope only; criticality/class/search filters don't shrink "your exposure").
  const heroApplicable = useMemo<ThreatItem[]>(
    () =>
      heroScopedIndustries.length > 0
        ? threatsData.filter((t) => heroScopedIndustries.includes(t.industry))
        : threatsData,
    [heroScopedIndustries]
  )

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info/endorse/flag render there now, not as a row
  // on the page itself. Mirrors TimelineView.tsx's pattern. Gated on
  // `!simEmbed`, same as the PageHeader render below. No onExport here —
  // Threats genuinely has no export button today, unlike its sibling pages.
  useEffect(() => {
    if (simEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'Quantum Threats',
      dataSource: formatDataSourceLine(
        threatsMetadata?.filename ?? 'quantum_threats_hsm_industries.csv',
        threatsMetadata?.lastUpdate
      ),
      endorseUrl: buildEndorsementUrl({
        category: 'threat-endorsement',
        title: 'Endorse: Quantum Threats Dashboard',
        resourceType: 'Threats Page',
        resourceId: 'Quantum Threats Dashboard',
        resourceDetails:
          '**Page:** Quantum Threats — Detailed analysis of quantum threats across industries, including criticality, at-risk cryptography, and PQC replacements.',
        pageUrl: '/threats',
      }),
      endorseLabel: 'Threats Page',
      endorseResourceType: 'Threats',
      flagUrl: buildFlagUrl({
        category: 'threat-endorsement',
        title: 'Flag: Quantum Threats Dashboard',
        resourceType: 'Threats Page',
        resourceId: 'Quantum Threats Dashboard',
        resourceDetails:
          '**Page:** Quantum Threats — Detailed analysis of quantum threats across industries, including criticality, at-risk cryptography, and PQC replacements.',
        pageUrl: '/threats',
      }),
      flagLabel: 'Threats Page',
      flagResourceType: 'Threats',
    })
    return () => clearPageActions()
  }, [simEmbed])

  // ── ?id= deep-link arrival (deep-link remediation PR 1, 2026-09-28) ──────
  // Runs once per arriving id. A draft/unknown id gets a not-found notice
  // (retired ids keep RetiredThreatNotice below). A published threat hidden by
  // the page's scoping gets exactly the excluding filters widened, with Undo,
  // and its row is scrolled to and ringed once the dialog closes. Clicks in the
  // page write ?id= themselves and are skipped via selfWrittenIdRef.
  const [deepLinkNotice, setDeepLinkNotice] = useState<{
    kind: 'widened' | 'not-found'
    message: string
  } | null>(null)
  const undoWidenRef = useRef<{
    params: string
    selectedIndustries: string[]
    personaScopeExtra: string | null
    myThreatsSessionOff: boolean
    protocolLens: string | null
  } | null>(null)
  const resolvedIdRef = useRef<string | null>(null)
  const selfWrittenIdRef = useRef<string | null>(null)
  const deepLinkArrivalRef = useRef<string | null>(null)
  const [scrollTarget, setScrollTarget] = useState<{ id: string; nonce: number } | null>(null)
  useEffect(() => {
    if (isMobileShell) return // MobileThreatsView resolves ?id= itself
    const id = threatIdParam(searchParams)
    if (id === resolvedIdRef.current) return
    resolvedIdRef.current = id
    if (!id) return
    if (id === selfWrittenIdRef.current) {
      selfWrittenIdRef.current = null
      return
    }
    const threat = threatsData.find((t) => t.threatId === id)
    if (!threat) {
      if (!retiredThreats.has(id)) {
        setDeepLinkNotice({
          kind: 'not-found',
          message: threatNotFoundMessage(id, draftThreatIndustries),
        })
      }
      return
    }
    deepLinkArrivalRef.current = threat.threatId
    // Read URL-backed filters from the URL itself: on a same-route link the
    // URL→state sync above has queued, not yet applied, its updates.
    const urlIndustries = resolveIndustryParam(searchParams.get('industry'), threatsData)
    const industries = urlIndustries.length > 0 ? urlIndustries : selectedIndustries
    const urlLens = resolveProtocolParam(searchParams.get('protocol'), lensProtocols)
    const exclusions: ThreatExclusion[] = threatExclusions(threat, {
      // Under ?cross=1 the Cross-Industry records are already on screen.
      industries:
        industries.length > 0 && searchParams.get('cross') === '1'
          ? [...industries, CROSS_INDUSTRY]
          : industries,
      personaScope: industries.length > 0 ? [] : personaDefaultThreatIndustries,
      criticality: severityFromParam(
        searchParams.get('severity') ?? searchParams.get('criticality'),
        CRITICALITY_LEVELS
      ),
      threatClass: searchParams.get('class'),
      recordType: parseThreatRecordType(searchParams.get('type')),
      query: searchParams.get('q') ?? '',
      onlyMine: showOnlyThreats ? myThreats : null,
      tierExcludes:
        tierFilter.length > 0 && !matchesTrustTierFilter(tierFilter, 'threats', threat.threatId),
      lensExcludes: !!urlLens && !threatTouchesProtocol(threat, urlLens),
    })
    if (exclusions.length === 0) {
      setDeepLinkNotice(null)
      // An old ?id= / ?threat= / ?criticality= link is rewritten to the URL contract's keys.
      const rewritten = canonicalThreatParams(searchParams, CRITICALITY_LEVELS)
      if (rewritten.toString() !== searchParams.toString())
        setSearchParams(rewritten, { replace: true })
      return
    }
    undoWidenRef.current = {
      params: searchParams.toString(),
      selectedIndustries,
      personaScopeExtra,
      myThreatsSessionOff,
      protocolLens,
    }
    const next = canonicalThreatParams(searchParams, CRITICALITY_LEVELS)
    for (const ex of exclusions) {
      if (ex === 'industry') {
        const widened = [...industries, threat.industry]
        setSelectedIndustries(widened)
        next.set('industry', widened.join(','))
      } else if (ex === 'persona-scope') setPersonaScopeExtra(threat.industry)
      else if (ex === 'criticality') {
        setSelectedCriticality('All')
        next.delete('severity')
        next.delete('criticality')
      } else if (ex === 'class') {
        setSelectedClass('All')
        next.delete('class')
      } else if (ex === 'record-type') {
        setSelectedRecordType(null)
        next.delete('type')
      } else if (ex === 'q') {
        setSearchQuery('')
        next.delete('q')
      } else if (ex === 'mine') setMyThreatsSessionOff(true)
      else if (ex === 'tier') next.delete('tier')
      else if (ex === 'lens') {
        setProtocolLens(null)
        next.delete('protocol')
      }
    }
    if (next.toString() !== searchParams.toString()) setSearchParams(next, { replace: true })
    setDeepLinkNotice({
      kind: 'widened',
      message: threatWidenedMessage(threat.threatId, exclusions),
    })
    // Keyed on the URL only — the filter state is read at arrival time; re-running
    // on every filter change would fight the reader's own later picks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isMobileShell])

  // Scroll to / ring the deep-linked row once its dialog closes.
  const prevSelectedIdRef = useRef<string | null>(selectedThreat?.threatId ?? null)
  useEffect(() => {
    const prev = prevSelectedIdRef.current
    prevSelectedIdRef.current = selectedThreat?.threatId ?? null
    if (prev && !selectedThreat && prev === deepLinkArrivalRef.current) {
      deepLinkArrivalRef.current = null
      setScrollTarget((t) => ({ id: prev, nonce: (t?.nonce ?? 0) + 1 }))
    }
  }, [selectedThreat])
  useScrollToDeepLinkTarget(
    scrollTarget ? `${scrollTarget.id}#${scrollTarget.nonce}` : null,
    scrollTarget ? `[data-record-tag="${CSS.escape(scrollTarget.id)}"]` : null
  )

  const handleUndoWiden = useCallback(() => {
    const snap = undoWidenRef.current
    undoWidenRef.current = null
    setDeepLinkNotice(null)
    if (!snap) return
    setSelectedIndustries(snap.selectedIndustries)
    setPersonaScopeExtra(snap.personaScopeExtra)
    setMyThreatsSessionOff(snap.myThreatsSessionOff)
    setProtocolLens(snap.protocolLens)
    deepLinkArrivalRef.current = null
    // Restore the reader's URL filters; the threat they hid is closed with them.
    const restored = new URLSearchParams(snap.params)
    // The URL→state sync clears the industry filter when ?industry= drops out
    // of the URL. Undo restoring a URL without one is not that: a sector seeded
    // from the store never was in the URL, and snap.selectedIndustries holds it.
    prevIndustryParamRef.current = restored.get('industry')
    restored.delete('open')
    restored.delete('id')
    restored.delete('threat')
    restored.delete('threattab')
    setSearchParams(restored, { replace: true })
  }, [setSearchParams])

  // ── ?threattab= — the dialog's Detection / Response tab (deep-link PR 2) ──
  // Read from the URL on every render (unknown → detection); a tab click
  // replaces it; closing or opening another threat drops it (syncFiltersToUrl).
  const detailTab = threatDetailTabParam(searchParams)
  const handleDetailTabChange = (tab: ThreatDetailTab) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('threattab', tab)
        return next
      },
      { replace: true }
    )

  // ── #industry-<slug> — an old link to an industry section ──
  // The page is one table with an Industry column now, so the anchor narrows it to that industry
  // (once; setSearchParams drops the hash) instead of scrolling to a section that no longer exists.
  const location = useLocation()
  useEffect(() => {
    if (simEmbed || isMobileShell) return
    const slug = industryAnchorFromHash(location.hash, threatsData)
    if (!slug) return
    const label = [...knownThreatIndustries].find((ind) => industryAnchorSlug(ind) === slug)
    if (!label || !threatsData.some((t) => t.industry === label)) return
    setSelectedIndustries([label])
    syncFiltersToUrl({ industry: [label] })
    // One-shot reaction to the arriving hash.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash, simEmbed, isMobileShell])

  // ── The old `?criticality=` key → `?severity=` (an old record key is rewritten by the arrival
  // effect above, in the same write as any filter it widens). ──
  useEffect(() => {
    if (simEmbed || isMobileShell) return
    if (!searchParams.has('criticality') || threatIdParam(searchParams)) return
    setSearchParams(canonicalThreatParams(searchParams, CRITICALITY_LEVELS), { replace: true })
  }, [searchParams, simEmbed, isMobileShell, setSearchParams])

  const openThreat = (item: ThreatItem) => {
    selfWrittenIdRef.current = item.threatId
    setSelectedThreat(item)
    syncFiltersToUrl({ id: item.threatId }, { push: true })
  }

  // An old link to a threat that has since been retired: say so, rather than
  // opening nothing.
  const linkedId = threatIdParam(searchParams)
  const retiredLinked =
    linkedId && !threatsData.some((t) => t.threatId === linkedId)
      ? retiredThreats.get(linkedId)
      : undefined

  // Placed after every hook above (React rules; the desktop-only ones just
  // run and are discarded) but before the desktop JSX — a pure early return
  // with zero risk to the flag-off/simEmbed path (Rule 1).
  if (isMobileShell) {
    return <MobileThreatsView />
  }

  const clearAllFilters = () => {
    setSelectedIndustries([])
    setSelectedCriticality('All')
    setSelectedClass('All')
    setSelectedRecordType(null)
    setSearchQuery('')
    setProtocolLens(null)
    setIncludeCrossIndustry(false)
    syncFiltersToUrl({
      industry: [],
      criticality: 'All',
      threatClass: 'All',
      recordType: null,
      q: '',
      protocol: null,
      cross: false,
    })
  }

  const activeFilterWords = [
    selectedIndustries.length > 0 ? `Industry: ${selectedIndustries.join(', ')}` : null,
    selectedCriticality !== 'All' ? `Severity: ${selectedCriticality}` : null,
    selectedClass !== 'All' ? `Class: ${selectedClass.toUpperCase()}` : null,
    selectedRecordType ? `Record type: ${THREAT_RECORD_TYPE_LABELS[selectedRecordType]}` : null,
    searchQuery ? `Search: ${searchQuery}` : null,
    protocolLens ? `Protocol: ${protocolLens}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  // Block 4: the severity tiles. Each counts the rows its press leaves, and is a button.
  const severityTiles: StatTile[] = [
    ...SEVERITY_WORDS.filter((w) => CRITICALITY_LEVELS.includes(w)),
    ...CRITICALITY_LEVELS.filter((c) => !(SEVERITY_WORDS as readonly string[]).includes(c)),
  ].map((level) => {
    const glyph = chipWordSpec('severity', level)?.glyph
    return {
      id: severitySlug(level),
      label: glyph ? `${glyph} ${level}` : level,
      value: String(filteredBase.filter((t) => t.criticality === level).length),
      pressed: selectedCriticality === level,
      onSelect: () => {
        const next = selectedCriticality === level ? 'All' : level
        setSelectedCriticality(next)
        syncFiltersToUrl({ criticality: next })
        logEvent('Threats', 'Filter Criticality', next)
      },
    }
  })

  // Block 6: the two exposure clocks.
  const clockCards: GridCard[] = (['hndl', 'hnfl'] as const).map((id) => ({
    id,
    title:
      id === 'hndl'
        ? 'HNDL — harvest now, decrypt later'
        : 'HNFL — harvest/tamper now, forge later',
    body:
      id === 'hndl'
        ? 'encrypted data collected today may become readable later if it must stay secret past the assumed CRQC date.'
        : "long-lived signatures, identities or trust roots may become forgeable during their validity period. HNFL is PQC Today's teaching label, not a standardized industry term.",
    action: {
      label: verbLabel('open'),
      onClick: () => {
        setSelectedClass(id)
        syncFiltersToUrl({ threatClass: id })
        logEvent('Threats', 'Filter Class', id)
        document.getElementById('threat-catalog')?.scrollIntoView({ block: 'start' })
      },
    },
  }))

  const sortItems = [
    { id: 'industry', label: 'Sort: Industry' },
    { id: 'threatId', label: 'Sort: ID' },
    { id: 'criticality', label: 'Sort: Site priority' },
    ...(selectedPersona === 'researcher' ? [{ id: 'evidence', label: 'Sort: Evidence' }] : []),
  ]

  const rowTitle = (t: ThreatItem) => threatTitle(t).title
  const openTag = selectedThreat?.threatId ?? null
  const openByTag = (tag: string) => {
    const found = filteredAndSortedData.find((t) => t.threatId === tag)
    if (found) openThreat(found)
  }
  const lensMark = (t: ThreatItem) => {
    const basis = protocolLens ? protocolBasisFor(t, protocolLens) : null
    return basis ? <Chip family="category" word={`${protocolLens}: ${basis}`} /> : null
  }
  const threatColumns: DataColumn<ThreatItem>[] = [
    {
      key: 'industry',
      header: 'Industry',
      render: (t) => (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true">{getIndustryIcon(t.industry, 14)}</span>
          {t.industry}
        </span>
      ),
      phone: 'meta',
      phoneText: (t) => t.industry,
    },
    {
      key: 'threat',
      header: 'Threat',
      render: (t) => (
        <span className="flex flex-col gap-0.5">
          <span className="type-body font-semibold break-words">{rowTitle(t)}</span>
          <code className="type-code text-muted-foreground">{t.threatId}</code>
          {lensMark(t)}
        </span>
      ),
      phone: 'title',
      phoneText: (t) => rowTitle(t),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (t) => <Chip {...severityChipProps(t.criticality)} />,
      phone: 'status',
    },
    {
      key: 'horizon',
      header: 'Horizon',
      render: (t) => <Chip {...classChipProps(t)} />,
      phone: 'meta',
      phoneText: (t) => String(classChipProps(t).word),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {!simEmbed && (
        <PageHeader
          title="Quantum Threats"
          titleClassName="page-title"
          summary="Educational scenarios, policy signals and technical evidence for understanding quantum-era exposure and candidate responses."
          count={{ value: threatsData.length, unit: 'threats' }}
        />
      )}

      {!simEmbed && selectedPersona && <PersonaPageNote route="/threats" />}
      {!simEmbed && !selectedPersona && (
        <section className="glass-panel p-3" aria-label="Role guidance">
          <p className="text-sm font-semibold text-foreground">
            Choose a role for focused guidance
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            The catalog stays the same; role selection changes the explanation and suggested path,
            not the evidence or severity of a record.
          </p>
          <RoleButton dense className="mt-2" onClick={() => setPersonaModalOpen(true)}>
            Choose your role
          </RoleButton>
        </section>
      )}

      {sectorNotice && (
        <DeepLinkNotice
          kind="not-found"
          message={sectorNotice}
          onDismiss={() => setSectorNotice(null)}
        />
      )}

      {deepLinkNotice && (
        <DeepLinkNotice
          kind={deepLinkNotice.kind}
          message={deepLinkNotice.message}
          onUndo={deepLinkNotice.kind === 'widened' ? handleUndoWiden : undefined}
          onDismiss={() => {
            setDeepLinkNotice(null)
            if (deepLinkNotice.kind === 'not-found') syncFiltersToUrl({ id: null })
          }}
        />
      )}

      {retiredLinked && (
        <RetiredThreatNotice
          retired={retiredLinked}
          onDismiss={() => syncFiltersToUrl({ id: null })}
        />
      )}

      {!simEmbed && (
        <>
          <StatTiles title="Severity" tiles={severityTiles} />
          <CardGrid title="Two exposure clocks, several kinds of record" cards={clockCards} />
          <p className="type-small text-muted-foreground">
            The catalog mixes threat scenarios with policy signals, implementation vulnerabilities,
            migration constraints, milestones, evidence and guidance. Use the record-type filter
            before comparing the site teaching-priority labels.
          </p>
        </>
      )}

      <>
        {/* Persona-forward exposure hero — your scoped sector's applicable threats
        AND the CRQC expert forecast window + your per-sector Mosca deadline, together,
        always, above the fold. Section itself defaults open so that number stays visible on
        load; collapsible only so users who don't need it can reclaim the space. */}
        <CollapsibleSection
          title="Your Exposure"
          icon={<ShieldAlert size={16} className="text-primary" aria-hidden="true" />}
          defaultOpen
        >
          {/* No sector at all (persona defaults no longer supply one, 2026-10-16):
              offer the picker instead of an "all sectors" count. */}
          {heroScopedIndustries.length === 0 && (
            <div className="mb-3">
              <InlineScopeStep
                sector="All"
                onSectorChange={handleHeroSector}
                variant="strip"
                stripHint={`Pick it to see the threats that apply to you, not all ${threatsData.length}.`}
              />
            </div>
          )}
          <SectorExposureHero
            applicable={heroApplicable}
            scopedIndustries={heroScopedIndustries}
            sectorName={heroSectorName}
          />
        </CollapsibleSection>

        {/* CRQC Threat Horizon — defaults open, not a click away. The watch (block 4) holds the
        headline figures; its per-source and per-machine detail sits behind its own Sources row. */}
        <CollapsibleSection
          id="crqc-threat-horizon"
          title="CRQC Threat Horizon"
          icon={<Clock size={16} className="text-status-warning" aria-hidden="true" />}
          defaultOpen
          className="scroll-mt-20"
        >
          <div className="space-y-4">
            <ThreatEconomicsHeader />
            <CrqcCapabilityStrip expanded={detailOpen} onExpandedChange={setDetailOpen} />
            {detailOpen && <CrqcTrajectoryChart />}
          </div>
        </CollapsibleSection>

        {/* Persona summary card */}
        {personaSummary && (
          <div className="glass-panel rounded-2xl p-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Info size={14} className="text-primary flex-shrink-0" />
            <span>{personaSummary}</span>
          </div>
        )}

        {/* The developer protocol lens: offered to developers, and shown whenever a lens is on (a
            shared ?protocol= link), so a non-developer is never filtered by a lens they cannot see
            or clear. The corpus has no protocol column: a match is either stated by the record or
            inferred from its algorithms, and the line below says which. */}
        {(selectedPersona === 'developer' || protocolLens) && (
          <div className="rounded-2xl border border-border bg-muted/20 p-3">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <Network size={14} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="mr-1 text-xs font-semibold text-foreground">By protocol:</span>
              {lensProtocols.map((p) => (
                <FacetPill
                  key={p}
                  label={p}
                  pressed={protocolLens === p}
                  onToggle={(on) => {
                    const next = on ? p : null
                    setProtocolLens(next)
                    syncFiltersToUrl({ protocol: next })
                  }}
                />
              ))}
              {protocolLens && (
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => {
                    setProtocolLens(null)
                    syncFiltersToUrl({ protocol: null })
                  }}
                >
                  clear
                </RoleButton>
              )}
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              This corpus records the cryptography at risk, not the protocol. Some records name a
              protocol themselves — those are marked{' '}
              <span className="font-semibold text-foreground">stated</span>. The rest name only an
              algorithm, and we infer the protocols that algorithm commonly secures — marked{' '}
              <span className="font-semibold text-foreground">inferred</span>. Treat an inferred
              match as a lead, not a finding.
            </p>
            {lensBasisSplit && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-foreground/90">
                <span className="font-semibold">{protocolLens}:</span> {lensBasisSplit.stated}{' '}
                record{lensBasisSplit.stated === 1 ? '' : 's'} name it directly,{' '}
                {lensBasisSplit.inferred} inferred from the algorithms they list.
              </p>
            )}
          </div>
        )}

        {/* Persona-aware default-filter banner — appears when persona has a default-industries set,
          the user hasn't picked an explicit industry, and hasn't opted out via ?prefs=off. */}
        {personaDefaultActive && (
          <PersonaDefaultsBanner
            matchedCount={filteredAndSortedData.length}
            totalCount={threatsData.length}
            noun="threat"
            onReset={() => {
              personaDefaults.resetToFullSet()
              logEvent('Threats', 'Persona Prefs Off', personaLabel())
            }}
          />
        )}

        {/* Threat catalog: the filter row (part E), the industry filters, and one table (block 2)
          or cards (block 6). */}
        <section id="threat-catalog" className="flex flex-col gap-3 scroll-mt-20">
          <div className="rounded-2xl border border-border bg-muted/20 p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">What is in this catalog?</span>{' '}
            Educational records drawn from threat scenarios, policy milestones, implementation
            weaknesses and migration guidance. A record is not automatically an observed attack, a
            prediction, or a requirement for your organisation; open its Evidence section to see
            what the cited source actually supports.
          </div>

          <div className="flex flex-col gap-3" data-testid="threats-control-deck">
            <FilterRow
              facetKey="severity"
              facets={[]}
              value={selectedCriticality === 'All' ? null : severitySlug(selectedCriticality)}
              onFacetChange={() => undefined}
              search={{
                value: searchQuery,
                onChange: (v) => {
                  setSearchQuery(v)
                  syncFiltersToUrl({ q: v })
                },
                label: 'Search threats',
              }}
              view={{
                value: viewMode,
                onChange: (mode) => {
                  setViewMode(mode)
                  syncFiltersToUrl({ mode })
                },
              }}
            />

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="type-eyebrow">Your sector</span>
              <div className="min-w-[180px] max-w-xs flex-1 sm:flex-none">
                <FilterDropdown
                  items={industryItems}
                  selectedId="All"
                  onSelect={() => {}}
                  multiSelectedIds={selectedIndustries}
                  onMultiSelect={(ids) => {
                    setSelectedIndustries(ids)
                    syncFiltersToUrl({ industry: ids })
                    logEvent('Threats', 'Filter Industry', ids.join(','))
                  }}
                  defaultLabel="Industry"
                  defaultIcon={<Briefcase size={14} className="text-primary" />}
                  opaque
                  className="mb-0 w-full"
                  noContainer
                />
              </div>
              <span className="type-small text-muted-foreground">
                <span className="font-semibold text-foreground">{heroApplicable.length}</span> in
                scope
              </span>

              <div
                role="group"
                aria-label="Filter by threat class"
                className="flex items-center gap-1.5"
              >
                <span className="type-eyebrow">Class</span>
                {threatClassItems.map((c) => (
                  <FacetPill
                    key={c.id}
                    label={c.id === 'All' ? 'All' : c.id.toUpperCase()}
                    pressed={selectedClass === c.id}
                    onToggle={() => {
                      setSelectedClass(c.id)
                      syncFiltersToUrl({ threatClass: c.id })
                      logEvent('Threats', 'Filter Class', c.id)
                    }}
                  />
                ))}
              </div>

              <div className="min-w-[190px]">
                <FilterDropdown
                  items={[
                    { id: 'All', label: 'All record types' },
                    ...THREAT_RECORD_TYPES.map((type) => ({
                      id: type,
                      // `type` comes from the governed ThreatRecordType tuple.
                      label: THREAT_RECORD_TYPE_LABELS[type], // eslint-disable-line security/detect-object-injection
                    })),
                  ]}
                  selectedId={selectedRecordType ?? 'All'}
                  onSelect={(id) => {
                    const next = id === 'All' ? null : (id as ThreatRecordType)
                    setSelectedRecordType(next)
                    syncFiltersToUrl({ recordType: next })
                  }}
                  defaultLabel="Record type"
                  opaque
                  className="mb-0 w-full"
                  noContainer
                />
              </div>

              {selectedIndustries.length > 0 &&
                !selectedIndustries.includes(CROSS_INDUSTRY) &&
                CROSS_INDUSTRY_COUNT > 0 && (
                  <FacetPill
                    label={`${includeCrossIndustry ? 'Including' : '+ Include'} ${CROSS_INDUSTRY_COUNT} Cross-Industry threats`}
                    pressed={includeCrossIndustry}
                    onToggle={(next) => {
                      setIncludeCrossIndustry(next)
                      syncFiltersToUrl({ cross: next })
                      logEvent('Threats', 'Include Cross-Industry', next ? 'on' : 'off')
                    }}
                  />
                )}

              <div className="flex items-center gap-1">
                <div className="min-w-[150px]">
                  <FilterDropdown
                    items={sortItems}
                    selectedId={sortField}
                    onSelect={(id) => {
                      const field = id as SortField
                      if (field === sortField) return
                      setSortField(field)
                      setSortDirection('asc')
                      syncFiltersToUrl({ sort: field, dir: 'asc' })
                    }}
                    defaultLabel="Sort"
                    opaque
                    className="mb-0 w-full"
                    noContainer
                  />
                </div>
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => handleSort(sortField)}
                  aria-label={
                    sortDirection === 'asc'
                      ? 'Sorted ascending — reverse'
                      : 'Sorted descending — reverse'
                  }
                >
                  {sortDirection === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </RoleButton>
              </div>

              {myThreats.length > 0 && (
                <FacetPill
                  label={`My (${myThreats.length})`}
                  pressed={showOnlyThreats}
                  onToggle={setShowOnlyThreats}
                />
              )}

              <RoleButton emphasis="quiet" dense onClick={() => setPersonaModalOpen(true)}>
                {selectedPersona
                  ? `Viewing as: ${PERSONA_SHORT_LABELS[selectedPersona]} · change` // eslint-disable-line security/detect-object-injection
                  : 'Set your role'}
              </RoleButton>
            </div>
          </div>

          {viewMode === 'table' ? (
            <DataTable
              title="Threat Catalog"
              columns={threatColumns}
              rows={filteredAndSortedData}
              getTag={(t) => t.threatId}
              onOpen={openByTag}
              openTag={openTag}
              emptyThing="threats"
              activeFilter={activeFilterWords || undefined}
              onClearFilters={activeFilterWords ? clearAllFilters : undefined}
            />
          ) : (
            <CardGrid
              title="Threat Catalog"
              status={filteredAndSortedData.length === 0 ? 'empty' : 'ready'}
              emptyThing="threats"
              activeFilter={activeFilterWords || undefined}
              onClearFilters={activeFilterWords ? clearAllFilters : undefined}
              cards={filteredAndSortedData.map((t) => ({
                id: t.threatId,
                tag: t.threatId,
                title: rowTitle(t),
                chips: (
                  <ChipRow
                    chips={[
                      severityChipProps(t.criticality),
                      classChipProps(t),
                      { family: 'category', word: t.industry },
                    ]}
                  />
                ),
                body: lensMark(t),
                action: { label: verbLabel('open'), onClick: () => openThreat(t) },
              }))}
            />
          )}
          <ListFooter shown={filteredAndSortedData.length} total={filteredAndSortedData.length} />
        </section>
      </>

      {/* The one record viewer: a threat opens here, from the table, a card, or ?open=. */}
      <Suspense fallback={null}>
        {selectedThreat && (
          <ThreatViewerHost
            threat={selectedThreat}
            detailTab={detailTab}
            onDetailTabChange={handleDetailTabChange}
            onClose={() => {
              setSelectedThreat(null)
              syncFiltersToUrl({ id: null })
            }}
            onJumpToHorizon={() => {
              setSelectedThreat(null)
              syncFiltersToUrl({ id: null })
              document.getElementById('crqc-threat-horizon')?.scrollIntoView({ block: 'start' })
            }}
          />
        )}
      </Suspense>
      {personaModalOpen && <PersonaSwitchModal onClose={() => setPersonaModalOpen(false)} />}
    </div>
  )
}

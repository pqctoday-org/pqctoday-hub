// SPDX-License-Identifier: AGPL-3.0-only
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bookmark } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router'
import {
  draftThreatIndustries,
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
  ChartPanel,
  DataTable,
  FacetColumn,
  FilterRow,
  LensBar,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  SortControl,
  StatTiles,
  ViewSwitch,
  verbLabel,
  LearningFrame,
  NextAction,
  type ActiveFilter,
  type DataColumn,
  type FacetColumnGroup,
  type GridCard,
  type ShapeSection,
  type StatTile,
} from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { TrustScoreBadge } from '@/components/ui/TrustScoreBadge'
import { threatsHeading, threatsNotice } from '@/components/cataloguePageCopy'
import { PILOT_THREATS } from '@/data/pilotGrammarCopy'
import { ChartBlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { PERSONAS } from '@/data/learningPersonas'
import { formatDate } from '@/lib/format'
import { NOT_YET_SPECIFIED, THREAT_SECTORS } from '@/data/threatRowRules'
import { savedIndustryLabel, sectorsFromLink, UNKNOWN_SECTOR_MESSAGE } from './threatSectorLink'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'

// B+ remediation 4.3 (2026-08-10): 'evidence' added. "The researcher corpus
// sorts by recency rather than evidence strength". Since ruling R2
// (2026-09-24) the ordering is lineage only — source confirmed, claims the
// cited document states, trusted-source id (see `evidenceStrength`).

import { cryptoFieldDisplay, getIndustryIcon } from './threatsHelper'
import {
  SEVERITY_WORDS,
  changeChipProps,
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
import {
  compareThreats,
  DEFAULT_SORT,
  threatSortDirParam,
  threatSortFieldParam,
  type SortDirection,
  type SortField,
} from './threatSort'
import {
  threatExclusions,
  sectorAwaitingSourceMessage,
  threatNotFoundMessage,
  threatWidenedMessage,
  type ThreatExclusion,
} from './threatDeepLink'
import {
  canonicalThreatParams,
  criticalityMatches,
  industryAnchorFromHash,
  industriesLackRecordType,
  industryAnchorSlug,
  isShortThreatQuery,
  matchesThreatChange,
  MEDIUM_OR_LOW,
  matchesThreatQuery,
  protocolLensSlug,
  resolveProtocolParam,
  threatChangeParam,
  threatClassParam,
  threatDetailTabParam,
  threatIdParam,
  threatSideParam,
  threatsViewModeParam,
  wantsHorizonView,
  type ThreatChange,
  type ThreatDetailTab,
  type ThreatsViewMode,
} from './threatsUrlParams'
import {
  getShorTier,
  SHOR_TIER_DEFS,
  THREAT_CLASS_DEFS,
  threatMatchesClass,
  type ThreatClass,
} from './threatClassification'
import { threatInLens, threatLensOptions } from './threatLens'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import {
  LENS_PROTOCOLS,
  lensProtocolsFor,
  protocolBasisFor,
  protocolCounts,
  threatMatchesProtocol,
} from '../../data/threatProtocolLens'
import {
  BACKGROUND_RECORDS,
  BACKGROUND_RECORDS_LABEL,
  DEFAULT_THREAT_RECORD_TYPE,
  getThreatRecordType,
  inThreatRecordView,
  isBackgroundView,
  isImplementationAttack,
  isThreatScenario,
  resolveThreatRecordTypeParam,
  THREAT_RECORD_TYPE_LABELS,
  THREAT_RECORD_TYPES,
  type ThreatRecordType,
  type ThreatRecordView,
} from '@/data/threatRecordTypes'
import { aiAttackById } from '@/data/aiAttackRecords'
import { ThreatSeverityNote } from './ThreatSeverityNote'
import { ListLandscapeLink, ProtocolMatchLine, ThreatListStatus } from './ThreatListStatus'
import { ThreatSideSwitch } from './ThreatSideSwitch'
import { knownRecordType, unknownLinkValues, withoutUnknown } from './unknownLinkValues'

const AiAttacksView = lazy(() =>
  import('./AiAttacksView').then((m) => ({ default: m.AiAttacksView }))
)

type ThreatsTab = 'list' | 'horizon'

/** The criticality levels some published row carries, in the page's order. */
const CRITICALITY_LEVELS = criticalityLevelsPresent(threatsData)

/** `?severity=` (or the old `?criticality=`) as the criticality it names; 'All' when absent or unknown. */
const criticalityParam = (params: URLSearchParams): string =>
  severityFromParam(params.get('severity') ?? params.get('criticality'), CRITICALITY_LEVELS) ??
  'All'

/** Every protocol a link may name: those some published record names, or uses an algorithm of. */
const lensProtocols = lensProtocolsFor(threatsData, true)

/** The Threats industry for records that apply to every sector. */
const CROSS_INDUSTRY = 'Cross-Industry'

/** What the page lists and counts as threats. Everything else published is a background record. */
const SCENARIOS = threatsData.filter(isThreatScenario)
const HAS_IMPLEMENTATION_ATTACKS = SCENARIOS.some(isImplementationAttack)
const SCENARIO_INDUSTRIES = new Set(SCENARIOS.map((t) => t.industry)).size
const BACKGROUND_COUNT = threatsData.length - SCENARIOS.length

/** The sectors of the shared list no threat scenario is written for yet. */
const SECTORS_WITHOUT_SCENARIO = THREAT_SECTORS.filter(
  (s) => !SCENARIOS.some((t) => t.industry === s)
)

/** What came in, or changed, with the latest update of the data. */
const CHANGE_WORDS: Record<ThreatChange, string> = { new: 'New', updated: 'Updated' }
const HAS_CHANGES = threatsData.some((t) => t.status)

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`

/** The sectors a link names that have a published threat. */
const publishedSectors = (param: string | null): string[] =>
  sectorsFromLink(param).sectors.filter((s) => threatsData.some((t) => t.industry === s))

/** The notice for an `?industry=` value naming sectors the page knows but
 *  has no published threat for (every record drafted, awaiting a source), or
 *  naming no sector the page knows; null when any has published threats. */
function awaitingSourceNotice(param: string | null): string | null {
  if (!param) return null
  const known = sectorsFromLink(param).sectors
  if (known.length === 0) return UNKNOWN_SECTOR_MESSAGE
  const awaiting = known.filter((ind) => !threatsData.some((t) => t.industry === ind))
  // Only when NONE of the named sectors has a published threat — the case the
  // page used to answer by silently showing everything. A mixed list (Energy's
  // links name Water / Wastewater too) filters to the published ones as asked.
  return awaiting.length > 0 && awaiting.length === known.length
    ? sectorAwaitingSourceMessage(awaiting)
    : null
}

interface ThreatsDashboardProps {
  simEmbed?: boolean
  /** Which tab to open on mount. The real page also seeds this from ?view=. */
  initialTab?: ThreatsTab
}

/** The Threats page: its quantum side, or with `?side=ai` its AI side. The simulation shows quantum only. */
export const ThreatsDashboard: React.FC<ThreatsDashboardProps> = (props) => {
  const [params] = useSearchParams()
  const linkedId = threatIdParam(params)
  const ai =
    !props.simEmbed &&
    (threatSideParam(params) === 'ai' || (linkedId !== null && !!aiAttackById(linkedId)))
  if (!ai) return <QuantumThreats {...props} />
  return (
    <Suspense fallback={null}>
      <AiAttacksView />
    </Suspense>
  )
}

const QuantumThreats: React.FC<ThreatsDashboardProps> = ({
  simEmbed = false,
  initialTab = 'list',
}) => {
  // On a phone the page takes its 16 px side gutter; the simulation embed keeps its own layout.
  const phoneGutter = usePhoneGutter(simEmbed)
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
  // The horizon is a closed section after the list; a request for it opens it and lands on it.
  const [horizonOpen, setHorizonOpen] = useState(horizonRequested)
  useEffect(() => {
    if (!horizonRequested) return
    setHorizonOpen(true)
    document.getElementById('crqc-threat-horizon')?.scrollIntoView({ block: 'start' })
    // Runs when the request appears (mount, or a same-route link adding
    // ?view=horizon) — an initial scroll position, not a state to keep syncing.
  }, [horizonRequested])

  const { selectedIndustries: storeIndustries, selectedPersona } = usePersonaStore()
  const isPhone = useIsMobileShell()
  const defaultViewMode: ThreatsViewMode = isPhone ? 'cards' : 'table'
  // The role's one line under the title (part A); the role is read and changed in the Lens row.
  const forYou = usePersonaForYou('/threats')

  const initialIndustries = useMemo(() => {
    const param = searchParams.get('industry')
    // URL param takes precedence — supports comma-separated multi-industry
    if (param) return publishedSectors(param)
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
    toggleMyThreat,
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
    () => threatClassParam(searchParams) ?? 'All'
  )
  const [selectedRecordType, setSelectedRecordType] = useState<ThreatRecordView | null>(() =>
    resolveThreatRecordTypeParam(searchParams.get('type'))
  )
  // Some industries have published records but no threat scenario, the page's default type: a link
  // to one opened an empty list. Their list shows the background records, and a line above says so.
  const scenarioLess =
    selectedRecordType === DEFAULT_THREAT_RECORD_TYPE &&
    industriesLackRecordType(selectedIndustries, DEFAULT_THREAT_RECORD_TYPE, threatsData)
  const shownRecordType: ThreatRecordView | null = scenarioLess
    ? BACKGROUND_RECORDS
    : selectedRecordType
  /** The list holds background records only, so nothing on the page may call or count them as threats. */
  const showsBackground = isBackgroundView(shownRecordType)
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '')
  // UX-4: a sector filter used to hide every Cross-Industry record (NIST IR
  // 8547, OpenSSH, DNSSEC, …) with no way back short of clearing the sector.
  // `?cross=1` adds them to a sector-scoped view.
  const [includeCrossIndustry, setIncludeCrossIndustry] = useState(
    () => searchParams.get('cross') === '1'
  )
  // The list opens in severity order, most urgent first (owner decision 54); industry is a sort choice.
  const [sortField, setSortField] = useState<SortField>(() =>
    threatSortFieldParam(searchParams.get('sort'))
  )
  const [sortDirection, setSortDirection] = useState<SortDirection>(() =>
    threatSortDirParam(searchParams.get('dir'), searchParams.get('sort'))
  )
  // The lens pills with values on a threat: the NICE area, proficiency, and geography.
  const [selectedNice, setSelectedNice] = useState<string | null>(() => searchParams.get('nice'))
  const [selectedProf, setSelectedProf] = useState<string | null>(() => searchParams.get('prof'))
  const [selectedCountry, setSelectedCountry] = useState<string | null>(() =>
    searchParams.get('country')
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
  // `?inferred=1`: the protocol filter also shows the records that do not name the protocol but use
  // an algorithm it also uses. Read from the address on every render; off without a protocol.
  const showInferred = protocolLens !== null && searchParams.get('inferred') === '1'
  const tierFilter = useTrustTierFilter()
  // `?change=new|updated`: read from the address on every render, as the trust tier is.
  const change = threatChangeParam(searchParams)
  const chooseChange = (next: ThreatChange | null) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        if (next) params.set('change', next)
        else params.delete('change')
        return params
      },
      { replace: true }
    )
    logEvent('Threats', 'Filter Change', next ?? 'all')
  }
  const chooseInferred = (on: boolean) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        if (on) params.set('inferred', '1')
        else params.delete('inferred')
        return params
      },
      { replace: true }
    )
    logEvent('Threats', 'Filter Change', on ? 'protocol inferred on' : 'protocol inferred off')
  }
  // A bookmarked/shared `?mode=stack` link (the removed Industry Stack view)
  // falls back to Table rather than rendering nothing.
  const [viewMode, setViewMode] = useState<ThreatsViewMode>(() =>
    threatsViewModeParam(searchParams, defaultViewMode)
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
    const nextClass = threatClassParam(searchParams) ?? 'All'
    const nextRecordType = resolveThreatRecordTypeParam(searchParams.get('type'))
    const nextQ = searchParams.get('q') ?? ''
    const nextSort = threatSortFieldParam(searchParams.get('sort'))
    const nextDir = threatSortDirParam(searchParams.get('dir'), searchParams.get('sort'))
    const nextNice = searchParams.get('nice')
    const nextProf = searchParams.get('prof')
    const nextCountry = searchParams.get('country')
    const nextMode = threatsViewModeParam(searchParams, defaultViewMode)
    const nextLens = resolveProtocolParam(searchParams.get('protocol'), lensProtocols)
    const nextCross = searchParams.get('cross') === '1'

    if (indParam) {
      const matches = publishedSectors(indParam)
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
    setSelectedNice((prev) => (prev !== nextNice ? nextNice : prev))
    setSelectedProf((prev) => (prev !== nextProf ? nextProf : prev))
    setSelectedCountry((prev) => (prev !== nextCountry ? nextCountry : prev))
    setViewMode((prev) => (prev !== nextMode ? nextMode : prev))
    setProtocolLens((prev) => (prev !== nextLens ? nextLens : prev))
    setIncludeCrossIndustry((prev) => (prev !== nextCross ? nextCross : prev))
  }, [searchParams, defaultViewMode])

  /** Write all current filter state back to URL. Call with overrides for the value that just
   *  changed so the URL reflects it immediately. Uses replace:true to avoid history spam. */
  const syncFiltersToUrl = useCallback(
    (
      overrides: {
        industry?: string[]
        criticality?: string
        threatClass?: string
        recordType?: ThreatRecordView | null
        q?: string
        sort?: SortField
        dir?: SortDirection
        id?: string | null
        mode?: ThreatsViewMode
        protocol?: string | null
        cross?: boolean
        nice?: string | null
        prof?: string | null
        country?: string | null
        /** Also switch the role's default narrowing off (?prefs=off), in the same write. */
        prefsOff?: boolean
        /** Drop the trust-tier filter (?tier=), in the same write. */
        tierOff?: boolean
        /** Drop the new or updated filter (?change=), in the same write. */
        changeOff?: boolean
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
          const nice = overrides.nice !== undefined ? overrides.nice : selectedNice
          const prof = overrides.prof !== undefined ? overrides.prof : selectedProf
          const country = overrides.country !== undefined ? overrides.country : selectedCountry

          if (inds.length > 0) next.set('industry', inds.join(','))
          else next.delete('industry')
          // `?severity=` is the one key; the old `?criticality=` is dropped on every write.
          if (crit !== 'All') next.set('severity', severitySlug(crit))
          else next.delete('severity')
          next.delete('criticality')
          if (cls !== 'All') next.set('class', cls)
          else next.delete('class')
          if (recordType === null) next.set('type', 'all')
          else if (recordType === DEFAULT_THREAT_RECORD_TYPE) next.delete('type')
          else next.set('type', recordType)
          if (q) next.set('q', q)
          else next.delete('q')
          // The default order (severity, most urgent first) has no key; any other order names both.
          if (sort === DEFAULT_SORT.field && dir === DEFAULT_SORT.dir) {
            next.delete('sort')
            next.delete('dir')
          } else {
            next.set('sort', sort)
            next.set('dir', dir)
          }
          if (nice) next.set('nice', nice)
          else next.delete('nice')
          if (prof) next.set('prof', prof)
          else next.delete('prof')
          if (country) next.set('country', country)
          else next.delete('country')
          if (overrides.prefsOff) next.set('prefs', 'off')
          if (overrides.tierOff) next.delete('tier')
          if (overrides.changeOff) next.delete('change')
          // `?open=` is the one record key; the old `?id=` and `?threat=` are dropped on every write.
          if (id) next.set('open', id)
          else next.delete('open')
          next.delete('id')
          next.delete('threat')
          // The dialog's inner tab belongs to the threat it was picked on:
          // opening another threat or closing the dialog drops it.
          if (overrides.id !== undefined || !id) next.delete('threattab')
          if (protocol) next.set('protocol', protocolLensSlug(protocol))
          else {
            next.delete('protocol')
            next.delete('inferred')
          }
          if (mode !== defaultViewMode || (next.has('mode') && overrides.mode === undefined))
            next.set('mode', mode)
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
      defaultViewMode,
      protocolLens,
      includeCrossIndustry,
      selectedNice,
      selectedProf,
      selectedCountry,
      setSearchParams,
    ]
  )

  // Extract unique industries for filter
  const industryItems = useMemo(() => {
    // Only industries the list on screen can show, plus the ones already picked.
    const unique = new Set([
      ...threatsData.filter((t) => inThreatRecordView(t, shownRecordType)).map((d) => d.industry),
      ...selectedIndustries,
    ])
    return Array.from(unique)
      .sort()
      .map((ind) => {
        return { id: ind, label: ind, icon: getIndustryIcon(ind, 16) }
      })
  }, [shownRecordType, selectedIndustries])
  const crossIndustryCount = useMemo(
    () =>
      threatsData.filter(
        (t) => t.industry === CROSS_INDUSTRY && inThreatRecordView(t, shownRecordType)
      ).length,
    [shownRecordType]
  )

  /** One choice of the sort control: a field and its direction. */
  const chooseSort = (field: SortField, dir: SortDirection) => {
    setSortField(field)
    setSortDirection(dir)
    syncFiltersToUrl({ sort: field, dir })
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

  // One test for every filter. A count that belongs to a filter (the severity tiles, a facet's rows)
  // leaves that filter out, so its number is the number of rows its press leaves.
  const passes = useCallback(
    (
      item: ThreatItem,
      skip?: 'industry' | 'severity' | 'class' | 'type' | 'change' | 'protocol'
    ): boolean => {
      if (skip !== 'change' && !matchesThreatChange(item, change)) return false
      if (skip !== 'industry') {
        // Industry (multi-select: empty = all); under a sector, Cross-Industry records join when asked.
        if (selectedIndustries.length > 0) {
          if (
            !selectedIndustries.includes(item.industry) &&
            !(includeCrossIndustry && item.industry === CROSS_INDUSTRY)
          )
            return false
        } else if (
          personaDefaultActive &&
          !personaDefaultThreatIndustries.includes(item.industry)
        ) {
          // Persona-default narrowing: only when no industry is picked and ?prefs=off is not set.
          return false
        }
      }
      // Protocol: the records that name it, and with the switch on also the inferred ones.
      if (
        skip !== 'protocol' &&
        protocolLens &&
        !threatMatchesProtocol(item, protocolLens, showInferred)
      )
        return false
      if (
        skip !== 'class' &&
        selectedClass !== 'All' &&
        !threatMatchesClass(item, selectedClass as ThreatClass)
      )
        return false
      if (skip !== 'type' && !inThreatRecordView(item, shownRecordType)) return false
      if (searchQuery) {
        // Lexical floor + semantic supplement.
        const query = searchQuery.toLowerCase()
        if (
          !matchesThreatQuery(item, query) &&
          !(semanticIdSet && semanticIdSet.has(item.threatId.toLowerCase()))
        )
          return false
      }
      if (
        !threatInLens(item, 'nice', selectedNice) ||
        !threatInLens(item, 'prof', selectedProf) ||
        !threatInLens(item, 'country', selectedCountry)
      )
        return false
      if (showOnlyThreats && !myThreats.includes(item.threatId)) return false
      // Trust tier filter (multi-select, URL param: tier)
      if (tierFilter.length > 0 && !matchesTrustTierFilter(tierFilter, 'threats', item.threatId))
        return false
      if (skip !== 'severity' && !criticalityMatches(selectedCriticality, item.criticality))
        return false
      return true
    },
    [
      selectedIndustries,
      selectedCriticality,
      selectedClass,
      shownRecordType,
      searchQuery,
      semanticIdSet,
      selectedNice,
      selectedProf,
      selectedCountry,
      showOnlyThreats,
      myThreats,
      tierFilter,
      personaDefaultActive,
      personaDefaultThreatIndustries,
      protocolLens,
      showInferred,
      includeCrossIndustry,
      change,
    ]
  )
  // Every filter except the severity: the severity tiles count over this set.
  const filteredBase = useMemo(() => threatsData.filter((t) => passes(t, 'severity')), [passes])
  const filteredAndSortedData = useMemo(
    () =>
      threatsData
        .filter((t) => passes(t))
        .sort((a, b) => compareThreats(a, b, sortField, sortDirection)),
    [passes, sortField, sortDirection]
  )
  // The rows each facet group would leave, counted over every other filter.
  const facetCounts = useMemo(() => {
    const byIndustry = new Map<string, number>()
    for (const t of threatsData)
      if (passes(t, 'industry')) byIndustry.set(t.industry, (byIndustry.get(t.industry) ?? 0) + 1)
    const byClass = new Map<string, number>()
    for (const t of threatsData)
      if (passes(t, 'class'))
        for (const id of ['hndl', 'hnfl'] as const)
          if (threatMatchesClass(t, id)) byClass.set(id, (byClass.get(id) ?? 0) + 1)
    const byType = new Map<ThreatRecordType, number>()
    for (const t of threatsData)
      if (passes(t, 'type')) {
        const kind = getThreatRecordType(t)
        byType.set(kind, (byType.get(kind) ?? 0) + 1)
      }
    const changed = threatsData.filter((t) => t.status && passes(t, 'change'))
    return {
      byIndustry,
      byClass,
      byType,
      byChange: {
        new: changed.filter((t) => matchesThreatChange(t, 'new')).length,
        updated: changed.filter((t) => matchesThreatChange(t, 'updated')).length,
      },
      allClass: threatsData.filter((t) => passes(t, 'class')).length,
      background: threatsData.filter((t) => !isThreatScenario(t) && passes(t, 'type')).length,
    }
  }, [passes])

  /**
   * The rows of every protocol, counted over the other filters: those that name it, and those that
   * only use an algorithm it also uses. The first is what the filter shows until the switch is on.
   */
  const protocolFacets = useMemo(() => {
    const rows = threatsData.filter((t) => passes(t, 'protocol'))
    return LENS_PROTOCOLS.map((protocol) => ({ protocol, ...protocolCounts(rows, protocol) }))
  }, [passes])
  const lensCounts = protocolFacets.find((p) => p.protocol === protocolLens) ?? null

  // Curious gets a plain-language intro card regardless of industry selection —
  // the only persona with no PersonaDefaultsBanner (its default industry set is
  // empty by design), so this is its sole in-page framing. Other personas'
  // equivalent framing now comes from PersonaDefaultsBanner alone (previously
  // duplicated here via a separate criticality-count sentence).
  const personaSummary = useMemo(() => {
    if (selectedPersona !== 'curious') return null
    return `${plural(SCENARIOS.filter((t) => !isImplementationAttack(t)).length, 'scenario')} of what an attacker with a large quantum computer could do, each tied to a source. Pick an industry below to see the ones closest to you.`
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

  // Threat scenarios applicable to the scoped sector(s) — the hero's exposure set (sector
  // scope only; criticality/class/search filters don't shrink "your exposure").
  const heroApplicable = useMemo<ThreatItem[]>(
    () =>
      heroScopedIndustries.length > 0
        ? SCENARIOS.filter((t) => heroScopedIndustries.includes(t.industry))
        : SCENARIOS,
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
      title: threatsHeading.title,
      dataSource: {
        name: 'PQC Today threat records',
        updated: threatsMetadata?.lastUpdate,
      },
      endorseUrl: buildEndorsementUrl({
        category: 'threat-endorsement',
        title: 'Endorse: Threats page',
        resourceType: 'Threats Page',
        resourceId: 'Threats page',
        resourceDetails:
          '**Page:** Threats — quantum threat scenarios by industry, with severity, at-risk cryptography and candidate PQC responses.',
        pageUrl: '/threats',
      }),
      endorseLabel: 'Threats Page',
      endorseResourceType: 'Threats',
      flagUrl: buildFlagUrl({
        category: 'threat-endorsement',
        title: 'Flag: Threats page',
        resourceType: 'Threats Page',
        resourceId: 'Threats page',
        resourceDetails:
          '**Page:** Threats — quantum threat scenarios by industry, with severity, at-risk cryptography and candidate PQC responses.',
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
    selectedRecordType: ThreatRecordView | null
    personaScopeExtra: string | null
    myThreatsSessionOff: boolean
    protocolLens: string | null
  } | null>(null)
  const resolvedIdRef = useRef<string | null>(null)
  const selfWrittenIdRef = useRef<string | null>(null)
  const deepLinkArrivalRef = useRef<string | null>(null)
  const [scrollTarget, setScrollTarget] = useState<{ id: string; nonce: number } | null>(null)
  useEffect(() => {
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
    const urlIndustries = publishedSectors(searchParams.get('industry'))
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
      threatClass: threatClassParam(searchParams),
      recordType: resolveThreatRecordTypeParam(searchParams.get('type')),
      query: searchParams.get('q') ?? '',
      change: threatChangeParam(searchParams),
      onlyMine: showOnlyThreats ? myThreats : null,
      tierExcludes:
        tierFilter.length > 0 && !matchesTrustTierFilter(tierFilter, 'threats', threat.threatId),
      lensExcludes: !!urlLens && !threatMatchesProtocol(threat, urlLens, true),
      lensNeedsInferred:
        !!urlLens && !threatMatchesProtocol(threat, urlLens, searchParams.get('inferred') === '1'),
      niceExcludes: !threatInLens(threat, 'nice', searchParams.get('nice')),
      profExcludes: !threatInLens(threat, 'prof', searchParams.get('prof')),
      countryExcludes: !threatInLens(threat, 'country', searchParams.get('country')),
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
      selectedRecordType,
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
        // To the list the record is in: the scenarios, or the background records.
        const view = isThreatScenario(threat) ? DEFAULT_THREAT_RECORD_TYPE : BACKGROUND_RECORDS
        setSelectedRecordType(view)
        if (view === DEFAULT_THREAT_RECORD_TYPE) next.delete('type')
        else next.set('type', view)
      } else if (ex === 'q') {
        setSearchQuery('')
        next.delete('q')
      } else if (ex === 'mine') setMyThreatsSessionOff(true)
      else if (ex === 'tier') next.delete('tier')
      else if (ex === 'change') next.delete('change')
      else if (ex === 'lens') {
        setProtocolLens(null)
        next.delete('protocol')
        next.delete('inferred')
      } else if (ex === 'lens-inferred') next.set('inferred', '1')
      else if (ex === 'nice') {
        setSelectedNice(null)
        next.delete('nice')
      } else if (ex === 'prof') {
        setSelectedProf(null)
        next.delete('prof')
      } else if (ex === 'country') {
        setSelectedCountry(null)
        next.delete('country')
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
  }, [searchParams])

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
    setSelectedRecordType(snap.selectedRecordType)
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
    if (simEmbed) return
    const slug = industryAnchorFromHash(location.hash, threatsData)
    if (!slug) return
    const label = [...THREAT_SECTORS].find((ind) => industryAnchorSlug(ind) === slug)
    if (!label || !threatsData.some((t) => t.industry === label)) return
    setSelectedIndustries([label])
    syncFiltersToUrl({ industry: [label] })
    // One-shot reaction to the arriving hash.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash, simEmbed])

  // ── The old `?criticality=` key → `?severity=` (an old record key is rewritten by the arrival
  // effect above, in the same write as any filter it widens). ──
  useEffect(() => {
    if (simEmbed) return
    if (!searchParams.has('criticality') || threatIdParam(searchParams)) return
    setSearchParams(canonicalThreatParams(searchParams, CRITICALITY_LEVELS), { replace: true })
  }, [searchParams, simEmbed, setSearchParams])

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

  // `alsoRole`: Clear filters while the role narrowing is listed among them (phone) clears it too.
  const clearFilters = (alsoRole: boolean) => {
    setSelectedIndustries([])
    setSelectedCriticality('All')
    setSelectedClass('All')
    setSelectedRecordType(DEFAULT_THREAT_RECORD_TYPE)
    setSearchQuery('')
    setProtocolLens(null)
    setIncludeCrossIndustry(false)
    setSelectedNice(null)
    setSelectedProf(null)
    setSelectedCountry(null)
    if (showOnlyThreats) setShowOnlyThreats(false)
    syncFiltersToUrl({
      industry: [],
      criticality: 'All',
      threatClass: 'All',
      recordType: DEFAULT_THREAT_RECORD_TYPE,
      q: '',
      protocol: null,
      cross: false,
      nice: null,
      prof: null,
      country: null,
      prefsOff: alsoRole,
      tierOff: true,
      changeOff: true,
    })
  }
  const clearAllFilters = () => clearFilters(false)

  const recordViewLabel = (view: ThreatRecordView | null): string =>
    view === null
      ? 'Threat scenarios and background records'
      : view === BACKGROUND_RECORDS
        ? BACKGROUND_RECORDS_LABEL
        : THREAT_RECORD_TYPE_LABELS[view] // eslint-disable-line security/detect-object-injection -- closed union
  const recordTypeFilterLabel =
    selectedRecordType === DEFAULT_THREAT_RECORD_TYPE
      ? null
      : `Showing: ${recordViewLabel(selectedRecordType)}`
  const chooseRecordView = (view: ThreatRecordView) => {
    setSelectedRecordType(view)
    syncFiltersToUrl({ recordType: view })
    logEvent('Threats', 'Filter Record View', view)
  }

  // ── At a glance (block 4): the doors into the list, each counting the rows its press leaves ──
  const severityCount = (level: string) =>
    filteredBase.filter((t) => criticalityMatches(level, t.criticality)).length
  // The tiles always count the whole list, as their caption says; the severity pills and the line on
  // the list count what the filters leave.
  const wholeList = threatsData.filter((t) => inThreatRecordView(t, shownRecordType))
  const severityTile = (id: string, level: string, label: string): StatTile => ({
    id,
    label,
    value: wholeList
      .filter((t) => criticalityMatches(level, t.criticality))
      .length.toLocaleString('en-GB'),
    action: level === 'All' ? 'See the list ›' : 'Filter the list ›',
    // The All tile is the door that shows when no severity is chosen; the others are quick views.
    pressed: selectedCriticality === level,
    onSelect: () => {
      const next = level !== 'All' && selectedCriticality === level ? 'All' : level
      setSelectedCriticality(next)
      syncFiltersToUrl({ criticality: next })
      logEvent('Threats', 'Filter Criticality', next)
    },
  })
  const glanceTiles: StatTile[] = [
    severityTile(
      'all',
      'All',
      shownRecordType === null ? 'scenarios and background records' : 'threat scenarios'
    ),
    ...(['Critical', 'High'] as const)
      .filter((w) => CRITICALITY_LEVELS.includes(w))
      .map((w) => severityTile(severitySlug(w), w, w)),
    ...(CRITICALITY_LEVELS.some((c) => c === 'Medium' || c === 'Low')
      ? [severityTile(severitySlug(MEDIUM_OR_LOW), MEDIUM_OR_LOW, MEDIUM_OR_LOW)]
      : []),
    ...(SCENARIOS.some((t) => t.status === 'New')
      ? [
          {
            id: 'new',
            label: 'New in the latest update',
            shortLabel: 'New',
            value: wholeList
              .filter((t) => matchesThreatChange(t, 'new'))
              .length.toLocaleString('en-GB'),
            action: 'Filter the list ›',
            pressed: change === 'new',
            onSelect: () => chooseChange(change === 'new' ? null : 'new'),
          },
        ]
      : []),
  ]

  // ── The severity pills of the one filter row: every level some record has, with its count ──
  const severityLevels = [
    ...SEVERITY_WORDS.filter((w) => CRITICALITY_LEVELS.includes(w)),
    ...CRITICALITY_LEVELS.filter((c) => !(SEVERITY_WORDS as readonly string[]).includes(c)),
  ]
  const severityFacets = severityLevels.map((level) => ({
    slug: severitySlug(level),
    label: level,
    count: severityCount(level),
  }))
  const chooseSeverity = (slug: string | null) => {
    const next = slug ? (severityFromParam(slug, CRITICALITY_LEVELS) ?? 'All') : 'All'
    setSelectedCriticality(next)
    syncFiltersToUrl({ criticality: next })
    logEvent('Threats', 'Filter Criticality', next)
  }

  // ── Lens (D): NICE area, Role, Industry, Geography, Proficiency ──
  const lensChoices = useMemo(
    () => ({
      nice: threatLensOptions(threatsData, 'nice'),
      prof: threatLensOptions(threatsData, 'prof'),
      country: threatLensOptions(threatsData, 'country'),
    }),
    []
  )

  // An industry saved with the reader's role filters the list without a word in the address: say so.
  const industryIsSaved = selectedIndustries.length > 0 && !searchParams.get('industry')
  // ── The filters in force, as removable pills ──
  const activeFilters: ActiveFilter[] = [
    ...(industryIsSaved
      ? [
          {
            id: 'industry:saved',
            label: savedIndustryLabel(storeIndustries, selectedIndustries),
            onClear: () => {
              setSelectedIndustries([])
              syncFiltersToUrl({ industry: [] })
            },
          },
        ]
      : selectedIndustries.map((ind) => ({
          id: `industry:${ind}`,
          label: `Industry: ${ind}`,
          onClear: () => {
            const ids = selectedIndustries.filter((x) => x !== ind)
            setSelectedIndustries(ids)
            syncFiltersToUrl({ industry: ids })
          },
        }))),
    ...(change
      ? [
          {
            id: 'change',
            // eslint-disable-next-line security/detect-object-injection -- closed union
            label: `${CHANGE_WORDS[change]} in the latest update`,
            onClear: () => chooseChange(null),
          },
        ]
      : []),
    ...(selectedCriticality !== 'All'
      ? [
          {
            id: 'severity',
            label: `Severity: ${selectedCriticality}`,
            onClear: () => chooseSeverity(null),
          },
        ]
      : []),
    ...(selectedClass !== 'All'
      ? [
          {
            id: 'class',
            label: `Class: ${selectedClass.toUpperCase()}`,
            onClear: () => {
              setSelectedClass('All')
              syncFiltersToUrl({ threatClass: 'All' })
            },
          },
        ]
      : []),
    ...(recordTypeFilterLabel
      ? [
          {
            id: 'record-type',
            label: recordTypeFilterLabel,
            onClear: () => {
              setSelectedRecordType(DEFAULT_THREAT_RECORD_TYPE)
              syncFiltersToUrl({ recordType: DEFAULT_THREAT_RECORD_TYPE })
            },
          },
        ]
      : []),
    ...(searchQuery
      ? [
          {
            id: 'q',
            label: `Search: ${searchQuery}`,
            onClear: () => {
              setSearchQuery('')
              syncFiltersToUrl({ q: '' })
            },
          },
        ]
      : []),
    ...(protocolLens
      ? [
          {
            id: 'protocol',
            label: `Protocol: ${protocolLens}${showInferred ? ', with inferred records' : ''}`,
            onClear: () => {
              setProtocolLens(null)
              syncFiltersToUrl({ protocol: null })
            },
          },
        ]
      : []),
    ...(selectedNice
      ? [
          {
            id: 'nice',
            label: `NICE area: ${lensChoices.nice.find((o) => o.id === selectedNice)?.label ?? selectedNice}`,
            onClear: () => {
              setSelectedNice(null)
              syncFiltersToUrl({ nice: null })
            },
          },
        ]
      : []),
    ...(selectedProf
      ? [
          {
            id: 'prof',
            label: `Proficiency: ${lensChoices.prof.find((o) => o.id === selectedProf)?.label ?? selectedProf}`,
            onClear: () => {
              setSelectedProf(null)
              syncFiltersToUrl({ prof: null })
            },
          },
        ]
      : []),
    ...(selectedCountry
      ? [
          {
            id: 'country',
            label: `Geography: ${lensChoices.country.find((o) => o.id === selectedCountry)?.label ?? selectedCountry}`,
            onClear: () => {
              setSelectedCountry(null)
              syncFiltersToUrl({ country: null })
            },
          },
        ]
      : []),
    ...(showOnlyThreats
      ? [{ id: 'mine', label: 'My threats only', onClear: () => setShowOnlyThreats(false) }]
      : []),
    ...(tierFilter.length > 0
      ? [
          {
            id: 'tier',
            label: `Trust tier: ${tierFilter.join(', ')}`,
            onClear: () => syncFiltersToUrl({ tierOff: true }),
          },
        ]
      : []),
  ]

  const activeFilterWords = activeFilters.map((f) => f.label).join(' · ')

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
  const tierOf = (t: ThreatItem) => SHOR_TIER_DEFS[getShorTier(t)]

  // ── One list, two ways to show it: the rich rows, and the table with its columns ──
  const threatRowAttrs = (threat: ThreatItem) => ({
    'data-deeplink-id': threat.threatId,
    'data-workshop-target': `threats-toc-${threat.threatId}`,
  })
  const threatColumns: DataColumn<ThreatItem>[] = [
    {
      key: 'threat',
      header: showsBackground ? 'Record' : 'Threat',
      render: (t) => (
        <span className="flex flex-col gap-0.5">
          <span
            className="type-body font-semibold break-words"
            data-workshop-target={`threats-card-${t.threatId}`}
          >
            {rowTitle(t)}
          </span>
          {changeChipProps(t) && <Chip {...changeChipProps(t)!} className="self-start" />}
          {/* The class column is not shown beside an open record: the kind that needs no quantum
              computer still says so. */}
          {selectedThreat && isImplementationAttack(t) && (
            <Chip {...classChipProps(t)} className="self-start" />
          )}
          <code className="type-code text-muted-foreground">{t.threatId}</code>
          {lensMark(t)}
        </span>
      ),
      phone: 'title',
      phoneText: (t) => rowTitle(t),
      className: 'min-w-[170px]',
    },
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
      className: 'min-w-[110px]',
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (t) => <Chip {...severityChipProps(t.criticality)} />,
      phone: 'status',
    },
    {
      key: 'horizon',
      header: 'Class and machine size',
      render: (t) => {
        const def = tierOf(t)
        return (
          <span className="flex flex-col items-start gap-1">
            <Chip {...classChipProps(t)} />
            <Chip family="category" word={def.short} title={`${def.label}: ${def.blurb}`} />
          </span>
        )
      },
      phone: 'meta',
      phoneText: (t) => String(classChipProps(t).word),
    },
    {
      key: 'response',
      header: 'Candidate response',
      render: (t) => (
        <span className="line-clamp-2 break-words">{t.pqcReplacement || NOT_YET_SPECIFIED}</span>
      ),
      // Below 1280 px it would be cut off at the edge; the open record gives the whole text.
      className: 'min-w-[150px] max-xl:hidden',
    },
  ]
  const bookmarkAction = (t: ThreatItem) => {
    const saved = myThreats.includes(t.threatId)
    return (
      <Button
        type="button"
        variant="ghost"
        aria-label={saved ? 'Remove from My Threats' : 'Add to My Threats'}
        aria-pressed={saved}
        onClick={() => toggleMyThreat(t.threatId)}
        className="h-auto px-1.5 py-1 max-md:min-h-touch max-md:min-w-touch"
      >
        <Bookmark
          size={15}
          aria-hidden="true"
          className={saved ? 'fill-primary text-primary' : 'text-muted-foreground'}
        />
      </Button>
    )
  }
  const richRow = (t: ThreatItem) => {
    const atRisk = cryptoFieldDisplay(t.cryptoAtRisk, 6)
    const recordType = THREAT_RECORD_TYPE_LABELS[getThreatRecordType(t)]
    const fresh = changeChipProps(t)
    return {
      tag: t.threatId,
      title: rowTitle(t),
      titleFromSummary: threatTitle(t).fromSummary,
      workshopTarget: `threats-card-${t.threatId}`,
      before: (
        <Chip
          family="category"
          word={
            isPhone && !isImplementationAttack(t)
              ? isThreatScenario(t)
                ? 'Threat'
                : 'Background'
              : recordType
          }
        />
      ),
      // Line 2 is the ID and the industry, then the summary; the source and the date are behind the expand.
      // On a phone the industry comes first and may wrap.
      meta: isPhone ? [t.industry, t.threatId] : [t.threatId, t.industry],
      ladderOrder: isPhone,
      metaLimit: 2,
      summary: t.description,
      chips: isPhone ? (
        <>
          {fresh && <Chip {...fresh} />}
          <Chip {...severityChipProps(t.criticality)} />
        </>
      ) : (
        <>
          {fresh && <Chip {...fresh} />}
          <Chip {...severityChipProps(t.criticality)} />
          {!isImplementationAttack(t) && <Chip {...classChipProps(t)} />}
          {lensMark(t)}
        </>
      ),
      topics: atRisk.kind === 'chips' ? atRisk.visible : [],
      details: (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {isPhone && (
              <>
                <Chip family="category" word={recordType} />
                {!isImplementationAttack(t) && <Chip {...classChipProps(t)} />}
                {lensMark(t)}
              </>
            )}
            <Chip family="category" word={tierOf(t).label} />
            <TrustScoreBadge resourceType="threats" resourceId={t.threatId} size="sm" />
          </div>
          <p className="type-small">
            <span className="font-semibold">Source: </span>
            {t.mainSource || NOT_YET_SPECIFIED}
            {t.lastVerified &&
              ` · Record last checked on ${formatDate(t.lastVerified, 'day', { relative: false })}`}
          </p>
          <p className="type-small">
            <span className="font-semibold">At risk: </span>
            {t.cryptoAtRisk.trim() || NOT_YET_SPECIFIED}
          </p>
          <p className="type-small">
            <span className="font-semibold">Candidate response: </span>
            {t.pqcReplacement.trim() || NOT_YET_SPECIFIED}
          </p>
        </>
      ),
      actions: bookmarkAction(t),
      dataAttrs: threatRowAttrs(t),
    }
  }

  const sortChoices: { id: string; label: string; field: SortField; dir: SortDirection }[] = [
    {
      id: 'criticality:desc',
      label: 'Severity, most urgent first',
      field: 'criticality',
      dir: 'desc',
    },
    {
      id: 'criticality:asc',
      label: 'Severity, least urgent first',
      field: 'criticality',
      dir: 'asc',
    },
    { id: 'newest:desc', label: 'Newest first', field: 'newest', dir: 'desc' },
    { id: 'industry:asc', label: 'Industry A–Z', field: 'industry', dir: 'asc' },
    { id: 'industry:desc', label: 'Industry Z–A', field: 'industry', dir: 'desc' },
    { id: 'threatId:asc', label: 'ID A–Z', field: 'threatId', dir: 'asc' },
    { id: 'threatId:desc', label: 'ID Z–A', field: 'threatId', dir: 'desc' },
    { id: 'evidence:desc', label: 'Evidence, strongest first', field: 'evidence', dir: 'desc' },
    { id: 'evidence:asc', label: 'Evidence, weakest first', field: 'evidence', dir: 'asc' },
  ]
  const listTools = (
    <>
      <SortControl
        value={`${sortField}:${sortDirection}`}
        onChange={(id) => {
          const c = sortChoices.find((o) => o.id === id)
          if (c) chooseSort(c.field, c.dir)
        }}
        options={sortChoices.map((o) => ({ id: o.id, label: o.label }))}
      />
      <ViewSwitch
        options={[
          { value: 'cards', label: 'Rows' },
          { value: 'table', label: 'Table' },
        ]}
        value={viewMode}
        onChange={(mode) => {
          setViewMode(mode)
          syncFiltersToUrl({ mode })
        }}
      />
    </>
  )
  const clearAction = activeFilterWords ? clearAllFilters : undefined
  const tierLegend = (
    <p data-testid="tier-column-legend" className="type-small text-muted-foreground">
      <span className="font-semibold text-foreground">Machine size:</span>{' '}
      <strong>{SHOR_TIER_DEFS.imminent.short}</strong> and{' '}
      <strong>{SHOR_TIER_DEFS.near.short}</strong> say how big a quantum computer the attack needs.
      The line between them is about 6,200 logical (error-corrected) qubits in our teaching model;
      it does not say when such a machine will exist.
    </p>
  )
  const listTitle =
    shownRecordType === DEFAULT_THREAT_RECORD_TYPE
      ? 'Threat scenarios'
      : recordViewLabel(shownRecordType)
  const listThing = showsBackground ? 'background records' : 'threats'
  // The way to the records that are not threats, and back. Gone once no such record is published.
  const backgroundControl = !simEmbed && BACKGROUND_COUNT > 0 && shownRecordType !== null && (
    <div
      data-testid="background-records-control"
      className="type-small flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-muted-foreground"
    >
      <span>
        {showsBackground
          ? 'These are not attack scenarios. They are background: policy, guidance, milestones and similar.'
          : `Also kept here, not counted as threats: ${plural(BACKGROUND_COUNT, 'background record')}.`}
      </span>
      <Button
        type="button"
        variant="link"
        className="h-auto whitespace-normal p-0 text-left type-small font-semibold max-md:min-h-touch"
        onClick={() => {
          // An industry with no scenario would put the reader straight back on its background records.
          if (scenarioLess) {
            setSelectedIndustries([])
            syncFiltersToUrl({ industry: [] })
          } else chooseRecordView(showsBackground ? DEFAULT_THREAT_RECORD_TYPE : BACKGROUND_RECORDS)
        }}
      >
        {showsBackground
          ? scenarioLess
            ? 'Show the threat scenarios of every industry'
            : 'Back to the threat scenarios'
          : BACKGROUND_RECORDS_LABEL}
      </Button>
    </div>
  )
  const listTotal = wholeList.length
  const listBlock = (
    <div className="flex flex-col gap-2">
      <ThreatListStatus
        shown={filteredAndSortedData.length}
        total={listTotal}
        noun={
          showsBackground
            ? 'background records'
            : shownRecordType === null
              ? 'scenarios and background records'
              : 'threat scenarios'
        }
        filters={activeFilters}
        onClearAll={clearAllFilters}
      />
      {protocolLens && lensCounts && (
        <ProtocolMatchLine
          protocol={protocolLens}
          stated={lensCounts.stated}
          inferred={lensCounts.inferred}
          showInferred={showInferred}
          onShowInferred={chooseInferred}
        />
      )}
      {!simEmbed && <ThreatSeverityNote />}
      {tierLegend}
      {!simEmbed && <ListLandscapeLink industries={industryIsSaved ? [] : selectedIndustries} />}
      {!showsBackground && activeFilters.length === 0 && SECTORS_WITHOUT_SCENARIO.length > 0 && (
        <p className="type-small text-muted-foreground" data-testid="sectors-without-scenario">
          No threat scenario yet for: {SECTORS_WITHOUT_SCENARIO.join('; ')}. We have not saved a
          source that states one.
        </p>
      )}
      {showsBackground && backgroundControl}
      {viewMode === 'table' ? (
        <DataTable
          title={listTitle}
          hideTitle={false}
          aside={listTools}
          flowing
          // Beside an open record there is room for what tells rows apart; the record gives the rest.
          columns={
            selectedThreat
              ? threatColumns.filter((c) => c.key !== 'horizon' && c.key !== 'response')
              : threatColumns
          }
          rows={filteredAndSortedData}
          getTag={(t) => t.threatId}
          onOpen={openByTag}
          openTag={openTag}
          rowAttrs={threatRowAttrs}
          emptyThing={listThing}
          activeFilter={activeFilterWords || undefined}
          onClearFilters={clearAction}
        />
      ) : (
        <RecordList
          title={listTitle}
          hideTitle={false}
          aside={listTools}
          rows={filteredAndSortedData}
          // Every record at once: 25 at a time hid half of a short list behind a button far below.
          pageSize={threatsData.length}
          groupBy={sortField === 'industry' ? (threat) => threat.industry : undefined}
          toRow={richRow}
          onOpen={openByTag}
          openTag={openTag}
          emptyThing={listThing}
          activeFilter={activeFilterWords || undefined}
          onClearFilters={clearAction}
        />
      )}
      {!showsBackground && backgroundControl}
      {!simEmbed && (
        <div
          data-testid="implementation-attacks-callout"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2"
        >
          <span className="type-small text-muted-foreground">
            Looking for PQC side-channel, fault-injection, or timing vulnerabilities?
          </span>
          <Link
            to="/algorithms?tab=validation&section=attacks"
            className="type-small font-semibold text-primary-legible underline underline-offset-2"
          >
            Explore 14 implementation attack profiles →
          </Link>
        </div>
      )}
    </div>
  )

  // ── Threats by industry: the largest eight, every bar a filter; Show as table has all of them ──
  const industryRows = [...facetCounts.byIndustry.entries()]
    .map(([label, value]) => ({ label, value }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
  const industryChartTitle = 'Threats by industry'
  const showIndustryChart = !simEmbed && !showsBackground && industryRows.length > 0
  const industryChart = (
    <ChartBlockBoundary
      title={industryChartTitle}
      hideTitle={isPhone}
      errorThing="threats by industry"
      reportUrl={buildFlagUrl({
        category: 'threat-endorsement',
        title: 'Flag: Threats by industry',
        resourceType: 'Threats Page',
        resourceId: 'Threats page',
        resourceDetails: 'The Threats by industry chart could not load.',
        pageUrl: '/threats',
      })}
    >
      <ChartPanel
        title={industryChartTitle}
        hideTitle={isPhone}
        aside="top 8"
        layout="columns"
        bars={industryRows.slice(0, 8)}
        table={{
          columns: ['Industry', 'Threats'],
          rows: industryRows.map((r) => [r.label, r.value]),
        }}
        source={`Counted from ${industryRows.reduce((n, r) => n + r.value, 0).toLocaleString('en-GB')} ${shownRecordType === null ? 'records' : 'threat scenarios'}`}
        selectedBar={selectedIndustries.length === 1 ? selectedIndustries[0] : null}
        onSelectBar={(label) => {
          const next =
            selectedIndustries.length === 1 && selectedIndustries[0] === label ? [] : [label]
          setSelectedIndustries(next)
          syncFiltersToUrl({ industry: next })
          logEvent('Threats', 'Filter Industry', next.join(','))
          if (isPhone) {
            document.getElementById('threat-catalog')?.scrollIntoView({ block: 'start' })
          }
        }}
        status={industryRows.length === 0 ? 'empty' : 'ready'}
        emptyThing="threats"
      />
    </ChartBlockBoundary>
  )

  const lensDimension = (key: 'nice' | 'prof' | 'country', chosen: string | null) => {
    // eslint-disable-next-line security/detect-object-injection -- key is one of the three lens keys
    const choices = lensChoices[key]
    return {
      available: choices.length > 0,
      options: choices.map((o) => o.label),
      value: choices.find((o) => o.id === chosen)?.label ?? null,
    }
  }
  const isCuriousPersona = selectedPersona === 'curious'
  const lensBar = (
    <LensBar
      groupNotMapped
      dimensions={[
        ...(!isCuriousPersona
          ? [{ dimension: 'NICE area' as const, ...lensDimension('nice', selectedNice) }]
          : []),
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
          // The role is shown here and changed here; the catalog itself is the same for every role.
          control: (
            <FilterDropdown
              pill="Role"
              hideDefaultOption
              items={[
                ...(selectedPersona
                  ? [{ id: 'role', label: PERSONAS[selectedPersona].label }]
                  : []),
                {
                  id: 'change',
                  label: selectedPersona ? 'Change role…' : 'Choose your role…',
                },
              ]}
              selectedId={selectedPersona ? 'role' : 'All'}
              onSelect={() => setPersonaModalOpen(true)}
              defaultLabel="Choose a role"
              ariaLabel={
                selectedPersona
                  ? `Role: ${PERSONAS[selectedPersona].label}. Change role`
                  : 'Role. Choose your role'
              }
            />
          ),
        },
        {
          dimension: 'Industry',
          available: true,
          options: [],
          value: null,
          control: (
            <FilterDropdown
              pill="Industry"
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
              ariaLabel="Industry"
            />
          ),
        },
        { dimension: 'Geography', ...lensDimension('country', selectedCountry) },
        { dimension: 'Proficiency', ...lensDimension('prof', selectedProf) },
      ]}
      onChange={(dimension, label) => {
        const key =
          dimension === 'NICE area'
            ? 'nice'
            : dimension === 'Geography'
              ? 'country'
              : dimension === 'Proficiency'
                ? 'prof'
                : null
        if (!key) return
        // eslint-disable-next-line security/detect-object-injection -- key is one of the three lens keys
        const id = lensChoices[key].find((o) => o.label === label)?.id ?? null
        if (key === 'nice') {
          setSelectedNice(id)
          syncFiltersToUrl({ nice: id })
        } else if (key === 'country') {
          setSelectedCountry(id)
          syncFiltersToUrl({ country: id })
        } else {
          setSelectedProf(id)
          syncFiltersToUrl({ prof: id })
        }
      }}
    />
  )
  const threatSearch = {
    value: searchQuery,
    onChange: (v: string) => {
      setSearchQuery(v)
      syncFiltersToUrl({ q: v })
    },
    label: 'Search threats',
  }
  // ── The ONE filter row (decision 114): the lens, the severity pills and the search ──
  const filterRow = (
    <FilterRow
      facetKey="severity"
      allLabel="All severities"
      lens={lensBar}
      facets={severityFacets}
      value={selectedCriticality === 'All' ? null : severitySlug(selectedCriticality)}
      onFacetChange={chooseSeverity}
      search={threatSearch}
    />
  )

  // ── The left column: the groups with counts; the same groups sit in the Filters sheet on a phone ──
  const offeredProtocols = protocolFacets.filter(
    (p) => p.protocol === protocolLens || p.stated > 0 || (showInferred && p.inferred > 0)
  )
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'class',
      title: 'Class',
      active: selectedClass !== 'All',
      items: [
        {
          id: 'All',
          label: 'All classes',
          count: facetCounts.allClass,
          pressed: selectedClass === 'All',
          onToggle: () => {
            setSelectedClass('All')
            syncFiltersToUrl({ threatClass: 'All' })
          },
        },
        ...(['hndl', 'hnfl'] as const).map((id) => ({
          id,
          label: THREAT_CLASS_DEFS[id].label,
          count: facetCounts.byClass.get(id) ?? 0,
          pressed: selectedClass === id,
          title: THREAT_CLASS_DEFS[id].full,
          onToggle: (on: boolean) => {
            const next = on ? id : 'All'
            setSelectedClass(next)
            syncFiltersToUrl({ threatClass: next })
            logEvent('Threats', 'Filter Class', next)
          },
        })),
      ],
    },
    {
      id: 'industry',
      title: 'Industry',
      active: selectedIndustries.length > 0,
      items: [
        ...industryItems.map((ind) => ({
          id: ind.id,
          label: ind.label,
          count: facetCounts.byIndustry.get(ind.id) ?? 0,
          pressed: selectedIndustries.includes(ind.id),
          onToggle: (on: boolean) => {
            const ids = on
              ? [...selectedIndustries, ind.id]
              : selectedIndustries.filter((x) => x !== ind.id)
            setSelectedIndustries(ids)
            syncFiltersToUrl({ industry: ids })
            logEvent('Threats', 'Filter Industry', ids.join(','))
          },
        })),
        ...(selectedIndustries.length > 0 &&
        !selectedIndustries.includes(CROSS_INDUSTRY) &&
        crossIndustryCount > 0
          ? [
              {
                id: 'cross',
                label: `${includeCrossIndustry ? 'Including' : '+ Include'} ${crossIndustryCount} Cross-Industry ${showsBackground ? 'records' : 'threats'}`,
                pressed: includeCrossIndustry,
                onToggle: (next: boolean) => {
                  setIncludeCrossIndustry(next)
                  syncFiltersToUrl({ cross: next })
                  logEvent('Threats', 'Include Cross-Industry', next ? 'on' : 'off')
                },
              },
            ]
          : []),
      ],
    },
    ...(HAS_CHANGES
      ? [
          {
            id: 'change',
            title: 'Latest update',
            active: change !== null,
            items: (['new', 'updated'] as const).map((id) => ({
              id,
              // eslint-disable-next-line security/detect-object-injection -- closed union
              label: CHANGE_WORDS[id],
              // eslint-disable-next-line security/detect-object-injection -- closed union
              count: facetCounts.byChange[id],
              pressed: change === id,
              title:
                id === 'new'
                  ? 'Records added with the latest update of this list'
                  : 'Records changed with the latest update of this list',
              onToggle: (on: boolean) => chooseChange(on ? id : null),
            })),
          },
        ]
      : []),
    // By protocol: the records that name it. Only protocols with a record to show are offered; the
    // one chosen always is, so that it can be turned off.
    ...(offeredProtocols.length > 0
      ? [
          {
            id: 'protocol',
            title: 'By protocol',
            active: protocolLens !== null,
            defaultOpen: selectedPersona === 'developer',
            items: offeredProtocols.map((p) => ({
              id: p.protocol,
              label: p.protocol,
              count: showInferred ? p.stated + p.inferred : p.stated,
              pressed: protocolLens === p.protocol,
              onToggle: (on: boolean) => {
                const next = on ? p.protocol : null
                setProtocolLens(next)
                syncFiltersToUrl({ protocol: next })
              },
            })),
            children: (
              <p className="type-small text-muted-foreground">
                {showInferred
                  ? 'Counts include records that do not name the protocol but use an algorithm it also uses.'
                  : 'Counts are the records that name the protocol in their own text.'}
              </p>
            ),
          },
        ]
      : []),
    ...(myThreats.length > 0
      ? [
          {
            id: 'mine',
            title: 'My threats',
            active: showOnlyThreats,
            items: [
              {
                id: 'mine',
                label: `My (${myThreats.length})`,
                pressed: showOnlyThreats,
                onToggle: setShowOnlyThreats,
              },
            ],
          },
        ]
      : []),
    ...(BACKGROUND_COUNT > 0
      ? [
          {
            id: 'background',
            title: BACKGROUND_RECORDS_LABEL,
            active: showsBackground,
            defaultOpen: false,
            items: [
              {
                id: 'all',
                label: 'All background records',
                count: facetCounts.background,
                pressed: shownRecordType === BACKGROUND_RECORDS,
                onToggle: (on: boolean) =>
                  chooseRecordView(on ? BACKGROUND_RECORDS : DEFAULT_THREAT_RECORD_TYPE),
              },
              ...THREAT_RECORD_TYPES.filter(
                (type) =>
                  isBackgroundView(type) && threatsData.some((t) => getThreatRecordType(t) === type)
              ).map((type) => ({
                id: type,
                // `type` comes from the governed ThreatRecordType tuple.
                label: THREAT_RECORD_TYPE_LABELS[type], // eslint-disable-line security/detect-object-injection
                count: facetCounts.byType.get(type) ?? 0,
                pressed: shownRecordType === type,
                onToggle: (on: boolean) => chooseRecordView(on ? type : BACKGROUND_RECORDS),
              })),
            ],
          },
        ]
      : []),
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the threats" />

  const filtersSheet = (
    <FilterDrawer
      filterContent={
        <>
          {lensBar}
          <FilterRow
            facetKey="severity"
            allLabel="All severities"
            facets={severityFacets}
            value={selectedCriticality === 'All' ? null : severitySlug(selectedCriticality)}
            onFacetChange={chooseSeverity}
          />
          {facetColumn}
        </>
      }
      activeFilterCount={activeFilters.length}
      onClearAll={clearAllFilters}
    />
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
          search={threatSearch}
        />
      </div>
    </div>
  ) : (
    filterRow
  )

  // ── The header: eyebrow, title, one line, the count and the For-you line ──
  const header = simEmbed ? null : (
    <PageHeader
      title={threatsHeading.title}
      decision={PILOT_THREATS.decision}
      takeaway={PILOT_THREATS.takeaway}
      titleClassName="page-title"
      count={{
        value: SCENARIOS.length,
        unit: SCENARIOS.length === 1 ? 'threat scenario' : 'threat scenarios',
      }}
      titleAside={<ThreatSideSwitch side="quantum" />}
      forYou={forYou}
    />
  )

  // ── A filter value in the link that this page does not have ──
  const linkSectors = sectorsFromLink(searchParams.get('industry'))
  const unknownValues = unknownLinkValues(searchParams, [
    { key: 'protocol', name: 'protocol', known: () => protocolLens !== null },
    {
      key: 'severity',
      name: 'severity',
      known: (v) => severityFromParam(v, CRITICALITY_LEVELS) !== null,
    },
    { key: 'class', name: 'class', known: () => threatClassParam(searchParams) !== null },
    {
      key: 'type',
      name: 'record type',
      known: knownRecordType,
      instead: 'the threat scenarios are shown',
    },
    { key: 'change', name: 'kind of change', known: () => change !== null },
    { key: 'tier', name: 'source trust level', known: () => tierFilter.length > 0 },
    {
      key: 'sort',
      name: 'sort order',
      known: (v) => threatSortFieldParam(v) === v,
      instead: 'the most urgent records come first',
    },
    // With no sector known at all, a line of its own says so.
    {
      key: 'industry',
      name: 'industry',
      known: () => linkSectors.unknown.length === 0 || linkSectors.sectors.length === 0,
      unknownPart: linkSectors.unknown.join(', '),
      instead: 'it is left out',
    },
  ])
  const dropUnknownValues = (keys: readonly string[]) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(withoutUnknown(keys, linkSectors.sectors)))
          if (v) next.set(k, v)
          else next.delete(k)
        return next
      },
      { replace: true }
    )

  // ── The notice band: what the catalog is, with the longer notes behind More ──
  const notice = simEmbed ? null : (
    <>
      <NoticeLine
        compact
        text={threatsNotice}
        more={
          <div className="flex flex-col gap-2">
            <p>
              <span className="font-semibold text-foreground">What is on this side?</span> Threat
              scenarios: what an attacker with a cryptographically relevant quantum computer could
              do to the cryptography an industry uses today. A scenario is not an observed attack, a
              prediction, or a requirement for your organization; open its Evidence section to see
              what the cited source actually supports.
            </p>
            {HAS_IMPLEMENTATION_ATTACKS && (
              <p>
                A record labelled &ldquo;Implementation attack&rdquo; is different: it exploits how
                an algorithm was implemented and does not need a quantum computer.
              </p>
            )}
            {BACKGROUND_COUNT > 0 && (
              <p>
                Policy, guidance, milestones and similar records are not attack scenarios. They are
                kept under &ldquo;{BACKGROUND_RECORDS_LABEL}&rdquo; and are not in the counts.
              </p>
            )}
            <p>
              The list stays the same; role selection changes the explanation and suggested path,
              not the evidence or severity of a record.
            </p>
            {personaSummary && <p>{personaSummary}</p>}
          </div>
        }
      />
      {unknownValues && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={unknownValues.message}
            onDismiss={() => dropUnknownValues(unknownValues.keys)}
          />
        </div>
      )}
      {sectorNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={sectorNotice}
            onDismiss={() => setSectorNotice(null)}
          />
        </div>
      )}
      {scenarioLess && (
        <p
          data-notice
          role="status"
          data-testid="all-record-types-notice"
          className="mb-4 rounded-2xl border border-border bg-muted/30 p-3 text-sm text-foreground"
        >
          No threat scenario is published on this page for {selectedIndustries.join(', ')}. Showing
          the background records instead: policy, guidance and milestones, not attack scenarios.
        </p>
      )}
      {deepLinkNotice && (
        <div data-notice>
          <DeepLinkNotice
            kind={deepLinkNotice.kind}
            message={deepLinkNotice.message}
            onUndo={deepLinkNotice.kind === 'widened' ? handleUndoWiden : undefined}
            onDismiss={() => {
              setDeepLinkNotice(null)
              if (deepLinkNotice.kind === 'not-found') syncFiltersToUrl({ id: null })
            }}
          />
        </div>
      )}
      {retiredLinked && (
        <div data-notice>
          <RetiredThreatNotice
            retired={retiredLinked}
            onDismiss={() => syncFiltersToUrl({ id: null })}
          />
        </div>
      )}
      {personaDefaultActive && (
        <div data-notice>
          <PersonaDefaultsBanner
            matchedCount={filteredAndSortedData.length}
            totalCount={listTotal}
            noun="threat"
            onReset={() => {
              personaDefaults.resetToFullSet()
              logEvent('Threats', 'Persona Prefs Off', personaLabel())
            }}
          />
        </div>
      )}
    </>
  )

  const tiles =
    simEmbed || showsBackground ? null : (
      <StatTiles
        title="At a glance"
        hideTitle={false}
        aside={
          activeFilters.length > 0 || personaDefaultActive
            ? `All ${plural(listTotal, shownRecordType === null ? 'record' : 'threat scenario')}, before your filters. The list shows ${filteredAndSortedData.length.toLocaleString('en-GB')}.`
            : `${plural(SCENARIOS.length, 'threat scenario')} in ${plural(SCENARIO_INDUSTRIES, 'industry', 'industries')}`
        }
        phoneLayout="two-column-actions"
        tiles={glanceTiles}
      />
    )

  // ── Closed sections after the list (owner decision 53): the clocks, Your Exposure, the CRQC horizon ──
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
  const sections: ShapeSection[] = [
    ...(isPhone && showIndustryChart
      ? [
          {
            id: 'threats-by-industry',
            title: industryChartTitle,
            count: industryRows.length,
            content: industryChart,
          },
        ]
      : []),
    ...(simEmbed
      ? []
      : [
          {
            id: 'exposure-clocks',
            title: 'Two exposure clocks',
            count: 2,
            content: <CardGrid title="Two exposure clocks" hideTitle cards={clockCards} />,
          },
        ]),
    {
      id: 'your-exposure',
      title: 'Your Exposure',
      count: `${heroApplicable.length} in scope`,
      defaultOpen: simEmbed,
      content: (
        <>
          {/* No sector at all (persona defaults no longer supply one, 2026-10-16): offer the picker
              instead of an "all sectors" count. */}
          {heroScopedIndustries.length === 0 && (
            <div className="mb-3">
              <InlineScopeStep
                sector="All"
                onSectorChange={handleHeroSector}
                variant="strip"
                stripHint={`Pick it to see the threats that apply to you, not all ${SCENARIOS.length}.`}
              />
            </div>
          )}
          <SectorExposureHero
            applicable={heroApplicable}
            scopedIndustries={heroScopedIndustries}
            sectorName={heroSectorName}
            variant="exposure"
          />
        </>
      ),
    },
    {
      id: 'crqc-threat-horizon',
      title: 'CRQC Threat Horizon',
      // A link to ?view=horizon (or the simulation step) opens it and lands on it.
      open: horizonOpen,
      onOpenChange: setHorizonOpen,
      content: (
        <div className="space-y-4">
          <ThreatEconomicsHeader />
          <CrqcCapabilityStrip expanded={detailOpen} onExpandedChange={setDetailOpen} />
          {detailOpen && <CrqcTrajectoryChart />}
        </div>
      ),
    },
  ]

  return (
    <>
      <ListPage
        className={cn('pb-24', phoneGutter)}
        skipToMain={simEmbed ? undefined : 'Skip to the list'}
        reserveViewer
        header={header}
        notice={notice}
        learningFrame={
          simEmbed ? undefined : (
            <LearningFrame
              variant="light"
              establishes={PILOT_THREATS.learningFrame.establishes}
              doesNot={PILOT_THREATS.learningFrame.doesNot}
            />
          )
        }
        filters={filters}
        roleNarrowing={
          selectedPersona && personaDefaultActive
            ? {
                // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union
                role: PERSONAS[selectedPersona].label,
                onClear: personaDefaults.resetToFullSet,
                onClearAll: () => clearFilters(true),
              }
            : null
        }
        tiles={tiles}
        facets={isPhone ? undefined : facetColumn}
        facetsLabel="Filter the threats"
        main={
          <div id="threat-catalog" className="flex scroll-mt-20 flex-col gap-3">
            {listBlock}
            {!isPhone && showIndustryChart && industryChart}
          </div>
        }
        nextAction={
          simEmbed ? undefined : (
            <NextAction
              hubStep={PILOT_THREATS.nextAction.hubStep}
              ownToolsStep={PILOT_THREATS.nextAction.ownToolsStep}
            />
          )
        }
        sections={sections}
        viewer={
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
                  setHorizonOpen(true)
                  document.getElementById('crqc-threat-horizon')?.scrollIntoView({ block: 'start' })
                }}
              />
            )}
          </Suspense>
        }
      />
      {personaModalOpen && <PersonaSwitchModal onClose={() => setPersonaModalOpen(false)} />}
    </>
  )
}

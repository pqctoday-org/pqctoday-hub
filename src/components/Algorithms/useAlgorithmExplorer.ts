// SPDX-License-Identifier: AGPL-3.0-only
import { slugOfTab, IMPLIED_TAB_PARAMS, initialAlgorithmTab, tabIdOfParam } from './algorithmTabs'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigationType, useSearchParams } from 'react-router'
import {
  loadPQCAlgorithmsData,
  loadedFileMetadata,
  type AlgorithmDetail,
  findAlgorithmByRef,
  getFunctionGroup,
  isClassical,
  formatSnapshotDate,
} from '../../data/pqcAlgorithmsData'
import {
  loadAlgorithmsData,
  loadedTransitionMetadata,
  type AlgorithmTransition,
  getCryptoFamilyFromPQCName,
  getTransitionFunctionGroup,
  transitionFunctionLabel,
} from '../../data/algorithmsData'
import type { AlgorithmStatusTier } from '../../data/algorithmStatusTier'
import { passesCnsa20Filter } from './cnsa20'
import { generateCsv, downloadCsv, csvFilename, csvPreambleLine } from '../../utils/csvExport'
import { ALGORITHM_CSV_COLUMNS, TRANSITION_CSV_COLUMNS } from '../../utils/csvExportConfigs'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import {
  getAlgorithmDefaults,
  type AlgorithmFilterKey,
  type AlgorithmTabId,
} from '../../data/personaConfig'
import { filterValueLabel, regionMatches, shownRegion } from './algorithmFilterOptions'
import { pqcNameOf } from './transitionPaths'
import { isExactQuery, matchesAlgorithmQuery, otherNamesOf } from './algorithmSearch'
import {
  algoMatchesHighlight,
  findTransitionRows,
  parseHighlight,
  transitionMatchesHighlight,
  transitionRowId,
} from './highlightMatch'

/** How many algorithms one comparison holds, a classical one picked with its path included. */
export const MAX_COMPARE = 6

/**
 * Params that only mean something on one tab. Whenever one of them is in the
 * URL, `tab` is written too — even when it equals the sharer's persona
 * default — so a recipient with a different persona lands on the same tab.
 */
const TAB_BOUND_PARAMS = [
  'mode',
  'compare',
  'section',
  'algo',
  'polarity',
  'kat',
  'transition',
] as const

/**
 * Every Algorithms state param. Whenever ANY of these is in the URL, `tab` is
 * written too — a share carrying only ?family= / ?q= used to omit the tab when
 * it was the sharer's persona default, so the recipient's filters landed on
 * THEIR default tab. A superset of TAB_BOUND_PARAMS (kept separate: those are
 * the params that only mean something on one tab).
 */
const TAB_PINNING_PARAMS = [
  ...TAB_BOUND_PARAMS,
  'family',
  'fn',
  'level',
  'region',
  'status',
  'q',
  'quickview',
  'cnsa',
  'gap',
  'cmp',
  'matrixView',
  'matrixQ',
  'matrixStatus',
  'matrixAvailability',
  'matrixSort',
] as const

// True FIPS validation, grounded in the literal NIST FIPS numbering
// convention: the algorithm's own standards-document field (`fipsStandard` on
// Detailed-Comparison rows, `status` on Transition rows) is a bare, non-draft
// "FIPS <number>" designation — not a Special Publication, RFC, ISO/ETSI/
// BSI/ANSSI/KpqC/CRYPTREC regional standard, or an in-development FIPS (e.g.
// 'FIPS 206 (in development)'). Verified against
// pqc_complete_algorithm_reference_07302026.csv, whose fips_standard values
// spell this out explicitly per row (e.g. "BSI TR-02102-1 ... NOT in NIST
// FIPS"). The moment a value like FIPS 206 drops its "(in development)"
// suffix in the data, it starts matching here automatically.
// Bounded \d+, no nested/overlapping quantifiers — linear-time, not vulnerable to backtracking.
// eslint-disable-next-line security/detect-unsafe-regex
const BARE_FIPS_RE = /^FIPS \d+(-\d+)?$/
export function isFipsValidated(fipsOrStatus: string): boolean {
  return BARE_FIPS_RE.test(fipsOrStatus.trim())
}

// NIST's three flagship PQC picks (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205
// SLH-DSA — the trio AlgorithmsView's own hero copy calls out by name).
// Deliberately NOT a crypto-family filter: SLH-DSA is Hash-based while
// ML-KEM/ML-DSA are Lattice-based, so no single family value covers all
// three. FIPS 206 (FN-DSA) joins automatically once isFipsValidated() stops
// seeing "(in development)" on it.
const PQC_NIST_PICK_FIPS = new Set(['FIPS 203', 'FIPS 204', 'FIPS 205', 'FIPS 206'])
export function isNistPick(fipsOrStatus: string): boolean {
  const v = fipsOrStatus.trim()
  return isFipsValidated(v) && PQC_NIST_PICK_FIPS.has(v)
}

/**
 * Map a transition row's (classical, keySize) fields to the matching AlgorithmDetail name.
 * Returns null when no match exists in the loaded algorithm data.
 */
function resolveClassicalAlgoName(
  classical: string,
  keySize: string | undefined,
  algos: AlgorithmDetail[]
): string | null {
  const bits = keySize?.match(/^(\d+)/)?.[1]
  if (classical === 'RSA' && bits) return algos.find((a) => a.name === `RSA-${bits}`)?.name ?? null
  const ecdhMatch = classical.match(/^ECDH\s*\(([^)]+)\)$/)
  if (ecdhMatch) return algos.find((a) => a.name === `ECDH ${ecdhMatch[1]}`)?.name ?? null
  const ecdsaMatch = classical.match(/^ECDSA\s*\(([^)]+)\)$/)
  if (ecdsaMatch) return algos.find((a) => a.name === `ECDSA ${ecdsaMatch[1]}`)?.name ?? null
  return algos.find((a) => a.name === classical)?.name ?? null
}

/** The algorithms a `?compare=` value names, each once (older links repeat the classical one). */
export function compareKeysOf(raw: string | null | undefined): string[] {
  return [
    ...new Set(
      (raw ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ]
}

export type QuickViewId = 'none' | 'nist-picks' | 'final-nist-standards'

const FILTER_KEY_NAMES: Record<AlgorithmFilterKey, string> = {
  family: 'family',
  fn: 'function',
  level: 'level',
  region: 'region',
  status: 'maturity',
}

/** Every filter that can hide an algorithm/transition row. */
export interface ExplorerFilterState {
  quickView: QuickViewId
  family: string
  fn: string
  level: string
  region: string
  status: string
  cnsa: boolean
  gap: boolean
  q: string
}

/** Everything cleared — what "Everything" / ?from_search=1 show. */
export const WIDE_OPEN_FILTERS: ExplorerFilterState = {
  quickView: 'none',
  family: 'All',
  fn: 'All',
  level: 'All',
  region: 'All',
  status: 'All',
  cnsa: false,
  gap: false,
  q: '',
}

function matchesStatus(filterStatus: string, status: string, tier: AlgorithmStatusTier): boolean {
  if (filterStatus === 'All') return true
  // Backward compatibility for old shared links. New links use the explicit
  // maturity ids below; the legacy bucket is intentionally not offered.
  if (filterStatus === 'Certified') return ['final', 'regional', 'fips-draft'].includes(tier)
  if (filterStatus === 'published-standard') return tier === 'final'
  if (filterStatus === 'selected-for-standardization') return tier === 'fips-draft'
  if (filterStatus === 'standards-draft') return tier === 'sp-draft' || tier === 'ietf-draft'
  if (filterStatus === 'candidate') return tier === 'round2-candidate'
  if (filterStatus === 'regional-standard') return tier === 'regional'
  if (filterStatus === 'not-selected')
    return tier === 'round4-not-selected' || tier === 'eliminated'
  if (filterStatus === 'non-standardized') return tier === 'non-standardized'
  if (filterStatus === 'unverified') return tier === 'unverified'
  return status === filterStatus
}

/**
 * Detailed-Comparison filter predicate for a given filter state. `applyLevel`
 * off lets availableLevels ignore the level filter itself.
 */
export function passesAlgoFilterState(
  algo: AlgorithmDetail,
  f: ExplorerFilterState,
  semanticAlgoNameSet: Set<string> | null,
  applyLevel = true
): boolean {
  if (f.cnsa && !passesCnsa20Filter(algo)) return false
  if (f.gap && !algo.hasResearchGap) return false
  if (f.quickView === 'nist-picks' && !isNistPick(algo.fipsStandard)) return false
  if (f.quickView === 'final-nist-standards' && !isFipsValidated(algo.fipsStandard)) return false
  if (f.family !== 'All' && algo.cryptoFamily !== f.family) return false
  if (f.fn !== 'All') {
    const group = getFunctionGroup(algo)
    if (group !== f.fn) return false
  }
  if (applyLevel && f.level !== 'All' && algo.securityLevel !== parseInt(f.level)) return false
  if (f.region !== 'All' && !regionMatches(algo.region, f.region)) return false
  if (!matchesStatus(f.status, algo.status, algo.statusTier)) return false
  if (f.q) {
    // Every word must be in at least one field, so "lattice KEM" joins a family and a function.
    const lexicalMatch = matchesAlgorithmQuery(f.q, [
      algo.name,
      algo.family,
      algo.cryptoFamily,
      algo.fipsStandard,
      ...otherNamesOf(algo.name),
    ])
    if (!lexicalMatch) {
      if (semanticAlgoNameSet && semanticAlgoNameSet.has(algo.name.toLowerCase())) return true
      return false
    }
  }
  return true
}

/** Transition-Guide filter predicate for a given filter state. */
export function passesTransitionFilterState(
  t: AlgorithmTransition,
  f: ExplorerFilterState,
  semanticAlgoNameSet: Set<string> | null,
  successor?: AlgorithmDetail
): boolean {
  if (f.level !== 'All' && successor?.securityLevel !== Number(f.level)) return false
  if (f.gap && !successor?.hasResearchGap) return false
  if (f.cnsa && !passesCnsa20Filter({ name: t.pqc, family: '' })) return false
  if (f.quickView === 'nist-picks' && !isNistPick(t.status)) return false
  if (f.quickView === 'final-nist-standards' && !isFipsValidated(t.status)) return false
  if (f.fn !== 'All') {
    const group = getTransitionFunctionGroup(t.function)
    if (group !== f.fn) return false
  }
  if (f.family !== 'All') {
    const family = getCryptoFamilyFromPQCName(t.pqc)
    if (family !== f.family) return false
  }
  if (f.region !== 'All' && !regionMatches(t.region, f.region)) return false
  if (!matchesStatus(f.status, t.status, t.statusTier)) return false
  if (f.q) {
    const lexicalMatch = matchesAlgorithmQuery(f.q, [
      t.classical,
      t.keySize ?? '',
      t.pqc,
      t.status,
      ...otherNamesOf(t.classical),
      ...otherNamesOf(t.pqc),
      t.function,
      transitionFunctionLabel(t.function),
      getCryptoFamilyFromPQCName(t.pqc),
    ])
    if (!lexicalMatch) {
      // Transition rows aren't in the embeddings index directly; we
      // accept them when the PQC algorithm name appears in the
      // semantic hit set (which IS encoded for the algorithms collection).
      if (semanticAlgoNameSet && semanticAlgoNameSet.has(t.pqc.toLowerCase())) return true
      return false
    }
  }
  return true
}

export interface HighlightWideningPlan {
  /** Highlight names that match no row in the whole dataset. */
  unknown: string[]
  /** Filter state to switch to, or null when every known name is already visible. */
  widenTo: ExplorerFilterState | null
}

/**
 * Decide how far to widen the filters so every highlighted name that exists
 * in the dataset has at least one visible row. Widens the least it can:
 * first only drops the quick view (the usual culprit — the 'nist-picks'
 * default hides FrodoKEM/HQC/RSA/3DES…), then clears every filter.
 */
export function planHighlightWidening<Row>(
  names: string[],
  rows: Row[],
  current: ExplorerFilterState,
  passes: (row: Row, f: ExplorerFilterState) => boolean,
  matches: (row: Row, name: string) => boolean
): HighlightWideningPlan {
  const known = names.filter((n) => rows.some((r) => matches(r, n)))
  const unknown = names.filter((n) => !known.includes(n))
  const allVisible = (f: ExplorerFilterState) =>
    known.every((n) => rows.some((r) => matches(r, n) && passes(r, f)))
  if (known.length === 0 || allVisible(current)) return { unknown, widenTo: null }
  const noQuickView: ExplorerFilterState = { ...current, quickView: 'none' }
  if (current.quickView !== 'none' && allVisible(noQuickView)) {
    return { unknown, widenTo: noQuickView }
  }
  return { unknown, widenTo: WIDE_OPEN_FILTERS }
}

export { ALGORITHM_TAB_SLUGS, tabIdOfParam } from './algorithmTabs'

/** Closing the tray preserves its closed state when at least two transition picks remain. */
function trayCmp(tab: AlgorithmTabId, remaining: number): string | null {
  return tab === 'transition' && remaining >= 2 ? '0' : null
}

/** Determine baseline algorithm name based on the function type of compared algorithms */
function getBaselineName(compareType: 'KEM' | 'Signature' | null): string | null {
  if (compareType === 'KEM') return 'ECDH P-256'
  if (compareType === 'Signature') return 'RSA-2048'
  return null
}

/**
 * Shared "explorer" state for the algorithms page. Owns the URL-synced filter,
 * comparison, tab and data-load state so the standalone /algorithms page and any
 * embedded host can drive the same behaviour. Page chrome (persona reads, hints,
 * the info modal) stays in the consuming component.
 */
export function useAlgorithmExplorer(
  personaDefaults: ReturnType<typeof getAlgorithmDefaults>,
  opts: { urlSync?: boolean; initialParams?: string } = {}
) {
  const { urlSync = true, initialParams = '' } = opts
  // Standalone /algorithms page: urlSync=true → drive the real page URL exactly
  // as before. Embedded in the sim: urlSync=false → filter/compare state lives in
  // LOCAL params so it never corrupts /simulation's URL and needs no nested
  // <Router> (which React forbids). `useSearchParams` is always called (hook
  // rules); its result is simply ignored when embedded.
  const [realParams, realSetParams] = useSearchParams()
  const [localParams, setLocalParams] = useState(() => new URLSearchParams(initialParams))
  const searchParams = urlSync ? realParams : localParams
  const setSearchParams: typeof realSetParams = urlSync
    ? realSetParams
    : (nextInit) =>
        setLocalParams((prev) => {
          const next = new URLSearchParams(
            typeof nextInit === 'function'
              ? (nextInit(prev) as URLSearchParams)
              : (nextInit as URLSearchParams)
          )
          // Keep the same object when unchanged so the searchParams-keyed effects
          // don't re-fire forever (matches real setSearchParams' no-op).
          return next.toString() === prev.toString() ? prev : next
        })
  const comparisonPanelRef = useRef<HTMLDivElement>(null)
  const navigationType = useNavigationType()

  // --- Active tab ---
  // The URL carries the slug of the visible tab label; the older keys still read as the same tab.

  const [activeTab, setActiveTab] = useState<AlgorithmTabId>(() =>
    initialAlgorithmTab(searchParams, personaDefaults.tab)
  )

  useEffect(() => {
    const tabRaw = searchParams.get('tab')
    const tab = tabIdOfParam(tabRaw)
    const implied = tabRaw
      ? undefined
      : IMPLIED_TAB_PARAMS.find(([param]) => searchParams.get(param))?.[1]
    if (tab) {
      setActiveTab((prev) => (prev !== tab ? tab : prev))
    } else if (implied) {
      setActiveTab((prev) => (prev !== implied ? implied : prev))
      // Pin the tab in the URL so closing the resource (which strips its
      // param) keeps the reader on that tab on reload/share.
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('tab', slugOfTab(implied))
          return next
        },
        { replace: true }
      )
    } else if (navigationType === 'POP') {
      // No tab in the address a reader lands on or comes Back to: the tab it opens with. Any other
      // change (closing a record drops its param) keeps the reader where they are.
      setActiveTab(initialAlgorithmTab(searchParams, personaDefaults.tab))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // Reset all filters when arriving from command palette search so the highlighted
  // algorithm is always visible regardless of previously active filter state
  useEffect(() => {
    if (searchParams.get('from_search') !== '1') return
    setFilterCryptoFamily('All')
    setFilterFunction('All')
    setFilterSecurityLevel('All')
    setFilterRegion('All')
    setFilterStatus('All')
    setQuickView('none')
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('from_search')
        next.delete('quickview')
        return next
      },
      { replace: true }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // --- Data loading ---
  const [metadata, setMetadata] = useState<{ filename: string; date: Date | null } | null>(null)
  const [transitionMetadata, setTransitionMetadata] = useState<{
    filename: string
    date: Date | null
  } | null>(null)
  const [algorithmData, setAlgorithmData] = useState<AlgorithmDetail[]>([])
  const [transitionData, setTransitionData] = useState<AlgorithmTransition[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [failedSources, setFailedSources] = useState({ catalogue: false, transitions: false })
  const [loadAttempt, setLoadAttempt] = useState(0)
  function retrySources() {
    setIsLoading(true)
    setLoadAttempt((n) => n + 1)
  }
  useEffect(() => {
    let active = true
    Promise.allSettled([loadPQCAlgorithmsData(), loadAlgorithmsData()]).then(
      ([catalogue, transitions]) => {
        if (!active) return
        if (catalogue.status === 'fulfilled') {
          setMetadata(loadedFileMetadata)
          setAlgorithmData(catalogue.value)
        }
        if (transitions.status === 'fulfilled') {
          setTransitionMetadata(loadedTransitionMetadata)
          setTransitionData(transitions.value)
        }
        setFailedSources({
          catalogue: catalogue.status === 'rejected',
          transitions: transitions.status === 'rejected',
        })
        setIsLoading(false)
      }
    )
    return () => {
      active = false
    }
  }, [loadAttempt])

  // --- Filter state (synced to URL). URL params win; otherwise the persona's
  //     filter preset applies on first paint — except under an explicit
  //     ?quickview=none ("Everything"), which means no preset at all, so the
  //     same link shows the same rows whatever role the reader picked. ---
  const roleFilterDefault = (key: AlgorithmFilterKey): string | undefined =>
    // eslint-disable-next-line security/detect-object-injection -- key is a typed union
    searchParams.get('quickview') === 'none' ? undefined : personaDefaults.filters[key]
  const [filterCryptoFamily, setFilterCryptoFamily] = useState(
    () => searchParams.get('family') || roleFilterDefault('family') || 'All'
  )
  const [filterFunction, setFilterFunction] = useState(
    () => searchParams.get('fn') || roleFilterDefault('fn') || 'All'
  )
  const [filterSecurityLevel, setFilterSecurityLevel] = useState(
    () => searchParams.get('level') || roleFilterDefault('level') || 'All'
  )
  const [filterRegion, setFilterRegion] = useState(() =>
    shownRegion(searchParams.get('region') || roleFilterDefault('region') || 'All')
  )
  const [filterStatus, setFilterStatus] = useState(() => {
    const status = searchParams.get('status') || roleFilterDefault('status') || 'All'
    return status === 'Certified' ? 'published-standard' : status
  })
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '')

  // Detailed-tab view mode: Browse (unified table) ↔ Compare (transposed
  // side-by-side matrix). Synced to ?mode=compare; absent means browse.
  const [detailMode, setDetailMode] = useState<'browse' | 'compare'>(() =>
    searchParams.get('mode') === 'compare' ? 'compare' : 'browse'
  )

  useEffect(() => {
    const mode = searchParams.get('mode')
    setDetailMode(mode === 'compare' ? 'compare' : 'browse')
  }, [searchParams])

  // CNSA 2.0 lens — additive. When off (default) the page behaves exactly as
  // before; when on, a lens panel renders and the detailed/transition lists
  // narrow to the CNSA 2.0 suite. Synced to the URL via ?cnsa=1.
  const [cnsaLens, setCnsaLens] = useState(() => searchParams.get('cnsa') === '1')

  // Research-gap filter — additive, same pattern as cnsaLens. Narrows to
  // algorithms with at least one 'Research needed' field. Synced to ?gap=1.
  const [researchGapOnly, setResearchGapOnly] = useState(() => searchParams.get('gap') === '1')

  // QuickView preset — 'nist-picks' / 'fips-validated'. Independent of the
  // Family/Function/Status dropdowns (not reverse-derived from them, which is
  // what let these two presets silently drift out of sync with their own
  // labels — see isFipsValidated()/isNistPick() below). Synced to ?quickview=.
  // Defaults to 'none' (every algorithm shows; owner decision 63: "default shows everything").
  // NIST picks and Final NIST standards are quick views in the left facet column, and a link can
  // carry ?quickview=nist-picks or ?quickview=final-nist-standards.
  const [quickView, setQuickView] = useState<QuickViewId>(() => {
    const qv = searchParams.get('quickview')
    if (qv === 'fips-validated') return 'final-nist-standards'
    return qv === 'nist-picks' || qv === 'final-nist-standards' ? qv : 'none'
  })

  // Follow ?cnsa / ?gap / ?quickview when the URL changes under a mounted
  // page (a second link while already on /algorithms), the same way ?mode
  // re-syncs above. Each handler writes exactly the value it sets, so the
  // user's own clicks are a no-op here. ?quickview only syncs when PRESENT:
  // an absent value means "default" on arrival, but ?from_search clears it
  // while setting 'none', so following its absence would undo that reset.
  const cnsaParam = searchParams.get('cnsa')
  const gapParam = searchParams.get('gap')
  const quickviewParam = searchParams.get('quickview')
  useEffect(() => {
    setCnsaLens(cnsaParam === '1')
    setResearchGapOnly(gapParam === '1')
    if (
      quickviewParam === 'nist-picks' ||
      quickviewParam === 'final-nist-standards' ||
      quickviewParam === 'fips-validated' ||
      quickviewParam === 'none'
    ) {
      setQuickView(quickviewParam === 'fips-validated' ? 'final-nist-standards' : quickviewParam)
    }
  }, [cnsaParam, gapParam, quickviewParam])

  // --- Comparison state (synced to URL) ---
  const [compareKeys, setCompareKeys] = useState<string[]>(() => {
    return compareKeysOf(searchParams.get('compare'))
  })
  const compareKeysRef = useRef(compareKeys)
  compareKeysRef.current = compareKeys
  // Transition-tab comparison panel, mirrored to ?cmp (1 = open, 0 = closed)
  // so the address bar, reloads and shares reproduce it. A link landing on
  // the Transition tab with ≥2 algorithms in ?compare and no ?cmp opens it
  // (links shared before ?cmp existed carried only the tray, which showed
  // the recipient nothing); an explicit cmp=0 keeps it closed.
  const [showComparison, setShowComparisonState] = useState(
    () =>
      activeTab === 'transition' &&
      searchParams.get('cmp') !== '0' &&
      compareKeysOf(searchParams.get('compare')).length >= 2
  )

  // Follow ?compare / ?cmp on same-page navigation (see the cnsa/gap sync
  // above). Tray clicks write the exact joined list they set, so they are a
  // no-op here. cmp=1 opens the panel (≥2 algorithms), cmp=0 closes it, and
  // an absent cmp leaves whatever the reader has open alone.
  const compareParam = searchParams.get('compare')
  const cmpParam = searchParams.get('cmp')
  useEffect(() => {
    const keys = compareKeysOf(compareParam)
    setCompareKeys((prev) => (prev.join(',') === keys.join(',') ? prev : keys))
    if (cmpParam === '1' && keys.length >= 2) setShowComparisonState(true)
    else if (cmpParam === '0') setShowComparisonState(false)
  }, [compareParam, cmpParam])

  // Determine the locked type from the first compared algorithm
  const compareType = useMemo<'KEM' | 'Signature' | null>(() => {
    if (compareKeys.length === 0) return null
    const firstAlgo = algorithmData.find((a) => a.name === compareKeys[0])
    if (!firstAlgo) return null
    return getFunctionGroup(firstAlgo) as 'KEM' | 'Signature' | null
  }, [compareKeys, algorithmData])

  const baselineName = useMemo(() => {
    // When the user has explicitly selected classical algorithms (via transition rows),
    // suppress the auto-baseline — they're already comparing classical vs PQC directly.
    const hasClassical = compareKeys.some((k) => {
      const a = algorithmData.find((d) => d.name === k)
      return a ? isClassical(a) : false
    })
    if (hasClassical) return null
    return getBaselineName(compareType)
  }, [compareType, compareKeys, algorithmData])

  const baselineAlgo = useMemo(
    () => (baselineName ? (algorithmData.find((a) => a.name === baselineName) ?? null) : null),
    [baselineName, algorithmData]
  )

  const comparisonAlgos = useMemo(
    () =>
      compareKeys
        .map((k) => algorithmData.find((a) => a.name === k))
        .filter(Boolean) as AlgorithmDetail[],
    [compareKeys, algorithmData]
  )

  // Set of compared names for quick lookup
  const compareSet = useMemo(() => new Set(compareKeys), [compareKeys])

  // --- URL sync ---
  // Read through a ref so updateSearchParams keeps a stable identity.
  const activeTabRef = useRef(activeTab)
  activeTabRef.current = activeTab
  // The first tab (the Transition Guide) has no key in the address when it is the tab a reader
  // lands on: a link without ?tab opens it, so writing the key would only repeat that. A reader
  // whose own landing tab is another one keeps the key, or the link would open theirs instead.
  const landingTabRef = useRef(personaDefaults.tab)
  landingTabRef.current = personaDefaults.tab

  const updateSearchParams = useCallback(
    (
      updates: Record<string, string | null>,
      opts: { push?: boolean; keepAll?: readonly string[] } = {}
    ) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(updates)) {
            if (value === 'All' && opts.keepAll?.includes(key)) {
              next.set(key, value)
            } else if (value === null || value === '' || value === 'All') {
              next.delete(key)
            } else {
              next.set(key, value)
            }
          }
          const keyless =
            activeTabRef.current === 'transition' && landingTabRef.current === 'transition'
          if (!next.has('tab') && !keyless && TAB_PINNING_PARAMS.some((k) => next.has(k))) {
            next.set('tab', slugOfTab(activeTabRef.current))
          }
          return next
        },
        { replace: !opts.push }
      )
    },
    [setSearchParams]
  )

  // Normalize legacy links once mounted, so copied URLs no longer perpetuate
  // terminology that confuses algorithm standards with module validation.
  useEffect(() => {
    const updates: Record<string, string | null> = {}
    if (quickviewParam === 'fips-validated') updates.quickview = 'final-nist-standards'
    if (searchParams.get('status') === 'Certified') updates.status = 'published-standard'
    if (Object.keys(updates).length > 0) updateSearchParams(updates)
  }, [quickviewParam, searchParams, updateSearchParams])

  const arrivalCmpDone = useRef(false)
  // Every open/close goes through here so ?cmp stays in step (replace).
  // Closing writes cmp=0 rather than deleting it: with ≥2 in ?compare an
  // absent cmp would reopen the panel on reload.
  const setShowComparison = useCallback(
    (open: boolean) => {
      arrivalCmpDone.current = true
      setShowComparisonState(open)
      updateSearchParams({ cmp: open ? '1' : '0' })
    },
    [updateSearchParams]
  )

  // Arrival that opened the panel: pin ?cmp=1 and bring the panel into view
  // once the compared algorithms have loaded and it has rendered.
  useEffect(() => {
    if (arrivalCmpDone.current || !showComparison || comparisonAlgos.length < 2) return
    arrivalCmpDone.current = true
    if (searchParams.get('cmp') !== '1') updateSearchParams({ cmp: '1' })
    setTimeout(() => {
      comparisonPanelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    }, 100)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showComparison, comparisonAlgos.length])

  const handleDetailModeChange = useCallback(
    (mode: 'browse' | 'compare') => {
      setDetailMode(mode)
      updateSearchParams({ mode: mode === 'compare' ? 'compare' : null })
    },
    [updateSearchParams]
  )

  const handleToggleCnsaLens = useCallback(() => {
    setCnsaLens(!cnsaLens)
    updateSearchParams({ cnsa: cnsaLens ? null : '1' })
  }, [cnsaLens, updateSearchParams])

  const handleToggleResearchGapOnly = useCallback(() => {
    setResearchGapOnly(!researchGapOnly)
    updateSearchParams({ gap: researchGapOnly ? null : '1' })
  }, [researchGapOnly, updateSearchParams])

  // Clearing a filter the reader's role presets writes an explicit "All", so
  // a reload or shared link does not bring the role default back.
  const keepAllFor = useCallback(
    (key: AlgorithmFilterKey): readonly string[] => {
      // eslint-disable-next-line security/detect-object-injection -- key is a typed union
      const def = personaDefaults.filters[key]
      return def && def !== 'All' ? [key] : []
    },
    [personaDefaults]
  )

  const handleCryptoFamilyChange = useCallback(
    (id: string) => {
      setFilterCryptoFamily(id)
      updateSearchParams({ family: id }, { keepAll: keepAllFor('family') })
    },
    [updateSearchParams, keepAllFor]
  )

  const handleFunctionChange = useCallback(
    (id: string) => {
      setFilterFunction(id)
      updateSearchParams({ fn: id }, { keepAll: keepAllFor('fn') })
    },
    [updateSearchParams, keepAllFor]
  )

  const handleSecurityLevelChange = useCallback(
    (id: string) => {
      setFilterSecurityLevel(id)
      updateSearchParams({ level: id }, { keepAll: keepAllFor('level') })
    },
    [updateSearchParams, keepAllFor]
  )

  const handleRegionChange = useCallback(
    (id: string) => {
      setFilterRegion(id)
      updateSearchParams({ region: id }, { keepAll: keepAllFor('region') })
    },
    [updateSearchParams, keepAllFor]
  )

  const handleStatusChange = useCallback(
    (id: string) => {
      setFilterStatus(id)
      updateSearchParams({ status: id }, { keepAll: keepAllFor('status') })
    },
    [updateSearchParams, keepAllFor]
  )

  const handleSearchChange = useCallback(
    (q: string) => {
      setSearchQuery(q)
      updateSearchParams({ q: q || null })
    },
    [updateSearchParams]
  )

  const handleTabChange = useCallback(
    (t: string) => {
      const tab = t as AlgorithmTabId
      setActiveTab(tab)
      activeTabRef.current = tab
      // Persist tabs that differ from the persona default; clear the param
      // when the user returns to their default so the URL stays clean —
      // unless any other Algorithms state param is set, which always pins
      // the tab (a recipient's persona default may differ).
      const pinned = TAB_PINNING_PARAMS.some((k) => searchParams.has(k))
      const keyless = tab === 'transition' && personaDefaults.tab === 'transition'
      // A tab is a view of its own: Back returns to the one before it.
      updateSearchParams(
        { tab: !keyless && (tab !== personaDefaults.tab || pinned) ? slugOfTab(tab) : null },
        { push: tab !== activeTab }
      )
    },
    [updateSearchParams, personaDefaults.tab, searchParams, activeTab]
  )

  const applyFilterState = useCallback((f: ExplorerFilterState) => {
    setQuickView(f.quickView)
    setFilterCryptoFamily(f.family)
    setFilterFunction(f.fn)
    setFilterSecurityLevel(f.level)
    setFilterRegion(f.region)
    setFilterStatus(f.status)
    setCnsaLens(f.cnsa)
    setResearchGapOnly(f.gap)
    setSearchQuery(f.q)
  }, [])

  // Back or Forward: the filters of the entry the reader returns to, as its address has them.
  const arrived = useRef(false)
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true
      return
    }
    if (!urlSync || navigationType !== 'POP') return
    const value = (key: AlgorithmFilterKey) =>
      searchParams.get(key) || roleFilterDefault(key) || 'All'
    const status = value('status')
    const qv = searchParams.get('quickview')
    applyFilterState({
      quickView: qv === 'nist-picks' || qv === 'final-nist-standards' ? qv : 'none',
      family: value('family'),
      fn: value('fn'),
      level: value('level'),
      region: shownRegion(value('region')),
      status: status === 'Certified' ? 'published-standard' : status,
      cnsa: searchParams.get('cnsa') === '1',
      gap: searchParams.get('gap') === '1',
      q: searchParams.get('q') ?? '',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per address the reader returns to
  }, [searchParams, navigationType])

  const handleClearAllFilters = useCallback(() => {
    applyFilterState(WIDE_OPEN_FILTERS)
    // Only a role that presets a filter needs the address to say "no preset".
    const rolePresets = Object.values(personaDefaults.filters).some((v) => v && v !== 'All')
    updateSearchParams({
      quickview: rolePresets ? 'none' : null,
      family: null,
      fn: null,
      level: null,
      region: null,
      status: null,
      cnsa: null,
      gap: null,
      q: null,
    })
  }, [applyFilterState, updateSearchParams, personaDefaults])

  // QuickView preset → multi-field filter writes (P1.2). NIST picks pins
  // status=Certified + family=Lattice (the standardized FIPS 203/204/205
  // family); FIPS-validated narrows to status=Certified across all families;
  // Everything resets all filters back to "All".
  const handleQuickView = useCallback(
    (preset: 'nist-picks' | 'final-nist-standards' | 'everything') => {
      // Family/Function/Status are cleared for either real preset — they'd
      // otherwise combine with the new quickView gate in ways the button
      // never promised (e.g. a leftover Region/Status pick silently hiding
      // FIPS-validated rows). Region and Level are left alone; combining
      // e.g. "NIST picks" with a Level filter is a legitimate refinement.
      if (preset === 'nist-picks' || preset === 'final-nist-standards') {
        setQuickView(preset)
        setFilterCryptoFamily('All')
        setFilterFunction('All')
        setFilterStatus('All')
        updateSearchParams({
          quickview: preset,
          family: null,
          fn: null,
          status: null,
        })
      } else {
        handleClearAllFilters()
      }
    },
    [handleClearAllFilters, updateSearchParams]
  )

  // One quick view off again (its pill in the facet column was toggled): only the quick view goes,
  // the other filters stay.
  const handleQuickViewOff = useCallback(() => {
    setQuickView('none')
    updateSearchParams({ quickview: null })
  }, [updateSearchParams])

  // --- Comparison handlers ---
  // The address is written beside the state, never inside a state updater (React runs those while
  // it renders).
  const applyCompareKeys = useCallback(
    (next: string[]) => {
      compareKeysRef.current = next
      setCompareKeys(next)
      updateSearchParams({
        compare: next.length > 0 ? next.join(',') : null,
        cmp: trayCmp(activeTabRef.current, next.length),
      })
      setShowComparisonState(false)
    },
    [updateSearchParams]
  )

  const handleToggleCompare = useCallback(
    (algoName: string) => {
      const prev = compareKeysRef.current
      if (prev.includes(algoName)) applyCompareKeys(prev.filter((k) => k !== algoName))
      else if (prev.length < MAX_COMPARE) applyCompareKeys([...prev, algoName])
    },
    [applyCompareKeys]
  )

  /** What ticking a Transition Guide row adds: its successor, and its classical algorithm once. */
  const compareAdditions = useCallback(
    (t: AlgorithmTransition): string[] => {
      const classicalName = resolveClassicalAlgoName(t.classical, t.keySize, algorithmData)
      return [pqcNameOf(t), ...(classicalName ? [classicalName] : [])].filter(
        (name) => !compareKeys.includes(name)
      )
    },
    [algorithmData, compareKeys]
  )
  /** Whether a Transition Guide row still fits in the comparison. */
  const canCompareTransition = useCallback(
    (t: AlgorithmTransition) => compareKeys.length + compareAdditions(t).length <= MAX_COMPARE,
    [compareAdditions, compareKeys]
  )

  // Transition-tab variant: a tick adds the successor and its classical counterpart, so the
  // comparison shows both sides. Paths that share a classical algorithm share its one column, which
  // leaves with the last of them.
  const handleToggleTransitionRow = useCallback(
    (t: AlgorithmTransition) => {
      const pqcName = pqcNameOf(t)
      const prev = compareKeysRef.current
      if (!prev.includes(pqcName)) {
        const additions = compareAdditions(t)
        if (prev.length + additions.length <= MAX_COMPARE) applyCompareKeys([...prev, ...additions])
        return
      }
      const classicalName = resolveClassicalAlgoName(t.classical, t.keySize, algorithmData)
      const rest = prev.filter((k) => k !== pqcName)
      const stillNeeded = transitionData.some(
        (other) =>
          rest.includes(pqcNameOf(other)) &&
          resolveClassicalAlgoName(other.classical, other.keySize, algorithmData) === classicalName
      )
      applyCompareKeys(stillNeeded ? rest : rest.filter((k) => k !== classicalName))
    },
    [algorithmData, transitionData, compareAdditions, applyCompareKeys]
  )

  const handleClearCompare = useCallback(() => {
    setCompareKeys([])
    setShowComparisonState(false)
    updateSearchParams({ compare: null, cmp: null })
  }, [updateSearchParams])

  const handleOpenComparison = useCallback(() => {
    setShowComparison(true)
    setTimeout(() => {
      comparisonPanelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    }, 100)
  }, [setShowComparison])

  const matchesStatusFilter = useCallback(
    (status: string, tier: AlgorithmStatusTier) => matchesStatus(filterStatus, status, tier),
    [filterStatus]
  )

  // Phase 3 — semantic supplement. Queries like "what replaces my ECC?"
  // surface ECDH/ECDSA transitions and PQC replacements without the
  // user needing to know the term "elliptic-curve".
  const semantic = useSemanticSearch('algorithms', searchQuery, { limit: 30 })
  const semanticAlgoNameSet = useMemo(
    () =>
      semantic.mode === 'semantic' && !isExactQuery(searchQuery)
        ? new Set(semantic.hits.map((h) => h.id.toLowerCase()))
        : null,
    [semantic.mode, semantic.hits, searchQuery]
  )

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

  // Algorithm filter predicate, parameterised on whether the security-level
  // filter participates. `availableLevels` reuses this with the level filter
  // OFF so picking a level never narrows the set of levels you can switch to.
  const passesAlgoFilters = useCallback(
    (algo: AlgorithmDetail, opts: { applyLevel: boolean } = { applyLevel: true }) =>
      passesAlgoFilterState(algo, filterState, semanticAlgoNameSet, opts.applyLevel),
    [filterState, semanticAlgoNameSet]
  )

  // --- Filtered data (Detailed Comparison) ---
  const filteredAlgorithms = useMemo(
    () => algorithmData.filter((algo) => passesAlgoFilters(algo)),
    [algorithmData, passesAlgoFilters]
  )

  // --- Filtered data (Transition Guide) ---
  const successorByName = useMemo(
    () => new Map(algorithmData.map((a) => [a.name.toLowerCase(), a])),
    [algorithmData]
  )
  const matchesTransition = useCallback(
    (t: AlgorithmTransition, f: ExplorerFilterState) =>
      passesTransitionFilterState(
        t,
        f,
        semanticAlgoNameSet,
        successorByName.get(t.pqc.split(/\s*\(/)[0].trim().toLowerCase())
      ),
    [semanticAlgoNameSet, successorByName]
  )
  const filteredTransitions = useMemo(
    () => transitionData.filter((t) => matchesTransition(t, filterState)),
    [transitionData, filterState, matchesTransition]
  )

  // --- ?highlight deep links ---
  // A highlighted row hidden by the default 'nist-picks' quick view (or by
  // saved/persona filters) used to leave the reader on a table without it.
  // Now: widen just enough to show it, say so with an Undo, and say so when
  // the name matches no row at all. Runs once per (tab, highlight) pair so
  // Undo — which hides the row again — doesn't immediately re-widen.
  const [highlightNotice, setHighlightNotice] = useState<{
    widened: {
      message: string
      prev: ExplorerFilterState
      prevParams: Record<string, string | null>
    } | null
    notFound: string | null
  } | null>(null)
  const handledHighlightKeyRef = useRef<string | null>(null)
  const highlightRaw = searchParams.get('highlight')

  useEffect(() => {
    if (isLoading) return
    if (activeTab !== 'detailed' && activeTab !== 'transition') return
    const names = parseHighlight(highlightRaw)
    if (names.length === 0) return
    const key = `${activeTab}|${highlightRaw}`
    if (handledHighlightKeyRef.current === key) return
    handledHighlightKeyRef.current = key

    const plan =
      activeTab === 'detailed'
        ? planHighlightWidening(
            names,
            algorithmData,
            filterState,
            (r, f) => passesAlgoFilterState(r, f, semanticAlgoNameSet),
            (r, n) => algoMatchesHighlight(r.name, n)
          )
        : planHighlightWidening(
            names,
            transitionData,
            filterState,
            matchesTransition,
            transitionMatchesHighlight
          )

    const known = names.filter((n) => !plan.unknown.includes(n))
    const notFound =
      plan.unknown.length > 0
        ? `No algorithm on this tab matches ${plan.unknown.map((n) => `"${n}"`).join(', ')} — it may have been renamed or retired.`
        : null
    let widened: NonNullable<typeof highlightNotice>['widened'] = null
    if (plan.widenTo) {
      const onlyQuickView =
        plan.widenTo.quickView === 'none' &&
        JSON.stringify({ ...filterState, quickView: 'none' }) === JSON.stringify(plan.widenTo)
      const label = known.join(', ')
      widened = {
        message: onlyQuickView
          ? `Switched the quick view to "Everything" so the linked ${label} is visible.`
          : `Filters were cleared so the linked ${label} is visible.`,
        prev: filterState,
        prevParams: Object.fromEntries(
          ['quickview', 'family', 'fn', 'level', 'region', 'status', 'cnsa', 'gap', 'q'].map(
            (k) => [k, searchParams.get(k)]
          )
        ),
      }
      applyFilterState(plan.widenTo)
      updateSearchParams({
        quickview: 'none',
        family: plan.widenTo.family,
        fn: plan.widenTo.fn,
        level: plan.widenTo.level,
        region: plan.widenTo.region,
        status: plan.widenTo.status,
        cnsa: plan.widenTo.cnsa ? '1' : null,
        gap: plan.widenTo.gap ? '1' : null,
        q: plan.widenTo.q || null,
      })
    }
    setHighlightNotice(widened || notFound ? { widened, notFound } : null)
    // Only the (tab, highlight) pair triggers this; filter state is read, not tracked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, activeTab, highlightRaw, algorithmData, transitionData])

  const undoHighlightWidening = useCallback(() => {
    const widened = highlightNotice?.widened
    if (!widened) return
    applyFilterState(widened.prev)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(widened.prevParams)) {
          if (v === null) next.delete(k)
          else next.set(k, v)
        }
        return next
      },
      { replace: true }
    )
    setHighlightNotice((n) => (n?.notFound ? { widened: null, notFound: n.notFound } : null))
  }, [highlightNotice, applyFilterState, setSearchParams])

  const dismissHighlightNotice = useCallback(() => setHighlightNotice(null), [])

  // Widen the filters so a single linked row (?algo / ?transition) is
  // visible, with the same Undo notice ?highlight uses (keeps any not-found).
  const widenForLinkedRow = (widenTo: ExplorerFilterState, label: string) => {
    const onlyQuickView =
      JSON.stringify({ ...filterState, quickView: 'none' }) === JSON.stringify(widenTo)
    setHighlightNotice((n) => ({
      notFound: n?.notFound ?? null,
      widened: {
        message: onlyQuickView
          ? `Switched the quick view to "Everything" so the linked ${label} is visible.`
          : `Filters were cleared so the linked ${label} is visible.`,
        prev: filterState,
        prevParams: Object.fromEntries(
          ['quickview', 'family', 'fn', 'level', 'region', 'status', 'cnsa', 'gap', 'q'].map(
            (k) => [k, searchParams.get(k)]
          )
        ),
      },
    }))
    applyFilterState(widenTo)
    updateSearchParams({
      quickview: 'none',
      family: widenTo.family,
      fn: widenTo.fn,
      level: widenTo.level,
      region: widenTo.region,
      status: widenTo.status,
      cnsa: widenTo.cnsa ? '1' : null,
      gap: widenTo.gap ? '1' : null,
      q: widenTo.q || null,
    })
  }

  // --- ?algo=<algorithm_id> detail drawer ---
  // Accepts the stable id or (for links minted before the id column) an
  // exact, case-insensitive algorithm name. Opening pushes a history entry
  // (Back closes the drawer); closing strips the param in place.
  const algoParam = searchParams.get('algo')
  const selectedAlgo = useMemo(
    () => findAlgorithmByRef(algorithmData, algoParam) ?? null,
    [algorithmData, algoParam]
  )
  const algoNotFound = !isLoading && !!algoParam && !selectedAlgo ? algoParam : null

  const openAlgorithm = useCallback(
    (algo: AlgorithmDetail) => updateSearchParams({ algo: algo.id }, { push: true }),
    [updateSearchParams]
  )
  const closeAlgorithm = useCallback(() => updateSearchParams({ algo: null }), [updateSearchParams])

  // The linked algorithm hidden by the quick view / filters on Detailed:
  // widen exactly like ?highlight does (same plan, same Undo notice), once
  // per (tab, algo) pair so Undo doesn't immediately re-widen.
  const handledAlgoKeyRef = useRef<string | null>(null)
  useEffect(() => {
    if (!selectedAlgo || activeTab !== 'detailed') return
    const key = `${activeTab}|${selectedAlgo.id}`
    if (handledAlgoKeyRef.current === key) return
    handledAlgoKeyRef.current = key
    const plan = planHighlightWidening(
      [selectedAlgo.name],
      algorithmData,
      filterState,
      (r, f) => passesAlgoFilterState(r, f, semanticAlgoNameSet),
      (r, n) => r.name === n
    )
    if (plan.widenTo) widenForLinkedRow(plan.widenTo, selectedAlgo.name)
    // Only the (tab, algo) pair triggers this; filter state is read, not tracked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAlgo, activeTab, algorithmData])

  // --- ?transition=<row slug> (one Transition Guide row) ---
  // The slug is derived from function|classical|pqc (transitionRowSlug) — no
  // ID column exists. Opens the Transition tab (IMPLIED_TAB_PARAMS), widens
  // the filters like ?algo when the row is hidden, and the page highlights +
  // scrolls to it. An unknown slug gets the not-found notice; dismissing it
  // strips the param in place.
  const transitionParam = searchParams.get('transition')
  const selectedTransitionRows = useMemo(
    () => findTransitionRows(transitionData, transitionParam),
    [transitionData, transitionParam]
  )
  const selectedTransition = selectedTransitionRows[0] ?? null
  const selectedTransitionId = selectedTransition ? transitionRowId(selectedTransition) : null
  const transitionNotFound =
    !isLoading && !!transitionParam && !selectedTransition ? transitionParam : null
  const closeTransition = useCallback(
    () => updateSearchParams({ transition: null }),
    [updateSearchParams]
  )

  const handledTransitionKeyRef = useRef<string | null>(null)
  useEffect(() => {
    if (!selectedTransition || !selectedTransitionId || activeTab !== 'transition') return
    const key = `${activeTab}|${selectedTransitionId}`
    if (handledTransitionKeyRef.current === key) return
    handledTransitionKeyRef.current = key
    const plan = planHighlightWidening(
      [selectedTransitionId],
      transitionData,
      filterState,
      matchesTransition,
      (r, id) => transitionRowId(r) === id
    )
    if (plan.widenTo) {
      widenForLinkedRow(
        plan.widenTo,
        `${selectedTransition.classical} → ${selectedTransition.pqc} row`
      )
    }
    // Only the (tab, row) pair triggers this; filter state is read, not tracked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTransitionId, activeTab, transitionData])

  // --- Available security levels ---
  // Derived from the dataset filtered by everything EXCEPT the active level
  // filter, so selecting a level never hides the other levels you could switch
  // to (previously this fed off the already-level-filtered list — a trap).
  const availableLevels = useMemo(() => {
    const levels = new Set(
      algorithmData
        .filter((a) => passesAlgoFilters(a, { applyLevel: false }))
        .map((a) => a.securityLevel)
        .filter((l): l is number => l !== null)
    )
    return Array.from(levels).sort()
  }, [algorithmData, passesAlgoFilters])

  // --- Role default filters in force ---
  // A filter whose value came from the reader's role preset (not from the
  // URL or a click). Shown as a chip and recorded in the export, so rows a
  // role hides are never hidden silently.
  const roleDefaultFilters = useMemo(() => {
    const current: Record<AlgorithmFilterKey, string> = {
      family: filterCryptoFamily,
      fn: filterFunction,
      level: filterSecurityLevel,
      region: filterRegion,
      status: filterStatus,
    }
    return (Object.keys(current) as AlgorithmFilterKey[]).flatMap((key) => {
      // eslint-disable-next-line security/detect-object-injection -- key is a typed union
      const def = personaDefaults.filters[key]
      // eslint-disable-next-line security/detect-object-injection -- key is a typed union
      const value = current[key]
      if (!def || def === 'All' || searchParams.has(key) || value !== def) return []
      return [{ key, value, label: filterValueLabel(key, value) }]
    })
  }, [
    personaDefaults,
    searchParams,
    filterCryptoFamily,
    filterFunction,
    filterSecurityLevel,
    filterRegion,
    filterStatus,
  ])

  // --- CSV export ---
  // The Transition Guide exports the transition rows it shows, with their own
  // columns; every other tab exports the algorithm catalogue rows, and says so.
  const handleExportCsv = useCallback(() => {
    const isTransition = activeTab === 'transition'
    const meta = isTransition ? transitionMetadata : metadata
    const snapshotDate = formatSnapshotDate(meta?.date) ?? 'date not recorded'
    const filterLine = [
      `quick view=${quickView}`,
      `family=${filterValueLabel('family', filterCryptoFamily)}`,
      `function=${filterValueLabel('fn', filterFunction)}`,
      `level=${filterSecurityLevel}`,
      `region=${filterValueLabel('region', filterRegion)}`,
      `maturity=${filterValueLabel('status', filterStatus)}`,
      `CNSA lens=${cnsaLens ? 'on' : 'off'}`,
      `research gaps=${researchGapOnly ? 'only' : 'all'}`,
      `search=${searchQuery ? `"${searchQuery}"` : 'none'}`,
    ].join('; ')
    const roleLine =
      roleDefaultFilters.length > 0
        ? `Role default filter applied (not chosen on the page): ${roleDefaultFilters
            .map((r) => `${FILTER_KEY_NAMES[r.key]}=${r.label}`)
            .join('; ')}. Choose "Everything" to remove it.`
        : 'Role default filter applied: none.'
    const preamble = [
      csvPreambleLine(
        isTransition
          ? 'Educational transition guide export — candidate replacement paths for learning, not an approved-algorithm list, product validation, compliance determination, or deployment recommendation.'
          : 'Educational algorithm catalog export — not an approved-algorithm list, product validation, compliance determination, or deployment recommendation.'
      ),
      csvPreambleLine(
        isTransition
          ? `Scope: ${filteredTransitions.length} of ${transitionData.length} transition guide rows visible under the active filters.`
          : `Scope: ${filteredAlgorithms.length} of ${algorithmData.length} algorithm catalog rows visible under the active filters.`
      ),
      csvPreambleLine(
        `Source snapshot: ${meta?.filename ?? 'not recorded'}; snapshot date: ${snapshotDate}.`
      ),
      csvPreambleLine(
        'The snapshot date is not a row-level verification date. Row reviewer, verification method, source locator, and next-review date are not recorded in the current source catalog.'
      ),
      csvPreambleLine(`Filters: ${filterLine}.`),
      csvPreambleLine(roleLine),
      ...(isTransition
        ? []
        : [
            csvPreambleLine(
              'Legacy catalog speed estimates are omitted because their platforms and measurement methods are not comparable.'
            ),
          ]),
    ]
    const body = isTransition
      ? generateCsv(filteredTransitions, TRANSITION_CSV_COLUMNS)
      : generateCsv(filteredAlgorithms, ALGORITHM_CSV_COLUMNS)
    downloadCsv(
      [...preamble, body].join('\n'),
      csvFilename(isTransition ? 'pqc-transition-guide' : 'pqc-algorithms')
    )
  }, [
    activeTab,
    filteredAlgorithms,
    filteredTransitions,
    algorithmData.length,
    transitionData.length,
    metadata,
    transitionMetadata,
    quickView,
    filterCryptoFamily,
    filterFunction,
    filterSecurityLevel,
    filterRegion,
    filterStatus,
    cnsaLens,
    researchGapOnly,
    searchQuery,
    roleDefaultFilters,
  ])

  // Total counts for filter bar
  const totalAlgoCount = activeTab === 'transition' ? transitionData.length : algorithmData.length
  const filteredCount =
    activeTab === 'transition' ? filteredTransitions.length : filteredAlgorithms.length

  return {
    // data load
    metadata,
    transitionMetadata,
    algorithmData,
    transitionData,
    isLoading,
    failedSources,
    retrySources,
    // filter state
    filterCryptoFamily,
    filterFunction,
    filterSecurityLevel,
    filterRegion,
    filterStatus,
    searchQuery,
    cnsaLens,
    researchGapOnly,
    quickView,
    detailMode,
    // url sync
    searchParams,
    setSearchParams,
    updateSearchParams,
    // handlers
    handleCryptoFamilyChange,
    handleFunctionChange,
    handleSecurityLevelChange,
    handleRegionChange,
    handleStatusChange,
    handleSearchChange,
    handleTabChange,
    handleQuickView,
    handleQuickViewOff,
    handleClearAllFilters,
    handleToggleCnsaLens,
    handleToggleResearchGapOnly,
    handleDetailModeChange,
    handleToggleCompare,
    handleToggleTransitionRow,
    canCompareTransition,
    handleClearCompare,
    handleOpenComparison,
    handleExportCsv,
    // compare state + derived
    compareKeys,
    showComparison,
    setShowComparison,
    compareType,
    baselineName,
    baselineAlgo,
    comparisonAlgos,
    compareSet,
    comparisonPanelRef,
    // helpers / semantic
    matchesStatusFilter,
    semantic,
    semanticAlgoNameSet,
    // filtered data
    filteredAlgorithms,
    filteredTransitions,
    matchesTransition,
    availableLevels,
    // ?highlight deep-link notice (widened filters / unknown name)
    highlightNotice,
    undoHighlightWidening,
    dismissHighlightNotice,
    // ?algo detail drawer
    algoParam,
    selectedAlgo,
    algoNotFound,
    openAlgorithm,
    closeAlgorithm,
    // ?transition row link
    selectedTransitionId,
    transitionNotFound,
    closeTransition,
    // tab
    activeTab,
    setActiveTab,
    // counts
    totalAlgoCount,
    filteredCount,
    // role preset filters in force (not in the URL, not clicked)
    roleDefaultFilters,
  }
}

// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useLayoutEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router'
import FocusLock from 'react-focus-lock'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { Search, Clock, X, ArrowRight, CornerDownLeft, ChevronUp, ChevronDown } from 'lucide-react'
import { FacetPill, RoleButton, TagChip } from '@/components/grammar'
import { cn } from '@/lib/utils'
import type { SearchResult } from '@/services/search/SearchIndex'
import type { PaletteHiddenHit } from '@/services/search/UnifiedSearchService'
import { chunkToRoute, ADVANCED_SOURCES, PALETTE_ENSURE_SOURCES } from '@/data/searchRoutes'
import { useSearchHistoryStore } from '@/store/useSearchHistoryStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { formatSearchSnippet, normalizeSearchKey } from '@/utils/searchRanking'
import { buildNav, capGroups, groupResults, hiddenHintText, summarizeHidden } from './paletteGroups'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * The search stack is loaded on demand, NOT statically.
 *
 * CommandPalette is rendered by MainLayout, so it is mounted on every page. A
 * static import of SearchIndex therefore put the whole search + trust-score data
 * layer into the global chrome's import graph:
 *
 *   MainLayout → CommandPalette → SearchIndex → UnifiedSearchService
 *              → data/trustScore → trustScoreData.ts (6.0 MB)
 *              → timelineEnrichmentData.ts (15.0 MB)
 *
 * Both data modules inline src/data/doc-enrichments/*.md as raw string literals
 * via eager import.meta.glob, so that edge cost every visitor ~21 MB of JS before
 * anything could be rendered. Worse, scripts/prerender.ts snapshots the live DOM
 * (`page.content()`), which baked the runtime-injected `<link rel="modulepreload">`
 * for those chunks into the shipped index.html — so every browser was told to
 * preload all 21 MB whether or not the visitor ever opened search.
 *
 * Loading on open keeps that cost with the feature that needs it. Both call sites
 * were already promise-based, so nothing about the search behaviour changes.
 */
type SearchModule = typeof import('@/services/search/SearchIndex')
type InstantSearchModule = typeof import('@/services/search/instantSearch')
const SEARCH_LOAD_TIMEOUT_MS = 8_000
let searchModulePromise: Promise<SearchModule> | null = null
let instantSearchModulePromise: Promise<InstantSearchModule> | null = null
let sharedPrewarmPromise: Promise<unknown> | null = null

const loadSearchModule = (): Promise<SearchModule> => {
  if (!searchModulePromise) {
    searchModulePromise = import('@/services/search/SearchIndex').catch((err) => {
      searchModulePromise = null
      throw err
    })
  }
  return searchModulePromise
}

const loadInstantSearchModule = (): Promise<InstantSearchModule> => {
  if (!instantSearchModulePromise) {
    instantSearchModulePromise = import('@/services/search/instantSearch').catch((err) => {
      instantSearchModulePromise = null
      throw err
    })
  }
  return instantSearchModulePromise
}

/** Single shared in-flight pre-warm promise so rapid open/close never races. */
const ensureSearchIndexPrewarm = (): Promise<unknown> => {
  if (!sharedPrewarmPromise) {
    sharedPrewarmPromise = loadSearchModule()
      .then((m) => m.getSearchIndex())
      .finally(() => {
        sharedPrewarmPromise = null
      })
  }
  return sharedPrewarmPromise
}

const EXAMPLE_QUERIES = [
  'ML-DSA',
  'NIST SP 800-208',
  'ANSSI',
  'certificate lifetime',
  'quantum threat',
]

/** React-safe highlighter: splits text around case-insensitive query matches
 * and returns a JSX fragment with <mark> nodes, so React's own escaping
 * handles the text (no dangerouslySetInnerHTML, no HTML-string concat). */
function renderHighlighted(text: string, query: string): React.ReactNode {
  const q = query.trim()
  if (!q) return text
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i}>{part}</mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { recentQueries, pushQuery } = useSearchHistoryStore()
  const { selectedPersona, viewAccess } = usePersonaStore()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [resultsSearchKey, setResultsSearchKey] = useState('')
  const [completedKey, setCompletedKey] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Hits the Authoritative-only tier filter removed for the current query (for the hint row).
  const [hidden, setHidden] = useState<PaletteHiddenHit[]>([])
  // Group labels whose "Show N more" has been activated for the current results.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set())
  // True once the search index has finished building at least once. Until then an empty
  // result list means "still loading", not "no matches".
  const [indexReady, setIndexReady] = useState(false)
  const indexReadyRef = useRef(false)
  indexReadyRef.current = indexReady
  // True while fast instant entity/route/glossary/tool/algorithm results are on screen
  // and the full RAG corpus is still hydrating in the background.
  const [showingInstant, setShowingInstant] = useState(false)
  const [slowLoad, setSlowLoad] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeIdx, setActiveIdx] = useState(0)
  const activeIdxRef = useRef(0)
  activeIdxRef.current = activeIdx
  const [showAdvanced, setShowAdvanced] = useState(false)
  // §14.3 step 5 — restrict results to Authoritative + High tiers when on.
  // Persists across the session via localStorage so a compliance officer's
  // preference isn't lost on each open/close.
  const [authoritativeOnly, setAuthoritativeOnly] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pqc-cmdk-authoritative-only') === '1'
    } catch {
      return false
    }
  })
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  // Esc via the shared overlay stack: opened over a drawer / pop-up (⌘K), it
  // closes only the palette.
  useOverlayEscape(isOpen, onClose, { rootRef: dialogRef })
  const activeItemRef = useRef<HTMLButtonElement>(null)

  const curiousLocked = selectedPersona === 'curious' && viewAccess === 'gated'
  const searchKey = JSON.stringify([query, authoritativeOnly, curiousLocked, showAdvanced, attempt])
  const fullLoading = Boolean(isOpen && query.trim() && completedKey !== searchKey)
  const hasInstantResults = Boolean(query.trim() && showingInstant && results.length > 0)
  const loading = fullLoading && !hasInstantResults

  // Pre-warm both the lightweight instant index (<50 ms) and the full RAG index
  // when the palette OPENS, not on mount. Pre-warming on mount meant every page
  // load pulled the 21 MB search/trust-score graph even for the majority of
  // visitors who never open search.
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    void loadInstantSearchModule()
      .then((m) => m.prewarmInstantSearch())
      .catch(() => undefined)
    ensureSearchIndexPrewarm()
      .then(() => {
        if (!cancelled) setIndexReady(true)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [isOpen])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setResults([])
      setShowingInstant(false)
      setError(null)
      setSlowLoad(false)
      setActiveIdx(0)
      setCompletedKey(null)
      const focusTimer = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(focusTimer)
    }
  }, [isOpen])

  // Search on query change
  useEffect(() => {
    if (!isOpen || !query.trim()) {
      setCompletedKey(null)
      setResults([])
      setShowingInstant(false)
      setHidden([])
      setExpanded(new Set())
      setError(null)
      setSlowLoad(false)
      setActiveIdx(0)
      return
    }

    let cancelled = false
    let fullDone = false
    let shownInstantResults: SearchResult[] | null = null
    setShowingInstant(false)
    setError(null)
    setSlowLoad(false)

    const keep = (r: { source: string }) =>
      !(curiousLocked && !showAdvanced && ADVANCED_SOURCES.has(r.source))

    // Instant cold-start tier (<200 ms): render grouped entity/route/glossary/tool/
    // algorithm hits immediately without blocking on the 33 MB rag-corpus.json,
    // then hydrate with deep RAG snippets when the full index finishes below.
    if (!indexReadyRef.current && !authoritativeOnly) {
      void loadInstantSearchModule()
        .then((m) =>
          m.searchInstant(query, {
            limit: 40,
            ensureSources: [...PALETTE_ENSURE_SOURCES],
            ensureLimit: 3,
          })
        )
        .then((instantRaw) => {
          if (cancelled || fullDone) return
          const filtered = instantRaw.filter(keep)
          if (filtered.length > 0) {
            shownInstantResults = filtered
            setResults(filtered)
            setResultsSearchKey(searchKey)
            setShowingInstant(true)
            setActiveIdx(0)
          }
        })
        .catch(() => undefined)
    }

    // Non-destructive UI slow-load indicator: surface a Retry option after 8s
    // without aborting the underlying corpus fetch or index build.
    const timeoutId = setTimeout(() => {
      if (!cancelled) setSlowLoad(true)
    }, SEARCH_LOAD_TIMEOUT_MS)

    // `ensureSources` (WS6a, extended WS22 Stage 3): the two tool registries and
    // the page tier are narrow sources in a corpus of thousands of prose chunks,
    // so on a broad algorithm query like "ML-KEM" they never reach the global
    // top-60 and disappear from their own group. This guarantees them a slot
    // without displacing anything.
    loadSearchModule()
      .then((m) =>
        m.searchWithHidden(query, {
          limit: 60,
          authoritativeOnly,
          ensureSources: [...PALETTE_ENSURE_SOURCES],
          ensureLimit: 3,
        })
      )
      .then(({ results: raw, hidden: hiddenHits }) => {
        if (cancelled) return
        fullDone = true
        const filteredFull = raw.filter(keep)
        if (shownInstantResults && shownInstantResults.length > 0 && activeIdxRef.current > 0) {
          // User already arrowed down into instant results: preserve their visible
          // rows in place and append newly hydrated deep RAG results below them.
          const existingIds = new Set(shownInstantResults.map((r) => r.id))
          const existingKeys = new Set(
            shownInstantResults.map((r) => `${r.source}:${normalizeSearchKey(r.title)}`)
          )
          const appended = filteredFull.filter(
            (r) =>
              !existingIds.has(r.id) &&
              !existingKeys.has(`${r.source}:${normalizeSearchKey(r.title)}`)
          )
          setResults([...shownInstantResults, ...appended])
          setResultsSearchKey(searchKey)
        } else {
          // User has not arrowed down (still on row 0): promote the authoritative
          // full-corpus ranking so exact matches (e.g. PQC 101, FIPS 203) take #1.
          setResults(filteredFull)
          setResultsSearchKey(searchKey)
          setExpanded(new Set())
          setActiveIdx(0)
        }
        setHidden(hiddenHits.filter(keep))
        setShowingInstant(false)
        setIndexReady(true)
        setSlowLoad(false)
        setCompletedKey(searchKey)
      })
      .catch((err) => {
        if (cancelled) return
        fullDone = true
        console.error('Search failed', err)
        if (!shownInstantResults || shownInstantResults.length === 0) {
          setResults([])
          setError(err instanceof Error ? err.message : 'Search index failed to load')
        }
        setHidden([])
        setShowingInstant(false)
        setSlowLoad(false)
        setCompletedKey(searchKey)
      })
      .finally(() => {
        clearTimeout(timeoutId)
      })

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [isOpen, query, curiousLocked, showAdvanced, authoritativeOnly, searchKey])

  const grouped = useMemo(() => groupResults(results), [results])
  // Per-group cap: only the top PALETTE_GROUP_CAP rows of each group render until its
  // "Show N more" is activated. `nav` is the flat list keyboard navigation walks and is
  // built from exactly what is rendered, so activeIdx never lands on a collapsed row.
  const capped = useMemo(() => capGroups(grouped, expanded), [grouped, expanded])
  const nav = useMemo(() => buildNav(capped), [capped])
  // Preserve the highlighted result across background RAG hydration of the SAME
  // query (`resultsSearchKey` unchanged) so Enter always opens the exact row the
  // user selected even if new higher-priority groups arrive. When results arrive
  // for a different query or the anchored item disappears, reset cleanly to 0.
  const prevNavStateRef = useRef({ nav, resultsSearchKey })
  useLayoutEffect(() => {
    const prevState = prevNavStateRef.current
    prevNavStateRef.current = { nav, resultsSearchKey }
    if (prevState.nav === nav) return
    if (prevState.resultsSearchKey !== resultsSearchKey) {
      if (activeIdx !== 0) setActiveIdx(0)
      return
    }
    const prev = prevState.nav[activeIdx]
    if (prev?.kind !== 'result') {
      if (nav.length > 0 && activeIdx >= nav.length) setActiveIdx(0)
      return
    }
    const next = nav.findIndex((item) => item.kind === 'result' && item.item.id === prev.item.id)
    if (next >= 0) {
      if (next !== activeIdx) setActiveIdx(next)
    } else if (activeIdx !== 0) {
      setActiveIdx(0)
    }
  }, [nav, resultsSearchKey, activeIdx])
  const hasSelectableResults =
    Boolean(query.trim()) &&
    !loading &&
    !error &&
    (indexReady || hasInstantResults) &&
    nav.length > 0
  const hiddenSummary = useMemo(() => summarizeHidden(hidden), [hidden])

  const expandGroup = useCallback((label: string) => {
    setExpanded((prev) => new Set(prev).add(label))
  }, [])

  const setAuthoritative = useCallback((next: boolean) => {
    setAuthoritativeOnly(next)
    try {
      localStorage.setItem('pqc-cmdk-authoritative-only', next ? '1' : '0')
    } catch {
      // non-critical
    }
  }, [])

  const navigateTo = useCallback(
    (result: SearchResult, newTab = false) => {
      const route = chunkToRoute(result)
      pushQuery(query)
      onClose()
      if (newTab) {
        window.open(window.location.origin + route, '_blank', 'noopener,noreferrer')
      } else {
        navigate(route)
      }
    },
    [query, navigate, onClose, pushQuery]
  )

  const runRecentQuery = useCallback((q: string) => {
    setQuery(q)
    inputRef.current?.focus()
  }, [])

  const clearSearch = useCallback(() => {
    setQuery('')
    inputRef.current?.focus()
  }, [])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Suggestions and other buttons keep their own native keyboard activation.
      if ((e.target as HTMLElement).closest('button') || !hasSelectableResults) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => Math.min(i + 1, nav.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => Math.max(i - 1, 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const entry = nav[activeIdx]
        if (entry?.kind === 'result') navigateTo(entry.item, e.metaKey || e.ctrlKey)
        else if (entry?.kind === 'more') expandGroup(entry.label)
      }
    },
    [nav, activeIdx, navigateTo, expandGroup, hasSelectableResults]
  )

  // Scroll active item into view
  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  // Map flat index → result for highlighting
  let flatCounter = 0

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-scrim/60 backdrop-blur-sm z-dialog"
      />

      {/* Palette */}
      <div className="fixed inset-0 z-dialog flex items-start justify-center pt-[10vh] px-4 pointer-events-none">
        <FocusLock returnFocus className="w-full min-w-0 max-w-2xl">
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
          <div
            className="w-full max-w-2xl max-h-[70dvh] sm:max-h-[80dvh] flex flex-col overflow-hidden pointer-events-auto rounded-[6px] border border-border bg-card shadow-lg"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search PQC Today"
            onKeyDown={handleKeyDown}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0">
              <Search size={18} className="text-muted-foreground shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={hasSelectableResults}
                aria-controls="command-palette-listbox"
                aria-activedescendant={
                  hasSelectableResults ? `command-palette-option-${activeIdx}` : undefined
                }
                aria-autocomplete="list"
                aria-label="Search"
                placeholder="Search algorithms, standards, timelines…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                // `type-field` from grammar-tokens.css sets 16px on phones (preventing
                // iOS Safari's automatic page-zoom-on-focus) and 14px from md up.
                className="min-w-0 flex-1 bg-transparent type-field text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {fullLoading && (
                <div
                  className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent shrink-0"
                  aria-hidden="true"
                />
              )}
              {query && (
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={clearSearch}
                  className="max-md:h-touch max-md:w-touch md:h-8 md:w-8 p-0 text-muted-foreground hover:text-foreground shrink-0"
                  aria-label="Clear search"
                >
                  <X size={14} aria-hidden="true" />
                </RoleButton>
              )}
            </div>

            {/* Authoritative-only hint: that filter drops every untiered chunk
                (glossary, Learn content and Q&A, quiz, patents, vendors) with no
                other sign, so say how many results it hid and offer the way out.
                Outside the scrolling list so it is visible without scrolling. */}
            {authoritativeOnly && query.trim() && !loading && hiddenSummary.count > 0 && (
              <div
                role="status"
                aria-live="polite"
                data-testid="cmdk-hidden-hint"
                className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 border-b border-border bg-status-warning/10 type-small text-foreground shrink-0"
              >
                <span>{hiddenHintText(hiddenSummary)}: </span>
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => {
                    setAuthoritative(false)
                    inputRef.current?.focus()
                  }}
                  className="h-auto min-h-0 px-0 py-0 type-small text-primary underline"
                >
                  turn it off to see them
                </RoleButton>
              </div>
            )}

            {/* Results / Recent / Empty */}
            <div
              id="command-palette-listbox"
              className="flex-1 overflow-y-auto min-h-0"
              role={hasSelectableResults ? 'listbox' : 'group'}
              aria-label={
                hasSelectableResults
                  ? 'Search results'
                  : query.trim()
                    ? 'Search status'
                    : 'Search suggestions'
              }
            >
              {!query.trim() ? (
                /* Recent queries + example queries */
                <div className="p-3 space-y-4">
                  {recentQueries.length > 0 && (
                    <div>
                      <p className="type-eyebrow font-mono text-muted-foreground px-2 mb-2">
                        Recent
                      </p>
                      {recentQueries.map((q) => (
                        <RoleButton
                          key={q}
                          emphasis="quiet"
                          dense
                          onClick={() => runRecentQuery(q)}
                          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg type-body font-normal text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors text-left justify-start h-auto"
                        >
                          <Clock size={13} aria-hidden="true" />
                          {q}
                        </RoleButton>
                      ))}
                    </div>
                  )}
                  <div>
                    <p className="type-eyebrow font-mono text-muted-foreground px-2 mb-2">Try</p>
                    <div className="flex flex-wrap gap-2 px-2">
                      {EXAMPLE_QUERIES.map((eq) => (
                        <RoleButton
                          key={eq}
                          emphasis="secondary"
                          dense
                          onClick={() => runRecentQuery(eq)}
                          className="type-small font-normal px-2.5 py-1 h-auto max-md:min-h-touch"
                        >
                          {eq}
                        </RoleButton>
                      ))}
                    </div>
                  </div>
                </div>
              ) : error && !loading ? (
                /* Error state */
                <div className="flex flex-col items-center gap-2 py-12 text-center px-6">
                  <Search size={28} className="text-status-error" aria-hidden="true" />
                  <p className="type-body text-status-error font-medium">Search unavailable</p>
                  <p className="type-small text-muted-foreground max-w-sm">{error}</p>
                  <p className="type-small text-muted-foreground mt-2">
                    Retry this search or enter another query.
                  </p>
                  <RoleButton
                    emphasis="secondary"
                    dense
                    onClick={() => {
                      setAttempt((previous) => previous + 1)
                      inputRef.current?.focus()
                    }}
                  >
                    Retry search
                  </RoleButton>
                </div>
              ) : loading ? (
                /* Index still building (up to ~17 s on slow CPUs) or first query
                   in flight: say so instead of rendering a blank list. After 8 s
                   surface a non-destructive Retry option while the load continues. */
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-center px-6">
                  <p role="status" aria-live="polite" className="type-body text-muted-foreground">
                    {slowLoad
                      ? indexReady
                        ? 'Still searching…'
                        : 'Still loading search index…'
                      : indexReady
                        ? 'Searching…'
                        : 'Loading search index…'}
                  </p>
                  {slowLoad && (
                    <RoleButton
                      emphasis="secondary"
                      dense
                      onClick={() => {
                        setSlowLoad(false)
                        setAttempt((previous) => previous + 1)
                        inputRef.current?.focus()
                      }}
                    >
                      Retry search
                    </RoleButton>
                  )}
                </div>
              ) : results.length === 0 ? (
                /* No results */
                <div className="flex flex-col items-center gap-2 py-12 text-center">
                  <Search size={28} className="text-muted-foreground/30" aria-hidden="true" />
                  <p role="status" className="type-body text-muted-foreground">
                    No results for{' '}
                    <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span>
                  </p>
                  <RoleButton emphasis="secondary" dense onClick={clearSearch}>
                    Clear and search again
                  </RoleButton>
                </div>
              ) : (
                /* Grouped results — top PALETTE_GROUP_CAP rows per group */
                <div className="p-2">
                  {capped.map(({ label, total, visible, moreCount }) => (
                    <div key={label} className="mb-3">
                      <p className="type-eyebrow font-mono text-muted-foreground px-3 py-1">
                        {label} ({total})
                      </p>
                      {visible.map((item) => {
                        const idx = flatCounter++
                        const isActive = idx === activeIdx
                        const snippet = formatSearchSnippet(item.content, 120)
                        return (
                          <RoleButton
                            key={item.id}
                            emphasis="quiet"
                            dense
                            ref={
                              isActive
                                ? (activeItemRef as React.RefObject<HTMLButtonElement>)
                                : undefined
                            }
                            role="option"
                            id={`command-palette-option-${idx}`}
                            aria-selected={isActive}
                            onClick={() => navigateTo(item)}
                            onMouseEnter={() => setActiveIdx(idx)}
                            className={cn(
                              'flex items-start gap-3 w-full px-3 py-2.5 rounded-lg text-left h-auto justify-start font-normal transition-colors',
                              isActive
                                ? 'bg-primary/10 border border-primary/20'
                                : 'hover:bg-muted/30 border border-transparent'
                            )}
                          >
                            <ArrowRight
                              size={13}
                              className={cn(
                                'mt-0.5 shrink-0',
                                isActive ? 'text-primary' : 'text-muted-foreground/40'
                              )}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="type-body font-medium text-foreground truncate">
                                {renderHighlighted(
                                  item.title.replace(/\s*\(#\d+\)\s*$/, '').trim(),
                                  query
                                )}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5 type-small text-muted-foreground">
                                {/* B+ remediation 4.6 (2026-08-10): what
                                    this result IS, on the row itself. */}
                                <TagChip>{label}</TagChip>
                                <span className="line-clamp-1">{snippet}</span>
                              </div>
                            </div>
                          </RoleButton>
                        )
                      })}
                      {moreCount > 0 &&
                        (() => {
                          const idx = flatCounter++
                          const isActive = idx === activeIdx
                          return (
                            <RoleButton
                              emphasis="quiet"
                              dense
                              ref={
                                isActive
                                  ? (activeItemRef as React.RefObject<HTMLButtonElement>)
                                  : undefined
                              }
                              role="option"
                              id={`command-palette-option-${idx}`}
                              aria-selected={isActive}
                              aria-label={`Show ${moreCount} more ${label} results`}
                              data-testid="cmdk-show-more"
                              onClick={() => expandGroup(label)}
                              onMouseEnter={() => setActiveIdx(idx)}
                              className={cn(
                                'flex items-center gap-3 w-full px-3 py-1.5 rounded-lg text-left h-auto justify-start type-small text-primary transition-colors',
                                isActive
                                  ? 'bg-primary/10 border border-primary/20'
                                  : 'hover:bg-muted/30 border border-transparent'
                              )}
                            >
                              <ChevronDown size={13} className="shrink-0" aria-hidden="true" />
                              Show {moreCount} more
                            </RoleButton>
                          )
                        })()}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between px-4 py-2 border-t border-border shrink-0 type-small text-muted-foreground gap-x-4 gap-y-2">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <ChevronUp size={11} aria-hidden="true" />
                  <ChevronDown size={11} aria-hidden="true" />
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <CornerDownLeft size={11} aria-hidden="true" />
                  open
                </span>
                <span>⌘↵ new tab</span>
              </div>
              {curiousLocked && (
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => setShowAdvanced((v) => !v)}
                  aria-pressed={showAdvanced}
                  className="text-primary h-auto min-h-0 px-0 py-0 type-small"
                >
                  {showAdvanced ? 'Hide advanced' : 'Include advanced'}
                </RoleButton>
              )}
              <FacetPill
                label={authoritativeOnly ? '✓ Authoritative only: ON' : 'Authoritative only'}
                pressed={authoritativeOnly}
                onToggle={setAuthoritative}
                testId="cmdk-authoritative-toggle"
              />
              {results.length > 0 && (
                <span className="ml-auto">
                  {hasInstantResults && fullLoading
                    ? `${results.length} instant · loading full corpus…`
                    : `${results.length} result${results.length !== 1 ? 's' : ''}`}
                </span>
              )}
            </div>
          </div>
        </FocusLock>
      </div>
    </>
  )
}

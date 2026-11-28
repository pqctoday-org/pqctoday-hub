// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useMemo, useRef, useState } from 'react'
import MiniSearch from 'minisearch'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BlockFrame, FacetPill, RecordList, RoleButton } from '@/components/grammar'
import { StoryInput } from '@/components/storybook'
import type { PatentItem } from '@/types/PatentTypes'
import { logPatentSearch, logPatentView } from '@/utils/analytics'
import { useSemanticSearch } from '@/services/search/useSemanticSearch'
import { expandAlgorithmAliases } from '@/data/algorithmNameAliases'

import { exactUSPatentNumber } from '@/data/patentsScope'
import { patentRichRow, patentTag } from './patentRowParts'

// ── Types ─────────────────────────────────────────────────────────────────────

interface SearchDoc {
  patentNumber: string
  title: string
  assignee: string
  summary: string
  claim: string
  algos: string
  domain: string
  protocols: string
  qtechnology: string
  threatModel: string
  standards: string
}

interface PatentSearchResult {
  patent: PatentItem
  score: number
  matchedFields: string[]
}

interface PatentSearchPanelProps {
  patents: PatentItem[]
  onSelectPatent: (id: string) => void
  /** Redesign: expose the current ranked results (in order) so a host can drive
   *  prev/next through the search hits from a detail drawer. */
  onResults?: (patents: PatentItem[]) => void
  onExport?: (patents: PatentItem[]) => void
  /** The query held in the host's URL (`?sq`). Seeds the box on load and
   *  re-syncs it when the URL changes underneath (Back/Forward, a new link). */
  urlQuery?: string
  /** Called with each settled (debounced) query so the host can write `?sq`;
   *  '' when the box is cleared. */
  onQueryChange?: (query: string) => void
  /** The latest grants, shown before anything is typed. */
  recent?: PatentItem[]
}

// ── MiniSearch index (built once per patent array reference) ──────────────────

const FIELDS: (keyof SearchDoc)[] = [
  'title',
  'assignee',
  'summary',
  'claim',
  'algos',
  'domain',
  'protocols',
  'qtechnology',
  'threatModel',
  'standards',
]

const FIELD_BOOSTS: Partial<Record<keyof SearchDoc, number>> = {
  title: 4,
  assignee: 3,
  algos: 2.5,
  summary: 2,
  claim: 2,
  domain: 1.5,
  protocols: 1.5,
  qtechnology: 1.5,
  standards: 1.2,
  threatModel: 1,
}

function buildIndex(patents: PatentItem[]): MiniSearch<SearchDoc> {
  const idx = new MiniSearch<SearchDoc>({
    idField: 'patentNumber',
    fields: FIELDS,
    storeFields: ['patentNumber'],
    searchOptions: {
      boost: FIELD_BOOSTS,
      fuzzy: 0.2,
      prefix: true,
    },
  })
  const docs: SearchDoc[] = patents.map((p) => {
    const algoNames = [...p.pqcAlgorithms, ...p.classicalAlgorithms]
    return {
      patentNumber: p.patentNumber,
      title: p.title,
      assignee: p.assignee,
      summary: p.summary,
      claim: p.primaryInventiveClaim,
      // Legacy filing-era names (Kyber, Dilithium, SPHINCS+) are indexed
      // alongside their FIPS names (ML-KEM, ML-DSA, SLH-DSA) and vice versa,
      // so a search for either naming era finds the patent.
      algos: [...algoNames, ...expandAlgorithmAliases(algoNames)].join(' '),
      domain: p.applicationDomain.join(' '),
      protocols: p.protocols.join(' '),
      qtechnology: p.quantumTechnology.join(' '),
      threatModel: p.threatModel.join(' '),
      standards: p.standardsReferenced.join(' '),
    }
  })
  idx.addAll(docs)
  return idx
}

// ── Example queries ───────────────────────────────────────────────────────────

const EXAMPLE_QUERIES = [
  'ML-KEM key encapsulation',
  'IBM lattice hybrid TLS',
  'TPM hardware migration',
  'SPHINCS hash-based signature',
  'QuSecure quantum PKI',
  'ECDSA secp256k1 replacement',
]

// ── Component ─────────────────────────────────────────────────────────────────

export function PatentSearchPanel({
  patents,
  onSelectPatent,
  onResults,
  onExport,
  urlQuery = '',
  onQueryChange,
  recent,
}: PatentSearchPanelProps) {
  const [query, setQuery] = useState(urlQuery)
  // Seeded too, so a reloaded `?sq` link has its results (and the drawer's
  // prev/next list) on the first render instead of after the debounce.
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery)
  if (prevUrlQuery !== urlQuery) {
    setPrevUrlQuery(urlQuery)
    if (urlQuery.trim() !== debouncedQuery.trim()) {
      setQuery(urlQuery)
      setDebouncedQuery(urlQuery)
    }
  }
  const [isBuilding, setIsBuilding] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const analyticsRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Build index from patents (memoized by patents reference)
  const index = useMemo(() => buildIndex(patents), [patents])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: clear loading state after the (heavy) index rebuild settles
    setIsBuilding(false)
  }, [index])

  // Lookup map
  const patentMap = useMemo(() => {
    const m = new Map<string, PatentItem>()
    patents.forEach((p) => m.set(p.patentNumber, p))
    return m
  }, [patents])

  // Debounce query → debouncedQuery
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setDebouncedQuery(query), 250)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  // Settled query → host URL (`?sq`, replace). The host ignores no-op writes.
  useEffect(() => {
    onQueryChange?.(debouncedQuery)
  }, [debouncedQuery, onQueryChange])

  // Analytics: fire 600ms after last keystroke (same cadence as PatentsTable)
  useEffect(() => {
    if (analyticsRef.current) clearTimeout(analyticsRef.current)
    if (debouncedQuery.trim().length >= 3) {
      analyticsRef.current = setTimeout(() => logPatentSearch(debouncedQuery), 600)
    }
    return () => {
      if (analyticsRef.current) clearTimeout(analyticsRef.current)
    }
  }, [debouncedQuery])

  // Phase 3 — semantic supplement layered on top of MiniSearch.
  // MiniSearch (fuzzy + prefix) remains the floor; semantic hits are
  // unioned in so claim-language queries ("formally verified
  // post-quantum key exchange") surface relevant prior art whose
  // wording differs from the user's phrasing.
  const exactNumber = exactUSPatentNumber(debouncedQuery)
  const semantic = useSemanticSearch('patents', exactNumber ? '' : debouncedQuery, { limit: 30 })

  // Search
  const results = useMemo<PatentSearchResult[]>(() => {
    const q = debouncedQuery.trim()
    if (!q || q.length < 2) return []
    if (exactNumber) {
      const patent = patentMap.get(exactNumber)
      return patent ? [{ patent, score: 1, matchedFields: ['patentNumber'] }] : []
    }
    const raw = index.search(q).slice(0, 30)
    const lexical = raw
      .map((r) => {
        const patent = patentMap.get(r.id as string)
        if (!patent) return null
        return {
          patent,
          score: r.score,
          matchedFields: Object.keys(r.match),
        } satisfies PatentSearchResult
      })
      .filter(Boolean) as PatentSearchResult[]

    // Interleave semantic-only hits by relevance. MiniSearch scores can
    // be tens or hundreds; cosine is in [0, 1]. Normalize each lexical
    // score against the lexical max so both inputs share a [0, 1] scale,
    // then merge-sort by descending score. A high-cosine semantic-only
    // result (~0.9) will outrank a weak fuzzy lexical match (normalized
    // ~0.2) and bubble up where it belongs.
    // Lexical-only results use the same 0–1 scale, so the card's relevance
    // bar means the same thing with or without the semantic supplement.
    const lexicalMax = Math.max(1e-6, ...lexical.map((r) => r.score))
    const normLexical = lexical.map((r) => ({ ...r, score: r.score / lexicalMax }))
    if (semantic.mode !== 'semantic' || semantic.hits.length === 0) return normLexical
    const seen = new Set(lexical.map((r) => r.patent.patentNumber))
    const semanticOnly: PatentSearchResult[] = []
    for (const hit of semantic.hits) {
      if (seen.has(hit.id)) continue
      const patent = patentMap.get(hit.id)
      if (!patent) continue
      semanticOnly.push({
        patent,
        score: hit.score,
        matchedFields: ['semantic'],
      })
    }
    const merged = [...normLexical, ...semanticOnly]
    merged.sort((a, b) => b.score - a.score)
    return merged.slice(0, 30)
  }, [debouncedQuery, exactNumber, index, patentMap, semantic.mode, semantic.hits])

  const queryIsCurrent = debouncedQuery.trim() === query.trim() && !isBuilding
  const currentPatents = useMemo(
    () => (queryIsCurrent ? results.map((result) => result.patent) : []),
    [queryIsCurrent, results]
  )

  useEffect(() => {
    onResults?.(currentPatents)
  }, [currentPatents, onResults])

  const showEmpty = queryIsCurrent && debouncedQuery.trim().length >= 2 && !results.length
  const showResults = currentPatents.length > 0

  const recentRows = recent ?? []
  // Before a query is settled the list is the latest grants (the list Search has always opened with);
  // a settled query shows its results, or the empty note when nothing matches.
  const searching = debouncedQuery.trim().length >= 2
  const rows: PatentSearchResult[] = searching
    ? results
    : recentRows.map((patent) => ({ patent, score: 1, matchedFields: [] }))
  const byTag = new Map(rows.map((r) => [patentTag(r.patent), r]))
  const status = isBuilding ? 'loading' : showEmpty ? 'empty' : 'ready'

  const searchBox = (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <StoryInput
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Enter submits at once instead of waiting out the debounce.
          onKeyDown={(e) => {
            if (e.key === 'Enter') setDebouncedQuery(query)
          }}
          placeholder={'Search patents — e.g. “ML-KEM key management” or “IBM lattice hybrid”'}
          className="min-h-[44px] w-full pl-9 pr-10"
          aria-label="Patent natural-language search"
          disabled={isBuilding}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- search panel auto-focus is intentional UX
          autoFocus
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Reset clears at once (no debounce), so `?sq` goes with it.
              setQuery('')
              setDebouncedQuery('')
              inputRef.current?.focus()
            }}
            className="absolute right-3 top-1/2 h-auto -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X size={14} />
          </Button>
        )}
      </div>
      {!isBuilding && !query && (
        <>
          <div
            role="group"
            aria-label="Example searches"
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="type-small text-muted-foreground">
              Try a query or click an example
            </span>
            {EXAMPLE_QUERIES.map((q) => (
              <FacetPill key={q} label={q} pressed={false} onToggle={() => setQuery(q)} />
            ))}
          </div>
          <p className="type-small text-muted-foreground">
            Searches across{' '}
            <span className="font-medium text-foreground">{patents.length.toLocaleString()}</span>{' '}
            patents — title, assignee, summary, claims, algorithms, protocols, and standards. Index
            is built in your browser from downloaded index and model files. Usage analytics may
            record that a search occurred, without its query text.
          </p>
        </>
      )}
      {showResults && (
        <p className="type-small text-muted-foreground" aria-live="polite">
          <span className="font-medium text-foreground">{results.length}</span> result
          {results.length !== 1 ? 's' : ''} for{' '}
          <span className="font-medium text-primary-legible">&ldquo;{debouncedQuery}&rdquo;</span>
          {results.length === 30 ? ' — showing top 30' : ''}
        </p>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-3">
      {/* The box and its examples are one block; the list below it is the latest grants until a query
          is settled, then its results. */}
      <BlockFrame
        title={`Search the ${patents.length.toLocaleString('en-GB')} patents`}
        hideTitle={false}
      >
        {searchBox}
      </BlockFrame>
      <RecordList
        title={searching ? 'Search results' : 'Recent grants'}
        hideTitle={false}
        aside={
          onExport && query.trim() ? (
            <RoleButton
              emphasis="quiet"
              dense
              disabled={!showResults}
              onClick={() => onExport(currentPatents)}
            >
              Export matching patents
            </RoleButton>
          ) : !searching && recentRows.length > 0 ? (
            'shown before you type'
          ) : undefined
        }
        status={status}
        rows={rows}
        total={rows.length}
        toRow={({ patent, score, matchedFields }) => {
          const matchLabels = matchedFields
            .map((f) => FIELD_LABEL[f])
            .filter(Boolean)
            .slice(0, 4)
          return patentRichRow(patent, {
            hint: searching
              ? `Relevance: ${Math.round(score * 100)}% of the best match`
              : undefined,
            details: searching ? (
              <p className="type-small text-muted-foreground">
                {matchLabels.length > 0 && <>Matched: {matchLabels.join(', ')} · </>}
                Relevance: {Math.round(score * 100)}% of the best match
              </p>
            ) : undefined,
          })
        }}
        onOpen={(tag) => {
          const hit = byTag.get(tag)
          if (!hit) return
          logPatentView(hit.patent.patentNumber)
          onSelectPatent(hit.patent.patentNumber)
        }}
        emptyThing="patents"
        emptyNote="Try broader terms — algorithm name, assignee, or protocol"
        activeFilter={`Search: “${debouncedQuery}”`}
      />
    </div>
  )
}

const FIELD_LABEL: Partial<Record<string, string>> = {
  title: 'title',
  assignee: 'assignee',
  algos: 'algorithms',
  summary: 'summary',
  claim: 'claim',
  domain: 'domain',
  protocols: 'protocols',
  qtechnology: 'technology',
  standards: 'standards',
  threatModel: 'threat model',
}

// SPDX-License-Identifier: AGPL-3.0-only
import MiniSearch from 'minisearch'
import type { SearchResult as MiniSearchResult } from 'minisearch'
import localforage from 'localforage'
import type { RAGChunk } from '@/types/ChatTypes'
import { chunkToResource, trustTierMultiplier } from './chunkToResource'
import { getTrustScore } from '@/data/trustScore'
import type { TrustTier } from '@/data/trustScore'
import { toolSearchEntries } from './toolSearchEntries'
import { pageSearchEntries } from './pageSearchEntries'
import { worldSearchEntriesOrNone } from './worldSearchEntries'
import {
  computeExactMatchScore,
  disambiguateDuplicateTitles,
  expandPunctuatedQuery,
  isExcludedByProvenance,
  normalizeSearchKey,
  sanitizeChunkProvenance,
} from '@/utils/searchRanking'

/**
 * UnifiedSearchService — single MiniSearch instance + entityIndex + corpus map
 * behind ⌘K (SearchIndex facade).
 *
 * Convergence goals:
 * - One corpus load per session (was two, one per consumer).
 * - One MiniSearch index with consistent fields and boosts.
 * - One entityIndex so direct entity lookups (acronym, refId, country, toolId,
 *   patentNumber, vendorId, …) work from one place.
 * - No persisted index: every visit builds in memory, in slices that do not freeze
 *   the page (see STALE_INDEX_CACHE_KEY for why the saved copy was dropped).
 *
 * Public API (intentionally narrow):
 * - initialize() / initializeWithCorpus(corpus) — load + build
 * - corpus, corpusById, entityIndex, index — readonly accessors used by the
 *   search facades and passage readers (boosts, diversity caps, library guarantee).
 * - searchPalette(query, opts) — simple ranked results for ⌘K.
 * - corpusDate, isReady, invalidateCache().
 */

const CORPUS_PATH = '/data/rag-corpus.json'
/**
 * Where this service used to save the serialized index (~37 MB of JSON) in
 * localforage. Dropped 2026-10-01 (owner decision) after measuring in Chromium and
 * WebKit: saving it froze the page ~0.25 s (Chromium) to ~1 s (WebKit) right after
 * the first search, the stringify cannot be sliced (an idle-time write only moves the
 * freeze), and in WebKit restoring it was slower than rebuilding (2.0 s vs 1.45 s).
 * Kept only so existing visitors' stale copy is deleted once.
 */
const STALE_INDEX_CACHE_KEY = 'pqc-search-index-v2'

/**
 * Registry-derived entries appended to the loaded corpus so narrow surfaces are
 * globally searchable without being written into rag-corpus.json (a rename
 * therefore cannot drift them out of search).
 *
 * - WS6a (2026-08-02): the 71 browser-runnable tools, from the two registries.
 *   Sandbox scenarios are excluded (browser-only grading scope) — see
 *   toolSearchEntries.ts.
 * - WS22 Stage 3 (2026-08-21): the page tier, from ROUTE_META. Four routed
 *   pages had zero chunks pointing at them — see pageSearchEntries.ts.
 * - The World's City buildings and picture stories, see worldSearchEntries.ts.
 */
async function withRegistryEntries(chunks: RAGChunk[]): Promise<RAGChunk[]> {
  const [pages, world] = await Promise.all([pageSearchEntries(), worldSearchEntriesOrNone()])
  return [...chunks, ...toolSearchEntries(), ...pages, ...world]
}

const MINISEARCH_CONFIG = {
  fields: ['title', 'content', 'category'],
  storeFields: ['id', 'source', 'title', 'content', 'category', 'deepLink', 'priority', 'metadata'],
  searchOptions: {
    boost: { title: 3, category: 1.5 },
    fuzzy: 0.2,
    prefix: true,
  },
}

/**
 * Documents added per slice when the index is built without blocking the page.
 * Measured on the live corpus (18,015 chunks, Node, idle M5 Max): one sync
 * `addAll` is a ~1.2 s freeze; 200-document slices total the same work (+3%) with a
 * ~35 ms longest stall. See cold-search-index-design-10012026.md.
 */
const INDEX_BUILD_CHUNK_SIZE = 200

export interface PaletteResult {
  id: string
  source: string
  title: string
  content: string
  category?: string
  deepLink?: string
  priority?: number
  metadata?: Record<string, unknown>
  score: number
  match: Record<string, string[]>
}

/** A hit the palette dropped because of `authoritativeOnly` (see `searchPaletteWithHidden`). */
export interface PaletteHiddenHit {
  id: string
  source: string
}

interface RankedHit {
  r: MiniSearchResult
  chunk: RAGChunk | undefined
  tier: TrustTier | null
  score: number
}

function toPaletteResult({ r, chunk, score }: RankedHit): PaletteResult {
  return {
    id: r.id,
    source: chunk?.source ?? '',
    title: chunk?.title ?? '',
    content: chunk?.content ?? '',
    category: chunk?.category,
    deepLink: chunk?.deepLink,
    priority: chunk?.priority,
    metadata: chunk?.metadata as Record<string, unknown> | undefined,
    score,
    match: r.match as Record<string, string[]>,
  }
}

/**
 * Map `trusted-sources` chunk `metadata.trustTier` (from trusted_sources_*.csv:
 * `1_Authoritative`, `2_Core`, `3_Supporting`, `4_Contextual`) onto the shared
 * `TrustTier` ladder so Authoritative / Core sources get their proper ranking
 * boost and remain visible when "Authoritative only" is enabled.
 */
export function trustedSourceTier(raw: unknown): TrustTier | null {
  if (typeof raw !== 'string') return null
  switch (raw.trim()) {
    case '1_Authoritative':
      return 'Authoritative'
    case '2_Core':
      return 'High'
    case '3_Supporting':
      return 'Moderate'
    case '4_Contextual':
      return 'Low'
    default:
      return null
  }
}

export class UnifiedSearchService {
  private static instance: UnifiedSearchService | null = null

  private _corpus: RAGChunk[] = []
  private _corpusById = new Map<string, RAGChunk>()
  private _entityIndex = new Map<string, string[]>()
  private _index: MiniSearch<RAGChunk> | null = null
  private _generatedAt: string | null = null
  private initPromise: Promise<void> | null = null
  private staleCacheCleanup: Promise<void> | null = null
  /** In-flight async index build; concurrent callers share it. */
  private indexBuild: Promise<void> | null = null
  /** Bumped whenever the corpus/index is replaced, so a stale async build never installs. */
  private buildGeneration = 0

  static getInstance(): UnifiedSearchService {
    if (!UnifiedSearchService.instance) {
      UnifiedSearchService.instance = new UnifiedSearchService()
    }
    return UnifiedSearchService.instance
  }

  /** Reset singleton — for testing only */
  static resetInstance(): void {
    UnifiedSearchService.instance = null
  }

  get corpus(): ReadonlyArray<RAGChunk> {
    return this._corpus
  }

  get corpusById(): ReadonlyMap<string, RAGChunk> {
    return this._corpusById
  }

  get entityIndex(): ReadonlyMap<string, string[]> {
    return this._entityIndex
  }

  get index(): MiniSearch<RAGChunk> | null {
    return this._index
  }

  get corpusDate(): string | null {
    return this._generatedAt
  }

  get isReady(): boolean {
    return this._index !== null
  }

  async initialize(): Promise<void> {
    if (this._index) return
    if (this.initPromise) return this.initPromise

    this.initPromise = this.load().catch((err) => {
      this.initPromise = null
      throw err
    })
    return this.initPromise
  }

  /** Initialize with a pre-loaded corpus — for unit tests */
  initializeWithCorpus(corpus: RAGChunk[]): void {
    this._corpus = [...corpus]
    this._generatedAt = null
    this.buildIndex()
  }

  async invalidateCache(): Promise<void> {
    await this.clearStaleIndexCache()
    this._index = null
    this.initPromise = null
    this.indexBuild = null
    this.buildGeneration++
  }

  private async load(): Promise<void> {
    const response = await fetch(CORPUS_PATH)
    if (!response.ok) {
      throw new Error(`Failed to load RAG corpus: ${response.status}`)
    }
    const data: unknown = await response.json()

    if (Array.isArray(data)) {
      this._corpus = await withRegistryEntries(data)
      this._generatedAt = null
    } else {
      const payload = data as { chunks?: RAGChunk[]; generatedAt?: string }
      this._corpus = await withRegistryEntries(payload.chunks ?? [])
      this._generatedAt = payload.generatedAt ?? null
    }

    await this.buildIndexAsync()
  }

  /** Dedupe the corpus, apply provenance filtering/sanitization, and rebuild alias lookups. */
  private prepareCorpus(): void {
    this.buildGeneration++
    this._corpusById.clear()
    this._entityIndex.clear()

    // Deduplicate by id (last entry wins), excluding test/fixture chunks by provenance
    // and sanitizing leaked module-content component identifiers.
    for (const rawChunk of this._corpus) {
      if (isExcludedByProvenance(rawChunk)) continue
      const chunk = sanitizeChunkProvenance(rawChunk)
      this._corpusById.set(chunk.id, chunk)
    }
    this._corpus = Array.from(this._corpusById.values())

    for (const chunk of this._corpus) {
      this.indexEntity(chunk)
    }

    const ENTITY_SOURCE_RANK: Record<string, number> = {
      algorithms: 1,
      library: 1,
      'ai-references': 1,
      'quantum-references': 1,
      'migrate-documents': 3,
      events: 1,
      glossary: 1,
      compliance: 1,
      timeline: 1,
      threats: 1,
      modules: 1,
      migrate: 1,
      'capability-checklist': 2,
      'document-enrichment': 3,
      'governance-maturity': 5,
      'concept-xwalk': 6,
    }
    // A Business Center tool's own page is the primary authority for its toolId,
    // so it resolves ahead of the capability checklist that shares that alias.
    const rankFor = (id: string, key: string): number => {
      const chunk = this._corpusById.get(id)
      const m = chunk?.metadata as Record<string, unknown> | undefined
      if (
        chunk?.source === 'business-center' &&
        m?.feature === 'tool' &&
        typeof m.toolId === 'string' &&
        m.toolId.trim().toLowerCase() === key
      ) {
        return 0
      }
      return ENTITY_SOURCE_RANK[chunk?.source ?? ''] ?? 4
    }
    for (const [key, ids] of this._entityIndex) {
      if (ids.length <= 1) continue
      ids.sort((a, b) => rankFor(a, key) - rankFor(b, key))
      this._entityIndex.set(key, ids)
    }
  }

  /** Synchronous build — for `initializeWithCorpus` (tests, a seeded corpus). */
  private buildIndex(): void {
    this.prepareCorpus()
    this._index = new MiniSearch<RAGChunk>(MINISEARCH_CONFIG)
    this._index.addAll(this._corpus)
  }

  /**
   * Same index, built in slices that yield to the event loop so typing and
   * scrolling are not frozen for the whole build. The index is installed only
   * when it is complete, so `isReady` / `searchPalette` never see a partial one;
   * concurrent callers share one build; a build superseded by a newer corpus (or
   * `invalidateCache`) is discarded.
   */
  private buildIndexAsync(): Promise<void> {
    if (this.indexBuild) return this.indexBuild
    this.prepareCorpus()
    const generation = this.buildGeneration
    const index = new MiniSearch<RAGChunk>(MINISEARCH_CONFIG)
    const build: Promise<void> = index
      .addAllAsync(this._corpus, { chunkSize: INDEX_BUILD_CHUNK_SIZE })
      .then(() => {
        if (generation === this.buildGeneration) this._index = index
      })
      .finally(() => {
        if (this.indexBuild === build) this.indexBuild = null
      })
    this.indexBuild = build
    return build
  }

  private indexEntity(chunk: RAGChunk): void {
    const pushAlias = (raw: unknown): void => {
      if (typeof raw !== 'string') return
      const key = raw.trim().toLowerCase()
      if (!key) return
      const existing = this._entityIndex.get(key) ?? []
      existing.push(chunk.id)
      this._entityIndex.set(key, existing)
    }

    // Title and title variants
    const titleLower = chunk.title.toLowerCase()
    pushAlias(titleLower)
    const titleNorm = normalizeSearchKey(chunk.title)
    if (titleNorm && titleNorm !== titleLower) pushAlias(titleNorm)
    // "ML-DSA-44" → "ml-dsa", "ml dsa"
    const baseName = titleLower.replace(/-\d+.*$/, '').trim()
    if (baseName !== titleLower) pushAlias(baseName)
    const noHyphens = titleLower.replace(/-/g, ' ')
    if (noHyphens !== titleLower) pushAlias(noHyphens)
    // For algorithm chunks like "SLH-DSA-SHA2-128s", also index under the
    // 2-component family name "slh-dsa" so Phase 1 entity lookup can find them.
    if (chunk.source === 'algorithms') {
      const parts = titleLower.split('-')
      if (parts.length >= 3) {
        const root2 = parts.slice(0, 2).join('-')
        if (root2 !== titleLower && root2 !== baseName && root2.length > 3) {
          pushAlias(root2)
        }
      }
    }

    const m = chunk.metadata
    if (!m) return

    pushAlias(m.acronym)
    if (typeof m.acronym === 'string') {
      const acronymNorm = normalizeSearchKey(m.acronym)
      if (acronymNorm) pushAlias(acronymNorm)
    }
    pushAlias(m.categoryName)
    pushAlias(m.referenceId)
    if (typeof m.referenceId === 'string') {
      const refNorm = normalizeSearchKey(m.referenceId)
      if (refNorm) pushAlias(refNorm)
    }
    pushAlias(m.country)
    pushAlias(m.org)

    if (
      (chunk.source === 'business-center' ||
        chunk.source === 'playground-guide' ||
        chunk.source === 'capability-checklist') &&
      typeof m.toolId === 'string'
    ) {
      pushAlias(m.toolId)
      pushAlias(m.toolId.replace(/-/g, ' '))
    }
    if (chunk.source === 'capability-checklist' && typeof m.moduleId === 'string') {
      pushAlias(m.moduleId)
      pushAlias(m.moduleId.replace(/-/g, ' '))
    }
    if (
      chunk.source === 'module-content' &&
      m.feature === 'infographic-assumptions' &&
      typeof m.moduleId === 'string'
    ) {
      pushAlias(m.moduleId)
      pushAlias(m.moduleId.replace(/-/g, ' '))
    }
    if (chunk.source === 'patents') {
      pushAlias(m.patentNumber)
      pushAlias(m.assignee)
      if (typeof m.quantumRelevance === 'string') {
        pushAlias(m.quantumRelevance)
        pushAlias(m.quantumRelevance.replace(/_/g, ' '))
      }
    }
    if (chunk.source === 'vendors') {
      pushAlias(m.vendorId)
    }
    if (chunk.source === 'governance-maturity') {
      pushAlias(m.pillar)
      pushAlias(m.refId)
      pushAlias(m.sourceName)
    }
    if (chunk.source === 'document-enrichment') {
      pushAlias(m.refId)
    }
    if (chunk.source === 'trusted-sources') {
      pushAlias(m.sourceId)
    }
  }

  /**
   * Cold-start path used by ⌘K (the SearchIndex facade). Same load and slice-by-slice
   * build as `initialize()`, so every caller shares one build. The
   * name predates 2026-10-01, when the persisted index was dropped; it is kept so
   * callers need no change.
   */
  async loadCached(): Promise<void> {
    await this.initialize()
    // After the build, never before it: deleting the old ~37 MB entry is I/O the
    // first search should not wait for, and a failure here is harmless.
    void this.clearStaleIndexCache()
  }

  /** Delete the index copy older versions saved (once per session; never throws). */
  private clearStaleIndexCache(): Promise<void> {
    if (!this.staleCacheCleanup) {
      this.staleCacheCleanup = localforage.removeItem(STALE_INDEX_CACHE_KEY).then(
        () => undefined,
        () => undefined
      )
    }
    return this.staleCacheCleanup
  }

  /**
   * Palette search — simple ranked results for ⌘K.
   *
   * Tier-aware re-ranking (§14.3 step 2 of trust-engine-explainability):
   * every result's MiniSearch score is multiplied by the trust-tier
   * multiplier of its underlying scored resource (×1.20 / ×1.10 / ×1.00 /
   * ×0.80, default ×0.95). Results are then resorted by the boosted score
   * so a Tier-1 NIST source outranks an unattributed chunk on the same
   * query, matching the chat retrieval path's behavior.
   *
   * `opts.authoritativeOnly` (§14.3 step 5) hard-filters to Authoritative
   * and High tiers — the user-facing "Authoritative only" toggle.
   *
   * `opts.ensureSources` (WS6a, 2026-08-02) guarantees a grouped-UI slot to
   * narrow sources. ⌘K renders results grouped by source (`groupResults` in
   * CommandPalette.tsx) but fetches one flat global top-`limit`, so a source
   * that never wins on raw relevance is absent from its own group entirely —
   * for "ML-KEM" the corpus returns thousands of prose chunks and the first
   * tool sits at rank 207, far outside the fetch. Sources named here get their
   * own top-`ensureLimit` appended if the global slice contains none of them.
   * Purely additive: nothing already in the slice is displaced or reordered,
   * so this cannot demote substantive library or Learn results.
   */
  searchPalette(
    query: string,
    opts?: {
      limit?: number
      sources?: string[]
      authoritativeOnly?: boolean
      ensureSources?: string[]
      ensureLimit?: number
    }
  ): PaletteResult[] {
    if (!this._index) return []
    return disambiguateDuplicateTitles(
      this.selectPalette(this.rankPalette(query), opts).map(toPaletteResult)
    )
  }

  /**
   * `searchPalette` plus a report of what `authoritativeOnly` removed.
   *
   * With `authoritativeOnly` on, the Authoritative/High filter silently drops
   * every chunk whose trust tier is null (glossary, Learn module content and
   * Q&A, quiz, patents, vendors) as well as Moderate/Low ones, and a reader had
   * no way to know results were missing. This runs the SAME query/options a
   * second time WITHOUT the tier filter and returns the hits that appear there
   * but not in the filtered list, so the caller can say "N more results are
   * hidden". `results` is exactly what `searchPalette` returns for the same
   * arguments; `hidden` is always empty when `authoritativeOnly` is off. The
   * index is searched and re-scored once, not twice.
   */
  searchPaletteWithHidden(
    query: string,
    opts?: Parameters<UnifiedSearchService['searchPalette']>[1]
  ): { results: PaletteResult[]; hidden: PaletteHiddenHit[] } {
    if (!this._index) return { results: [], hidden: [] }
    const ranked = this.rankPalette(query)
    const results = disambiguateDuplicateTitles(
      this.selectPalette(ranked, opts).map(toPaletteResult)
    )
    if (!opts?.authoritativeOnly) return { results, hidden: [] }
    const shown = new Set(results.map((r) => r.id))
    const unfiltered = this.selectPalette(ranked, { ...opts, authoritativeOnly: false })
    const hidden = unfiltered
      .filter(({ r }) => !shown.has(r.id))
      .map(({ r, chunk }) => ({ id: r.id, source: chunk?.source ?? '' }))
    return { results, hidden }
  }

  /** MiniSearch hits (+ exact entityIndex matches) re-scored by trust tier + exact-match boost. */
  private rankPalette(query: string): RankedHit[] {
    const expandedQuery = expandPunctuatedQuery(query)
    const raw = this._index!.search(query)
    const seen = new Set<string>()
    const rescored: RankedHit[] = raw.map((r) => {
      seen.add(r.id)
      const chunk = this._corpusById.get(r.id)
      const tier = chunk ? this.resolveTier(chunk) : null
      const multiplier = trustTierMultiplier(tier)
      const score = computeExactMatchScore(query, chunk, r.score * multiplier)
      return { r, chunk, tier, score }
    })

    // If dot-separated standard IDs expanded (e.g. "CSWP.39" -> "CSWP 39"), merge
    // any additional hits from the expanded query.
    if (expandedQuery !== query) {
      for (const r of this._index!.search(expandedQuery)) {
        if (seen.has(r.id)) continue
        seen.add(r.id)
        const chunk = this._corpusById.get(r.id)
        const tier = chunk ? this.resolveTier(chunk) : null
        const multiplier = trustTierMultiplier(tier)
        const score = computeExactMatchScore(query, chunk, r.score * multiplier)
        rescored.push({ r, chunk, tier, score })
      }
    }

    // Supplement with exact entityIndex hits (metadata keys like vendorId,
    // patentNumber, sourceId, toolId, refId, acronym, normalized titles) that
    // MiniSearch missed because MiniSearch only indexes title/content/category.
    const exactKey = query.trim().toLowerCase()
    const normKey = normalizeSearchKey(query)
    const entityKeys = exactKey === normKey ? [exactKey] : [exactKey, normKey]
    for (const key of entityKeys) {
      const entityIds = key ? this._entityIndex.get(key) : undefined
      if (!entityIds || entityIds.length === 0) continue
      for (const id of entityIds) {
        if (seen.has(id)) continue
        const chunk = this._corpusById.get(id)
        if (!chunk) continue
        seen.add(id)
        const tier = this.resolveTier(chunk)
        const multiplier = trustTierMultiplier(tier)
        const score = computeExactMatchScore(query, chunk, 10 * multiplier)
        rescored.push({
          r: {
            id: chunk.id,
            score: 10,
            terms: [key],
            queryTerms: [key],
            match: { [key]: ['metadata'] },
          } as MiniSearchResult,
          chunk,
          tier,
          score,
        })
      }
    }

    rescored.sort((a, b) => b.score - a.score)
    return rescored
  }

  /** Apply the `sources` / `authoritativeOnly` filters, the limit and `ensureSources`. */
  private selectPalette(
    rescored: RankedHit[],
    opts?: Parameters<UnifiedSearchService['searchPalette']>[1]
  ): RankedHit[] {
    // Both filters run BEFORE `slice(0, limit)`. They used to run after it,
    // which made each one behave like "of the global top-`limit`, keep these"
    // instead of "the top `limit` of these" — so a narrow filter returned
    // nothing whenever none of the global top-50 happened to qualify. Found by
    // the WS6a integration test asking the palette for tools only; it affected
    // every caller passing `sources` or `authoritativeOnly`.
    let narrowed = rescored
    if (opts?.sources && opts.sources.length > 0) {
      const wanted = new Set(opts.sources)
      narrowed = narrowed.filter(({ chunk }) => wanted.has(chunk?.source ?? ''))
    }
    if (opts?.authoritativeOnly) {
      const allowed = new Set<TrustTier>(['Authoritative', 'High'])
      const excludedNoiseSources = new Set([
        'document-enrichment',
        'governance-maturity',
        'concept-xwalk',
        'capability-checklist',
      ])
      narrowed = narrowed.filter(({ chunk, tier }) => {
        if (!chunk) return false
        if (excludedNoiseSources.has(chunk.source)) return false
        if (/Document Status:\s*Unverified/i.test(chunk.content)) return false
        if (chunk.source === 'protocol-matrix') return true
        return tier !== null && allowed.has(tier)
      })
    }

    const limit = opts?.limit ?? 50
    const selected = narrowed.slice(0, limit)

    // Guarantee a grouped-UI slot to named narrow sources — see the
    // `ensureSources` note in the docstring. Append-only, after the slice.
    if (opts?.ensureSources && opts.ensureSources.length > 0) {
      const ensureLimit = opts.ensureLimit ?? 3
      const alreadyPresent = new Set(selected.map(({ chunk }) => chunk?.source ?? ''))
      const taken = new Set(selected.map(({ r }) => r.id))
      for (const source of opts.ensureSources) {
        if (alreadyPresent.has(source)) continue
        const extra = narrowed
          .filter(({ r, chunk }) => chunk?.source === source && !taken.has(r.id))
          .slice(0, ensureLimit)
        for (const hit of extra) {
          taken.add(hit.r.id)
          selected.push(hit)
        }
      }
    }

    return selected
  }

  private resolveTier(chunk: RAGChunk): TrustTier | null {
    if (chunk.source === 'trusted-sources') {
      return trustedSourceTier((chunk.metadata as Record<string, unknown> | undefined)?.trustTier)
    }
    const ref = chunkToResource(chunk)
    if (!ref) return null
    return getTrustScore(ref.resourceType, ref.resourceId)?.tier ?? null
  }
}

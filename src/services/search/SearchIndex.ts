// SPDX-License-Identifier: AGPL-3.0-only
/**
 * SearchIndex — ⌘K palette facade over UnifiedSearchService.
 *
 * Backwards-compatible export surface (`getSearchIndex`, `search`,
 * `invalidateSearchCache`, types) is preserved; all heavy lifting now lives
 * in UnifiedSearchService so ⌘K and the PQC Assistant share one MiniSearch
 * instance, one entityIndex, and one cached corpus load.
 */
import type MiniSearch from 'minisearch'
import { SEARCH_INDEX_LOAD_TIMEOUT_MS, UnifiedSearchService } from './UnifiedSearchService'
import type { PaletteHiddenHit } from './UnifiedSearchService'
import type { RAGChunk } from '@/types/ChatTypes'

export { SEARCH_INDEX_LOAD_TIMEOUT_MS }

export interface SearchChunk {
  id: string
  source: string
  title: string
  content: string
  category?: string
  deepLink?: string
  priority?: number
  metadata?: Record<string, unknown>
}

export interface SearchResult extends SearchChunk {
  score: number
  match: Record<string, string[]>
}

let inFlightIndexPromise: Promise<MiniSearch<RAGChunk>> | null = null

/**
 * Pre-load the index on first ⌘K open. Concurrent callers share a single
 * in-flight promise (preventing race conditions on rapid open/close), bounded
 * by an 8-second timeout so callers receive a retryable error instead of
 * hanging indefinitely.
 */
export function getSearchIndex(
  timeoutMs: number = SEARCH_INDEX_LOAD_TIMEOUT_MS
): Promise<MiniSearch<RAGChunk>> {
  const unified = UnifiedSearchService.getInstance()
  const ready = unified.index
  if (unified.isReady && ready) {
    return Promise.resolve(ready)
  }
  if (!inFlightIndexPromise) {
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error('Search index timed out while loading. Please retry.'))
      }, timeoutMs)
    })

    inFlightIndexPromise = Promise.race([
      unified.loadCached().then(() => {
        const built = UnifiedSearchService.getInstance().index
        if (!built) {
          throw new Error('SearchIndex: failed to initialize')
        }
        return built
      }),
      timeoutPromise,
    ]).finally(() => {
      if (timer !== undefined) clearTimeout(timer)
      inFlightIndexPromise = null
    })
  }
  return inFlightIndexPromise
}

/** Invalidate cache + force rebuild (e.g., after corpus update). */
export async function invalidateSearchCache(): Promise<void> {
  await UnifiedSearchService.getInstance().invalidateCache()
  inFlightIndexPromise = null
}

export async function search(
  query: string,
  opts?: {
    limit?: number
    sources?: string[]
    authoritativeOnly?: boolean
    /** See UnifiedSearchService.searchPalette — guarantees narrow sources a grouped-UI slot. */
    ensureSources?: string[]
    ensureLimit?: number
  }
): Promise<SearchResult[]> {
  await getSearchIndex()
  return UnifiedSearchService.getInstance().searchPalette(query, opts) as SearchResult[]
}

/**
 * `search` plus the hits the `authoritativeOnly` tier filter removed (empty
 * when the filter is off) — see UnifiedSearchService.searchPaletteWithHidden.
 */
export async function searchWithHidden(
  query: string,
  opts?: Parameters<typeof search>[1]
): Promise<{ results: SearchResult[]; hidden: PaletteHiddenHit[] }> {
  await getSearchIndex()
  const out = UnifiedSearchService.getInstance().searchPaletteWithHidden(query, opts)
  return { results: out.results as SearchResult[], hidden: out.hidden }
}

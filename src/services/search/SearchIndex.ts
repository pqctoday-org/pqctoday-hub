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
import { UnifiedSearchService } from './UnifiedSearchService'
import type { PaletteHiddenHit } from './UnifiedSearchService'
import type { RAGChunk } from '@/types/ChatTypes'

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
 * in-flight promise (preventing race conditions on rapid open/close); any
 * actual network or parse failure clears the memo so a later call can retry.
 */
export function getSearchIndex(): Promise<MiniSearch<RAGChunk>> {
  const unified = UnifiedSearchService.getInstance()
  const ready = unified.index
  if (unified.isReady && ready) {
    return Promise.resolve(ready)
  }
  if (!inFlightIndexPromise) {
    inFlightIndexPromise = unified
      .loadCached()
      .then(() => {
        const built = UnifiedSearchService.getInstance().index
        if (!built) {
          throw new Error('SearchIndex: failed to initialize')
        }
        return built
      })
      .finally(() => {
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

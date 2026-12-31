// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Instant cold-start search tier for ⌘K CommandPalette.
 *
 * Indexes lightweight, locally available entity registries (routes/pages,
 * Crypto Lab & Business Center tools, Glossary terms, and PQC algorithms)
 * WITHOUT importing `trustScore` (~21 MB) or fetching `rag-corpus.json` (~33 MB).
 *
 * Cold-start builds in ~20–60 ms so ⌘K renders grouped entity/route/glossary/
 * tool/algorithm results immediately (<200 ms) while the full RAG corpus
 * hydrates asynchronously in the background.
 */
import MiniSearch from 'minisearch'
import type { SearchResult as MiniSearchResult } from 'minisearch'
import type { RAGChunk } from '@/types/ChatTypes'
import { loadGlossary } from '@/data/glossary'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import instantEntityTuples from '@/data/generated/instantSearchEntities.generated.json'
import { toolSearchEntries } from './toolSearchEntries'
import { pageSearchEntries } from './pageSearchEntries'
import { worldSearchEntriesOrNone } from './worldSearchEntries'
import type { SearchResult } from './SearchIndex'
import {
  computeExactMatchScore,
  disambiguateDuplicateTitles,
  expandPunctuatedQuery,
  normalizeSearchKey,
} from '@/utils/searchRanking'

const INSTANT_MINISEARCH_CONFIG = {
  fields: ['title', 'content', 'category'],
  storeFields: ['id', 'source', 'title', 'content', 'category', 'deepLink', 'priority', 'metadata'],
  searchOptions: {
    boost: { title: 3, category: 1.5 },
    fuzzy: 0.2,
    prefix: true,
  },
}

interface InstantIndexState {
  index: MiniSearch<RAGChunk>
  byId: Map<string, RAGChunk>
  entityIndex: Map<string, string[]>
}

let cachedStatePromise: Promise<InstantIndexState> | null = null

function addAlias(entityIndex: Map<string, string[]>, raw: unknown, id: string): void {
  if (typeof raw !== 'string') return
  const key = raw.trim().toLowerCase()
  if (!key) return
  const list = entityIndex.get(key)
  if (list) {
    if (!list.includes(id)) list.push(id)
  } else {
    entityIndex.set(key, [id])
  }
}

function indexEntityAliases(entityIndex: Map<string, string[]>, chunk: RAGChunk): void {
  const titleLower = chunk.title.trim().toLowerCase()
  addAlias(entityIndex, titleLower, chunk.id)
  const titleNorm = normalizeSearchKey(chunk.title)
  if (titleNorm && titleNorm !== titleLower) addAlias(entityIndex, titleNorm, chunk.id)

  const baseName = titleLower.replace(/-\d+.*$/, '').trim()
  if (baseName && baseName !== titleLower) addAlias(entityIndex, baseName, chunk.id)

  const noHyphens = titleLower.replace(/-/g, ' ')
  if (noHyphens !== titleLower) addAlias(entityIndex, noHyphens, chunk.id)

  if (chunk.source === 'algorithms') {
    const parts = titleLower.split('-')
    if (parts.length >= 3) {
      const root2 = parts.slice(0, 2).join('-')
      if (root2 !== titleLower && root2 !== baseName && root2.length > 3) {
        addAlias(entityIndex, root2, chunk.id)
      }
    }
  }

  const m = chunk.metadata
  if (!m) return
  if (typeof m.acronym === 'string') {
    for (const part of m.acronym.split(';')) {
      const trimmed = part.trim()
      if (!trimmed) continue
      addAlias(entityIndex, trimmed, chunk.id)
      addAlias(entityIndex, normalizeSearchKey(trimmed), chunk.id)
    }
  }
  if (typeof m.toolId === 'string') {
    addAlias(entityIndex, m.toolId, chunk.id)
    addAlias(entityIndex, m.toolId.replace(/-/g, ' '), chunk.id)
  }
  if (typeof m.fipsStandard === 'string') {
    addAlias(entityIndex, m.fipsStandard, chunk.id)
    addAlias(entityIndex, normalizeSearchKey(m.fipsStandard), chunk.id)
  }
}

async function buildInstantState(): Promise<InstantIndexState> {
  const [pages, world, glossaryTerms, algorithms] = await Promise.all([
    pageSearchEntries(),
    worldSearchEntriesOrNone(),
    loadGlossary(),
    loadPQCAlgorithmsData(),
  ])
  const tools = toolSearchEntries()

  const glossaryChunks: RAGChunk[] = glossaryTerms.map((term) => ({
    id: `instant:glossary:${term.id}`,
    source: 'glossary',
    title: term.term,
    content: [term.acronym ? `(${term.acronym})` : '', term.definition].filter(Boolean).join(' '),
    category: term.category,
    deepLink: term.relatedModule,
    metadata: {
      termId: term.id,
      ...(term.acronym ? { acronym: term.acronym } : {}),
      complexity: term.complexity,
    },
  }))

  const algorithmChunks: RAGChunk[] = algorithms.map((algo) => ({
    id: `instant:algorithm:${algo.id}`,
    source: 'algorithms',
    title: algo.name,
    content: [algo.family, algo.cryptoFamily, algo.fipsStandard, algo.status, algo.useCaseNotes]
      .filter(Boolean)
      .join(' — '),
    category: algo.cryptoFamily || 'Algorithm',
    deepLink: `/algorithms?highlight=${encodeURIComponent(algo.name)}&from_search=1`,
    metadata: {
      algoName: algo.name,
      fipsStandard: algo.fipsStandard,
      family: algo.family,
    },
  }))

  const ENTITY_CATEGORY: Record<string, string> = {
    compliance: 'Framework',
    migrate: 'Product',
    vendors: 'Vendor',
    library: 'Library',
    'ai-references': 'AI Reference',
    'quantum-references': 'Quantum Reference',
    'migrate-documents': 'Product Page',
  }

  const generatedEntityChunks: RAGChunk[] = (
    instantEntityTuples as [string, string, string, string, string][]
  ).map(([source, id, title, acronym, link]): RAGChunk => ({
    id,
    source,
    title,
    content: acronym ? `${title} (${acronym})` : title,
    category: ENTITY_CATEGORY[source] ?? source,
    deepLink: link,
    metadata: acronym ? { acronym } : ({} as Record<string, string>),
  }))

  const moduleChunks: RAGChunk[] = Object.values(MODULE_CATALOG)
    .filter((mod) => mod.id !== 'quiz')
    .map((mod) => ({
      id: `instant:module:${mod.id}`,
      source: 'modules',
      title: mod.title,
      content: [mod.description, mod.duration, mod.difficulty].filter(Boolean).join(' — '),
      category: 'Learn Module',
      deepLink: `/learn/${mod.id}`,
      metadata: {
        moduleId: mod.id,
        ...(mod.difficulty ? { difficulty: mod.difficulty } : {}),
      },
    }))

  const chunks: RAGChunk[] = [
    ...pages,
    ...world,
    ...moduleChunks,
    ...tools,
    ...glossaryChunks,
    ...algorithmChunks,
    ...generatedEntityChunks,
  ]
  const byId = new Map<string, RAGChunk>()
  const entityIndex = new Map<string, string[]>()

  for (const chunk of chunks) {
    if (!chunk.id || byId.has(chunk.id)) continue
    byId.set(chunk.id, chunk)
    indexEntityAliases(entityIndex, chunk)
  }

  const index = new MiniSearch<RAGChunk>(INSTANT_MINISEARCH_CONFIG)
  index.addAll(Array.from(byId.values()))

  return { index, byId, entityIndex }
}

function getInstantState(): Promise<InstantIndexState> {
  if (!cachedStatePromise) {
    cachedStatePromise = buildInstantState().catch((err) => {
      cachedStatePromise = null
      throw err
    })
  }
  return cachedStatePromise
}

/** Pre-warm the lightweight instant index on ⌘K open. */
export async function prewarmInstantSearch(): Promise<void> {
  await getInstantState()
}

/** Reset cached instant index — for unit tests only. */
export function resetInstantSearchForTests(): void {
  cachedStatePromise = null
}

/**
 * Search lightweight local registries (pages, tools, glossary, algorithms)
 * immediately without blocking on `rag-corpus.json`.
 */
export async function searchInstant(
  query: string,
  opts?: {
    limit?: number
    ensureSources?: string[]
    ensureLimit?: number
  }
): Promise<SearchResult[]> {
  const trimmed = query.trim()
  if (!trimmed) return []

  const { index, byId, entityIndex } = await getInstantState()
  const expandedQuery = expandPunctuatedQuery(trimmed)
  const raw = index.search(trimmed)
  const seen = new Set<string>()

  interface InstantHit {
    r: MiniSearchResult
    chunk: RAGChunk
    score: number
  }

  const rescored: InstantHit[] = []
  const pushHit = (r: MiniSearchResult) => {
    if (seen.has(r.id)) return
    const chunk = byId.get(r.id)
    if (!chunk) return
    seen.add(r.id)
    const score = computeExactMatchScore(trimmed, chunk, r.score)
    rescored.push({ r, chunk, score })
  }

  for (const r of raw) pushHit(r)
  if (expandedQuery !== trimmed) {
    for (const r of index.search(expandedQuery)) pushHit(r)
  }

  const exactKey = trimmed.toLowerCase()
  const normKey = normalizeSearchKey(trimmed)
  const entityKeys = exactKey === normKey ? [exactKey] : [exactKey, normKey]
  for (const key of entityKeys) {
    const entityIds = key ? entityIndex.get(key) : undefined
    if (!entityIds) continue
    for (const id of entityIds) {
      if (seen.has(id)) continue
      const chunk = byId.get(id)
      if (!chunk) continue
      seen.add(id)
      const score = computeExactMatchScore(trimmed, chunk, 10)
      rescored.push({
        r: {
          id: chunk.id,
          score: 10,
          terms: [key],
          queryTerms: [key],
          match: { [key]: ['metadata'] },
        } as MiniSearchResult,
        chunk,
        score,
      })
    }
  }

  rescored.sort((a, b) => b.score - a.score)

  const limit = opts?.limit ?? 40
  const selected = rescored.slice(0, limit)

  if (opts?.ensureSources && opts.ensureSources.length > 0) {
    const ensureLimit = opts.ensureLimit ?? 3
    const present = new Set(selected.map(({ chunk }) => chunk.source))
    const taken = new Set(selected.map(({ chunk }) => chunk.id))
    for (const source of opts.ensureSources) {
      if (present.has(source)) continue
      const extra = rescored
        .filter(({ chunk }) => chunk.source === source && !taken.has(chunk.id))
        .slice(0, ensureLimit)
      for (const hit of extra) {
        taken.add(hit.chunk.id)
        selected.push(hit)
      }
    }
  }

  return disambiguateDuplicateTitles(
    selected.map(({ r, chunk, score }) => ({
      id: chunk.id,
      source: chunk.source,
      title: chunk.title,
      content: chunk.content,
      category: chunk.category,
      deepLink: chunk.deepLink,
      priority: chunk.priority,
      metadata: chunk.metadata as Record<string, unknown> | undefined,
      score,
      match: r.match as Record<string, string[]>,
    }))
  )
}

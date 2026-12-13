// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The /navigate filter model — which categories and sub-categories are on,
 * and how many nodes to show — plus the one ranking function every consumer
 * shares (the 3D scene's applyFilters, the keyboard node list, and the
 * slider's own bounds), so they can never disagree about what is visible.
 */
import { normName } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import type {
  ForceClusterGraph,
  ForceClusterNode,
  ForceClusterNodeType,
} from '@/data/forceClusterGraph'

export interface GraphFilters {
  enabledTypes: ReadonlySet<ForceClusterNodeType>
  /**
   * Sub-categories switched OFF, keyed by subKey(). Modelled as exclusions
   * (not inclusions) so a sub-category that appears in a later data refresh
   * is visible by default instead of silently missing until someone notices.
   */
  disabledSubs: ReadonlySet<string>
  /** Upper bound on nodes rendered — an absolute count, not a percentage of an invisible total. */
  maxNodes: number
  /**
   * Nodes the user navigated to (a connection followed in the detail panel)
   * that the type/sub-category filters or the count cap would otherwise
   * leave out. They are always drawn, on top of the cap, so a click that
   * lands on one never selects a record the scene is not showing.
   */
  pinnedNodeIds?: ReadonlySet<string>
  /** Optional 5D knowledge-model dimension filters (from `record.d`). */
  roleFilter?: string | null
  geoFilter?: string | null
  profFilter?: string | null
}

/** `${type}::${sub}` — the same composite key applyFilters already uses for sub-category centroids. */
export function subKey(type: ForceClusterNodeType, sub: string): string {
  return `${type}::${sub}`
}

// 288 keeps all 17 default-enabled categories (and 18 with Patents on)
// evenly represented (~16-17 nodes per category via round-robin) while
// keeping clusters readable rather than a hairball.
export const DEFAULT_MAX_NODES = 288
export const MIN_MAX_NODES = 24
export const MAX_NODES_STEP = 12

/** Nodes that pass the type, sub-category, and 5D dimension filters, before the count cap. */
export function filterNodes(graph: ForceClusterGraph, filters: GraphFilters): ForceClusterNode[] {
  const { roleFilter, geoFilter, profFilter } = filters
  return graph.nodes.filter((n) => {
    if (!filters.enabledTypes.has(n.type) || filters.disabledSubs.has(subKey(n.type, n.sub))) {
      return false
    }
    if (roleFilter && !n.dimensions?.role?.includes(roleFilter)) return false
    if (geoFilter && !n.dimensions?.geo?.includes(geoFilter)) return false
    if (profFilter && n.dimensions?.prof !== profFilter) return false
    return true
  })
}

/**
 * The nodes actually shown, most-connected first within each category.
 *
 * The budget is allocated round-robin across the enabled categories (each
 * round takes the next-most-connected node from every category that still
 * has one), not by one global degree ranking: measured 2026-09-17, a global
 * top-200 cut is 88 patents + 55 mechanisms and ZERO glossary, community or
 * use-case nodes — three of the twelve chips would be on yet show nothing.
 * Round-robin gives every enabled category an equal share, and a category
 * smaller than its share hands the remainder back to the others.
 */
export function rankVisibleNodes(
  graph: ForceClusterGraph,
  filters: GraphFilters
): ForceClusterNode[] {
  const budget = Math.max(1, Math.floor(filters.maxNodes))
  const byType = new Map<ForceClusterNodeType, ForceClusterNode[]>()
  for (const node of filterNodes(graph, filters)) {
    byType.set(node.type, [...(byType.get(node.type) ?? []), node])
  }
  // Deterministic order within a category: degree desc, then label, then id,
  // so the same filters always yield the same node set (the scene relayouts
  // from scratch on every filter change; a wobbling membership would make
  // nodes appear and vanish between two otherwise identical renders).
  const queues = [...byType.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, nodes]) =>
      [...nodes].sort(
        (a, b) => b.degree - a.degree || a.label.localeCompare(b.label) || a.id.localeCompare(b.id)
      )
    )
  const picked: ForceClusterNode[] = []
  const cursors = queues.map(() => 0)
  let exhausted = false
  while (picked.length < budget && !exhausted) {
    exhausted = true
    for (let q = 0; q < queues.length && picked.length < budget; q++) {
      // eslint-disable-next-line security/detect-object-injection -- q is this loop's own numeric index bounded by queues.length, not user input
      const queue = queues[q]
      // eslint-disable-next-line security/detect-object-injection -- q is this loop's own numeric index bounded by queues.length, not user input
      const cursor = cursors[q]
      if (!queue || cursor === undefined || cursor >= queue.length) continue
      exhausted = false
      // eslint-disable-next-line security/detect-object-injection -- cursor is a numeric position bounded by queue.length, not user input
      const node = queue[cursor]
      if (node) picked.push(node)
      // eslint-disable-next-line security/detect-object-injection -- q is this loop's own numeric index bounded by cursors.length, not user input
      cursors[q] = cursor + 1
    }
  }
  const pinned = filters.pinnedNodeIds
  if (pinned && pinned.size > 0) {
    const have = new Set(picked.map((n) => n.id))
    for (const n of graph.nodes) {
      if (pinned.has(n.id) && !have.has(n.id)) picked.push(n)
    }
  }
  return picked
}

/** rankVisibleNodes plus the edges whose both endpoints survived — what the scene lays out. */
export function buildVisibleSubgraph(
  graph: ForceClusterGraph,
  filters: GraphFilters
): ForceClusterGraph {
  const nodes = rankVisibleNodes(graph, filters)
  const ids = new Set(nodes.map((n) => n.id))
  const edges = graph.edges.filter((e) => ids.has(e.from) && ids.has(e.to))
  return { nodes, edges }
}

/** Distinct sub-categories of one type with their node counts, largest first — what the sub-category chip row renders. */
export function subCategoriesOf(
  graph: ForceClusterGraph,
  type: ForceClusterNodeType
): { sub: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const node of graph.nodes) {
    if (node.type !== type) continue
    counts.set(node.sub, (counts.get(node.sub) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([sub, count]) => ({ sub, count }))
    .sort((a, b) => b.count - a.count || a.sub.localeCompare(b.sub))
}

/** Top 5D dimension values present across the graph (sorted by frequency desc) for filter chips. */
export function dimensionOptions(
  graph: ForceClusterGraph,
  topLimit = 8
): {
  roles: { value: string; count: number }[]
  geos: { value: string; count: number }[]
  profs: { value: string; count: number }[]
} {
  const roleCounts = new Map<string, number>()
  const geoCounts = new Map<string, number>()
  const profCounts = new Map<string, number>()
  for (const node of graph.nodes) {
    const d = node.dimensions
    if (!d) continue
    for (const r of d.role ?? []) roleCounts.set(r, (roleCounts.get(r) ?? 0) + 1)
    for (const g of d.geo ?? []) geoCounts.set(g, (geoCounts.get(g) ?? 0) + 1)
    if (d.prof) profCounts.set(d.prof, (profCounts.get(d.prof) ?? 0) + 1)
  }
  const top = (m: Map<string, number>, cap: number) =>
    [...m.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
      .slice(0, cap)
  return {
    roles: top(roleCounts, topLimit),
    geos: top(geoCounts, topLimit),
    profs: top(profCounts, topLimit),
  }
}

/**
 * Records whose name, alias (from `knowledge-core.json`), sub-category, id, or optional
 * full-text entry (`knowledge-text.json`) matches `query`, best matches first: exact label (0),
 * exact alias (0.5), label prefix (1), label substring (2), alias prefix (2.5), all words in
 * label (3), sub-category/id match (4), or full-text match (5).
 */
export function searchNodes(
  graph: ForceClusterGraph,
  query: string,
  limit = 8,
  knowledgeText?: KnowledgeTextFile | null
): ForceClusterNode[] {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const words = q.split(/\s+/)
  const bestScore = new Map<string, { node: ForceClusterNode; score: number }>()
  const byId = new Map<string, ForceClusterNode>()

  const recordMatch = (node: ForceClusterNode, score: number) => {
    const prev = bestScore.get(node.id)
    if (!prev || score < prev.score) bestScore.set(node.id, { node, score })
  }

  for (const node of graph.nodes) {
    byId.set(node.id, node)
    const label = node.label.toLowerCase()
    const rest = `${node.sub} ${node.id}`.toLowerCase()
    if (!words.every((w) => label.includes(w) || rest.includes(w))) continue
    const score =
      label === q
        ? 0
        : label.startsWith(q)
          ? 1
          : label.includes(q)
            ? 2
            : words.every((w) => label.includes(w))
              ? 3
              : 4
    recordMatch(node, score)
  }

  // KnowledgeReader alias search (e.g., "Kyber" -> ML-KEM, acronyms, former IDs)
  if (graph.reader) {
    const normQ = normName(query)
    if (normQ.length >= 2) {
      const aliases = graph.reader.core.aliases
      if (Object.hasOwn(aliases, normQ)) {
        // eslint-disable-next-line security/detect-object-injection -- normQ checked with Object.hasOwn
        for (const [id] of aliases[normQ]) {
          const node = byId.get(id)
          if (node) recordMatch(node, 0.5)
        }
      }
      // Prefix alias matches (bounded so large alias tables stay snappy)
      let prefixHits = 0
      for (const [alias, entries] of Object.entries(aliases)) {
        if (alias === normQ || !alias.startsWith(normQ)) continue
        for (const [id] of entries) {
          const node = byId.get(id)
          if (node) {
            recordMatch(node, 2.5)
            prefixHits += 1
          }
        }
        if (prefixHits >= 24) break
      }
    }
  }

  // Full-text fallback via lazy-loaded `knowledge-text.json` when label/alias search has room.
  if (knowledgeText && bestScore.size < limit && q.length >= 3) {
    for (const [id, entry] of Object.entries(knowledgeText.entries)) {
      if (bestScore.has(id)) continue
      const node = byId.get(id)
      if (!node) continue
      const body = `${entry.summary ?? ''} ${entry.full ?? ''}`.toLowerCase()
      if (words.every((w) => body.includes(w))) {
        recordMatch(node, 5)
        if (bestScore.size >= limit * 2) break
      }
    }
  }

  return [...bestScore.values()]
    .sort(
      (a, b) =>
        a.score - b.score ||
        b.node.degree - a.node.degree ||
        a.node.label.localeCompare(b.node.label)
    )
    .slice(0, limit)
    .map((s) => s.node)
}

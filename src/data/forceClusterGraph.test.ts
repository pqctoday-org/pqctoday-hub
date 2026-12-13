// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  buildForceClusterGraph,
  humanizeSub,
  isSymmetricRel,
  loadPatentsIntoGraph,
  relHeading,
  resolveGraphNodeId,
  type ForceClusterNodeType,
} from './forceClusterGraph'
import { DEFAULT_ENABLED_TYPES, NODE_TYPES } from '@/components/Navigate/graphVisuals'
import { dimensionOptions, filterNodes, searchNodes } from '@/components/Navigate/graphFilters'

describe('buildForceClusterGraph (knowledge-core.json)', () => {
  it('derives a real, non-trivial 17-category base graph and lazy-loads the 18th (Patents)', async () => {
    const graph = await buildForceClusterGraph()

    expect(graph.nodes.length).toBeGreaterThan(1000)
    expect(graph.edges.length).toBeGreaterThan(1000)
    expect(graph.patentsLoaded).toBe(false)

    // Every edge endpoint must resolve to a real node (no dangling refs after capping).
    const ids = new Set(graph.nodes.map((n) => n.id))
    for (const edge of graph.edges) {
      expect(ids.has(edge.from)).toBe(true)
      expect(ids.has(edge.to)).toBe(true)
    }

    // No duplicate node ids.
    expect(ids.size).toBe(graph.nodes.length)

    const byType = new Map<ForceClusterNodeType, number>(NODE_TYPES.map((t) => [t, 0]))
    for (const n of graph.nodes) byType.set(n.type, (byType.get(n.type) ?? 0) + 1)

    // All 17 base categories should have surviving nodes; patents stay 0 until lazy-loaded.
    for (const type of DEFAULT_ENABLED_TYPES) {
      expect(byType.get(type), `category ${type}`).toBeGreaterThan(0)
    }
    expect(byType.get('patent')).toBe(0)

    // Canonical knowledge-core relations must be present.
    const rels = new Set(graph.edges.map((e) => e.rel))
    expect(rels.has('intersects_with')).toBe(true)
    expect(rels.has('subset_of')).toBe(true)
    expect(rels.has('taught_in')).toBe(true)
    expect(rels.has('made_by')).toBe(true)
    expect(rels.has('certifies')).toBe(true)
    expect(rels.has('issued_to')).toBe(true)
    expect(rels.has('replaced_by')).toBe(true)
    expect(rels.has('implementation_attack_on')).toBe(true)

    // Lazy-loading the patents shard brings in Patent nodes and edges cleanly.
    const withPatents = await loadPatentsIntoGraph(graph)
    expect(withPatents.patentsLoaded).toBe(true)
    const patentNodes = withPatents.nodes.filter((n) => n.type === 'patent')
    expect(patentNodes.length).toBeGreaterThan(0)
  })

  it('shows sub-category labels as plain words, without underscores or PENDING markers', async () => {
    const graph = await buildForceClusterGraph()
    const subs = new Set(graph.nodes.map((n) => n.sub))
    for (const sub of subs) {
      expect(sub).not.toMatch(/_/)
      expect(sub).not.toMatch(/^PENDING/)
    }
  })

  it('humanizeSub spaces underscores, capitalises the first letter and keeps good labels', () => {
    expect(humanizeSub('certification_body')).toBe('Certification body')
    expect(humanizeSub('software_security')).toBe('Software security')
    expect(humanizeSub('telecom')).toBe('Telecom')
    expect(humanizeSub('Standards Body')).toBe('Standards Body')
    expect(humanizeSub('PENDING — needs human classification')).toBe('Unclassified')
  })

  it('resolves both canonical knowledge tags and legacy navigate-node URL IDs', async () => {
    const graph = await buildForceClusterGraph()
    expect(resolveGraphNodeId(graph, 'LIB:FIPS 203')).toBe('LIB:FIPS 203')
    expect(resolveGraphNodeId(graph, 'std-fips-203')).toBe('LIB:FIPS 203')
    expect(resolveGraphNodeId(graph, 'mech-ml-kem-768')).toBe('ALG:ml-kem-768')
  })

  it('supports KnowledgeReader alias search (e.g., Kyber -> ML-KEM)', async () => {
    const graph = await buildForceClusterGraph()
    const results = searchNodes(graph, 'Kyber')
    expect(results.some((n) => n.label.includes('ML-KEM'))).toBe(true)
  })

  it('derives multi-value sub-categories from knowledge-core fields on all 6 catalog kinds', async () => {
    const graph = await buildForceClusterGraph()
    for (const type of [
      'certbody',
      'product',
      'vendor',
      'usecase',
      'glossary',
      'leader',
    ] as const) {
      const subs = new Set(graph.nodes.filter((n) => n.type === type).map((n) => n.sub))
      expect(subs.size, `category ${type} should have multiple sub-categories`).toBeGreaterThan(1)
    }
  })

  it('supports 5D dimension filtering (role, geo, proficiency) and full-text search fallback', async () => {
    const graph = await buildForceClusterGraph()
    const dims = dimensionOptions(graph)
    expect(dims.roles.length).toBeGreaterThan(0)
    expect(dims.geos.length).toBeGreaterThan(0)
    expect(dims.profs.length).toBeGreaterThan(0)

    const filtered = filterNodes(graph, {
      enabledTypes: new Set(DEFAULT_ENABLED_TYPES),
      disabledSubs: new Set(),
      maxNodes: 288,
      roleFilter: dims.roles[0].value,
      geoFilter: dims.geos[0].value,
      profFilter: dims.profs[0].value,
    })
    expect(filtered.length).toBeGreaterThan(0)
    for (const n of filtered) {
      expect(n.dimensions?.role).toContain(dims.roles[0].value)
      expect(n.dimensions?.geo).toContain(dims.geos[0].value)
      expect(n.dimensions?.prof).toBe(dims.profs[0].value)
    }

    const firstNode = graph.nodes[0]
    const ftResults = searchNodes(graph, 'unique-quantum-sentinel-phrase', 8, {
      schema: 'knowledge-text/1',
      entries: {
        [firstNode.id]: {
          full: 'This record explains unique-quantum-sentinel-phrase in detail.',
        },
      },
    })
    expect(ftResults.map((n) => n.id)).toContain(firstNode.id)
  })
})

describe('connection headings and relation symmetry', () => {
  it('every relation in the graph has a plain heading in both directions', async () => {
    const graph = await buildForceClusterGraph()
    const rels = new Set(graph.edges.map((e) => e.rel))
    for (const rel of rels) {
      const out = relHeading(rel, 'outgoing')
      const inc = relHeading(rel, 'incoming')
      expect(out).not.toMatch(/_/)
      expect(inc).not.toMatch(/_/)
      expect(out.length).toBeGreaterThan(0)
      expect(inc.length).toBeGreaterThan(0)
    }
  })

  it('reads a one-way relation differently from each end, and a symmetric one the same', () => {
    expect(relHeading('governed_by', 'outgoing')).toBe('Governed by')
    expect(relHeading('governed_by', 'incoming')).toBe('Governs')
    expect(isSymmetricRel('governed_by')).toBe(false)

    expect(relHeading('intersects_with', 'outgoing')).toBe('Intersects with')
    expect(relHeading('intersects_with', 'incoming')).toBe('Intersects with')
    expect(isSymmetricRel('intersects_with')).toBe(true)

    expect(relHeading('equivalent', 'outgoing')).toBe('Equivalent to')
    expect(relHeading('equivalent', 'incoming')).toBe('Equivalent to')
    expect(isSymmetricRel('equivalent')).toBe(true)
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { beforeAll, describe, expect, it } from 'vitest'
import { buildForceClusterGraph, type ForceClusterGraph } from './forceClusterGraph'

let graph: ForceClusterGraph

beforeAll(async () => {
  graph = await buildForceClusterGraph()
})

describe('Explore graph: canonical knowledge-core links and child roll-up', () => {
  it('rolls up structural child links (module sections / workshop steps) to their parent module', () => {
    const moduleNodes = graph.nodes.filter((n) => n.type === 'module')
    expect(moduleNodes.length).toBeGreaterThan(50)
    // No structural child nodes exist directly in the 3D scene.
    expect(graph.nodes.some((n) => n.id.includes('#sec-') || n.id.includes('#step-'))).toBe(false)
    // Modules receive rolled-up taught_in / explained_in / practised_with links.
    const moduleIds = new Set(moduleNodes.map((n) => n.id))
    const moduleLinks = graph.edges.filter((e) => moduleIds.has(e.from) || moduleIds.has(e.to))
    expect(moduleLinks.length).toBeGreaterThan(1000)
  })

  it('links certifications to products/vendors and threats/attacks to mechanisms', () => {
    const certNodes = new Set(
      graph.nodes.filter((n) => n.type === 'certification').map((n) => n.id)
    )
    expect(certNodes.size).toBeGreaterThan(100)
    const certEdges = graph.edges.filter((e) => certNodes.has(e.from) || certNodes.has(e.to))
    expect(certEdges.length).toBeGreaterThan(100)

    const attackEdges = graph.edges.filter((e) => e.rel === 'implementation_attack_on')
    expect(attackEdges.length).toBeGreaterThan(50)
  })

  it('every node with an href has a valid internal route or external URL', () => {
    for (const node of graph.nodes) {
      if (!node.href) continue
      expect(node.href.startsWith('/') || node.href.startsWith('http')).toBe(true)
    }
  })

  it('deduplicates edges per (from, to, rel) so rolled-up links do not create duplicates', () => {
    const seen = new Set<string>()
    for (const e of graph.edges) {
      const key = `${e.from}|${e.to}|${e.rel}`
      expect(seen.has(key), `duplicate edge ${key}`).toBe(false)
      seen.add(key)
    }
  })
})

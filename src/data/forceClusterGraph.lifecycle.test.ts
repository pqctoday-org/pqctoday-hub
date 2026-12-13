// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { buildForceClusterGraph, isSymmetricRel, relHeading } from './forceClusterGraph'

describe('Explore graph with life-cycle links (knowledge-core.json)', () => {
  it('headings: Replaced by / Replaces, and not a symmetric relation', () => {
    expect(relHeading('replaced_by', 'outgoing')).toBe('Replaced by')
    expect(relHeading('replaced_by', 'incoming')).toBe('Replaces')
    expect(isSymmetricRel('replaced_by')).toBe(false)

    // Legacy supersedes key also remains supported.
    expect(relHeading('supersedes', 'outgoing')).toBe('Replaces')
    expect(relHeading('supersedes', 'incoming')).toBe('Replaced by')
    expect(isSymmetricRel('supersedes')).toBe(false)
  })

  it('carries canonical replaced_by links and checked successor passages from core.successors', async () => {
    const graph = await buildForceClusterGraph()
    const replacedEdges = graph.edges.filter((e) => e.rel === 'replaced_by')
    expect(replacedEdges.length).toBeGreaterThan(0)

    const withSuccessor = graph.nodes.filter((n) => n.successor)
    expect(withSuccessor.length).toBeGreaterThan(0)
    for (const n of withSuccessor) {
      expect(n.successor!.toId.length).toBeGreaterThan(0)
      expect(n.successor!.toLabel.length).toBeGreaterThan(0)
    }
    expect(withSuccessor.some((n) => n.successor!.passage.length > 0)).toBe(true)
  })
})

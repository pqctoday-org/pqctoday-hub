// SPDX-License-Identifier: AGPL-3.0-only
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  buildForceClusterGraph,
  type ForceClusterEdge,
  type ForceClusterGraph,
  type ForceClusterNode,
} from '@/data/forceClusterGraph'
import { NavigateDetailPanel } from './NavigateDetailPanel'

interface Connection {
  edge: ForceClusterEdge
  node: ForceClusterNode
  direction: 'outgoing' | 'incoming'
}

let graph: ForceClusterGraph
let nodesById: Map<string, ForceClusterNode>

beforeAll(async () => {
  graph = await buildForceClusterGraph()
  nodesById = new Map(graph.nodes.map((n) => [n.id, n]))
})

function connectionsOf(node: ForceClusterNode): Connection[] {
  const out: Connection[] = []
  for (const edge of graph.edges) {
    if (edge.from === node.id) {
      const other = nodesById.get(edge.to)
      if (other) out.push({ edge, node: other, direction: 'outgoing' })
    } else if (edge.to === node.id) {
      const other = nodesById.get(edge.from)
      if (other) out.push({ edge, node: other, direction: 'incoming' })
    }
  }
  return out
}

function renderPanel(node: ForceClusterNode, connections = connectionsOf(node)) {
  return render(
    <MemoryRouter>
      <NavigateDetailPanel
        node={node}
        connections={connections}
        onSelectNode={vi.fn()}
        onClose={vi.fn()}
      />
    </MemoryRouter>
  )
}

describe('NavigateDetailPanel — products listed under a trusted source', () => {
  it('names products citing a trusted source with the not-a-validation sentence', () => {
    const sourceWithProducts = graph.nodes.find(
      (n) =>
        n.type === 'certbody' &&
        graph.edges.some(
          (e) =>
            e.to === n.id && e.rel === 'sourced_from' && nodesById.get(e.from)?.type === 'product'
        )
    )
    expect(sourceWithProducts).toBeDefined()
    renderPanel(sourceWithProducts!)
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /^Products whose catalogue entry cites this source/,
      })
    ).toBeInTheDocument()
    expect(
      screen.getByText('A link records a reference in the dataset, not a validation.')
    ).toBeInTheDocument()
  })

  it('leaves a non-source node alone: its sourced_from group keeps the plain heading and has no note', () => {
    const product = graph.nodes.find(
      (n) =>
        n.type === 'product' && graph.edges.some((e) => e.from === n.id && e.rel === 'sourced_from')
    )
    expect(product).toBeDefined()
    renderPanel(product!)
    expect(screen.getByRole('heading', { level: 3, name: /^Sourced from/ })).toBeInTheDocument()
    expect(
      screen.queryByText('A link records a reference in the dataset, not a validation.')
    ).toBeNull()
  })
})

describe('NavigateDetailPanel — connection headings read in the direction a reader means', () => {
  it('a trusted source that governs a framework says "Governs", and the framework says "Governed by"', () => {
    const governing = graph.edges.find((e) => e.rel === 'governed_by')
    expect(governing).toBeDefined()
    const framework = nodesById.get(governing!.from)!
    const source = nodesById.get(governing!.to)!

    const { unmount } = renderPanel(source)
    expect(screen.getByRole('heading', { level: 3, name: /^Governs ·/ })).toBeInTheDocument()
    unmount()

    renderPanel(framework)
    expect(screen.getByRole('heading', { level: 3, name: /^Governed by ·/ })).toBeInTheDocument()
  })

  it('a symmetric relation (intersects_with) renders as one group with each neighbour listed once', () => {
    const node = graph.nodes.find(
      (n) =>
        graph.edges.some((e) => e.from === n.id && e.rel === 'intersects_with') &&
        graph.edges.some((e) => e.to === n.id && e.rel === 'intersects_with')
    )
    expect(node).toBeDefined()
    renderPanel(node!)
    expect(screen.getAllByRole('heading', { level: 3, name: /^Intersects with ·/ })).toHaveLength(1)
  })

  it('shows replacement notice when a node carries a checked successor passage', () => {
    const replaced = graph.nodes.find((n) => n.successor)
    expect(replaced).toBeDefined()
    renderPanel(replaced!)
    const notice = screen.getByTestId('navigate-successor-notice')
    expect(notice).toBeInTheDocument()
    expect(within(notice).getByText(/Replaced by/)).toBeInTheDocument()
  })

  it('shows lifecycle status and paid-standard chips when present', () => {
    const syntheticNode: ForceClusterNode = {
      id: 'LIB:TEST-PAID',
      label: 'ISO/IEC Test Standard',
      type: 'standard',
      sub: 'Standard',
      description: 'Test description.',
      degree: 0,
      status: 'deprecated',
      active: false,
      paid: true,
      verified: '2026-12-01',
    }
    renderPanel(syntheticNode, [])
    expect(screen.getByText('Expired')).toBeInTheDocument()
    expect(screen.getByText('Paid standard')).toBeInTheDocument()
    expect(screen.getByText(/Verified 2026-12-01/)).toBeInTheDocument()
  })
})

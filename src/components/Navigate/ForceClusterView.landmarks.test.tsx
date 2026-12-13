// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ForceClusterView } from './ForceClusterView'

vi.mock('@/data/forceClusterGraph', () => ({
  buildForceClusterGraph: vi.fn(async () => ({
    nodes: [],
    edges: [],
    byId: new Map(),
    neighbors: new Map(),
  })),
  loadPatentsIntoGraph: vi.fn(async (g) => g),
  resolveGraphNodeId: vi.fn(() => null),
}))

describe('ForceClusterView (/navigate) accessibility landmarks', () => {
  it('exposes an accessible <h1> heading without nesting a duplicate <main> inside MainLayout', () => {
    render(
      <MemoryRouter initialEntries={['/navigate']}>
        <ForceClusterView />
      </MemoryRouter>
    )
    expect(screen.queryByRole('main')).toBeNull()
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/Navigate: the PQC Today knowledge graph/i)
  })
})

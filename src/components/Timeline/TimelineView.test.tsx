// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the lanes are marked by data-lane, not by a role */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { TimelineView } from './TimelineView'
import { timelineData } from '../../data/timelineData'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import * as useSemanticSearchModule from '@/services/search/useSemanticSearch'

vi.mock('@/services/search/useSemanticSearch', async () => {
  const actual = await vi.importActual<typeof useSemanticSearchModule>(
    '@/services/search/useSemanticSearch'
  )
  return {
    ...actual,
    useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
  }
})
vi.mock('@/services/knowledge/knowledgeReader', () => ({
  loadKnowledgeReader: () => new Promise(() => {}),
}))

function Probe() {
  const loc = useLocation()
  return <div data-testid="location-search">{loc.search}</div>
}
const renderAt = (search = '') =>
  render(
    <MemoryRouter initialEntries={[`/timeline${search}`]}>
      <TimelineView />
      <Probe />
    </MemoryRouter>
  )

const TOTAL = timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events)).length

describe('TimelineView', () => {
  beforeEach(() => {
    usePersonaStore.getState().setRegion(null)
    usePersonaStore.setState({ selectedPersona: null })
  })

  it('has one H1 and states the count of events it shows', () => {
    renderAt()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Global Migration Timeline')
    expect(screen.getByText(`${TOTAL.toLocaleString('en-GB')} events`)).toBeInTheDocument()
  })

  it('region tiles add up to the events shown', () => {
    renderAt()
    const tiles = within(screen.getByRole('region', { name: 'Events by region' })).getAllByRole(
      'listitem'
    )
    const sum = tiles.reduce(
      (n, li) =>
        n + Number(li.querySelector('.type-section-title')?.textContent?.replace(/,/g, '') ?? 0),
      0
    )
    expect(sum).toBe(TOTAL)
  })

  it('has an Africa tile, no leftover tile, and the tiles total every event', () => {
    renderAt()
    const tiles = within(screen.getByRole('region', { name: 'Events by region' }))
    expect(tiles.getByRole('button', { name: /^Africa/ })).toBeInTheDocument()
    expect(tiles.queryByText('Other places')).not.toBeInTheDocument()
    const values = tiles
      .getAllByRole('listitem')
      .map((li) => Number(li.querySelector('.type-section-title')?.textContent?.replace(/,/g, '')))
    expect(values.reduce((a, b) => a + b, 0)).toBe(TOTAL)
  })

  it('a region tile is a button that writes ?region=', () => {
    renderAt()
    fireEvent.click(
      within(screen.getByRole('region', { name: 'Events by region' })).getByRole('button', {
        name: /^EU/i,
      })
    )
    expect(
      new URLSearchParams(screen.getByTestId('location-search').textContent ?? '').get('region')
    ).toBe('eu')
  })

  it('shows the lanes by phase and the Milestone / Phase facet', () => {
    renderAt()
    expect(screen.getByRole('heading', { name: 'Timeline' })).toBeInTheDocument()
    const filter = within(screen.getByRole('group', { name: 'Filter' }))
    expect(filter.getByRole('button', { name: /^Milestone/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    fireEvent.click(filter.getByRole('button', { name: /^Phase/ }))
    expect(
      new URLSearchParams(screen.getByTestId('location-search').textContent ?? '').get('kind')
    ).toBe('phase')
  })

  it('shows 8 phase lanes and every active event once', () => {
    const { container } = renderAt()
    const lanes = Array.from(container.querySelectorAll('[data-lane]'))
    expect(lanes.map((l) => l.getAttribute('data-lane'))).toEqual([
      'Discovery',
      'Testing',
      'Migration',
      'Standardization',
      'Guidance',
      'Policy',
      'Research',
      'Deadline',
    ])
    expect(lanes.map((l) => l.querySelector('.type-eyebrow')?.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^Testing and proof of concept/),
        expect.stringMatching(/^Policy and regulation/),
      ])
    )
    const ids = Array.from(container.querySelectorAll('[data-lane] ol > li button')).map((b) =>
      b.textContent?.trim()
    )
    const undated = container.querySelectorAll('[data-undated] li').length
    expect(ids.length + undated).toBe(TOTAL)
  })

  it('a search that matches nothing shows the empty state with Clear filters', () => {
    renderAt('?q=zzzz-no-such-record')
    expect(screen.getByText(/No dates match these filters/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })

  it('registers the data source with the page-actions store', () => {
    renderAt()
    const actions = usePageActionsStore.getState().current
    expect(actions?.title).toBe('Global Migration Timeline')
    expect(actions?.dataSource).toMatch(/timeline/i)
  })

  it('runs the semantic search over the timeline collection with the typed query', () => {
    renderAt('?q=hybrid')
    expect(useSemanticSearchModule.useSemanticSearch).toHaveBeenCalledWith(
      'timeline',
      'hybrid',
      expect.anything()
    )
  })
})

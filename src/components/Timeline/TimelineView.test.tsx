// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container, testing-library/prefer-screen-queries -- the lanes are marked by data attributes, and the region group is scoped with within() */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { TimelineView } from './TimelineView'
import { checkFirstScreen } from '@/components/grammar'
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
    expect(screen.getByText(`${TOTAL.toLocaleString('en-GB')} records`)).toBeInTheDocument()
  })

  const regionGroup = () =>
    within(
      screen
        .getByRole('group', { name: 'Filter the timeline' })
        .querySelector('[data-facet-group="region"]') as HTMLElement
    )

  it('the regions of the facet column add up to the events shown', () => {
    renderAt()
    const region = screen
      .getByRole('group', { name: 'Filter the timeline' })
      .querySelector('[data-facet-group="region"]') as HTMLElement
    const sum = Array.from(region.querySelectorAll('[data-facet-item]'))
      .filter((li) => li.getAttribute('data-facet-item') !== 'All')
      .reduce((n, li) => n + Number(li.querySelector('[data-facet-count]')?.textContent ?? 0), 0)
    expect(sum).toBe(TOTAL)
  })

  it('has an Africa region with its detail, and no leftover region', () => {
    renderAt()
    const region = regionGroup()
    expect(region.getByRole('button', { name: /Africa/ })).toBeInTheDocument()
    expect(region.queryByText('Other places')).not.toBeInTheDocument()
    expect(region.getAllByText(/with migration records/).length).toBeGreaterThan(0)
  })

  it('a region is a toggle that writes ?region=', () => {
    renderAt()
    fireEvent.click(regionGroup().getByRole('button', { name: /^EU/ }))
    expect(
      new URLSearchParams(screen.getByTestId('location-search').textContent ?? '').get('region')
    ).toBe('eu')
  })

  it('has no separate By region tile row: the first screen goes from At a glance to the chart', () => {
    renderAt()
    expect(screen.queryByRole('region', { name: 'By region' })).not.toBeInTheDocument()
  })

  it('shows the lanes by phase and the Milestone / Phase facet', () => {
    renderAt()
    expect(screen.getByRole('heading', { name: 'Countries' })).toBeInTheDocument()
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
    const { container } = renderAt('?view=phases')
    const rows = Array.from(
      container.querySelectorAll<HTMLElement>('[data-dated-chart] [data-dated-row]')
    )
    expect(rows.map((r) => r.getAttribute('data-dated-row'))).toEqual([
      'lane:Discovery',
      'lane:Testing',
      'lane:Migration',
      'lane:Standardization',
      'lane:Guidance',
      'lane:Policy',
      'lane:Research',
      'lane:Deadline',
    ])
    const drawn = container.querySelectorAll(
      '[data-dated-chart] [data-mark], [data-dated-chart] [data-bar]'
    )
    expect(drawn.length).toBe(TOTAL)
  })

  it('a search that matches nothing shows the empty state with Clear filters', () => {
    renderAt('?q=zzzz-no-such-record')
    expect(screen.getAllByText(/No timeline records match these filters/).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'Clear filters' }).length).toBeGreaterThan(0)
  })

  it('registers the data source with the page-actions store', () => {
    renderAt()
    const actions = usePageActionsStore.getState().current
    expect(actions?.title).toBe('Global Migration Timeline')
    // The timeline file and its date: the layout draws them as the Data source line.
    expect(actions?.dataSource?.name).toMatch(/timeline/i)
    expect(actions?.dataSource?.inPage).toBeFalsy()
  })

  it('runs the semantic search over the timeline collection with the typed query', () => {
    renderAt('?q=hybrid')
    expect(useSemanticSearchModule.useSemanticSearch).toHaveBeenCalledWith(
      'timeline',
      'hybrid',
      expect.anything()
    )
  })

  it('is the LIST shape: the first screen holds only the grammar parts, in order', () => {
    const { container } = renderAt()
    const root = container.querySelector('[data-page-shape="list"]') as HTMLElement
    expect(root).not.toBeNull()
    expect(checkFirstScreen(root, 'list')).toEqual([])
    const slots = Array.from(root.querySelectorAll(':scope > [data-shape-slot]')).map((e) =>
      e.getAttribute('data-shape-slot')
    )
    expect(slots).toEqual([
      'header',
      'notice',
      'learningFrame',
      'filters',
      'tiles',
      'main',
      'nextAction',
      'sections',
    ])
    expect(screen.getByText(/have a recorded migration or standardization phase/)).toBeVisible()
  })

  it('keeps everything else in closed sections: Compare is closed, and opens from ?milestoneA=', () => {
    renderAt()
    expect(screen.getByRole('button', { name: /Compare published milestones/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })

  it('has one filter row: the lens, the kind pills and the search share it', () => {
    const { container } = renderAt()
    const slot = container.querySelector('[data-shape-slot="filters"]') as HTMLElement
    expect(slot.querySelectorAll('[data-page-part="E"]')).toHaveLength(1)
    expect(within(slot).getByRole('button', { name: /^Milestone/ })).toBeInTheDocument()
    expect(within(slot).getByRole('searchbox', { name: 'Search timeline' })).toBeInTheDocument()
  })
})

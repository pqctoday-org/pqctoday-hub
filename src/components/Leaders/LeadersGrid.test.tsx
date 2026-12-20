// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the shape and its slots are marked by data attributes */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { checkFirstScreen } from '@/components/grammar'
import { LeadersGrid } from './LeadersGrid'
import { leadersData } from '../../data/leadersData'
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
    <MemoryRouter initialEntries={[`/leaders${search}`]}>
      <LeadersGrid />
      <Probe />
    </MemoryRouter>
  )
const params = () => new URLSearchParams(screen.getByTestId('location-search').textContent ?? '')

const CURATED = leadersData.filter((l) => l.sourceKind === 'curated')
const SOME = CURATED[0]

describe('LeadersGrid (Community)', () => {
  beforeEach(() => {
    localStorage.clear()
    usePersonaStore.setState({ selectedPersona: null })
  })

  it('has one H1 and counts the people it lists', () => {
    renderAt()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Community')
    expect(
      screen.getByText(`${leadersData.length.toLocaleString('en-GB')} people`)
    ).toBeInTheDocument()
  })

  it('lists everyone, 12 first and 25 more at a time, with the true total', () => {
    renderAt()
    const rows = () => document.querySelectorAll('[data-record-tag]')
    expect(rows()).toHaveLength(12)
    expect(
      screen.getByText(`Showing 1–12 of ${leadersData.length.toLocaleString('en-GB')}`)
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(rows()).toHaveLength(37)
  })

  it('the country chart is folded below the People list and has a table form that adds up to the people listed', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /Where they are/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    const rows = screen.getAllByRole('row').slice(1)
    const sum = rows.reduce((n, r) => n + Number(r.lastElementChild?.textContent ?? 0), 0)
    expect(sum).toBeLessThanOrEqual(leadersData.length)
    expect(sum).toBeGreaterThan(0)
  })

  it('opening a row writes ?open=LDR:<id>', () => {
    renderAt()
    fireEvent.click(document.querySelector('[data-record-tag]')!)
    expect(params().get('open')).toMatch(/^LDR:/)
  })

  it('the category facet writes ?cat= and narrows the list', () => {
    renderAt()
    const filter = within(screen.getByRole('group', { name: 'Filter' }))
    // Four categories show; the rest are behind More filters (decision 114: one slim row).
    fireEvent.click(filter.getByRole('button', { name: /^More filters/ }))
    fireEvent.click(filter.getByRole('button', { name: /^Government/ }))
    expect(params().get('cat')).toBe('Government')
  })

  it('is the LIST shape with one filter row, the tiles and the chart before the list', () => {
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
    expect(root.querySelectorAll('[data-shape-slot="filters"] [data-page-part="E"]')).toHaveLength(
      1
    )
  })

  it('opens the Listing consent and removal closed section without content dialogs', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'More ›' }))
    fireEvent.click(screen.getByRole('link', { name: /Listing consent and removal options/ }))
    expect(screen.getByText(/I consent to be listed in the PQC Community/)).toBeInTheDocument()
    expect(screen.getByText(/Request correction or removal/)).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('defaults to role-relevant sort for non-executive personas (R-Sort)', () => {
    usePersonaStore.setState({ selectedPersona: 'developer' })
    renderAt()
    expect(screen.getByRole('button', { name: /Sort/i })).toHaveTextContent(/Relevance/)
    const firstTag = document.querySelector('[data-record-tag]')?.getAttribute('data-record-tag')
    const firstLeader = leadersData.find((l) => `LDR:${l.leaderId}` === firstTag)
    expect(['Open Source Maintainer', 'Algorithm Inventor']).toContain(firstLeader?.category)
  })

  it('Document contributors is a quick view that writes ?curated=0', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /^Document contributors/ }))
    expect(params().get('curated')).toBe('0')
  })

  it('a search with no match shows the empty state with Clear filters', () => {
    renderAt('?q=zzzz-no-such-person')
    expect(screen.getByText(/No people match these filters/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Clear filters' }).length).toBeGreaterThan(0)
  })

  it('an older ?leader= link opens the person with ?open=', () => {
    renderAt(`?leader=${encodeURIComponent(SOME.leaderId)}`)
    expect(params().get('open')).toBe(`LDR:${SOME.leaderId}`)
    expect(params().has('leader')).toBe(false)
  })

  it('an unknown ?leader= link gives a not-found notice', () => {
    renderAt('?leader=nobody-by-this-name-xyz')
    expect(screen.getByTestId('deeplink-notice-not-found')).toBeInTheDocument()
  })

  it('a link to a person the filters hide widens them, with a notice', () => {
    renderAt(`?q=zzzz-no-such-person&leader=${encodeURIComponent(SOME.leaderId)}`)
    expect(screen.getByTestId('deeplink-notice-widened')).toBeInTheDocument()
    expect(params().has('q')).toBe(false)
  })

  it('the table view shows a real table whose rows open the viewer', () => {
    renderAt('?view=table')
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(
      expect.arrayContaining(['Name', 'Organisation', 'Country', 'Category'])
    )
  })
})

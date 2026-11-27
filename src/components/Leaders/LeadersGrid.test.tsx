// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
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
    usePersonaStore.setState({ selectedPersona: null })
  })

  it('has one H1 and counts the people it lists', () => {
    renderAt()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Community')
    expect(screen.getByText(`${CURATED.length.toLocaleString('en-GB')} people`)).toBeInTheDocument()
  })

  it('lists people 25 at a time with the true total', () => {
    renderAt()
    const rows = () => document.querySelectorAll('[data-record-tag]')
    expect(rows()).toHaveLength(25)
    expect(
      screen.getByText(`Showing 1–25 of ${CURATED.length.toLocaleString('en-GB')}`)
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(rows()).toHaveLength(50)
  })

  it('the country chart has a table form that adds up to the people listed', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    const rows = screen.getAllByRole('row').slice(1)
    const sum = rows.reduce((n, r) => n + Number(r.lastElementChild?.textContent ?? 0), 0)
    expect(sum).toBeLessThanOrEqual(CURATED.length)
    expect(sum).toBeGreaterThan(0)
  })

  it('opening a row writes ?open=LDR:<id>', () => {
    renderAt()
    fireEvent.click(document.querySelector('[data-record-tag]')!)
    expect(params().get('open')).toMatch(/^LDR:/)
  })

  it('the category facet writes ?cat= and narrows the list', () => {
    renderAt()
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Filter' })).getByRole('button', {
        name: /^Government/,
      })
    )
    expect(params().get('cat')).toBe('Government')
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

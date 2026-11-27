// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LibraryViewRedesign } from './LibraryViewRedesign'
import { usePersonaStore } from '@/store/usePersonaStore'
import { libraryData } from '@/data/libraryData'
import { LIBRARY_CATEGORIES } from '@/data/libraryData'
import { slugify } from '@/components/grammar'
import { documentTypeCounts } from './libraryLens'
import { shownTotal } from './libraryTestHelpers'

vi.mock('@/data/csvUtils', async (importOriginal) =>
  (await import('@/test/fixtures/libraryCorpus')).withLibraryCorpusSlice(await importOriginal())
)
vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
const mockPhone = vi.hoisted(() => ({ on: false }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => mockPhone.on }))

function Probe() {
  return <output data-testid="loc">{useLocation().search}</output>
}
const renderAt = (search = '', props: { blockStatus?: object } = {}) =>
  render(
    <MemoryRouter initialEntries={[`/library${search}`]}>
      <LibraryViewRedesign {...props} />
      <Probe />
    </MemoryRouter>
  )
const params = () => new URLSearchParams(screen.getByTestId('loc').textContent ?? '')

beforeEach(() => {
  usePersonaStore.getState().setPersona(null)
  mockPhone.on = false
})

describe('LibraryViewRedesign (mockup layout)', { timeout: 60_000 }, () => {
  it('first screen order: eyebrow, title, Lens row, Type row, At a glance, Documents', () => {
    renderAt()
    const html = document.body.innerHTML
    const at = (s: string) => html.indexOf(s)
    expect(screen.getByText('Library')).toHaveClass('type-eyebrow')
    const order = [
      'PQC Library',
      'aria-label="Lens"',
      'data-facet-key="type"',
      'At a glance',
      '>Documents<',
    ].map(at)
    expect(order.every((n) => n >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(within(screen.getByRole('group', { name: 'Lens' })).getAllByRole('button')).toHaveLength(
      5
    )
  })

  it('the For-you line opens the role text on demand', () => {
    usePersonaStore.getState().setPersona('architect')
    renderAt()
    expect(screen.getByText(/For you, Security Architect:/)).toBeInTheDocument()
    expect(screen.getByTestId('persona-page-note')).toBeInTheDocument()
  })

  it('the four doors are the tiles; a door opens its list and its chip clears it', () => {
    renderAt()
    const learn = libraryData.filter((d) => d.purpose === 'education').length
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(`${learn.toLocaleString('en-GB')}\\s*Learn`),
      })
    )
    expect(params().get('purpose')).toBe('education')
    expect(params().get('prefs')).toBe('off')
    expect(shownTotal()).toBe(learn)
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Active filters' })).getByRole('button', {
        name: 'Learn',
      })
    )
    expect(params().has('purpose')).toBe(false)
  })

  it('a left column holds quick views, categories and lifecycle with counts, and closed groups for the rest', () => {
    renderAt('?prefs=off')
    const column = within(screen.getByRole('complementary', { name: 'Filter the documents' }))
    for (const g of ['Quick views', 'Categories', 'Lifecycle status'])
      expect(column.getByRole('button', { name: g, expanded: true })).toBeInTheDocument()
    for (const g of [
      'Organization',
      'Algorithm family',
      'Research topic',
      'Purpose',
      'NIST CSWP 39',
    ])
      expect(column.getByRole('button', { name: g, expanded: false })).toBeInTheDocument()
    expect(
      column.getByRole('button', { name: /^Certification starter set\s*\d+$/ })
    ).toBeInTheDocument()
    // a category row filters the list and shows its count
    const cat = column
      .getAllByRole('button', { pressed: false })
      .find((b) => /^KEM\s*\d+$/.test(b.textContent ?? ''))!
    fireEvent.click(cat)
    expect(params().get('cat')).toBe('KEM')
    expect(shownTotal()).toBe(libraryData.filter((d) => d.categories.includes('KEM')).length)
  })

  it('a row is rich: type chip, ID, publisher, date, summary, topics, Trust, bookmark and Open source', () => {
    renderAt('?prefs=off')
    const item = libraryData.find((d) => d.referenceId === 'FIPS 203')!
    const row = document.querySelector(`[data-record-tag="LIB:${item.referenceId}"]`) as HTMLElement
    expect(within(row).getByText(item.documentTitle)).toBeInTheDocument()
    expect(within(row).getByText(new RegExp(`^${item.referenceId} · `))).toBeInTheDocument()
    expect(within(row).getByText(item.shortDescription.trim())).toBeInTheDocument()
    expect(within(row).getByText(/^Trust \d+$/)).toBeInTheDocument()
    expect(within(row).getByText('Source process:')).toBeInTheDocument()
    const box = row.closest('li')!
    expect(within(box).getByRole('button', { name: /bookmark/ })).toBeInTheDocument()
    expect(within(box).getByRole('link', { name: /./ })).toHaveAttribute('target', '_blank')
  })

  it('the sort control, the Rows/Cards/Table switch and Advanced search sit with the Documents heading', () => {
    renderAt('?prefs=off')
    const heading = () => screen.getByRole('heading', { name: 'Documents' }).parentElement!
    expect(within(heading()).getByRole('button', { name: /Most referenced/ })).toBeInTheDocument()
    fireEvent.click(within(heading()).getByRole('button', { name: 'Cards' }))
    expect(params().get('view')).toBe('cards')
    expect(document.querySelectorAll('[data-record-tag]').length).toBeGreaterThan(0)
    fireEvent.click(within(heading()).getByRole('button', { name: 'Table' }))
    expect(params().get('view')).toBe('table')
    fireEvent.click(within(heading()).getByRole('button', { name: 'Advanced search' }))
    expect(screen.getByRole('searchbox', { name: 'Advanced search' })).toBeInTheDocument()
  })

  it('?type=<document type> filters by type; an older ?type=<category> still reads as the category', () => {
    const top = documentTypeCounts(libraryData)[0]
    const { unmount } = renderAt(`?type=${top.slug}`)
    expect(shownTotal()).toBe(top.count)
    unmount()
    const cat = LIBRARY_CATEGORIES[0]
    renderAt(`?type=${slugify(cat)}`)
    expect(shownTotal()).toBe(libraryData.filter((d) => d.categories.includes(cat)).length)
  })

  it('a lens choice (Proficiency) filters the list to documents read for it', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: 'Proficiency' }))
    const options = screen.getAllByRole('option')
    fireEvent.click(options[1]) // the first real choice after "All"
    expect(params().get('prof')).toBeTruthy()
    expect(shownTotal()).toBeLessThan(libraryData.length)
    expect(shownTotal()).toBeGreaterThan(0)
  })

  it('a role narrows the list by default; the Role pill shows it and All roles (prefs=off) lists everything', () => {
    usePersonaStore.getState().setPersona('architect')
    renderAt()
    const narrowed = shownTotal()
    expect(narrowed).toBeLessThan(libraryData.length)
    const role = within(screen.getByRole('group', { name: 'Lens' })).getByRole('button', {
      name: 'Role',
    })
    expect(role).toHaveTextContent('Role: Security Architect')
    fireEvent.click(role)
    fireEvent.click(screen.getByRole('option', { name: 'All roles' }))
    expect(params().get('prefs')).toBe('off')
    expect(shownTotal()).toBe(libraryData.length)
    expect(role).toHaveTextContent(/^Role\s*▾$/)
  })

  it('?prefs=on still narrows; with no role chosen the Role pill is off and the list is everything', () => {
    renderAt('?prefs=on')
    expect(shownTotal()).toBe(libraryData.length)
    expect(
      within(screen.getByRole('group', { name: 'Lens' })).getByRole('button', { name: 'Role' })
    ).toBeDisabled()
  })

  it('a "New & updated" pill filters to new or updated documents; their rows carry a New or Updated chip', () => {
    renderAt('?prefs=off')
    const fresh = libraryData.filter((d) => d.status === 'New' || d.status === 'Updated')
    const pill = screen.getAllByRole('button', { name: /^New & updated/ })[0]
    fireEvent.click(pill)
    expect(params().get('qv')).toBe('new')
    expect(shownTotal()).toBe(fresh.length)
    if (fresh.length > 0) {
      const row = document.querySelector('[data-record-tag]') as HTMLElement
      expect(within(row).getByText(/^(New|Updated)$/)).toHaveAttribute(
        'data-chip-family',
        'freshness'
      )
    }
  })

  it('the Documents block shows its error with Try again, and the rest of the page stays', () => {
    renderAt('', { blockStatus: { documents: 'error' } })
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t load documents.')
    expect(screen.getByText('At a glance')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(shownTotal()).toBe(libraryData.length)
  })

  it('on a phone the Lens and Type rows move into the Filters sheet', () => {
    mockPhone.on = true
    renderAt()
    expect(screen.queryByRole('group', { name: 'Lens' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    expect(screen.getByRole('group', { name: 'Lens' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Filters' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search library' })).toBeInTheDocument()
  })
})

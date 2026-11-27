// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LibraryViewRedesign } from './LibraryViewRedesign'
import { usePersonaStore } from '@/store/usePersonaStore'
import { libraryData } from '@/data/libraryData'
import { LIBRARY_CATEGORIES } from '@/data/libraryData'
import { slugify } from '@/components/grammar'
import { documentTypeCounts, statusTileOf } from './libraryLens'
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
    expect(screen.getByRole('button', { name: /^Filters/ })).toBeInTheDocument() // the sheet for everything else
  })

  it('the For-you line opens the role text on demand', () => {
    usePersonaStore.getState().setPersona('architect')
    renderAt()
    expect(screen.getByText(/For you, Security Architect:/)).toBeInTheDocument()
    expect(screen.getByTestId('persona-page-note')).toBeInTheDocument()
  })

  it('the four tiles count the library; a status tile filters the list and its chip clears it', () => {
    renderAt()
    const published = libraryData.filter((d) => statusTileOf(d) === 'published').length
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(`${published.toLocaleString('en-GB')}\\s*published`),
      })
    )
    expect(params().get('status')).toBe('published')
    expect(shownTotal()).toBe(published)
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Active filters' })).getByRole('button', {
        name: 'published',
      })
    )
    expect(params().has('status')).toBe(false)
    expect(shownTotal()).toBe(libraryData.length)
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

  it('a persona narrows the list only when asked (?prefs=on)', () => {
    usePersonaStore.getState().setPersona('architect')
    renderAt()
    expect(shownTotal()).toBe(libraryData.length)
    expect(screen.queryByRole('button', { name: 'Narrowed to your role' })).toBeNull()
  })

  it('the Documents block shows its error with Try again, and the rest of the page stays', () => {
    renderAt('', { blockStatus: { documents: 'error' } })
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t load documents.')
    expect(screen.getByText('At a glance')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(shownTotal()).toBe(libraryData.length)
  })

  it('the sort words follow the default order ("most linked first")', () => {
    renderAt()
    expect(screen.getByText('most linked first')).toBeInTheDocument()
  })

  it('on a phone the Lens and Type rows move into the Filters sheet', () => {
    mockPhone.on = true
    renderAt()
    expect(screen.queryByRole('group', { name: 'Lens' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    expect(screen.getByRole('group', { name: 'Lens' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search library' })).toBeInTheDocument()
  })
})

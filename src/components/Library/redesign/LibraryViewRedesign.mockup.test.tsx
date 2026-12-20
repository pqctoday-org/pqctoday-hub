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
  localStorage.clear()
  usePersonaStore.getState().setPersona(null)
  mockPhone.on = false
})

describe('LibraryViewRedesign (mockup layout)', { timeout: 60_000 }, () => {
  it('first screen order: title, ONE filter row (lens, then type), At a glance, Documents', () => {
    renderAt()
    const html = document.body.innerHTML
    const at = (s: string) => html.indexOf(s)
    expect(screen.getByRole('heading', { level: 1, name: 'PQC Library' })).toBeInTheDocument()
    // decision 114: the lens pills and the type pills share one row
    const row = document.querySelector('[data-facet-key="type"]') as HTMLElement
    expect(within(row).getByRole('group', { name: 'Lens' })).toBeInTheDocument()
    const order = [
      'PQC Library',
      'aria-label="Lens"',
      'aria-label="Filter"',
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

  it('a row puts summary before metadata (R-Order): type chip, title, lifecycle, bookmark and Open source; summary then ID, publisher, date; Trust and the source process behind the expand', () => {
    renderAt('?prefs=off')
    const item = libraryData.find((d) => d.referenceId === 'FIPS 203')!
    const row = document.querySelector(`[data-record-tag="LIB:${item.referenceId}"]`) as HTMLElement
    expect(within(row).getByText(item.documentTitle)).toBeInTheDocument()
    const summaryEl = within(row).getByText(item.shortDescription.trim())
    expect(summaryEl).toHaveClass('line-clamp-2')
    const metaEl = within(row).getByText(new RegExp(`^${item.referenceId} · `))
    expect(metaEl).toBeInTheDocument()
    const box = row.closest('li')!
    expect(within(box).getByRole('button', { name: /bookmark/ })).toBeInTheDocument()
    expect(within(box).getByRole('link', { name: /./ })).toHaveAttribute('target', '_blank')
    const details = box.querySelector('[data-row-details]') as HTMLElement
    expect(details).not.toBeVisible()
    fireEvent.click(
      within(box).getByRole('button', { name: `Show details of ${item.documentTitle}` })
    )
    expect(details).toBeVisible()
    expect(within(details).getByText(/^Trust \d+$/)).toBeInTheDocument()
    expect(within(details).getByText('Source process:')).toBeInTheDocument()
  })

  it('the sort control, the Rows/Cards/Table switch and Advanced search sit with the Documents heading', () => {
    renderAt('?prefs=off')
    const heading = () => screen.getByRole('heading', { name: 'Documents' }).parentElement!
    expect(within(heading()).getByRole('button', { name: /Most referenced/ })).toBeInTheDocument()
    fireEvent.click(within(heading()).getByRole('radio', { name: 'Cards' }))
    expect(params().get('view')).toBe('cards')
    expect(document.querySelectorAll('[data-record-tag]').length).toBeGreaterThan(0)
    // view tools have their own look, not the filter pills'
    expect(heading().querySelectorAll('[data-view-tool]').length).toBe(3)
    fireEvent.click(within(heading()).getByRole('radio', { name: 'Table' }))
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

  it('a "New & updated" quick view (in the column, not the Type row) filters to new or updated documents; their rows carry a New or Updated chip', () => {
    renderAt('?prefs=off')
    const fresh = libraryData.filter((d) => d.status === 'New' || d.status === 'Updated')
    const typeRow = document.querySelector('[data-facet-key="type"]') as HTMLElement
    expect(within(typeRow).queryByRole('button', { name: /^New & updated/ })).toBeNull()
    const pill = within(
      screen.getByRole('complementary', { name: 'Filter the documents' })
    ).getByRole('button', { name: /^New & updated/ })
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

  it('on a phone one row holds Filters and the search; Lens, Type and the quick views are in the Filters sheet', () => {
    mockPhone.on = true
    renderAt()
    expect(screen.getByRole('searchbox', { name: 'Search library' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Quick views' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'Lens' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    expect(screen.getByRole('group', { name: 'Lens' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Quick views' })).toHaveClass('flex-nowrap')
    expect(screen.getAllByRole('searchbox', { name: 'Search library' })).toHaveLength(1)
  })

  it('the count chip carries the active and deprecated counts as its hover note; no caption line sits above the list', () => {
    renderAt()
    expect(document.querySelector('[data-caption]')).toBeNull()
    const chip = document.querySelector('[data-chip-count]') as HTMLElement
    expect(chip.getAttribute('title')).toMatch(/^\d+ active( · \d+ deprecated)?/)
  })

  it('each door tile carries its one-line hint, and the At a glance caption says purpose views are not publisher classifications', () => {
    renderAt()
    for (const hint of [
      'All sources in this view',
      'Research, analysis & explainers',
      'Standards, specs & policy',
      'Guidance & report picks',
    ])
      expect(screen.getByText(hint)).toBeInTheDocument()
    // the note sits behind the At a glance ⓘ, not as a paragraph above the list
    const note = screen.getByText(/they are not classifications assigned by the publishers/)
    expect(note).not.toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'About At a glance' }))
    expect(note).toBeVisible()
  })

  it('a "Recently changed" strip shows the new and updated documents, and See all opens that list', () => {
    renderAt()
    const fresh = libraryData.filter((d) => d.status === 'New' || d.status === 'Updated')
    if (fresh.length === 0) return
    const strip = screen.getByRole('region', { name: 'Recently changed' })
    expect(within(strip).getByText(`${fresh.length} docs`)).toBeInTheDocument()
    expect(within(strip).getAllByRole('button', { name: /^Open / }).length).toBe(
      Math.min(16, fresh.length)
    )
    fireEvent.click(within(strip).getByRole('button', { name: 'See all' }))
    expect(params().get('qv')).toBe('new')
    expect(params().get('prefs')).toBe('off')
    expect(shownTotal()).toBe(fresh.length)
  })

  it('"Start here" shows three picks only when a role is set', () => {
    const { unmount } = renderAt()
    expect(screen.queryByRole('region', { name: /^Start here/ })).toBeNull()
    unmount()
    usePersonaStore.getState().setPersona('architect')
    renderAt('?prefs=off')
    const row = screen.getByRole('region', { name: 'Start here — picked for Architect' })
    expect(within(row).getAllByRole('button').length).toBeGreaterThan(0)
    expect(within(row).getAllByRole('button').length).toBeLessThanOrEqual(3)
    fireEvent.click(within(row).getAllByRole('button')[0])
    expect(params().get('open')).toMatch(/^LIB:/)
  })

  it('a category put forward for the reader’s role carries a visible star in the column', () => {
    usePersonaStore.getState().setPersona('architect')
    renderAt()
    const column = within(screen.getByRole('complementary', { name: 'Filter the documents' }))
    expect(document.querySelectorAll('[data-facet-emphasis]').length).toBeGreaterThan(0)
    expect(column.getAllByText('For your role').length).toBeGreaterThan(0)
  })

  it('Table view lists the documents that build on a document under it, behind a toggle', () => {
    renderAt('?prefs=off&view=table')
    const withKids = libraryData.find((d) => (d.children?.length ?? 0) > 0)
    if (!withKids) return
    const toggle = screen.getAllByRole('button', {
      name: /^Show the \d+ documents? that build on /,
    })[0]
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const before = document.querySelectorAll('tbody tr').length
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.querySelectorAll('tbody tr').length).toBeGreaterThan(before)
  })

  it('Recently changed and Start here follow the Documents list, open, in that order', () => {
    usePersonaStore.getState().setPersona('architect')
    // make sure something is new, whatever the catalogue slice holds
    const marked = libraryData.slice(0, 2).map((d) => [d, d.status] as const)
    for (const [d] of marked) d.status = 'New'
    const restore = () => {
      for (const [d, was] of marked) d.status = was
    }
    renderAt('?prefs=off')
    const documents = screen.getByRole('heading', { name: 'Documents' })
    const strip = screen.getByRole('region', { name: 'Recently changed' })
    const start = screen.getByRole('region', { name: /^Start here/ })
    const after = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(after(documents, strip)).toBe(true)
    expect(after(strip, start)).toBe(true)
    // not collapsed: their cards are there
    expect(within(strip).getAllByRole('button', { name: /^Open / }).length).toBeGreaterThan(0)
    expect(within(start).getAllByRole('button').length).toBeGreaterThan(0)
    restore()
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LibraryViewRedesign } from './LibraryViewRedesign'
import { usePersonaStore } from '@/store/usePersonaStore'
import { libraryData } from '@/data/libraryData'

vi.mock('@/data/csvUtils', async (importOriginal) =>
  (await import('@/test/fixtures/libraryCorpus')).withLibraryCorpusSlice(await importOriginal())
)
vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

function Probe() {
  return <output data-testid="loc">{useLocation().search}</output>
}
const renderAt = (search = '') =>
  render(
    <MemoryRouter initialEntries={[`/library${search}`]}>
      <LibraryViewRedesign />
      <Probe />
    </MemoryRouter>
  )
const params = () => new URLSearchParams(screen.getByTestId('loc').textContent ?? '')

beforeEach(() => usePersonaStore.getState().setPersona(null))

describe('LibraryViewRedesign (grammar)', { timeout: 60_000 }, () => {
  it('has one H1 and counts the documents from the data', () => {
    renderAt('?prefs=off')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getByText(`${libraryData.length.toLocaleString('en-GB')} records`)
    ).toBeInTheDocument()
  })

  it('lists documents 25 at a time with the true total', () => {
    renderAt('?prefs=off')
    expect(document.querySelectorAll('[data-record-tag]')).toHaveLength(
      Math.min(25, libraryData.length)
    )
    expect(
      screen.getByText(
        `Showing 1–${Math.min(25, libraryData.length)} of ${libraryData.length.toLocaleString('en-GB')}`
      )
    ).toBeInTheDocument()
  })

  it('the type facet writes ?type=<slug> and the cards/table switch (in the Filters sheet) writes ?view=table', () => {
    renderAt('')
    const filter = within(screen.getByRole('group', { name: 'Filter' }))
    // The first pill is All; the next is the document type with most documents.
    expect(filter.getAllByRole('button')[0]).toHaveTextContent('All')
    fireEvent.click(filter.getAllByRole('button')[1])
    expect(params().get('type')).toMatch(/^[a-z0-9-]+$/)
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Table' }))
    expect(params().get('view')).toBe('table')
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(
      expect.arrayContaining(['Title', 'Issued by', 'Status'])
    )
  })

  it('opening a row writes ?open=LIB:<reference id>', () => {
    renderAt('?prefs=off')
    fireEvent.click(document.querySelector('[data-record-tag]')!)
    expect(params().get('open')).toMatch(/^LIB:/)
  })

  it('a search with no match shows the empty state with Clear filters', () => {
    renderAt('?prefs=off&q=zzzz-no-such-document')
    expect(screen.getByText(/No library records match these filters/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Clear filters' }).length).toBeGreaterThan(0)
  })
})

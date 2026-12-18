// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import axe from 'axe-core'
import { CommandPalette } from './CommandPalette'
const mocks = vi.hoisted(() => ({
  searchWithHidden: vi.fn(),
  getSearchIndex: vi.fn(),
  searchInstant: vi.fn(),
}))
vi.mock('@/services/search/SearchIndex', () => ({
  searchWithHidden: mocks.searchWithHidden,
  getSearchIndex: mocks.getSearchIndex,
}))
// The palette shows fast instant results while the full index loads; stub them so each
// test controls whether any option is on screen (default: none).
vi.mock('@/services/search/instantSearch', () => ({ searchInstant: mocks.searchInstant }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
beforeEach(() => {
  mocks.searchWithHidden.mockReset()
  mocks.getSearchIndex.mockResolvedValue({})
  mocks.searchInstant.mockReset()
  mocks.searchInstant.mockResolvedValue([])
})
const renderPalette = () =>
  render(
    <MemoryRouter>
      <CommandPalette isOpen onClose={vi.fn()} />
    </MemoryRouter>
  )
describe('Search suggestions and results semantics', () => {
  it('uses a labelled suggestions group and preserves native Enter activation of an example query', async () => {
    const user = userEvent.setup()
    mocks.searchWithHidden.mockResolvedValue({ results: [], hidden: [] })
    renderPalette()
    expect(screen.getByRole('group', { name: 'Search suggestions' })).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    const input = screen.getByRole('combobox', { name: 'Search' })
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveAttribute('aria-controls', 'command-palette-listbox')
    const audit = await axe.run(screen.getByRole('dialog'), {
      runOnly: {
        type: 'rule',
        values: ['aria-required-attr', 'aria-required-children', 'aria-valid-attr-value'],
      },
    })
    expect(audit.violations).toEqual([])
    // Let the palette's delayed initial-focus transition finish before navigating away.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 75))
    })
    screen.getByRole('button', { name: 'ML-DSA' }).focus()
    await user.keyboard('{Enter}')
    expect(input).toHaveValue('ML-DSA')
    await screen.findByText(/No results/)
    expect(screen.getByRole('group', { name: 'Search status' })).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
  it('exposes listbox only for rendered options and returns to status on a failed search', async () => {
    mocks.searchWithHidden.mockResolvedValue({
      results: [
        {
          id: 'sample-hit',
          source: 'library',
          title: 'Sample result',
          content: 'Sample content',
          score: 1,
          match: {},
        },
      ],
      hidden: [],
    })
    renderPalette()
    const input = screen.getByRole('combobox', { name: 'Search' })
    fireEvent.change(input, { target: { value: 'sample' } })
    const option = await screen.findByRole('option', { name: /Sample result/ })
    const listbox = screen.getByRole('listbox', { name: 'Search results' })
    expect(listbox).toContainElement(option)
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(option).toHaveAttribute('aria-selected', 'true')
    expect(input).toHaveAttribute('aria-activedescendant', option.id)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(input).toHaveAttribute('aria-controls', 'command-palette-listbox')
    mocks.searchWithHidden.mockRejectedValueOnce(new Error('Sample index failure'))
    fireEvent.change(input, { target: { value: 'fail' } })
    await screen.findByText('Search unavailable')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Search status' })).toBeInTheDocument()
  })
  it('keeps pending search feedback outside a listbox with no options', async () => {
    mocks.searchWithHidden.mockReturnValue(new Promise(() => {}))
    renderPalette()
    fireEvent.change(screen.getByRole('combobox', { name: 'Search' }), {
      target: { value: 'pending' },
    })
    await waitFor(() => expect(mocks.searchWithHidden).toHaveBeenCalled())
    expect(screen.getByRole('group', { name: 'Search status' })).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
  it('shows instant results as options in a listbox while the full search is still pending', async () => {
    const instant = (id: string, title: string) => ({
      id,
      source: 'library',
      title,
      content: `${title} content`,
      score: 1,
      match: {},
    })
    mocks.searchInstant.mockResolvedValue([
      instant('i-1', 'Instant one'),
      instant('i-2', 'Instant two'),
    ])
    mocks.searchWithHidden.mockReturnValue(new Promise(() => {}))
    renderPalette()
    const input = screen.getByRole('combobox', { name: 'Search' })
    fireEvent.change(input, { target: { value: 'instant' } })
    const first = await screen.findByRole('option', { name: /Instant one/ })
    const listbox = screen.getByRole('listbox', { name: 'Search results' })
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(listbox).toContainElement(first)
    expect(listbox).toContainElement(screen.getByRole('option', { name: /Instant two/ }))
    expect(screen.queryByRole('group', { name: 'Search status' })).not.toBeInTheDocument()
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(input).toHaveAttribute('aria-activedescendant', first.id)
  })
})

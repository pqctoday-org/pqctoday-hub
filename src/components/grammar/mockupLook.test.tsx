// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import { Button } from '@/components/ui/button'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import {
  BlockFrame,
  Chip,
  FilterRow,
  LensBar,
  PageHeader,
  RecordList,
  StatTiles,
} from '@/components/grammar'

/** The look the page mockups draw, as the shared parts' defaults (4.229 mockup round). */
describe('shared parts, mockup look', () => {
  it('PageHeader: eyebrow above the title, count as a chip on the title row, For-you as one line', () => {
    render(
      <MemoryRouter>
        <PageHeader
          eyebrow="Library"
          title="PQC Library"
          summary="One line."
          count={{ value: 1670, unit: 'records' }}
          forYou={{ role: 'Security Architect', content: <p>Role text</p> }}
        />
      </MemoryRouter>
    )
    expect(screen.getByText('Library')).toHaveClass('type-eyebrow')
    expect(screen.getByText('1,670 records')).toHaveAttribute('data-chip-count') // chip on the title row
    const summary = screen.getByText(/For you, Security Architect:/)
    expect(summary).toHaveTextContent('For you, Security Architect: what this means ▸')
    expect(screen.getByText('Role text')).toBeInTheDocument()
  })

  it('LensBar: the word Lens, then one pill per dimension', () => {
    const onChange = vi.fn()
    render(
      <LensBar
        dimensions={[
          { dimension: 'Role', available: true, options: ['Architect'], value: null },
          { dimension: 'Proficiency', available: true, options: ['Expert'], value: 'Expert' },
        ]}
        onChange={onChange}
      />
    )
    const lens = within(screen.getByRole('group', { name: 'Lens' }))
    expect(lens.getByText('Lens')).toBeInTheDocument()
    fireEvent.click(lens.getByRole('button', { name: 'Role' }))
    fireEvent.click(screen.getByRole('option', { name: 'Architect' }))
    expect(onChange).toHaveBeenCalledWith('Role', 'Architect')
    // a chosen value follows the name
    expect(lens.getByRole('button', { name: 'Proficiency' })).toHaveTextContent(
      'Proficiency: Expert'
    )
  })

  it('FilterRow: a label, an All pill first (on when nothing is chosen), and the search pill', () => {
    const onFacetChange = vi.fn()
    render(
      <FilterRow
        facetKey="type"
        label="Type"
        facets={[{ slug: 'rfc', label: 'RFC', count: 3 }]}
        value={null}
        onFacetChange={onFacetChange}
        search={{ value: '', onChange: () => {}, label: 'Search library' }}
      />
    )
    expect(screen.getByText('Type')).toBeInTheDocument()
    const pills = within(screen.getByRole('group', { name: 'Filter' })).getAllByRole('button')
    expect(pills[0]).toHaveTextContent('All')
    expect(pills[0]).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pills[1])
    expect(onFacetChange).toHaveBeenCalledWith('rfc')
    expect(screen.getByRole('searchbox', { name: 'Search library' })).toBeInTheDocument()
  })

  it('FilterRow: extra pills sit after the facet pills', () => {
    render(
      <FilterRow
        facetKey="type"
        facets={[{ slug: 'rfc', label: 'RFC' }]}
        value={null}
        onFacetChange={() => {}}
        // eslint-disable-next-line no-restricted-syntax -- a stand-in control for the slot
        extra={<Button type="button">New & updated</Button>}
      />
    )
    const pills = within(screen.getByRole('group', { name: 'Filter' })).getAllByRole('button')
    expect(pills.map((p) => p.textContent)).toEqual(['All', 'RFC', 'New & updated'])
  })

  it('RecordList: a chip before the title, one-line title and meta, status chip and an arrow', () => {
    render(
      <RecordList
        title="Documents"
        hideTitle={false}
        aside="most linked first"
        rows={[{ id: 'LIB:X' }]}
        toRow={() => ({
          tag: 'LIB:X',
          title: 'A document',
          meta: ['NIST', '13 Aug 2024'],
          before: <Chip family="category" word="Standard" />,
          chips: <Chip family="lifecycle" word="Final" />,
        })}
        onOpen={() => {}}
      />
    )
    expect(screen.getByRole('heading', { name: 'Documents' })).toBeInTheDocument()
    expect(screen.getByText('most linked first')).toBeInTheDocument()
    const row = screen.getByRole('button', { name: 'Open A document' })
    // The type chip leads line 1 on a desktop and line 2 on a phone (decision 118): two copies, one shown per width.
    expect(within(row).getAllByText('Standard')[0]).toHaveAttribute('data-chip-tone', 'info')
    expect(row.querySelector('[data-row-line2-phone]')).toHaveClass('md:hidden')
    expect(within(row).getByText('Final')).toBeInTheDocument()
    expect(within(row).getByText('A document')).toHaveClass('line-clamp-1')
    expect(within(row).getAllByText('NIST · 13 Aug 2024')[0]).toHaveClass('line-clamp-1')
  })

  it('keeps destinations visible in the optional two-column phone layout', () => {
    const onSelect = vi.fn()
    const tiles = [
      { id: 'sources', label: 'Sources', value: '12', action: 'See the list', onSelect },
    ]
    const { rerender } = render(<StatTiles title="Sources" tiles={tiles} />)
    expect(screen.getByRole('list')).toHaveClass('grid-cols-4', 'md:grid-cols-4')
    expect(screen.getByText('See the list')).toHaveClass('max-md:hidden')
    rerender(<StatTiles title="Sources" tiles={tiles} phoneLayout="two-column-actions" />)
    expect(screen.getByRole('list')).toHaveClass('grid-cols-2', 'md:grid-cols-4')
    expect(screen.getByText('See the list')).not.toHaveClass('max-md:hidden')
    fireEvent.click(screen.getByRole('button', { name: /Sources/ }))
    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('StatTiles: the number first, the label, then the action line of a tile that filters', () => {
    const onSelect = vi.fn()
    render(
      <StatTiles
        title="At a glance"
        hideTitle={false}
        aside="standards and documents"
        tiles={[{ id: 'a', label: 'records', value: '1,670', action: 'See the list ›', onSelect }]}
      />
    )
    const tile = screen.getByRole('button', { name: /1,670/ })
    expect(tile.textContent).toBe('1,670recordsSee the list ›')
    fireEvent.click(tile)
    expect(onSelect).toHaveBeenCalled()
    expect(screen.getByText('standards and documents')).toBeInTheDocument()
  })

  it('BlockFrame: loading says "loading…" beside the heading; empty and error draw a box with one-line words', () => {
    const { rerender } = render(<BlockFrame title="Documents" status="loading" aside="x" />)
    expect(screen.getByText('loading…')).toBeInTheDocument()
    expect(screen.queryByText('x')).toBeNull()
    rerender(
      <BlockFrame
        title="Documents"
        status="empty"
        emptyThing="library records"
        emptyNote="Nothing has been recorded here yet."
        onSuggest={() => {}}
      />
    )
    expect(screen.getByText('No library records match these filters.')).toBeInTheDocument()
    expect(screen.getByText('Nothing has been recorded here yet.')).toBeInTheDocument()
    rerender(<BlockFrame title="Documents" status="error" errorThing="documents" />)
    expect(screen.getByRole('alert')).toHaveTextContent(
      'We couldn’t load documents. The rest of the page still works. Nothing you chose was lost.'
    )
  })
  it('keeps multiple start actions with their empty message and removes them when populated', () => {
    const start = vi.fn()
    const { rerender } = render(
      <BlockFrame
        title="Assumptions"
        status="empty"
        emptyTitle="No assumptions yet."
        emptyNote="Load the sample or start typing."
        emptyActions={
          <>
            <Button onClick={start}>Load sample</Button>
            <Button disabled>Seed from my assessment</Button>
          </>
        }
      />
    )
    const message = screen.getByText('No assumptions yet.').parentElement!
    fireEvent.click(within(message).getByRole('button', { name: 'Load sample' }))
    expect(start).toHaveBeenCalledOnce()
    expect(within(message).getByRole('button', { name: 'Seed from my assessment' })).toBeDisabled()
    rerender(<BlockFrame title="Assumptions">Filled</BlockFrame>)
    expect(screen.queryByRole('button', { name: 'Load sample' })).not.toBeInTheDocument()
  })

  it('type-stat: the one number style, defined in the tokens and used by the StatTiles value', () => {
    render(<StatTiles title="Sources" tiles={[{ id: 'a', value: '12', label: 'Alpha' }]} />)
    expect(screen.getByText('12')).toHaveClass('type-stat')
    const css = fs.readFileSync('src/styles/grammar-tokens.css', 'utf8')
    const rule = css.match(/\.type-stat \{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toMatch(/font-size:\s*19px/)
    expect(rule).toMatch(/line-height:\s*1\.15/)
    expect(rule).toMatch(/font-weight:\s*700/)
    expect(rule).toMatch(/color:\s*hsl\(var\(--heading\)\)/)
    expect(css).toMatch(/min-width:\s*768px\)\s*\{\s*\.type-stat\s*\{\s*font-size:\s*26px/)
  })

  it('type-stat and type-hero-stat draw equal-width digits', () => {
    const css = fs.readFileSync('src/styles/grammar-tokens.css', 'utf8')
    for (const name of ['type-stat', 'type-hero-stat']) {
      const rule = css.match(new RegExp(`\\.${name} \\{([^}]*)\\}`))?.[1] ?? ''
      expect(rule, name).toMatch(/font-variant-numeric:\s*tabular-nums/)
    }
    expect(css).toMatch(/min-width:\s*768px\)\s*\{\s*\.type-hero-stat\s*\{\s*font-size:\s*48px/)
  })
})

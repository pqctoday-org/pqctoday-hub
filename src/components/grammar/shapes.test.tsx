// SPDX-License-Identifier: AGPL-3.0-only
// The four page shapes keep one fixed order (decision 116), the first screen holds only its named
// parts (decision 114) and everything else is a named closed section (decision 115).
import * as React from 'react'
import { Button } from '@/components/ui/button'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  ClosedSection,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  StatTiles,
  checkFirstScreen,
} from './index'

const noop = () => {}

function List({ extraInNotice }: { extraInNotice?: boolean }) {
  return (
    <MemoryRouter>
      <ListPage
        header={<PageHeader title="Library" count={{ value: 1, unit: 'records' }} />}
        notice={
          <>
            <NoticeLine notA="legal advice" />
            {extraInNotice && <div data-testid="banner">A big banner</div>}
          </>
        }
        filters={
          <FilterRow
            facetKey="type"
            facets={[{ slug: 'std', label: 'Standard' }]}
            value={null}
            onFacetChange={noop}
          />
        }
        activeFilters={{
          filters: [{ id: 't', label: 'Type: Standard', onClear: noop }],
          onClearAll: noop,
        }}
        tiles={
          <StatTiles title="At a glance" tiles={[{ id: 'a', label: 'records', value: '1' }]} />
        }
        facets={<p>Facets</p>}
        main={
          <RecordList
            title="Documents"
            rows={['x']}
            total={1}
            toRow={(r) => ({ tag: `LIB:${r}`, title: r })}
            onOpen={noop}
          />
        }
        sections={[
          {
            id: 'more',
            title: 'Start here',
            summary: 'Picked for you',
            count: 3,
            content: <p>Inside</p>,
          },
        ]}
      />
    </MemoryRouter>
  )
}

describe('ListPage', () => {
  it('labels the active panel and keeps the tab control outside its content', () => {
    render(
      <ListPage
        header="Catalogue"
        tabs={
          <Button id="records-tab" role="tab" aria-controls="records-panel">
            Records
          </Button>
        }
        tabPanel={{ id: 'records-panel', labelledBy: 'records-tab' }}
        filters="Filter records"
        main="Record list"
      />
    )
    const panel = screen.getByRole('tabpanel', { name: 'Records' })
    expect(panel.id).toBe(screen.getByRole('tab').getAttribute('aria-controls'))
    expect(panel.contains(screen.getByText('Filter records'))).toBe(true)
    expect(panel.contains(screen.getByText('Record list'))).toBe(true)
    expect(panel.contains(screen.getByRole('tab'))).toBe(false)
  })
  it('draws its slots in the fixed order', () => {
    render(<List />)
    const root = document.querySelector('[data-page-shape="list"]')!
    const order = Array.from(root.children).map((c) => c.getAttribute('data-shape-slot'))
    expect(order).toEqual([
      'header',
      'notice',
      'filters',
      'activeFilters',
      'tiles',
      'main',
      'sections',
    ])
    expect(checkFirstScreen(root, 'list')).toEqual([])
  })

  it('names a block that a page puts above the main block', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<List extraInNotice />)
    const root = document.querySelector('[data-page-shape="list"]')!
    expect(checkFirstScreen(root, 'list')).toEqual([
      'list page: the "notice" slot holds "banner", which is not its grammar part',
    ])
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('keeps extras in closed sections that open in place', () => {
    render(<List />)
    const row = screen.getByRole('button', { name: /Start here/ })
    expect(row).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Inside')).toBeNull()
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Inside')).toBeVisible()
  })
})

describe('ClosedSection', () => {
  it('opens from its address anchor', () => {
    window.location.hash = '#exposure'
    render(
      <ClosedSection id="exposure" title="Exposure clocks" count={4}>
        <p>Clocks</p>
      </ClosedSection>
    )
    expect(screen.getByRole('button', { name: /Exposure clocks/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    window.location.hash = ''
  })

  it('opens a section the page controls from its anchor, through onOpenChange', () => {
    window.location.hash = '#objectives'
    function Page() {
      const [open, setOpen] = React.useState(false)
      return (
        <ClosedSection id="objectives" title="Your objectives" open={open} onOpenChange={setOpen}>
          <p>Objectives</p>
        </ClosedSection>
      )
    }
    render(<Page />)
    const row = screen.getByRole('button', { name: /Your objectives/ })
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Objectives')).toBeInTheDocument()
    // The reader can still close it; the anchor does not open it again.
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'false')
    window.location.hash = ''
  })

  it('leaves a controlled section alone without its anchor', () => {
    window.location.hash = ''
    const onOpenChange = vi.fn()
    render(
      <ClosedSection
        id="objectives"
        title="Your objectives"
        open={false}
        onOpenChange={onOpenChange}
      >
        <p>Objectives</p>
      </ClosedSection>
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

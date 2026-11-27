// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { LanesChart, type LaneRow } from './LanesChart'
import { RoleButton } from './RoleButton'

const rows = (n: number): LaneRow[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `r${i}`,
    label: `Row ${i}`,
    count: n - i,
    marks: [{ id: `m${i}`, year: 2027, label: `Mark ${i}`, tag: `TL:m${i}` }],
    bars: [{ id: `b${i}`, start: 2026, end: 2028, label: `Bar ${i}`, tag: `TL:b${i}` }],
  }))

const base = { title: 'Countries', yearFrom: 2020, yearTo: 2037, today: 2026.9, rowWord: 'Country' }

describe('LanesChart', () => {
  it('opens the record of a tagged dot and bar', () => {
    const onOpen = vi.fn()
    render(<LanesChart {...base} rows={rows(1)} onOpen={onOpen} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mark 0, 2027' }))
    expect(onOpen).toHaveBeenLastCalledWith('TL:m0')
    fireEvent.click(screen.getByRole('button', { name: 'Bar 0' }))
    expect(onOpen).toHaveBeenLastCalledWith('TL:b0')
  })

  it('draws an untagged dot without a button', () => {
    const untagged: LaneRow[] = [
      { id: 'x', label: 'X', count: 1, marks: [{ id: 'm', year: 2027, label: 'Quiet' }], bars: [] },
    ]
    render(<LanesChart {...base} rows={untagged} onOpen={() => {}} />)
    expect(screen.queryByRole('button', { name: /Quiet/ })).toBeNull()
  })

  it('shows the first ten rows and then all of them, with the true total', () => {
    render(<LanesChart {...base} rows={rows(12)} />)
    expect(document.querySelectorAll('[data-dated-row]').length).toBeGreaterThanOrEqual(10)
    expect(screen.getByText('Showing 10 of 12')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show all 12' }))
    expect(screen.getByRole('button', { name: 'Show top 10 only' })).toBeInTheDocument()
  })

  it('switches to the same data as a table and back', () => {
    render(
      <LanesChart
        {...base}
        rows={rows(2)}
        table={{ columns: ['Country', 'Records'], rows: [['Row 0', 2]] }}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    const table = screen.getByRole('table')
    expect(within(table).getByText('Records')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show as chart' }))
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('a phone row chooses its row', () => {
    const onSelectRow = vi.fn()
    render(<LanesChart {...base} rows={rows(2)} onSelectRow={onSelectRow} />)
    const phoneList = screen.getByRole('list', { name: 'Country rows' })
    fireEvent.click(within(phoneList).getByRole('button', { name: /Row 1/ }))
    expect(onSelectRow).toHaveBeenCalledWith('r1')
  })

  it('draws its loading and empty states in the block', () => {
    const { rerender } = render(<LanesChart {...base} rows={rows(1)} status="loading" />)
    expect(screen.getByRole('status', { name: 'Loading Countries' })).toBeInTheDocument()
    rerender(<LanesChart {...base} rows={[]} emptyThing="timeline records" />)
    expect(screen.getByText('No timeline records match these filters.')).toBeInTheDocument()
  })

  it("shows a row's controls beside its label, and the phone set (phoneActions) beside a phone row", () => {
    const withActions: LaneRow[] = [
      {
        ...rows(1)[0],
        actions: <RoleButton>Desktop control</RoleButton>,
        phoneActions: <RoleButton>Phone control</RoleButton>,
      },
    ]
    render(<LanesChart {...base} rows={withActions} />)
    const desk = document.querySelector('[data-dated-chart] [data-dated-row]') as HTMLElement
    expect(within(desk).getByRole('button', { name: 'Desktop control' })).toBeInTheDocument()
    const phone = document.querySelector('ul [data-dated-row]') as HTMLElement
    expect(within(phone).getByRole('button', { name: 'Phone control' })).toBeInTheDocument()
    expect(within(phone).queryByRole('button', { name: 'Desktop control' })).toBeNull()
  })
})

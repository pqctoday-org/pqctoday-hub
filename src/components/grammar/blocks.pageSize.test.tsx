// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DataTable } from './blocks'

const rows = Array.from({ length: 60 }, (_, i) => ({ id: `R-${i + 1}`, name: `Row ${i + 1}` }))

describe('DataTable pageSize', () => {
  it('shows every row when no page size is given', () => {
    render(
      <DataTable
        title="Rows"
        columns={[{ key: 'name', header: 'Name', phone: 'title' }]}
        rows={rows}
        getTag={(r) => r.id}
        onOpen={() => {}}
      />
    )
    expect(document.querySelectorAll('tbody tr')).toHaveLength(60)
    expect(screen.queryByText(/Showing/)).toBeNull()
  })

  it('shows 25 at a time with the true total and a Show 25 more button', () => {
    render(
      <DataTable
        title="Rows"
        columns={[{ key: 'name', header: 'Name', phone: 'title' }]}
        rows={rows}
        getTag={(r) => r.id}
        onOpen={() => {}}
        pageSize={25}
      />
    )
    expect(document.querySelectorAll('tbody tr')).toHaveLength(25)
    expect(screen.getByText('Showing 1–25 of 60')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(document.querySelectorAll('tbody tr')).toHaveLength(50)
  })

  it('grows to the open record and keeps its row after the viewer closes', () => {
    const table = (openTag: string | null) => (
      <DataTable
        title="Rows"
        columns={[{ key: 'name', header: 'Name', phone: 'title' }]}
        rows={rows}
        getTag={(r) => r.id}
        onOpen={() => {}}
        openTag={openTag}
        pageSize={25}
      />
    )
    const { rerender } = render(table('R-40'))
    expect(document.querySelectorAll('tbody tr')).toHaveLength(50)
    rerender(table(null))
    expect(document.querySelector('tbody [data-record-tag="R-40"]')).not.toBeNull()
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
// Optional props added for the catalog pages that pick rows for a comparison: DataTable
// select / rowMarked / rowAttrs / cellControls / caption, a column's className and headerTitle,
// RecordRow leading / dataAttrs, and CompareBlock fixed columns, notes and "Not recorded".
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CompareBlock, DataTable, type DataColumn } from './blocks'

interface Row {
  name: string
  size: number | null
  note?: string
}
const rows: Row[] = [
  { name: 'ML-KEM-768', size: 1184 },
  { name: 'HQC-128', size: null },
]
const columns: DataColumn<Row>[] = [
  {
    key: 'name',
    header: 'Name',
    phone: 'title',
    headerTitle: 'The name',
    className: 'min-w-[8rem]',
  },
  {
    key: 'size',
    header: 'Size',
    phone: 'meta',
    render: (r) => <a href="#x">{r.size ?? 'unknown'}</a>,
    phoneText: (r) => String(r.size),
  },
]

describe('DataTable: picking rows', () => {
  it('a pick box toggles its row without opening it; the row opens on click', () => {
    const onToggle = vi.fn()
    const onOpen = vi.fn()
    render(
      <DataTable
        title="T"
        caption="A caption"
        columns={columns}
        rows={rows}
        getTag={(r) => `ALG:${r.name}`}
        onOpen={onOpen}
        select={{
          checked: (r) => r.name === 'HQC-128',
          disabled: (r) => r.name === 'ML-KEM-768',
          onToggle,
          label: (r) => `Add to comparison: ${r.name}`,
        }}
        rowAttrs={(r) => ({ 'data-deeplink-id': r.name })}
        rowMarked={(r) => r.name === 'ML-KEM-768'}
        cellControls
      />
    )
    const table = screen.getByRole('table', { name: 'A caption' })
    const box = within(table).getByRole('checkbox', { name: 'Add to comparison: HQC-128' })
    expect(box).toBeChecked()
    fireEvent.click(box)
    expect(onToggle).toHaveBeenCalledWith(rows[1])
    expect(onOpen).not.toHaveBeenCalled()
    expect(
      within(table).getByRole('checkbox', { name: 'Add to comparison: ML-KEM-768' })
    ).toBeDisabled()
    // A link inside a cell belongs to the link; the rest of the row opens the record.
    fireEvent.click(within(table).getAllByRole('link')[0])
    expect(onOpen).not.toHaveBeenCalled()
    const row = table.querySelector('tr[data-deeplink-id="ML-KEM-768"]') as HTMLElement
    expect(row.className).toContain('bg-highlight')
    fireEvent.click(within(row).getByText('ML-KEM-768'))
    expect(onOpen).toHaveBeenCalledWith('ALG:ML-KEM-768')
    expect(within(table).getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'title',
      'The name'
    )
  })

  it('a phone card carries the pick box beside the row and the row marker', () => {
    render(
      <DataTable
        title="T"
        columns={columns}
        rows={rows}
        getTag={(r) => `ALG:${r.name}`}
        onOpen={() => undefined}
        select={{
          checked: () => false,
          onToggle: () => undefined,
          hidden: (r) => r.name === 'HQC-128',
          label: (r) => `Add to comparison: ${r.name}`,
        }}
        rowAttrs={(r) => ({ 'data-deeplink-id': r.name })}
      />
    )
    const card = document.querySelector('div[data-deeplink-id="ML-KEM-768"]') as HTMLElement
    expect(card).not.toBeNull()
    expect(card.closest('li')).toContainElement(
      screen.getAllByRole('checkbox', { name: 'Add to comparison: ML-KEM-768' })[1]
    )
    // A row with no box (hidden) has none.
    expect(screen.queryAllByRole('checkbox', { name: 'Add to comparison: HQC-128' })).toHaveLength(
      0
    )
  })
})

describe('CompareBlock: fixed columns, notes and missing values', () => {
  it('a fixed column has no Remove, a note follows the title, a missing value reads "Not recorded"', () => {
    const onRemove = vi.fn()
    render(
      <CompareBlock
        title="Compare"
        fields={[
          { key: 'size', label: 'Size' },
          { key: 'use', label: 'Use' },
        ]}
        columns={[
          {
            id: 'a',
            title: 'ECDH',
            note: 'baseline',
            fixed: true,
            values: { size: 32, use: null },
          },
          { id: 'b', title: 'ML-KEM-768', values: { size: 1184, use: '' } },
        ]}
        onRemove={onRemove}
      />
    )
    expect(screen.queryByRole('button', { name: 'Remove ECDH' })).toBeNull()
    expect(screen.getByText('baseline')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Remove ML-KEM-768' }))
    expect(onRemove).toHaveBeenCalledWith('b')
    expect(screen.getAllByText('Not recorded')).toHaveLength(2)
  })
})

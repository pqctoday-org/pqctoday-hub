// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { HeatmapGrid } from './HeatmapGrid'

const rows = ['1 · Low', '2 · High']
const columns = ['1 · Minor', '2 · Major']
const cells = [
  [{ value: 10, labels: ['Alpha'] }, { value: 40 }],
  [{ value: 60 }, { value: 90, labels: ['Beta', 'Gamma'] }],
]

describe('HeatmapGrid cells', () => {
  it('a grid with a click handler has one button per cell, named by its row, column and entries', () => {
    const onCellClick = vi.fn()
    render(<HeatmapGrid rows={rows} columns={columns} cells={cells} onCellClick={onCellClick} />)
    expect(screen.getAllByRole('button')).toHaveLength(4)
    fireEvent.click(screen.getByRole('button', { name: '2 · High / 2 · Major: Beta, Gamma' }))
    expect(onCellClick).toHaveBeenCalledWith(1, 1)
  })

  it('marks the picked cell as pressed, and no other', () => {
    render(
      <HeatmapGrid
        rows={rows}
        columns={columns}
        cells={cells}
        onCellClick={() => undefined}
        selectedCell={{ row: 0, col: 0 }}
      />
    )
    const pressed = screen
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-pressed') === 'true')
    expect(pressed).toHaveLength(1)
    expect(pressed[0]).toHaveAccessibleName('1 · Low / 1 · Minor: Alpha')
  })

  it('a grid with no click handler draws no buttons', () => {
    render(<HeatmapGrid rows={rows} columns={columns} cells={cells} />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByText('Alpha')).toBeInTheDocument()
  })
})

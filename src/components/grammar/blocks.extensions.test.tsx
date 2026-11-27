// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatTiles, TimelineLanes } from './blocks'

describe('optional props added for the Threats and Compliance pages', () => {
  it('StatTile.extra renders under the hint, and a tile without it is unchanged', () => {
    render(
      <StatTiles
        title="Tiles"
        tiles={[
          { id: 'a', label: 'A', value: '1', hint: 'one', extra: <span>caveat</span> },
          { id: 'b', label: 'B', value: '2' },
        ]}
      />
    )
    expect(screen.getByText('caveat')).toBeInTheDocument()
    expect(screen.getByText('one')).toBeInTheDocument()
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('LaneItem.chips renders after the label, with and without an open handler', () => {
    render(
      <TimelineLanes
        title="Lanes"
        onOpen={() => undefined}
        lanes={[
          {
            id: 'l',
            label: 'Ahead',
            items: [
              { id: '1', label: 'With tag', date: '2030', tag: 'x', chips: <i>chip-one</i> },
              { id: '2', label: 'No tag', date: '2031', chips: <i>chip-two</i> },
            ],
          },
        ]}
      />
    )
    expect(screen.getByText('chip-one')).toBeInTheDocument()
    expect(screen.getByText('chip-two')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'With tag' })).toBeInTheDocument()
  })
})

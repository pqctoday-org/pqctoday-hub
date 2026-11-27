// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccordionGroup, CardGrid, StatTiles, TimelineLanes } from './blocks'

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

  it('GridCard.tag is kept as data-record-tag on the card', () => {
    render(
      <CardGrid
        title="Cards"
        cards={[
          {
            id: 'a',
            tag: 'AUTO-001',
            title: 'One',
            action: { label: 'Open', onClick: () => undefined },
          },
        ]}
      />
    )
    expect(screen.getByRole('listitem')).toHaveAttribute('data-record-tag', 'AUTO-001')
  })

  it('AccordionGroup.mountClosed=false mounts content only while the item is open', () => {
    const items = [
      { id: 'a', title: 'First', content: <p>first body</p> },
      { id: 'b', title: 'Second', content: <p>second body</p> },
    ]
    const { rerender } = render(<AccordionGroup title="Acc" items={items} defaultOpenId="a" />)
    expect(screen.getByText('second body')).toBeInTheDocument()
    rerender(<AccordionGroup title="Acc" items={items} defaultOpenId="a" mountClosed={false} />)
    expect(screen.getByText('first body')).toBeInTheDocument()
    expect(screen.queryByText('second body')).not.toBeInTheDocument()
  })
})

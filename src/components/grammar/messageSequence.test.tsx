// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { DataTable, TimelineLanes } from './blocks'

const lanes = [
  {
    id: 'client',
    label: 'Client',
    items: [
      { id: 'a', label: 'ClientHello', date: null, seq: 1 },
      { id: 'd', label: 'Finished', date: null, seq: 4 },
    ],
  },
  {
    id: 'server',
    label: 'Server',
    items: [
      { id: 'b', label: 'ServerHello', date: null, seq: 2 },
      { id: 'c', label: 'Certificate', date: null, seq: 3 },
    ],
  },
]

describe('TimelineLanes as a message sequence', () => {
  it('lists the messages of every party in order, numbered, not by date', () => {
    render(<TimelineLanes sequence title="Message sequence" lanes={lanes} />)
    const list = screen.getByText('ClientHello').closest('ol') as HTMLElement
    const items = within(list)
      .getAllByRole('listitem')
      .filter((li) => li.dataset.lane)
    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining('1'),
      expect.stringContaining('2'),
      expect.stringContaining('3'),
      expect.stringContaining('4'),
    ])
    expect(items.map((li) => li.dataset.lane)).toEqual(['client', 'server', 'server', 'client'])
    expect(screen.queryByText('No structured date recorded')).not.toBeInTheDocument()
  })

  it('names the party above each message on a phone (the column heads show from 768 px)', () => {
    render(<TimelineLanes sequence title="Message sequence" lanes={lanes} />)
    expect(screen.getAllByText('Client').length).toBeGreaterThanOrEqual(3)
  })

  it('says so when no message was sent', () => {
    render(
      <TimelineLanes
        sequence
        title="Message sequence"
        lanes={[{ id: 'client', label: 'Client', items: [] }]}
      />
    )
    expect(screen.getByText('No messages match these filters.')).toBeInTheDocument()
  })

  it('leaves a dated block as it was', () => {
    render(
      <TimelineLanes
        title="Dates"
        lanes={[{ id: 'x', label: 'Lane', items: [{ id: '1', label: 'Item', date: '2030' }] }]}
      />
    )
    expect(screen.getByText('2030')).toBeInTheDocument()
  })
})

describe('DataTable without onOpen', () => {
  const rows = [{ id: 'r1', name: 'Name', value: 'V' }]
  const columns = [
    { key: 'name', header: 'Field', phone: 'title' as const },
    { key: 'value', header: 'Value' },
  ]
  it('has rows that are not controls', () => {
    render(<DataTable title="Fields" columns={columns} rows={rows} getTag={(r) => r.id} />)
    const row = screen.getAllByRole('row')[1]
    expect(row).not.toHaveAttribute('tabindex')
  })

  it('still opens a record when onOpen is given', () => {
    render(
      <DataTable
        title="Fields"
        columns={columns}
        rows={rows}
        getTag={(r) => r.id}
        onOpen={() => {}}
      />
    )
    expect(screen.getAllByRole('row')[1]).toHaveAttribute('tabindex', '0')
  })
})

describe('TimelineLanes message sequence: a selected message', () => {
  it('marks the chosen message with aria-current and opens a message on click', () => {
    const opened: string[] = []
    render(
      <TimelineLanes
        sequence
        title="Message sequence"
        selectedId="b"
        onOpen={(tag) => opened.push(tag)}
        lanes={lanes.map((l) => ({
          ...l,
          items: l.items.map((i) => ({ ...i, tag: i.id })),
        }))}
      />
    )
    const rows = screen.getAllByRole('listitem').filter((li) => li.dataset.lane)
    expect(rows.filter((r) => r.getAttribute('aria-current') === 'true')).toHaveLength(1)
    expect(screen.getByText('ServerHello').closest('li')).toHaveAttribute('aria-current', 'true')
    screen.getByRole('button', { name: 'Certificate' }).click()
    expect(opened).toEqual(['c'])
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The optional props the Compliance lane added to the shared parts (4.229.0). Each is new and
 * optional: without it a part renders as it did, so these also pin the default.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { StatTiles } from './blocks'
import { RecordViewer, type ViewerRecord } from './RecordViewer'
import { RelatedPanel } from './RelatedPanel'

describe('RelatedPanel inert items', () => {
  const items = [
    { tag: 'CMP:A', title: 'Held record', type: 'framework' },
    {
      tag: 'none:1',
      title: 'Not held',
      type: 'framework',
      inert: true,
      note: 'No record in this library to open for this entry.',
    },
  ]
  it('shows an inert item as text with its note, and no button', () => {
    render(<RelatedPanel items={items} onOpen={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Held record' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Not held' })).toBeNull()
    expect(screen.getByText('Not held')).toBeInTheDocument()
    expect(
      screen.getByText('No record in this library to open for this entry.')
    ).toBeInTheDocument()
  })
  it('keeps every item a button without the prop', () => {
    render(
      <RelatedPanel
        items={items.map(({ tag, title, type, note }) => ({ tag, title, type, note }))}
        onOpen={vi.fn()}
      />
    )
    expect(screen.getByRole('button', { name: 'Not held' })).toBeInTheDocument()
  })
})

describe('RecordViewer saved', () => {
  const record: ViewerRecord = { tag: 'CMP:A', typeLabel: 'Framework', title: 'A framework' }
  const show = (saved?: boolean) =>
    render(
      <RecordViewer
        record={record}
        onClose={vi.fn()}
        onAskAssistant={vi.fn()}
        onCopyLink={vi.fn()}
        onOpenRelated={vi.fn()}
        onSave={vi.fn()}
        saved={saved}
      />
    )
  it('marks Save as pressed once the record is saved', () => {
    show(true)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'true')
  })
  it('leaves Save without aria-pressed when the page does not say', () => {
    show(undefined)
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-pressed')
  })
})

describe('StatTiles title', () => {
  it('puts the hover note on a tile that filters and on one that only informs', () => {
    render(
      <StatTiles
        title="Counts"
        tiles={[
          { id: 'a', label: 'A', value: '1', onSelect: vi.fn(), title: 'What A counts' },
          { id: 'b', label: 'B', value: '2', title: 'What B counts' },
          { id: 'c', label: 'C', value: '3' },
        ]}
      />
    )
    expect(screen.getByRole('button', { name: /A/ })).toHaveAttribute('title', 'What A counts')
    expect(screen.getByTitle('What B counts')).toBeInTheDocument()
    const thirdTileLabel = screen.getByText('C')
    expect(thirdTileLabel.closest('[title]')).toBeNull()
  })
})

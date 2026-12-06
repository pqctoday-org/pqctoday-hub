// SPDX-License-Identifier: AGPL-3.0-only
// R-Density: a card inside a table or a compare block is drawn plain. The styles in index.css flatten
// any sticker card or glass panel under [data-block='table'] and [data-block='compare'], so both
// blocks (and the phone cards of a table) must carry the marker.
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { CompareBlock, DataTable } from './blocks'

describe('plain cards inside dense blocks', () => {
  it('DataTable marks its desktop table and its phone cards', () => {
    render(
      <DataTable
        title="Rows"
        columns={[{ key: 'name', header: 'Name', phone: 'title' }]}
        rows={[{ id: 'R-1', name: 'Row 1' }]}
        getTag={(r) => r.id}
        onOpen={() => {}}
      />
    )
    expect(document.querySelectorAll('[data-block="table"]')).toHaveLength(2)
    expect(document.querySelector('[data-block="table"] table')).not.toBeNull()
    expect(document.querySelector('ul[data-block="table"]')).not.toBeNull()
  })

  it('CompareBlock marks its table', () => {
    render(
      <CompareBlock
        title="Compare"
        fields={[{ key: 'a', label: 'A' }]}
        columns={[{ id: 'x', title: 'X', values: { a: 'one' } }]}
        onRemove={() => {}}
      />
    )
    expect(document.querySelector('[data-block="compare"] table')).not.toBeNull()
  })
})

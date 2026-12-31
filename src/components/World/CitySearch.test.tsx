// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { ALL_BUILDINGS } from './cityBuildings'
import { CityLinkKey } from './CityLinkKey'
import { LINK_RULES } from './cityLinks'
import { CitySearch } from './CitySearch'
import { buildWorldSearchIndex } from './worldSearch'

const entries = buildWorldSearchIndex(ALL_BUILDINGS, () => [])
const field = () => screen.getByRole('combobox', { name: /^Search places/ })

describe('the search in Map controls', () => {
  it('lists what matches, and the keys choose a row while the field keeps the focus', () => {
    const onSelect = vi.fn()
    render(<CitySearch entries={entries} onSelect={onSelect} />)
    expect(screen.queryByRole('listbox')).toBeNull()
    field().focus()
    fireEvent.change(field(), { target: { value: 'bank' } })
    const rows = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(rows[0]).toHaveTextContent('Bank')
    expect(rows[0]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(field(), { key: 'ArrowDown' })
    expect(rows[1]).toHaveAttribute('aria-selected', 'true')
    expect(field()).toHaveAttribute('aria-activedescendant', rows[1].id)
    fireEvent.keyDown(field(), { key: 'ArrowUp' })
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ targetBuildingId: 'bank' }))
    expect(field()).toHaveValue('')
  })

  it('says when nothing matches, and what to try', () => {
    render(<CitySearch entries={entries} onSelect={() => {}} />)
    fireEvent.change(field(), { target: { value: 'zzqq' } })
    expect(screen.getByRole('status')).toHaveTextContent(/No results for “zzqq”.*Try a place/)
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('the key of the coloured lines', () => {
  it('names each shared service the lines lead to, and red only in the quantum view', () => {
    const { rerender } = render(<CityLinkKey mode="normal" />)
    const key = () => screen.getByRole('list', { name: 'Lines' })
    expect(within(key()).getAllByRole('listitem')).toHaveLength(LINK_RULES.length)
    for (const r of LINK_RULES) expect(key()).toHaveTextContent(r.label)
    expect(key()).not.toHaveTextContent('Red:')
    rerender(<CityLinkKey mode="quantum" />)
    expect(key()).toHaveTextContent('Red:')
  })
})

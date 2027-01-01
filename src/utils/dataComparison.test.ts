// SPDX-License-Identifier: AGPL-3.0-only
// What makes a record "New" or "Updated" for a reader.
import { describe, expect, it } from 'vitest'
import { changedFields, compareDatasets } from './dataComparison'

const row = {
  id: 'A',
  title: 'Title',
  industry: 'Aerospace / Aviation / Space',
  industries: ['Critical Infrastructure / Energy & OT', 'Telecommunications'],
  dataQualityNotes: 'first note',
}
const statusOf = (before: object | null) =>
  compareDatasets([row], before ? [{ ...row, ...before }] : [], 'id').get('A')

describe('New and Updated marks', () => {
  it('marks a record that was not there before as New, and one whose content changed as Updated', () => {
    expect(statusOf(null)).toBe('New')
    expect(statusOf({ title: 'Older title' })).toBe('Updated')
    expect(statusOf({ industries: ['Telecommunications'] })).toBe('Updated')
    expect(statusOf({})).toBeUndefined()
  })

  it('does not count a change in our working notes', () => {
    expect(statusOf({ dataQualityNotes: 'another note' })).toBeUndefined()
  })

  it('does not count a sector that only got its current name', () => {
    expect(
      statusOf({
        industry: 'Aerospace / Aviation',
        industries: ['Critical Infrastructure / Energy', 'Telecommunications'],
      })
    ).toBeUndefined()
    const list = (sectors: string) => [{ id: 'A', sectors }]
    expect(
      compareDatasets(
        list('Critical Infrastructure / Energy & OT; Insurance'),
        list('Critical Infrastructure / OT; Insurance'),
        'id'
      ).size
    ).toBe(0)
  })

  it('counts a move to another sector', () => {
    expect(statusOf({ industry: 'Insurance' })).toBe('Updated')
  })
})

describe('changedFields', () => {
  it('names the fields that differ, never the id or our own notes', () => {
    const before = { id: 'A', text: 'one', list: ['x'], dataQualityNotes: 'first' }
    expect(
      changedFields({ ...before, text: 'two', dataQualityNotes: 'second' }, before, 'id')
    ).toEqual(['text'])
    expect(changedFields({ ...before }, before, 'id')).toEqual([])
  })
})

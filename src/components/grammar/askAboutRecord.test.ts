// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { askAboutRecord, type NameLookup } from './askAboutRecord'

const names = new Map([
  ['Unique Title', 'LIB:A'],
  ['LIB:B', 'LIB:B'],
  ['B', 'LIB:B'],
  ['LIB:C', 'LIB:C'],
])
const lookup: NameLookup = (n) => names.get(n) // "Shared Title" opens several records: undefined

describe('naming the record exactly in the Ask Assistant question', () => {
  it('keeps a title that opens the record', () => {
    expect(askAboutRecord('Unique Title', ['Unique Title'], 'LIB:A', lookup)).toBe('Unique Title')
  })
  it('replaces a shared title by the record reference, then by its tag', () => {
    expect(askAboutRecord('Shared Title', ['Shared Title'], 'LIB:B', lookup)).toBe('B')
    expect(
      askAboutRecord('Where can I read Shared Title?', ['x', 'Shared Title'], 'LIB:B', lookup)
    ).toBe('Where can I read B?')
    expect(askAboutRecord('Shared Title', ['Shared Title'], 'LIB:C', lookup)).toBe('LIB:C')
  })
  it('keeps the question when it holds no title or no other name opens the record', () => {
    expect(askAboutRecord('Something else', ['Shared Title'], 'LIB:B', lookup)).toBe(
      'Something else'
    )
    expect(askAboutRecord('Shared Title', ['Shared Title'], 'LIB:Z', lookup)).toBe('Shared Title')
  })
})

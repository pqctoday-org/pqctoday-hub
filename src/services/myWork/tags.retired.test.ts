// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { placeOf } from './tags'

describe('naming where work is filed when its lesson was retired', () => {
  it('names a retired lesson as it was called, never by its tag', () => {
    expect(placeOf('LM-032')).toBe('IoT & OT Security')
  })

  it('names a section of a retired lesson with the lesson’s name and the part', () => {
    expect(placeOf('LM-032/s:overview', 'Overview')).toBe('IoT & OT Security › Overview')
  })

  it('keeps the tag for a tag the Hub neither holds nor lists', () => {
    expect(placeOf('LM-999')).toBe('LM-999')
    expect(placeOf('not a tag')).toBe('not a tag')
  })

  it('still names a lesson the Hub holds by its title', () => {
    expect(placeOf('LM-008')).toBe('TLS Basics')
  })
})

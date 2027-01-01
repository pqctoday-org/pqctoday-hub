// SPDX-License-Identifier: AGPL-3.0-only
/** The Updated line tells what differs from the version before, and never a reason. */
import { describe, expect, it } from 'vitest'
import { threatsData } from '@/data/threatsData'
import { threatChangeLine } from './threatChangeLine'

const ON = new Date(2027, 0, 1)

describe('threatChangeLine', () => {
  it('names each changed part once, in reading order', () => {
    expect(
      threatChangeLine(
        { status: 'Updated', changedFields: ['sourceUrl', 'mainSource', 'description'] },
        ON
      )
    ).toBe('Updated on 1 Jan 2027. What changed: the description and the cited source.')
  })

  it('gives the date alone when only a field that the page does not show changed', () => {
    expect(threatChangeLine({ status: 'Updated', changedFields: ['confidenceScore'] }, ON)).toBe(
      'Updated on 1 Jan 2027.'
    )
  })

  it('says nothing for a record without a mark', () => {
    expect(threatChangeLine({}, ON)).toBeNull()
  })

  it('has a line for every marked record of the live list', () => {
    for (const t of threatsData)
      expect(threatChangeLine(t) !== null, t.threatId).toBe(t.status !== undefined)
  })
})

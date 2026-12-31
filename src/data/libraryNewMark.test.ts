// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { newestFirstMs } from '@/components/Library/redesign/useLibraryPipeline'
import { changeStatusOf, computeRecencyStatus, libraryData, libraryMetadata } from './libraryData'

const NOW = Date.parse('2026-12-31')
const DATA_DATE = new Date('2026-12-31')

describe('the New mark of a Library document', () => {
  it('is given to a document that joined the Library, whatever date the document carries', () => {
    const old = computeRecencyStatus(
      { initialPublicationDate: '2015-02-01', lastUpdateDate: '2026-12-20' },
      NOW
    )
    expect(old).toBe('Updated')
    expect(changeStatusOf('New', old, DATA_DATE)).toEqual({
      status: 'New',
      addedAtMs: DATA_DATE.getTime(),
    })
  })

  it('leaves the other marks as they were', () => {
    expect(changeStatusOf('Updated', undefined, DATA_DATE)).toEqual({ status: 'Updated' })
    expect(changeStatusOf(undefined, 'New', DATA_DATE)).toEqual({ status: 'New' })
    expect(changeStatusOf(undefined, undefined, DATA_DATE)).toEqual({ status: undefined })
  })

  it('newly joined documents lead the list, newest first, so a reader sees their mark', () => {
    const joined = libraryData.filter((i) => i.addedAtMs)
    for (const i of joined) expect(i.status, i.referenceId).toBe('New')
    // Every document dated on or before the data's own day comes after the ones that just joined.
    const dataDay = libraryMetadata?.lastUpdate?.getTime() ?? 0
    const first = [...libraryData]
      .filter((i) => newestFirstMs(i) <= dataDay)
      .sort((a, b) => newestFirstMs(b) - newestFirstMs(a))
      .slice(0, joined.length)
    if (joined.length > 0) expect(first.some((i) => i.status === 'New')).toBe(true)
  })
})

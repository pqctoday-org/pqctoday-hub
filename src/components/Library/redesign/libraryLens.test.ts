// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { libraryData } from '@/data/libraryData'
import {
  documentTypeCounts,
  lensIdsOf,
  lensOptions,
  pageFilterMisses,
  statusTileOf,
} from './libraryLens'

const NO_LENS = { nice: null, role: null, prof: null }

describe('libraryLens', () => {
  it('counts document types, most documents first, and every document once', () => {
    const counts = documentTypeCounts(libraryData)
    for (let i = 1; i < counts.length; i++)
      expect(counts[i - 1].count).toBeGreaterThanOrEqual(counts[i].count)
    const typed = libraryData.filter((d) => d.documentType?.trim()).length
    expect(counts.reduce((n, c) => n + c.count, 0)).toBe(typed)
  })

  it('sorts a document under one status tile, or none', () => {
    expect(statusTileOf({ documentStatus: 'Published' })).toBe('published')
    expect(statusTileOf({ documentStatus: 'Active' })).toBe('active')
    expect(statusTileOf({ documentStatus: 'Unverified — needs review' })).toBe('unreviewed')
    expect(statusTileOf({ documentStatus: 'Final' })).toBeNull()
  })

  it('offers only lens values that at least one document has, and leaves out documents with no lesson', () => {
    const roles = lensOptions(libraryData, 'role')
    expect(roles.length).toBeGreaterThan(0)
    const withLesson = libraryData.find((d) => lensIdsOf(d, 'role').length > 0)!
    const role = lensIdsOf(withLesson, 'role')[0]
    expect(
      pageFilterMisses(withLesson, { docType: null, status: null, lens: { ...NO_LENS, role } })
    ).toEqual([])
    const noLesson = libraryData.find((d) => lensIdsOf(d, 'role').length === 0)
    if (noLesson)
      expect(
        pageFilterMisses(noLesson, { docType: null, status: null, lens: { ...NO_LENS, role } })
      ).toEqual(['role'])
  })

  it('names the URL keys that exclude a document', () => {
    const d = libraryData.find((x) => x.documentType === 'Standard')!
    expect(pageFilterMisses(d, { docType: 'RFC', status: 'active', lens: NO_LENS })).toEqual(
      statusTileOf(d) === 'active' ? ['type'] : ['type', 'status']
    )
  })
})

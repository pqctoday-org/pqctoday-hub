// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { searchInstant, resetInstantSearchForTests } from '../instantSearch'
import { PALETTE_ENSURE_SOURCES } from '@/data/searchRoutes'

describe('instantSearch — cold-start lightweight entity/route/glossary/tool/algorithm index', () => {
  beforeEach(() => {
    resetInstantSearchForTests()
  })

  it('builds and returns grouped results in <400ms without fetching rag-corpus.json', async () => {
    const fetchSpy = vi.fn(() => {
      throw new Error('instantSearch must never fetch rag-corpus.json')
    })
    vi.stubGlobal('fetch', fetchSpy)

    try {
      const start = performance.now()
      const results = await searchInstant('ML-KEM', {
        limit: 40,
        ensureSources: [...PALETTE_ENSURE_SOURCES],
        ensureLimit: 3,
      })
      const elapsedMs = performance.now() - start

      expect(fetchSpy).not.toHaveBeenCalled()
      expect(elapsedMs).toBeLessThan(400)
      expect(results.length).toBeGreaterThan(0)

      const sources = new Set(results.map((r) => r.source))
      expect(sources.has('algorithms')).toBe(true)
      expect(sources.has('glossary')).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('ranks Known-Answer Test first for "KAT" and matches punctuated IDs ("CSWP.39", "FIPS-203")', async () => {
    const kat = await searchInstant('KAT')
    expect(kat[0]?.title).toBe('Known-Answer Test')

    const cswp = await searchInstant('CSWP.39')
    expect(cswp.some((r) => r.title === 'CSWP 39')).toBe(true)

    const fips = await searchInstant('FIPS-203')
    expect(fips.some((r) => r.title === 'FIPS 203')).toBe(true)
  })

  it('emits canonical source names matching PALETTE_ENSURE_SOURCES so full-index dedup never duplicates instant hits', async () => {
    const canonicalSources = new Set<string>([
      'pages',
      'tools',
      'glossary',
      'algorithms',
      ...PALETTE_ENSURE_SOURCES,
    ])
    const sampleQueries = ['ML-KEM', 'OpenSSL', 'Compliance', 'KAT']
    for (const q of sampleQueries) {
      const results = await searchInstant(q, { limit: 40 })
      for (const r of results) {
        expect(canonicalSources.has(r.source)).toBe(true)
      }
    }
  })
})

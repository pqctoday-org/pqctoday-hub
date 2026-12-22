// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest'
import { searchInstant, resetInstantSearchForTests, prewarmInstantSearch } from '../instantSearch'
import { PALETTE_ENSURE_SOURCES } from '@/data/searchRoutes'

/**
 * Time a search two ways. The budget applies to CPU time (this test process's own work:
 * building the index and answering), which stays near 80-120 ms however busy the machine
 * is. Wall-clock time also counts waiting for a free CPU: it measured 66 ms idle and
 * 190-300 ms with two other test shards running, and reached 404 ms on a GitHub runner.
 * Wall time keeps a loose ceiling so a real stall (an await that never resolves quickly,
 * a network call) still fails. Vitest runs each test file in its own process (forks).
 */
async function timed<T>(
  run: () => Promise<T>
): Promise<{ value: T; cpuMs: number; wallMs: number }> {
  const cpu0 = process.cpuUsage()
  const wall0 = performance.now()
  const value = await run()
  const wallMs = performance.now() - wall0
  const cpu = process.cpuUsage(cpu0)
  return { value, cpuMs: (cpu.user + cpu.system) / 1000, wallMs }
}
const CPU_BUDGET_MS = 400
const WALL_CEILING_MS = 2000

describe('instantSearch — cold-start lightweight entity/route/glossary/tool/algorithm index', () => {
  // Load the data files once, untimed, with fetch forbidden. In the browser they arrive
  // with the page; in the test runner the first load also compiles them, which takes
  // longer on a busy machine than the search itself. The timed tests below still start
  // from an empty index each time (beforeEach), so the budget covers building the index
  // and answering the query.
  beforeAll(async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        throw new Error('instantSearch must never fetch rag-corpus.json')
      })
    )
    try {
      await prewarmInstantSearch()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  beforeEach(() => {
    resetInstantSearchForTests()
  })

  it('builds and returns grouped results in <400ms without fetching rag-corpus.json', async () => {
    const fetchSpy = vi.fn(() => {
      throw new Error('instantSearch must never fetch rag-corpus.json')
    })
    vi.stubGlobal('fetch', fetchSpy)

    try {
      const {
        value: results,
        cpuMs,
        wallMs,
      } = await timed(() =>
        searchInstant('ML-KEM', {
          limit: 40,
          ensureSources: [...PALETTE_ENSURE_SOURCES],
          ensureLimit: 3,
        })
      )

      expect(fetchSpy).not.toHaveBeenCalled()
      expect(cpuMs).toBeLessThan(CPU_BUDGET_MS)
      expect(wallMs).toBeLessThan(WALL_CEILING_MS)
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

  it('emits canonical source names matching PALETTE_ENSURE_SOURCES and corpus sources so full-index dedup never duplicates instant hits', async () => {
    const canonicalSources = new Set<string>([
      'pages',
      'tools',
      'glossary',
      'algorithms',
      'compliance',
      'migrate',
      'vendors',
      'library',
      'ai-references',
      'quantum-references',
      'migrate-documents',
      'modules',
      ...PALETTE_ENSURE_SOURCES,
    ])
    const sampleQueries = ['ML-KEM', 'OpenSSL', 'Compliance', 'KAT', 'DORA', 'Tencent', 'QT-0001']
    for (const q of sampleQueries) {
      const results = await searchInstant(q, { limit: 40 })
      for (const r of results) {
        expect(canonicalSources.has(r.source)).toBe(true)
      }
    }
  })

  it('finds a framework, product, vendor, Library doc, AI doc, and Quantum doc in <400ms without fetching rag-corpus.json', async () => {
    const fetchSpy = vi.fn(() => {
      throw new Error('instantSearch must never fetch rag-corpus.json')
    })
    vi.stubGlobal('fetch', fetchSpy)

    try {
      const {
        value: [frameworkHits, productHits, vendorHits, libraryHits, aiHits, quantumHits],
        cpuMs,
        wallMs,
      } = await timed(() =>
        Promise.all([
          searchInstant('DORA', { limit: 20 }),
          searchInstant('OpenSSL', { limit: 20 }),
          searchInstant('Tencent', { limit: 20 }),
          searchInstant('KpqC-Competition-Results', { limit: 20 }),
          searchInstant('CWE-bench', { limit: 20 }),
          searchInstant('QT-0001', { limit: 20 }),
        ])
      )

      expect(fetchSpy).not.toHaveBeenCalled()
      expect(cpuMs).toBeLessThan(CPU_BUDGET_MS)
      expect(wallMs).toBeLessThan(WALL_CEILING_MS)

      expect(
        frameworkHits.some(
          (r) => r.source === 'compliance' && r.deepLink?.startsWith('/compliance?framework=')
        )
      ).toBe(true)
      expect(
        productHits.some(
          (r) => r.source === 'migrate' && r.deepLink?.startsWith('/migrate?product=')
        )
      ).toBe(true)
      expect(
        vendorHits.some((r) => r.source === 'vendors' && r.deepLink?.startsWith('/migrate?vendor='))
      ).toBe(true)
      expect(
        libraryHits.some((r) => r.source === 'library' && r.deepLink?.startsWith('/library?ref='))
      ).toBe(true)
      expect(
        aiHits.some((r) => r.source === 'ai-references' && r.deepLink?.startsWith('/ai?id=AI%3A'))
      ).toBe(true)
      expect(
        quantumHits.some(
          (r) => r.source === 'quantum-references' && r.deepLink?.startsWith('/quantum?id=QT%3A')
        )
      ).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

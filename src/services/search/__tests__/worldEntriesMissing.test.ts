// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A tab left open while a new version of the site goes live can no longer load the City's files.
 * Search must still be built from everything else.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeChunk } from '@/test/fixtures/trustChunks'

vi.mock('@/components/World/cityStories', () => {
  throw new Error('Failed to fetch dynamically imported module')
})

describe('search when the City cannot be loaded', () => {
  let warn: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.resetModules()
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    warn.mockRestore()
    vi.unstubAllGlobals()
  })

  const worldWarnings = () =>
    warn.mock.calls.filter((c: unknown[]) => String(c[0]).includes('World places and stories'))

  it('the entries themselves still fail, so a corpus build cannot lose them unnoticed', async () => {
    const { worldSearchEntries } = await import('../worldSearchEntries')
    await expect(worldSearchEntries()).rejects.toThrow()
  })

  it('both indexes build, find other content, and warn once', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          chunks: [makeChunk({ id: 'c1', source: 'library', title: 'Purdue reference model' })],
        }),
      }))
    )
    const { UnifiedSearchService } = await import('../UnifiedSearchService')
    const svc = UnifiedSearchService.getInstance()
    await svc.initialize()
    expect(svc.isReady).toBe(true)
    expect(svc.searchPalette('purdue')[0]?.id).toBe('c1')
    expect(svc.corpus.some((c) => c.source === 'world')).toBe(false)

    const { searchInstant } = await import('../instantSearch')
    expect((await searchInstant('ML-KEM')).length).toBeGreaterThan(0)

    expect(worldWarnings()).toHaveLength(1)
  })
})

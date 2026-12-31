// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from '@/components/World/cityBuildings'
import { CITY_STORIES } from '@/components/World/cityStories'
import { SOURCE_LABELS, chunkToRoute } from '@/data/searchRoutes'
import { validateDeepLink } from './deepLinkGrammar'
import type { SearchChunk } from './SearchIndex'
import { resetInstantSearchForTests, searchInstant } from './instantSearch'
import { WORLD_SOURCE, worldSearchEntries } from './worldSearchEntries'

describe('the City in site search', () => {
  it('has one entry per building and per story, each with a valid link', async () => {
    const entries = await worldSearchEntries()
    expect(entries).toHaveLength(ALL_BUILDINGS.length + CITY_STORIES.length)
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length)
    for (const e of entries) {
      expect(validateDeepLink(e.deepLink!), e.deepLink).toBeNull()
      expect(chunkToRoute(e as unknown as SearchChunk)).toBe(e.deepLink)
    }
    expect(SOURCE_LABELS[WORLD_SOURCE]).toBe('World')
  })

  it('finds a story by its title', async () => {
    resetInstantSearchForTests()
    const hits = await searchInstant('Cloned voices open bank accounts')
    expect(hits[0].deepLink).toBe('/world?level=city&building=bank&mode=ai&story=bank-ai')
  })
})

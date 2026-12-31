// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { CITY_STORIES, storyById } from './cityStories'
import { storiesForThreat, threatIdsForStory, worldTargetsForThreat } from './threatWorldTargets'

const published = new Set(threatsData.map((t) => t.threatId))

describe('a threat and the City', () => {
  it('links a threat to a story exactly when the story links back to it', () => {
    let pairs = 0
    for (const t of threatsData) {
      const forward = storiesForThreat(t.threatId).map((s) => s.id)
      const back = CITY_STORIES.filter((s) =>
        threatIdsForStory(s, published).includes(t.threatId)
      ).map((s) => s.id)
      expect(forward, t.threatId).toEqual(back)
      pairs += forward.length
    }
    expect(pairs).toBeGreaterThan(0)
  })

  it('gives story links the story form of the World address, and offers none without a story', () => {
    const scenarios = threatsData.filter(isThreatScenario)
    const told = scenarios.find((t) => storiesForThreat(t.threatId).length > 0)!
    const { stories, building } = worldTargetsForThreat(told)
    const p = new URL(stories[0].href, 'https://x.test').searchParams
    expect(storyById(p.get('story')!)?.title).toBe(stories[0].title)
    expect(building?.href).toContain(`threat=${told.threatId}`)
    const untold = scenarios.find((t) => storiesForThreat(t.threatId).length === 0)
    if (untold) expect(worldTargetsForThreat(untold).stories).toEqual([])
    expect(worldTargetsForThreat({ ...told, threatId: 'NOPE-1' })).toEqual({
      stories: [],
      building: undefined,
    })
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { AiAttackRecord } from '@/data/aiAttackRecords'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_STORIES, storyBuilding } from './cityStories'
import { aiStoriesInWords, aiStoryBasis, aiStoryBuildingIds } from './cityAiStories'

const story = (id: string) => CITY_STORIES.find((s) => s.id === id)!
const building = (id: string) => ALL_BUILDINGS.find((b) => b.id === id)!

describe('AI mode', () => {
  it('marks every building with an AI story, and no other', () => {
    const homes = new Set(
      CITY_STORIES.filter((s) => s.kind === 'ai').map((s) => storyBuilding(s, ALL_BUILDINGS))
    )
    expect(new Set(aiStoryBuildingIds().keys())).toEqual(homes)
  })

  it('tells reported attacks from research and forecasts', () => {
    const marks = aiStoryBuildingIds()
    expect(marks.get('bank')).toBe('reported')
    expect(marks.get('airport')).toBe('research')
    expect(marks.has('cinema-broadcaster')).toBe(false)
    expect(aiStoryBasis(story('vehicle_update_ai'))).toBe('forecast')
    expect(aiStoryBasis(story('power'))).toBeUndefined()
    expect(aiStoriesInWords(building('bank'))).toBe('1 AI story, from reported attacks')
    expect(aiStoriesInWords(building('street-car'))).toBe(
      '3 AI stories: 2 from research, 1 from a forecast'
    )
    expect(aiStoriesInWords(building('cinema-broadcaster'))).toBe(
      'No AI story yet, only an example scene'
    )
  })

  it('lets a published record decide what its story rests on', () => {
    const record = (basis: 'incident' | 'research') =>
      [
        { id: 'X', basis, storyIds: ['bank-ai'], libraryRecordId: '' },
      ] as unknown as AiAttackRecord[]
    expect(aiStoryBasis(story('bank-ai'), record('incident'))).toBe('reported')
    expect(aiStoryBasis(story('bank-ai'), record('research'))).toBe('research')
  })
})

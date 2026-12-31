// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { ACHIEVEMENT_MAP } from '@/data/achievementCatalog'
import type { ActivitySnapshot } from '@/types/AchievementTypes'
import { useCityProgressStore } from './useCityProgressStore'

const KEY = 'pqc-city-progress'
const store = () => useCityProgressStore.getState()

beforeEach(() => {
  localStorage.clear()
  useCityProgressStore.setState({ answeredStoryIds: [], visitedBuildingIds: [] })
})

describe('City progress', () => {
  it('keeps each answered story and visited building once, on this device', () => {
    store().recordAnswer('power')
    store().recordAnswer('power')
    store().recordVisit('bank')
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({
      state: { answeredStoryIds: ['power'], visitedBuildingIds: ['bank'] },
      version: 1,
    })
  })

  it.each([
    [{ answeredStoryIds: 'power', visitedBuildingIds: null }, []],
    [{ answeredStoryIds: ['power', 3, '', 'power'] }, ['power']],
    [null, []],
  ])('repairs a damaged copy: %j', async (state, answered) => {
    localStorage.setItem(KEY, JSON.stringify({ state, version: 1 }))
    await useCityProgressStore.persist.rehydrate()
    expect(store().answeredStoryIds).toEqual(answered)
    expect(store().visitedBuildingIds).toEqual([])
  })

  it('earns the City badge at ten answers', () => {
    const earned = (cityQuestionsAnswered: number) =>
      ACHIEVEMENT_MAP['city-questions-10'].condition({ cityQuestionsAnswered } as ActivitySnapshot)
    expect([earned(9), earned(10)]).toEqual([false, true])
  })
})

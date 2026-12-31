// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a visitor has done in the World's City: the stories whose check question they answered
 * (right or wrong) and the buildings they opened. Ids only, kept on this device. The answers
 * themselves last until the page is closed or reloaded.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'

export interface StoryAnswer {
  picked: string[]
  checked: boolean
}

interface CityProgressState {
  answeredStoryIds: string[]
  visitedBuildingIds: string[]
  /** What was chosen, by story, so the question looks the same when the visitor comes back to it. */
  answers: Record<string, StoryAnswer>
  setAnswer: (storyId: string, answer: StoryAnswer) => void
  recordAnswer: (storyId: string) => void
  recordVisit: (buildingId: string) => void
}

const idList = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((v): v is string => typeof v === 'string' && v !== ''))]
    : []

const withId = (ids: string[], id: string) => (ids.includes(id) ? ids : [...ids, id])

export const useCityProgressStore = create<CityProgressState>()(
  persist(
    (set) => ({
      answeredStoryIds: [],
      visitedBuildingIds: [],
      answers: {},
      setAnswer: (storyId, answer) =>
        set((s) => ({ answers: { ...s.answers, [storyId]: answer } })),
      recordAnswer: (storyId) =>
        set((s) => ({ answeredStoryIds: withId(s.answeredStoryIds, storyId) })),
      recordVisit: (buildingId) =>
        set((s) => ({ visitedBuildingIds: withId(s.visitedBuildingIds, buildingId) })),
    }),
    {
      name: 'pqc-city-progress',
      version: 1,
      storage: guardedJSONStorage(),
      partialize: (s) => ({
        answeredStoryIds: s.answeredStoryIds,
        visitedBuildingIds: s.visitedBuildingIds,
      }),
      migrate: (persisted: unknown) => persisted as CityProgressState,
      // Runs on every load, so a list damaged on the device is repaired whatever its version.
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<Record<keyof CityProgressState, unknown>>
        return {
          ...current,
          answeredStoryIds: idList(stored.answeredStoryIds),
          visitedBuildingIds: idList(stored.visitedBuildingIds),
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error('City progress could not be read from this device.', error)
      },
    }
  )
)

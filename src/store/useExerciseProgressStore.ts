// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Device-local optional self-check tracking for Learn module Exercises tabs.
 * Never blocks module or Objective completion (owner decision E3, 8 Dec 2026) and stays
 * local to this browser (excluded from Drive sync).
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'

export const EXERCISE_PROGRESS_KEY = 'pqc-exercise-checks'

interface ExerciseProgressState {
  /** Map of moduleId -> timestamp (ms) when the learner marked exercises practiced. */
  practicedAt: Record<string, number>
  toggleModuleExercisesPracticed: (moduleId: string, now?: number) => boolean
  isModuleExercisesPracticed: (moduleId: string) => boolean
  reset: () => void
}

export const useExerciseProgressStore = create<ExerciseProgressState>()(
  persist(
    (set, get) => ({
      practicedAt: {},
      toggleModuleExercisesPracticed: (moduleId, now = Date.now()) => {
        const cur = get().practicedAt
        if (Object.prototype.hasOwnProperty.call(cur, moduleId)) {
          const next = { ...cur }
          // eslint-disable-next-line security/detect-object-injection -- moduleId is a catalog slug
          delete next[moduleId]
          set({ practicedAt: next })
          return false
        }
        set({ practicedAt: { ...cur, [moduleId]: now } })
        return true
      },
      isModuleExercisesPracticed: (moduleId) =>
        Object.prototype.hasOwnProperty.call(get().practicedAt, moduleId),
      reset: () => set({ practicedAt: {} }),
    }),
    {
      name: EXERCISE_PROGRESS_KEY,
      storage: guardedJSONStorage(),
      version: 1,
    }
  )
)

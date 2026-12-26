// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Device-local optional self-check tracking for Learn module Exercises tabs.
 * Never blocks module or Objective completion (owner decision E3, 8 Dec 2026) and stays
 * local to this browser (excluded from Drive sync).
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'
import { MODULE_ID_RENAMES } from '@/components/PKILearning/manifest/contentVersion'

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
      version: 2,
      migrate: (persisted) => {
        if (!persisted || typeof persisted !== 'object') return { practicedAt: {} }
        const raw = (persisted as { practicedAt?: unknown }).practicedAt
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { practicedAt: {} }
        const practicedAt: Record<string, number> = {}
        for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
          if (typeof v === 'number' && Number.isFinite(v)) {
            // v1 → v2: a lesson whose id was renamed or split keeps its mark
            practicedAt[MODULE_ID_RENAMES[k] ?? k] = v // eslint-disable-line security/detect-object-injection
          }
        }
        return { practicedAt }
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error)
          console.error('Exercise self-check state could not be read from this device.', error)
      },
    }
  )
)

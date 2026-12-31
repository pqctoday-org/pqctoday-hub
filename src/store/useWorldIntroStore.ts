// SPDX-License-Identifier: AGPL-3.0-only
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'

interface WorldIntroState {
  hasSeenWorldIntro: boolean
  dismissWorldIntro: () => void
}

/** First-visit gate for the World page's "How it works" card, on desktop and phone alike. */
export const useWorldIntroStore = create<WorldIntroState>()(
  persist(
    (set) => ({
      hasSeenWorldIntro: false,
      dismissWorldIntro: () => set({ hasSeenWorldIntro: true }),
    }),
    {
      name: 'pqc-world-intro-storage',
      version: 1,
      storage: guardedJSONStorage(),
      partialize: (state) => ({ hasSeenWorldIntro: state.hasSeenWorldIntro }),
      migrate: (persistedState: unknown) => {
        const state =
          typeof persistedState === 'object' && persistedState !== null
            ? (persistedState as Record<string, unknown>)
            : {}
        return { hasSeenWorldIntro: state.hasSeenWorldIntro === true } as WorldIntroState
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('World introduction store rehydration failed:', error)
        }
      },
    }
  )
)

// SPDX-License-Identifier: AGPL-3.0-only
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from './guardedStorage'

export type AssistantDockPreference = 'auto' | 'side' | 'bottom'

export const ASSISTANT_BOTTOM_MIN = 220
export const ASSISTANT_BOTTOM_MAX = 540
export const ASSISTANT_BOTTOM_DEFAULT = 296

function clampBottomHeight(px: number): number {
  if (!Number.isFinite(px)) return ASSISTANT_BOTTOM_DEFAULT
  return Math.round(Math.min(ASSISTANT_BOTTOM_MAX, Math.max(ASSISTANT_BOTTOM_MIN, px)))
}

interface PersistedShellChrome {
  railCompact: boolean
  assistantDockPreference: AssistantDockPreference
  assistantBottomHeight: number
}

function readPersistedShellChrome(persisted: unknown): PersistedShellChrome {
  const raw = (persisted as Partial<PersistedShellChrome> | null) ?? {}
  const dock =
    raw.assistantDockPreference === 'side' ||
    raw.assistantDockPreference === 'bottom' ||
    raw.assistantDockPreference === 'auto'
      ? raw.assistantDockPreference
      : 'auto'
  return {
    railCompact: raw.railCompact === true,
    assistantDockPreference: dock,
    assistantBottomHeight:
      typeof raw.assistantBottomHeight === 'number'
        ? clampBottomHeight(raw.assistantBottomHeight)
        : ASSISTANT_BOTTOM_DEFAULT,
  }
}

interface ShellChromeState extends PersistedShellChrome {
  focusMode: boolean
  setRailCompact: (compact: boolean) => void
  toggleRailCompact: () => void
  setFocusMode: (focus: boolean) => void
  toggleFocusMode: () => void
  setAssistantDockPreference: (dock: AssistantDockPreference) => void
  setAssistantBottomHeight: (height: number) => void
}

export const useShellChromeStore = create<ShellChromeState>()(
  persist(
    (set) => ({
      railCompact: false,
      focusMode: false,
      assistantDockPreference: 'auto',
      assistantBottomHeight: ASSISTANT_BOTTOM_DEFAULT,
      setRailCompact: (railCompact) => set({ railCompact }),
      toggleRailCompact: () => set((state) => ({ railCompact: !state.railCompact })),
      setFocusMode: (focusMode) => set({ focusMode }),
      toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),
      setAssistantDockPreference: (assistantDockPreference) => set({ assistantDockPreference }),
      setAssistantBottomHeight: (px) => set({ assistantBottomHeight: clampBottomHeight(px) }),
    }),
    {
      name: 'pqc-shell-chrome-v4',
      version: 1,
      storage: guardedJSONStorage(),
      partialize: (s) => ({
        railCompact: s.railCompact,
        assistantDockPreference: s.assistantDockPreference,
        assistantBottomHeight: s.assistantBottomHeight,
      }),
      migrate: (persisted) => readPersistedShellChrome(persisted),
      merge: (persisted, current) => ({
        ...current,
        ...readPersistedShellChrome(persisted),
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error('Shell chrome preferences could not be read.', error)
      },
    }
  )
)

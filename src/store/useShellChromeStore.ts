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
  /** Non-persisted: true when a narrower desktop viewport or open right-side drawer requests a compact 68px rail. */
  railAutoCompact: boolean
  /** Non-persisted: explicit user click override for the current auto-compact context. */
  railManualOverride: boolean | null
  setRailCompact: (compact: boolean) => void
  toggleRailCompact: () => void
  setRailAutoCompact: (autoCompact: boolean) => void
  setFocusMode: (focus: boolean) => void
  toggleFocusMode: () => void
  setAssistantDockPreference: (dock: AssistantDockPreference) => void
  setAssistantBottomHeight: (height: number) => void
}

export function selectEffectiveRailCompact(state: ShellChromeState): boolean {
  if (state.railManualOverride !== null) return state.railManualOverride
  return state.railCompact || state.railAutoCompact
}

export const useShellChromeStore = create<ShellChromeState>()(
  persist(
    (set) => ({
      railCompact: false,
      focusMode: false,
      railAutoCompact: false,
      railManualOverride: null,
      assistantDockPreference: 'auto',
      assistantBottomHeight: ASSISTANT_BOTTOM_DEFAULT,
      setRailCompact: (compact) =>
        set((state) =>
          state.railAutoCompact
            ? { railManualOverride: compact }
            : { railCompact: compact, railManualOverride: null }
        ),
      toggleRailCompact: () =>
        set((state) => {
          const current = selectEffectiveRailCompact(state)
          const next = !current
          return state.railAutoCompact
            ? { railManualOverride: next }
            : { railCompact: next, railManualOverride: null }
        }),
      setRailAutoCompact: (railAutoCompact) =>
        set((state) =>
          state.railAutoCompact === railAutoCompact
            ? state
            : { railAutoCompact, railManualOverride: null }
        ),
      setFocusMode: (focusMode) => set({ focusMode }),
      toggleFocusMode: () => set((state) => ({ focusMode: !state.focusMode })),
      setAssistantDockPreference: (assistantDockPreference) => set({ assistantDockPreference }),
      setAssistantBottomHeight: (px) => set({ assistantBottomHeight: clampBottomHeight(px) }),
    }),
    {
      name: 'pqc-shell-chrome-v4',
      version: 3,
      storage: guardedJSONStorage(),
      partialize: (s) => ({
        railCompact: s.railCompact,
        assistantDockPreference: s.assistantDockPreference,
        assistantBottomHeight: s.assistantBottomHeight,
      }),
      migrate: (persisted, version) => {
        const parsed = readPersistedShellChrome(persisted)
        return version < 3 ? { ...parsed, railCompact: false } : parsed
      },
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

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where the learner opened a lesson from (their path, All modules, a workshop search), kept across a
 * refresh. The router holds it in the browser's history entry. A lesson with a video is loaded in a
 * different isolation mode from the page that led to it, and Chrome drops that history state when the
 * refresh switches mode. So the place is also kept for the tab and read back only after a refresh of
 * the same page: a lesson opened from a plain link has no place to go back to.
 */
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import type { JourneyOrigin } from '@/services/journey/types'

export interface ArrivalState {
  journeyOrigin?: JourneyOrigin
  learnBrowseSearch?: string
}

const KEY = 'pqc-lesson-arrival'

const pick = (state: unknown): ArrivalState | null => {
  const s = state as ArrivalState | null
  if (!s || (!s.journeyOrigin && !s.learnBrowseSearch)) return null
  return { journeyOrigin: s.journeyOrigin, learnBrowseSearch: s.learnBrowseSearch }
}

const refreshed = (): boolean => {
  const entry = performance.getEntriesByType?.('navigation')[0] as
    PerformanceNavigationTiming | undefined
  return entry?.type === 'reload'
}

function stored(pathname: string): ArrivalState | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as
      (ArrivalState & { pathname?: string }) | null
    return saved?.pathname === pathname ? pick(saved) : null
  } catch {
    return null
  }
}

/** The state the page was opened with, read back after a refresh that lost it. */
export function useArrivalState(): ArrivalState {
  const { state, pathname, key } = useLocation()
  const own = pick(state)
  // `default` is the router's key for a history entry that holds no state of its own.
  const arrival = own ?? (key === 'default' && refreshed() ? stored(pathname) : null)
  const value = arrival ? JSON.stringify({ ...arrival, pathname }) : null
  useEffect(() => {
    try {
      if (value) sessionStorage.setItem(KEY, value)
    } catch {
      // Storage blocked: the place is lost on a refresh, nothing else changes.
    }
  }, [value])
  return arrival ?? {}
}

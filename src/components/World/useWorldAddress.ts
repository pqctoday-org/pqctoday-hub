// SPDX-License-Identifier: AGPL-3.0-only
// The one writer of the World's address, for desktop and phone.
//
// - Opening something (a building, a service in it, a story, the other level, a phone's tab or tour
//   stop) adds a step to the browser's history, so Back returns to what was open before it. Everything
//   else (mode, filters, clean-ups) rewrites the current step.
// - Changes made in the same moment become one step: they are gathered and written together.
// - Closing goes back to the step the opening came from, so Back does not open the place again. A
//   building closed from one of its services goes back past both steps, and so does a Globe place
//   opened from another. When the step to go back to
//   shows something else (or the visitor arrived by a link), closing rewrites instead.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** What a change does to the history: rewrite this step, close what this step opened, or add one. */
export type AddressStep = 'keep' | 'close' | 'open'

const RANK: Record<AddressStep, number> = { keep: 0, close: 1, open: 2 }

/** In a step the World added: the addresses it was opened from, the nearest first. */
const OPENED_FROM = 'worldOpenedFrom'

function openedFrom(state: unknown): string[] {
  const from = (state as Record<string, unknown> | null)?.[OPENED_FROM]
  return Array.isArray(from) ? from.filter((a): a is string => typeof a === 'string') : []
}

/** One spelling per view: the level is named, and the order of the parameters does not count. */
function viewKey(params: URLSearchParams, ignoreMode = false): string {
  const p = new URLSearchParams(params)
  if (!p.has('level')) p.set('level', 'city')
  if (ignoreMode) {
    p.delete('mode')
    p.delete('focus')
    p.delete('light')
  }
  p.sort()
  return p.toString()
}

/**
 * How many steps back closing leads to `to`: the nearest opener that shows it, looking past the steps
 * inside the same building, or past other places opened on the Globe. 0 when none does.
 */
function stepsBackTo(to: URLSearchParams, from: URLSearchParams, state: unknown): number {
  const wanted = viewKey(to, true)
  for (const [i, address] of openedFrom(state).entries()) {
    const opener = new URLSearchParams(address)
    if (viewKey(opener, true) === wanted) return i + 1
    // On the Globe every open place, marker or country lies over the same map.
    const onGlobe = from.get('level') === 'globe' && opener.get('level') === 'globe'
    if (!onGlobe && (!from.has('building') || opener.get('building') !== from.get('building')))
      return 0
  }
  return 0
}

/**
 * The key of the browser's current step, or null under a router that keeps its own history. The page
 * can be drawn a moment after the browser has moved, so a drawn address may already be an old one.
 */
function browserStep(): string | null {
  const state = window.history.state as { idx?: unknown; key?: string } | null
  return typeof state?.idx === 'number' ? (state.key ?? 'default') : null
}

export function useWorldAddress() {
  const location = useLocation()
  const navigate = useNavigate()
  const committed = useMemo(() => new URLSearchParams(location.search), [location.search])
  // The address being written. The page shows it at once, before the browser's own address follows.
  const [draft, setDraft] = useState<URLSearchParams | null>(null)
  /** Where the browser is, which the drawn page can be behind. */
  const at = useRef({ params: committed, state: location.state as unknown })
  /** Where the changes gathered so far lead; null when there are none. */
  const next = useRef<URLSearchParams | null>(null)
  const step = useRef<AddressStep>('keep')
  const scheduled = useRef(false)
  /** On the way back to an earlier step: changes wait until it has arrived. */
  const leaving = useRef(false)
  const live = useRef(true)
  const goTo = useRef(navigate)
  const path = useRef(location.pathname)
  useLayoutEffect(() => {
    goTo.current = navigate
    path.current = location.pathname
  })

  const write = useCallback(() => {
    scheduled.current = false
    const to = next.current
    if (!live.current || leaving.current || !to) return
    const { params: from, state } = at.current
    const kind = step.current
    step.current = 'keep'
    if (viewKey(to) === viewKey(from)) {
      next.current = null
      return
    }
    const back = kind === 'close' ? stepsBackTo(to, from, state) : 0
    if (back > 0) {
      leaving.current = true
      void goTo.current(-back)
      return
    }
    const nextState =
      kind === 'open' ? { [OPENED_FROM]: [from.toString(), ...openedFrom(state)] } : state
    next.current = null
    at.current = { params: to, state: nextState }
    void goTo.current(`?${to}`, { replace: kind !== 'open', state: nextState })
  }, [])

  const rewrite = useCallback(
    (change: (prev: URLSearchParams) => URLSearchParams, kind: AddressStep = 'keep') => {
      const prev = next.current ?? at.current.params
      const to = change(prev)
      if (!next.current && viewKey(to) === viewKey(prev)) return
      next.current = to
      if (RANK[kind] > RANK[step.current]) step.current = kind
      setDraft(to)
      if (scheduled.current) return
      scheduled.current = true
      queueMicrotask(write)
    },
    [write]
  )

  /** The browser is at another step. What changed on the way there still has to be written. */
  const arrive = useCallback(
    (params: URLSearchParams, state: unknown) => {
      at.current = { params, state }
      if (leaving.current) {
        leaving.current = false
        if (!scheduled.current) write()
      } else if (!scheduled.current) {
        next.current = null
      }
    },
    [write]
  )

  useEffect(() => {
    live.current = true
    // Back and Forward are heard here and not only from the drawn address: a Back that comes before
    // the step it leaves was drawn changes nothing in the drawn address.
    const onPop = () => {
      if (browserStep() === null || window.location.pathname !== path.current) return
      const params = new URLSearchParams(window.location.search)
      arrive(params, (window.history.state as { usr?: unknown } | null)?.usr ?? null)
      setDraft(next.current ?? at.current.params)
    }
    // Captured, to hear it before the page is drawn anew.
    window.addEventListener('popstate', onPop, true)
    return () => {
      live.current = false
      window.removeEventListener('popstate', onPop, true)
    }
  }, [arrive])

  // The page has drawn a step: written here, or reached with Back, Forward or a link. A layout effect,
  // so that what the parts of the page report in their own effects starts from this step.
  useLayoutEffect(() => {
    const browser = browserStep()
    if (browser !== null && (leaving.current || browser !== location.key)) return
    arrive(new URLSearchParams(location.search), location.state)
    if (!next.current) setDraft(null)
    // The key names the step; its address and state do not change without it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, arrive])

  const pending = draft && viewKey(draft) !== viewKey(committed) ? draft : null
  return {
    params: pending ?? committed,
    rewrite,
    hash: pending ? '' : location.hash,
    /** This step was opened from inside the World, not by a link. */
    openedHere: pending !== null || openedFrom(location.state).length > 0,
  }
}

// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, type RefObject } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/** How far each visited address of this page was scrolled, by its history entry. */
const leftAt = new Map<string, number>()

/** The box that scrolls the page: the nearest ancestor that scrolls up and down. */
function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  for (let at = el?.parentElement ?? null; at; at = at.parentElement) {
    const overflow = getComputedStyle(at).overflowY
    if (overflow === 'auto' || overflow === 'scroll') return at
  }
  return null
}

/**
 * Back from a record on another page, or from another tab, returns to the same place in the list.
 * Rows load after the page does, so the position is set as soon as the page is tall enough for it;
 * the reader's own scrolling ends the wait.
 */
export function useScrollReturn(ref: RefObject<HTMLElement | null>, enabled = true) {
  const { key, pathname } = useLocation()
  const returning = useNavigationType() === 'POP'

  useEffect(() => {
    const scroller = enabled ? scrollerOf(ref.current) : null
    if (!scroller) return
    const target = returning ? leftAt.get(key) : undefined
    let waiting = target !== undefined && target > 0
    const started = Date.now()
    let frame = 0
    const restore = () => {
      if (!waiting || target === undefined) return
      if (scroller.scrollHeight - scroller.clientHeight >= target) {
        scroller.scrollTop = target
        // Late rows can still move the list: hold the place for a moment.
        if (Date.now() - started > 600) waiting = false
      } else if (Date.now() - started > 4000) waiting = false
      if (waiting) frame = requestAnimationFrame(restore)
    }
    frame = requestAnimationFrame(restore)

    const stop = () => {
      waiting = false
    }
    const remember = () => {
      // The page being left is scrolled to its top by the layout; that is not the reader's place.
      if (!waiting && window.location.pathname === pathname) leftAt.set(key, scroller.scrollTop)
    }
    scroller.addEventListener('scroll', remember, { passive: true })
    scroller.addEventListener('wheel', stop, { passive: true })
    scroller.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', remember)
      scroller.removeEventListener('wheel', stop)
      scroller.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [ref, enabled, key, pathname, returning])
}

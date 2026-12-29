// SPDX-License-Identifier: AGPL-3.0-only
import { useLayoutEffect, type RefObject } from 'react'

/** The resource is never shorter than this: its tabs, its buttons and a few lines of its text, which scrolls. */
const SHORTEST = 140
const TALLEST = 278
const VARIABLE = '--assistant-step-h'

/** A card this much too tall is a long one (a table of products, say): it scrolls anyway, and its resource keeps its usual height. */
const LONG = 120

/** The resource height at which the whole card fits its list, or null for a long card, which scrolls whatever the height. `rest`: the card without its resource. */
export function fittingHeight(rest: number, room: number): number | null {
  const fit = Math.floor(room - rest)
  return fit < SHORTEST - LONG ? null : Math.max(SHORTEST, Math.min(fit, TALLEST))
}

/**
 * Gives the resource of an open card the height its list has left. What stands above it (the answer, its header, the questions offered) differs
 * from question to question, and part of it arrives a moment later, so no fixed height suits them all. It is measured again when the list or a part
 * of the card changes size; the rest of the card does not depend on the resource's height, so this settles at once.
 */
export function useFitResourceHeight(
  cardRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  answer: unknown
) {
  useLayoutEffect(() => {
    const card = cardRef.current
    const list = card?.closest<HTMLElement>('[data-testid="assistant-list"]')
    if (!enabled || !card || !list) return
    const base = card.style.getPropertyValue(VARIABLE)
    let fullRoom = 0
    const fit = () => {
      const step = card.querySelector('[data-assistant-step]')
      if (!list.clientHeight || !step) return
      const room = list.clientHeight - parseFloat(getComputedStyle(list).paddingTop) - 4
      // A record opened beside the card takes part of the list for a moment: the card scrolls then, and its resource stays readable.
      fullRoom = Math.max(fullRoom, room)
      if (room < fullRoom * 0.8) return
      const rest = card.getBoundingClientRect().height - step.getBoundingClientRect().height
      const height = fittingHeight(rest, room)
      card.style.setProperty(VARIABLE, height === null ? base : `${height}px`)
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    // On the next frame: a height changed while the browser reports sizes makes it report "ResizeObserver loop" as an error.
    let frame = 0
    const seen = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    })
    seen.observe(list)
    for (const part of card.children) seen.observe(part)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      card.style.setProperty(VARIABLE, base)
    }
  }, [cardRef, enabled, answer])
}

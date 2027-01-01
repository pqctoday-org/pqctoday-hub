// SPDX-License-Identifier: AGPL-3.0-only
// The World's reading panels (building, story, explainer, tour, list of places): each takes focus
// when it opens, closes on Escape, and gives focus back to what opened it. They are not dialogs, so
// focus is never held inside.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'

const focused = () =>
  document.activeElement instanceof HTMLElement && document.activeElement !== document.body
    ? document.activeElement
    : null

/** Where focus goes when what opened a panel is gone: the building still open, else the City itself. */
const FALLBACKS = ['aside[data-world-building]', '[data-world-scene]']

export interface ReadingPanelOptions {
  /** False while the panel is hidden or drawn inside a phone sheet: Escape is not its own then. */
  shown?: boolean
  /** What the panel shows. When it changes, the panel takes focus again. */
  subject?: string
  /** False when another card leads (the tour): the panel then takes focus only if nothing has it. */
  takeFocus?: boolean
  /** Asked first when the panel closes, for an opener that has been drawn anew. */
  returnFocus?: () => HTMLElement | null | undefined
}

export function useReadingPanel(
  onClose: () => void,
  { shown = true, subject = '', takeFocus = true, returnFocus }: ReadingPanelOptions = {}
) {
  const ref = useRef<HTMLElement>(null)
  const [firstOpener] = useState(focused)
  const opener = useRef(firstOpener)
  const latest = useRef({ takeFocus, returnFocus })
  useLayoutEffect(() => {
    latest.current = { takeFocus, returnFocus }
  })

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const active = focused()
    if (active && !node.contains(active)) {
      if (!latest.current.takeFocus) return
      opener.current = active
    }
    node.focus({ preventScroll: true })
  }, [subject])

  useEffect(() => {
    const node = ref.current
    if (!node) return
    return () => {
      const active = focused()
      if (active && !node.contains(active)) return
      const candidates = [
        latest.current.returnFocus?.(),
        opener.current,
        ...FALLBACKS.map((s) => document.querySelector<HTMLElement>(s)),
      ]
      for (const el of candidates) {
        if (!el || el === node) continue
        el.focus()
        if (document.activeElement === el) return
      }
    }
  }, [])

  useOverlayEscape(shown, onClose, { rootRef: ref })
  return ref
}

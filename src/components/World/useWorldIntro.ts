// SPDX-License-Identifier: AGPL-3.0-only
// When the World's first-visit card shows: once, on a plain visit. A link that already opens
// something (a building, story, site, layer, mode…) goes straight to it. "How it works" reopens it.
import { useCallback, useEffect, useState } from 'react'
import { useWorldIntroStore } from '@/store/useWorldIntroStore'

export const WORLD_INTRO_TITLE = 'How the World works'

/** What a link can open or choose by itself. Any other key (the level, a campaign tag, the time of
 *  day, one the World does not know) opens nothing, so the visitor still gets the card. */
const OPENS_SOMETHING: ReadonlySet<string> = new Set([
  'building',
  'room',
  'role',
  'story',
  'usecase',
  'useCase',
  'threat',
  'module',
  'tool',
  'product',
  'ref',
  'protocol',
  'mechanism',
  'industry',
  'mode',
  'focus',
  'sites',
  'country',
  'site',
  'near',
  'vendor',
  'layer',
  'tab',
  'stop',
])

/** True when the address opens nothing by itself. */
export function isPlainWorldVisit(params: URLSearchParams): boolean {
  return ![...params.keys()].some((key) => OPENS_SOMETHING.has(key))
}

/**
 * @param viewKey What the visitor is looking at. When it changes (a building opened, another mode
 *   chosen), the card has done its job: it closes and counts as seen.
 */
export function useWorldIntro(params: URLSearchParams, viewKey: string) {
  const dismiss = useWorldIntroStore((s) => s.dismissWorldIntro)
  const [shownOn, setShownOn] = useState<string | null>(() =>
    !useWorldIntroStore.getState().hasSeenWorldIntro && isPlainWorldVisit(params) ? viewKey : null
  )
  const open = shownOn === viewKey
  const [movedOn, setMovedOn] = useState(false)
  if (shownOn !== null && !open) {
    setShownOn(null)
    setMovedOn(true)
  }
  useEffect(() => {
    if (movedOn) dismiss()
  }, [movedOn, dismiss])
  const show = useCallback(() => setShownOn(viewKey), [viewKey])
  const close = useCallback(() => {
    setShownOn(null)
    dismiss()
  }, [dismiss])
  return { open, show, close }
}

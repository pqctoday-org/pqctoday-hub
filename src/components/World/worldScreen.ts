// SPDX-License-Identifier: AGPL-3.0-only
// The World needs a tablet-sized screen or larger. A phone is told so instead of loading the 3D
// scene; a foldable phone opens it once unfolded, because the check follows the screen in use.
import { useEffect, useState } from 'react'

/** A screen whose shorter side is below this many CSS pixels is a phone. */
export const WORLD_MIN_SCREEN_SIDE = 600

export function isWorldScreen(width: number, height: number): boolean {
  return Math.min(width, height) >= WORLD_MIN_SCREEN_SIDE
}

const readScreen = () =>
  typeof window === 'undefined' ? true : isWorldScreen(window.screen.width, window.screen.height)

/** True on a computer, a tablet or an unfolded foldable; updates when the screen changes. */
export function useWorldScreen(): boolean {
  const [ok, setOk] = useState(readScreen)
  useEffect(() => {
    const update = () => setOk(readScreen())
    window.addEventListener('resize', update)
    screen.orientation?.addEventListener?.('change', update)
    return () => {
      window.removeEventListener('resize', update)
      screen.orientation?.removeEventListener?.('change', update)
    }
  }, [])
  return ok
}

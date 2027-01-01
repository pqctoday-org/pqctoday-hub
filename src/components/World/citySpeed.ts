// SPDX-License-Identifier: AGPL-3.0-only
// Whether the 3D City runs fast enough on this computer. Without a working graphics chip the City
// draws about one frame a second, so a slow start is noticed. The City is first drawn with less detail;
// if that is still too slow, the flat map is offered instead.

import type { SurfaceDetail } from './citySurfaces'

/** Below this many frames a second the City is hard to use. */
export const SLOW_FPS = 15
/** Below this many frames a second the City is drawn with less detail. */
export const REDUCE_FPS = 30
/** The first moments after the models arrive are always uneven, so they do not count. */
export const SETTLE_MS = 2000
export const MEASURE_MS = 4000
/** Frames this long, one after the other, are hopelessly slow: no need to measure for longer. */
export const HOPELESS_MS = 200
const HOPELESS_FRAMES = 5

/**
 * How finely the City is drawn: the most screen pixels per CSS pixel, the shadow map's side, and how
 * much of its surfaces shows. `low` is for a City still too slow after `reduced`, while the flat map is
 * on offer.
 */
export const CITY_QUALITY = {
  full: { pixelRatio: 2, shadowMap: 4096, surfaces: 'rich' },
  reduced: { pixelRatio: 1.25, shadowMap: 2048, surfaces: 'light' },
  low: { pixelRatio: 1, shadowMap: 2048, surfaces: 'flat' },
} as const satisfies Record<
  string,
  { pixelRatio: number; shadowMap: number; surfaces: SurfaceDetail }
>

export type CitySpeed = 'measuring' | 'ok' | 'slow'

/** Give it every frame's time. It starts over while `paused` (models loading, tab hidden). */
export function createSpeedCheck(slowBelow = SLOW_FPS) {
  let start: number | null = null
  let from: number | null = null
  let frames = 0
  let last = 0
  let hopeless = 0
  let result: CitySpeed = 'measuring'
  return (now: number, paused: boolean): CitySpeed => {
    if (result !== 'measuring') return result
    if (paused) {
      start = null
      from = null
      return result
    }
    start ??= now
    if (now - start < SETTLE_MS) return result
    if (from === null) {
      from = now
      last = now
      frames = 0
      hopeless = 0
      return result
    }
    frames++
    const ms = now - from
    hopeless = now - last > HOPELESS_MS ? hopeless + 1 : 0
    last = now
    if (hopeless >= HOPELESS_FRAMES) result = 'slow'
    else if (ms >= MEASURE_MS) result = (frames * 1000) / ms < slowBelow ? 'slow' : 'ok'
    return result
  }
}

/**
 * The steps down for a slow computer, given every frame's time like the check above. `reduce` is
 * answered once, when the City should be drawn with less detail; the speed is then measured again,
 * and only a City that is still too slow is called `slow`.
 */
export function createQualityCheck() {
  let reduced = false
  let check = createSpeedCheck(REDUCE_FPS)
  return (now: number, paused: boolean): CitySpeed | 'reduce' => {
    const speed = check(now, paused)
    if (speed !== 'slow' || reduced) return speed
    reduced = true
    check = createSpeedCheck()
    return 'reduce'
  }
}

/**
 * For a City that takes long to draw: whether to leave this frame out, so that at least as much time goes
 * to the page itself and its buttons answer at once. Give it every frame's time.
 */
export function createFrameSpacer() {
  let drawnAt: number | null = null
  let cost: number | null = null
  return (now: number): boolean => {
    if (drawnAt !== null) {
      // The frame after a drawn one comes when the drawing is done.
      cost ??= Math.min(1000, now - drawnAt)
      if (cost > 50 && now - drawnAt < 2 * cost) return true
    }
    drawnAt = now
    cost = null
    return false
  }
}

/** What the visitor chose for this visit: the flat map, or 3D even though it is slow. */
export type CityChoice = 'flat' | '3d'
export const CITY_CHOICE_KEY = 'world-city-view-choice'

export function readCityChoice(): CityChoice | null {
  try {
    const v = sessionStorage.getItem(CITY_CHOICE_KEY)
    return v === 'flat' || v === '3d' ? v : null
  } catch {
    return null
  }
}

export function saveCityChoice(choice: CityChoice): void {
  try {
    sessionStorage.setItem(CITY_CHOICE_KEY, choice)
  } catch {
    // Storage is blocked: the choice lasts until the page is left.
  }
}

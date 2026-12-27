// SPDX-License-Identifier: AGPL-3.0-only
// Whether the 3D City runs fast enough on this computer. Without a working graphics chip the City
// draws about one frame a second, so a slow start is noticed and the flat map is offered instead.

/** Below this many frames a second the City is hard to use. */
export const SLOW_FPS = 15
/** The first moments after the models arrive are always uneven, so they do not count. */
export const SETTLE_MS = 2000
export const MEASURE_MS = 4000

export type CitySpeed = 'measuring' | 'ok' | 'slow'

/** Give it every frame's time. It starts over while `paused` (models loading, tab hidden). */
export function createSpeedCheck() {
  let start: number | null = null
  let from: number | null = null
  let frames = 0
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
      frames = 0
      return result
    }
    frames++
    const ms = now - from
    if (ms >= MEASURE_MS) result = (frames * 1000) / ms < SLOW_FPS ? 'slow' : 'ok'
    return result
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

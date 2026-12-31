// SPDX-License-Identifier: AGPL-3.0-only
// The City's time of day, day or evening: what the visitor chose for this visit. Kept apart from the
// 3D code (cityEvening.ts), so that reading an address loads none of it.

export type CityLight = 'day' | 'evening'

export const CITY_LIGHTS: { id: CityLight; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'evening', label: 'Evening' },
]

export const isCityLight = (v: unknown): v is CityLight => v === 'day' || v === 'evening'

export const CITY_LIGHT_KEY = 'world-city-light'

/** What the visitor chose for this visit; day until they choose. */
export function readCityLight(): CityLight {
  try {
    const v = sessionStorage.getItem(CITY_LIGHT_KEY)
    return isCityLight(v) ? v : 'day'
  } catch {
    return 'day'
  }
}

export function saveCityLight(light: CityLight): void {
  try {
    sessionStorage.setItem(CITY_LIGHT_KEY, light)
  } catch {
    // Storage is blocked: the choice lasts until the page is left.
  }
}

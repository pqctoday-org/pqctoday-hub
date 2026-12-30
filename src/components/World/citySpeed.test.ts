// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import {
  CITY_CHOICE_KEY,
  createSpeedCheck,
  readCityChoice,
  saveCityChoice,
  type CitySpeed,
} from './citySpeed'

/** Runs frames `gap` ms apart for `ms`, and returns the last answer and the time it ended. */
function run(check: ReturnType<typeof createSpeedCheck>, gap: number, ms: number, from = 0) {
  let r: CitySpeed = 'measuring'
  let t = from
  for (; t <= from + ms; t += gap) r = check(t, false)
  return { r, t }
}

describe('City speed check', () => {
  it.each([
    [16.7, 'ok'],
    [50, 'ok'],
    [80, 'slow'],
    [820, 'slow'],
    [2150, 'slow'],
  ])('a frame every %d ms is %s', (gap, expected) => {
    expect(run(createSpeedCheck(), gap, 12_000).r).toBe(expected)
  })

  it('ignores a slow start that settles down', () => {
    const check = createSpeedCheck()
    const { t } = run(check, 400, 1600)
    expect(run(check, 16.7, 8000, t).r).toBe('ok')
  })

  it('starts over after a pause, so a hidden tab is never called slow', () => {
    const check = createSpeedCheck()
    const { t } = run(check, 16.7, 3000)
    expect(check(t + 60_000, true)).toBe('measuring')
    expect(run(check, 16.7, 8000, t + 60_016).r).toBe('ok')
  })

  it('keeps its first answer', () => {
    const check = createSpeedCheck()
    const { r, t } = run(check, 16.7, 8000)
    expect(r).toBe('ok')
    expect(run(check, 800, 10_000, t).r).toBe('ok')
  })
})

describe('City view choice', () => {
  beforeEach(() => sessionStorage.clear())

  it('remembers a valid choice and ignores anything else', () => {
    expect(readCityChoice()).toBeNull()
    saveCityChoice('flat')
    expect(readCityChoice()).toBe('flat')
    sessionStorage.setItem(CITY_CHOICE_KEY, 'other')
    expect(readCityChoice()).toBeNull()
  })
})

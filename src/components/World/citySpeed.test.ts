// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import {
  CITY_CHOICE_KEY,
  createFrameSpacer,
  createQualityCheck,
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

describe('City quality steps', () => {
  /** Frames `gap` ms apart, `reducedGap` once the detail drops; returns every change of answer. */
  function steps(gap: number, reducedGap: number, ms = 60_000) {
    const check = createQualityCheck()
    const seen: string[] = []
    let step = gap
    for (let t = 0; t <= ms; t += step) {
      const r = check(t, false)
      if (r === 'reduce') step = reducedGap
      if (r !== seen.at(-1)) seen.push(r)
    }
    return seen
  }

  it('keeps full detail on a fast computer', () => {
    expect(steps(16.7, 16.7)).toEqual(['measuring', 'ok'])
  })

  it('drops the detail once and stops there when that is enough', () => {
    expect(steps(50, 20)).toEqual(['measuring', 'reduce', 'measuring', 'ok'])
    expect(steps(100, 50)).toEqual(['measuring', 'reduce', 'measuring', 'ok'])
  })

  it('calls the City slow only after the detail has dropped', () => {
    expect(steps(820, 500)).toEqual(['measuring', 'reduce', 'measuring', 'slow'])
  })

  it('does not drop the detail because of a pause', () => {
    const check = createQualityCheck()
    for (let t = 0; t <= 3000; t += 16) expect(check(t, false)).toBe('measuring')
    expect(check(60_000, true)).toBe('measuring')
    const seen = new Set<string>()
    for (let t = 60_016; t <= 70_000; t += 16) seen.add(check(t, false))
    expect([...seen]).toEqual(['measuring', 'ok'])
  })
})

describe('a hopelessly slow City', () => {
  it('is noticed after a few frames, but one long pause is not enough', () => {
    expect(run(createSpeedCheck(), 500, 5000).r).toBe('slow')
    const check = createSpeedCheck()
    const { t } = run(check, 16.7, 2500)
    expect(check(t + 1500, false)).toBe('measuring')
    expect(run(check, 16.7, 8000, t + 1516).r).toBe('ok')
  })
})

describe('City frame spacing', () => {
  /** Runs for `ms` where a drawn frame takes `cost` and any other one 16 ms; counts the drawn ones. */
  function drawn(cost: number, ms: number) {
    const leaveOut = createFrameSpacer()
    let n = 0
    for (let t = 0; t < ms;) {
      const skip = leaveOut(t)
      if (!skip) n++
      t += skip ? 16 : cost
    }
    return n
  }

  it('leaves the page as much time as a slow City takes', () => {
    const n = drawn(400, 10_000)
    expect(n).toBeGreaterThanOrEqual(12)
    expect(n).toBeLessThanOrEqual(13)
  })

  it('draws every frame of a City that is quick after all', () => {
    expect(drawn(16, 1600)).toBe(100)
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

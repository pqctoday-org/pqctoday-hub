// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  MAP_NUMBER,
  PICTURE_RATIO,
  everyPlace,
  nameSpot,
  nameWidth,
  phoneIsland,
  shortMapName,
  spreadNames,
  wholeIsland,
  type Insets,
  type MapView,
  type Size,
} from './cityMapView'

const at = (b: (typeof ALL_BUILDINGS)[number], v: MapView, size: Size) => {
  const [px, py] = nameSpot(b)
  return {
    x: size.w / 2 + (px - v.cx) * v.w,
    y: size.h / 2 + (py - v.cy) * v.w * PICTURE_RATIO,
  }
}

// The map's room at 1440x900 and 1024x768, with one line and with a filter's lines at the top.
const SCREENS: [string, Size][] = [
  ['1440x900', { w: 1220, h: 850 }],
  ['1024x768', { w: 956, h: 718 }],
]

describe('the flat map at its smallest zoom', () => {
  for (const [name, size] of SCREENS)
    for (const top of [112, 135, 180])
      it(`holds every place at ${name} under a card of ${top} px`, () => {
        const inset: Insets = { top, right: 14, bottom: 12, left: 156 }
        for (const view of [everyPlace(size, inset), wholeIsland(size, { ...inset, left: 14 })])
          for (const b of ALL_BUILDINGS) {
            const { x, y } = at(b, view, size)
            expect(x, b.id).toBeGreaterThan(14)
            expect(x, b.id).toBeLessThan(size.w - 14)
            expect(y, b.id).toBeGreaterThan(top)
            // A name is about 20 px high.
            expect(y + 20, b.id).toBeLessThanOrEqual(size.h - 5)
          }
        // The folded Map controls stand at the lower left, 150 by 80 px.
        for (const b of ALL_BUILDINGS) {
          const { x, y } = at(b, everyPlace(size, inset), size)
          expect(x > 165 || y < size.h - 90, b.id).toBe(true)
        }
      })

  it('zooms out further than it opens, to the coast', () => {
    const inset: Insets = { top: 112, right: 14, bottom: 12, left: 156 }
    const size = SCREENS[1][1]
    expect(wholeIsland(size, { ...inset, left: 14 }).w).toBeLessThan(everyPlace(size, inset).w)
  })

  it('holds every place on a phone, above the list of names', () => {
    const size = { w: 367, h: 550 }
    const view = phoneIsland(size, { top: 4, right: 0, bottom: 250, left: 0 })
    for (const b of ALL_BUILDINGS) {
      const { x, y } = at(b, view, size)
      expect(x, b.id).toBeGreaterThan(10)
      expect(x, b.id).toBeLessThan(size.w - 10)
      expect(y, b.id).toBeLessThan(300)
    }
  })
})

describe('the names on the flat map', () => {
  it('stand clear of each other on a small screen', () => {
    const size = SCREENS[1][1]
    const { w } = everyPlace(size, { top: 180, right: 14, bottom: 12, left: 156 })
    const aside = spreadNames(ALL_BUILDINGS, w, () => false)
    const names = ALL_BUILDINGS.map((b) => {
      const [px, py] = nameSpot(b)
      return {
        id: b.id,
        x: px * w + aside.get(b.id)!,
        y: py * w * PICTURE_RATIO,
        half: nameWidth(shortMapName(b), false) / 2,
      }
    })
    names.forEach((a, i) =>
      names.slice(i + 1).forEach((b) => {
        if (Math.abs(a.y - b.y) < 16)
          expect(Math.abs(a.x - b.x) + 1, `${a.id}/${b.id}`).toBeGreaterThanOrEqual(a.half + b.half)
      })
    )
  })

  it('number the places from 1, each once', () => {
    expect([...MAP_NUMBER.values()].sort((a, b) => a - b)).toEqual(
      ALL_BUILDINGS.map((_, i) => i + 1)
    )
  })
})

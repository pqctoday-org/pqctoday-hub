// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { boxesMeet, labelBox, markerBox, placeLabels, type LabelAsk } from './cityLabels'
import { freeRects } from './worldCardLayout'

const ask = (id: string, x: number, y: number, more: Partial<LabelAsk> = {}): LabelAsk => ({
  id,
  x,
  y,
  r: 13,
  w: 70,
  h: 32,
  ...more,
})

describe('placeLabels', () => {
  it('puts a lone name under its marker', () => {
    expect(placeLabels([ask('a', 100, 100)], []).get('a')?.side).toBe('below')
  })

  it('never lets names cover a marker or each other', () => {
    const asks = Array.from({ length: 24 }, (_, i) =>
      ask(`p${i}`, 60 + (i % 6) * 62, 60 + Math.floor(i / 6) * 48)
    )
    const markers = asks.map(markerBox)
    const names = [...placeLabels(asks, markers).values()].map((p) => p.box)
    expect(names.length).toBeGreaterThan(6)
    names.forEach((a, i) => {
      for (const b of [...names.slice(i + 1), ...markers]) expect(boxesMeet(a, b)).toBe(false)
    })
  })

  it('leaves out the least important name when there is no room', () => {
    const wall = [-1, 1].map((s) => ({
      x0: 100 + s * 60 - 45,
      x1: 100 + s * 60 + 45,
      y0: 0,
      y1: 87,
    }))
    const names = placeLabels(
      [ask('first', 100, 100, { sides: ['below'] }), ask('last', 100, 101, { sides: ['below'] })],
      wall
    )
    expect([...names.keys()]).toEqual(['first'])
  })

  it('asks one other name to step over', () => {
    const names = placeLabels(
      [ask('first', 100, 100), ask('last', 100, 165, { sides: ['above'] })],
      []
    )
    expect(names.size).toBe(2)
    expect(names.get('first')?.side).not.toBe('below')
  })

  it('keeps a name off the building of a neighbour where another side is free', () => {
    const places = [
      { id: 'a', box: { x0: 80, y0: 100, x1: 120, y1: 160 } },
      { id: 'b', box: { x0: 110, y0: 60, x1: 240, y1: 140 } },
    ]
    const a = ask('a', 100, 100, { sides: ['right', 'left'] })
    expect(placeLabels([a], []).get('a')?.side).toBe('right')
    expect(placeLabels([a], [], { places }).get('a')?.side).toBe('left')
    // Its own building is no reason to move, and a name with no other side is still shown.
    expect(placeLabels([a], [], { places: [places[0]] }).get('a')?.side).toBe('right')
    expect(placeLabels([{ ...a, sides: ['right'] }], [], { places }).size).toBe(1)
  })

  it('leaves out the farther name where names have to stand further apart', () => {
    const near = ask('near', 100, 100, { sides: ['below'] })
    const box = labelBox(near, 'below')
    const far = ask('far', 100 + box.x1 - box.x0 + 6, 100, { sides: ['below'] })
    expect(placeLabels([near, far], []).size).toBe(2)
    expect([...placeLabels([near, far], [], { clear: 30 }).keys()]).toEqual(['near'])
  })

  it('keeps a name on the side it was on', () => {
    expect(placeLabels([ask('a', 100, 100, { last: 'left' })], []).get('a')?.box).toEqual(
      labelBox(ask('a', 100, 100), 'left')
    )
  })
})

describe('freeRects', () => {
  it('finds the free parts beside a panel in a corner', () => {
    const free = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 6 }, (_, column) => row < 2 || column > 2)
    )
    expect(freeRects(free)).toEqual([
      { x: 0, y: 0, w: 6, h: 2 },
      { x: 3, y: 0, w: 3, h: 4 },
    ])
  })

  it('finds nothing on a full screen', () => {
    expect(freeRects([[false, false]])).toEqual([])
    expect(freeRects([])).toEqual([])
  })
})

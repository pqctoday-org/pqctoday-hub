// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BADGE_INK, BUILDING_COLOR, EVENING, LAMP_GLOW } from './cityPalette'
import { SURFACES, SURFACE_ATTRIBUTE, addSurfaces } from './citySurfaces'
import {
  GLOW_ATTRIBUTE,
  LAMP,
  addGlow,
  badgeBacking,
  contrastRatio,
  isPost,
  markLamps,
  markWindows,
} from './cityEvening'
import { CITY_LIGHT_KEY, readCityLight, saveCityLight } from './cityLight'

const WINDOW = SURFACES.indexOf('window')
const CURTAIN = SURFACES.indexOf('curtain')

/** Upright boxes side by side in one shape, each with its own surface and size. */
function shape(parts: { surface: number; w?: number; h?: number; d?: number }[]) {
  const position: number[] = []
  const surface: number[] = []
  const index: number[] = []
  parts.forEach(({ surface: kind, w = 1, h = 1, d = 0.1 }, n) => {
    const box = new THREE.BoxGeometry(w, h, d).translate(n * 3, 0, 0)
    const first = position.length / 3
    position.push(...box.getAttribute('position').array)
    index.push(...[...box.index!.array].map((i) => i + first))
    for (let i = 0; i < 24; i++) surface.push(kind, 255, 0, 0)
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(index)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute(SURFACE_ATTRIBUTE, new THREE.Uint8BufferAttribute(surface, 4))
  return geometry
}
const glowOf = (geometry: THREE.BufferGeometry, part: number) => [
  ...new Set([...geometry.getAttribute(GLOW_ATTRIBUTE).array].slice(part * 24, part * 24 + 24)),
]

describe('the City’s time of day', () => {
  beforeEach(() => sessionStorage.clear())

  it('is day until the visitor chooses, and is remembered for the visit', () => {
    expect(readCityLight()).toBe('day')
    saveCityLight('evening')
    expect(readCityLight()).toBe('evening')
    sessionStorage.setItem(CITY_LIGHT_KEY, 'noon')
    expect(readCityLight()).toBe('day')
  })
})

describe('lit windows', () => {
  it('fit into the standard shader, after the City’s surfaces', () => {
    const { vertexShader, fragmentShader } = THREE.ShaderLib.physical
    const shader = { vertexShader, fragmentShader }
    addSurfaces(shader)
    addGlow(shader)
    expect(shader.vertexShader.indexOf('mat4 cityPlace')).toBeLessThan(
      shader.vertexShader.indexOf('cityPlot = floor(cityPlace')
    )
    expect(shader.fragmentShader.indexOf('int cityKind')).toBeLessThan(
      shader.fragmentShader.indexOf('cityKind ==')
    )
    expect(shader.fragmentShader).toContain('cityEvening')
  })

  it('are numbered as a whole, each on its own, the same every time', () => {
    const parts = [{ surface: WINDOW }, { surface: 2 }, { surface: WINDOW }, { surface: CURTAIN }]
    const geometry = shape(parts)
    expect(markWindows(geometry)).toBe(true)
    const [first, brick, second, wall] = parts.map((_, i) => glowOf(geometry, i))
    expect(first).toHaveLength(1)
    expect(second).toHaveLength(1)
    expect(first[0]).toBeGreaterThan(0)
    expect(first[0]).toBeLessThan(LAMP)
    expect(second[0]).not.toBe(first[0])
    expect(brick).toEqual([0])
    expect(wall).toEqual([1])
    const again = shape(parts)
    markWindows(again)
    expect(glowOf(again, 0)).toEqual(first)
  })

  it('leave out glass posts and shapes without windows', () => {
    expect(isPost({ x: 0.03, y: 0.2, z: 0.03 })).toBe(true)
    expect(isPost({ x: 0.3, y: 1.9, z: 0.05 })).toBe(false)
    const post = shape([{ surface: WINDOW, w: 0.1, h: 1, d: 0.1 }, { surface: WINDOW }])
    markWindows(post)
    expect(glowOf(post, 0)).toEqual([0])
    expect(markWindows(shape([{ surface: 2 }]))).toBe(false)
  })
})

describe('street lamps', () => {
  it('are found by their glass, once each, in the model’s own coordinates', () => {
    const root = new THREE.Group()
    root.position.set(100, 0, 0)
    for (const [x, colour] of [
      [0, '#30363d'],
      [2, '#d7a45c'],
      [6, '#d7a45c'],
    ] as const) {
      const box = new THREE.BoxGeometry(0.2, 0.2, 0.2)
      const { r, g, b } = new THREE.Color(colour)
      const colours = Array.from({ length: 24 }, () => [r, g, b]).flat()
      box.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
      const mesh = new THREE.Mesh(box)
      mesh.position.set(x, 4, 0)
      root.add(mesh)
    }
    expect(markLamps(root).map((l) => l.toArray().map((v) => +v.toFixed(3)))).toEqual([
      [2, 4, 0],
      [6, 4, 0],
    ])
    const [post, lamp] = root.children.map((o) => (o as THREE.Mesh).geometry)
    expect(post.hasAttribute(GLOW_ATTRIBUTE)).toBe(false)
    expect(lamp.getAttribute(GLOW_ATTRIBUTE).getX(0)).toBe(LAMP)
  })
})

describe('evening contrast', () => {
  it('measures contrast the usual way', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  it.each(Object.entries(BUILDING_COLOR))('the icon of %s is at least 3:1', (_, color) => {
    const backing = badgeBacking(color)
    expect(contrastRatio(backing, BADGE_INK)).toBeGreaterThanOrEqual(3)
    // A colour that is dark enough already stays as it is.
    if (contrastRatio(color, BADGE_INK) >= 3.2) expect(backing).toBe(color)
  })

  it('lamps and windows are brighter than the dusk behind them', () => {
    for (const c of [EVENING.windowWarm, EVENING.windowPale, EVENING.windowCool, LAMP_GLOW.head])
      expect(contrastRatio(c, EVENING.zenith)).toBeGreaterThan(3)
  })
})

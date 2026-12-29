// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_PICTURE, PICTURE_CAMERA, mapName, onPicture } from './cityPicture'

describe('the City picture behind the flat map', () => {
  it('has its file', () => {
    expect(existsSync(join(process.cwd(), 'public', CITY_PICTURE.src))).toBe(true)
  })

  it('puts the point the camera looks at in the middle', () => {
    const [x, y] = onPicture(...PICTURE_CAMERA.target)
    expect(x).toBeCloseTo(0.5)
    expect(y).toBeCloseTo(0.5)
  })

  it('has east on the right, north at the top and height upwards', () => {
    expect(onPicture(50, 0, 0)[0]).toBeGreaterThan(onPicture(0, 0, 0)[0])
    expect(onPicture(0, 0, -50)[1]).toBeLessThan(onPicture(0, 0, 0)[1])
    expect(onPicture(0, 20, 0)[1]).toBeLessThan(onPicture(0, 0, 0)[1])
  })

  it('shows every building, each with its own short name', () => {
    for (const b of ALL_BUILDINGS)
      for (const v of onPicture(b.x, 0, b.z)) {
        expect(v, b.id).toBeGreaterThan(0.05)
        expect(v, b.id).toBeLessThan(0.95)
      }
    const names = ALL_BUILDINGS.map((b) => mapName(b.name))
    expect(new Set(names).size).toBe(names.length)
    // The spoken name contains the name on the map.
    for (const b of ALL_BUILDINGS) expect(b.name.startsWith(mapName(b.name))).toBe(true)
  })
})

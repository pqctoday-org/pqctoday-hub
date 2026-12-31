// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import { cityPieces, cityStreets } from './cityLayout'
import { MAP_MACHINES } from './mapMachines'
import { CITY_PICTURE, PICTURE_CAMERA, mapName, onPicture } from './cityPicture'

describe('the City picture behind the flat map', () => {
  const file = readFileSync(join(process.cwd(), 'public', CITY_PICTURE.src))
  const digest = (data: string | Buffer) =>
    createHash('sha256').update(data).digest('hex').slice(0, 16)
  const round = (n: number) => Math.round(n * 10) / 10

  // The names on the map follow the layout, the picture does not. When this fails, take the picture
  // again with PICTURE_CAMERA, look at every name on it, and then change these values together.
  it('was taken of the City as it is laid out now', () => {
    const plan = {
      camera: PICTURE_CAMERA,
      places: ALL_BUILDINGS.map((b) => [b.id, b.x, b.z, b.size, b.models]),
      pieces: cityPieces().map((p) => [p.model, round(p.x), round(p.z), round(p.turn)]),
      streets: cityStreets(),
    }
    expect({ plan: digest(JSON.stringify(plan)), picture: digest(file) }).toEqual({
      plan: '534095f549d41639',
      picture: '7fb395a519ce92a5',
    })
  })

  it('is small enough to load quickly', () => {
    expect(file.length).toBeLessThanOrEqual(150_000)
  })

  it('has each machine button beside one of its machines, and on no building', () => {
    const model: Record<string, string> = {
      cab: 'robocab',
      rover: 'delivery-rover',
      robot: 'robot',
      drone: 'drone',
    }
    for (const { id, spot } of MAP_MACHINES) {
      const [x, y] = onPicture(spot[0], 0, spot[1])
      const away = cityPieces()
        .filter((p) => p.model === model[id])
        .map((p) => {
          const [px, py] = onPicture(p.x, p.y ?? 0, p.z)
          return Math.hypot((px - x) * CITY_PICTURE.width, (py - y) * CITY_PICTURE.height)
        })
      expect(away.length, id).toBeGreaterThan(0)
      expect(Math.min(...away), id).toBeLessThan(130)
      for (const b of ALL_BUILDINGS)
        expect(
          Math.abs(b.x - spot[0]) < b.size / 2 && Math.abs(b.z - spot[1]) < b.size / 2,
          `${id} on ${b.id}`
        ).toBe(false)
    }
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

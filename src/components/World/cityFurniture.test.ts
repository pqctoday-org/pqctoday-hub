// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LAMP_HEAD, LOW_DETAIL_HIDES, cityFurniture, cityLampPositions } from './cityFurniture'
import {
  BRIDGE_XS,
  KERB,
  KIT_SCALE,
  ROAD,
  ROAD_MODELS,
  cityLots,
  cityPieces,
  cityStreets,
} from './cityLayout'
import {
  buildRoadGraph,
  createRoadVehicle,
  separateInitialOverlaps,
  stepRoadTraffic,
} from './cityTraffic'

interface Glb {
  accessors: { count: number; min?: number[]; max?: number[] }[]
  meshes: {
    primitives: { attributes: { POSITION: number }; indices: number; material: number }[]
  }[]
  materials: { name?: string }[]
}
const read = (name: string): Glb => {
  const file = readFileSync(join(process.cwd(), `public/models/world/city/${name}.glb`))
  return JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
}
const triangles = (name: string) => {
  const { meshes, accessors } = read(name)
  return meshes.flatMap((m) => m.primitives).reduce((n, p) => n + accessors[p.indices].count / 3, 0)
}

/** Half the room each piece takes on the ground. */
const REACH: Record<string, number> = {
  'traffic-light': 0.25,
  'bus-shelter': 1.5,
  bollard: 0.15,
  bench: 0.75,
  planter: 0.55,
  'litter-bin': 0.15,
  'picnic-table': 0.75,
  'cafe-table': 0.75,
  'cycle-rack': 0.75,
}
/** Half the length and width of the road vehicles. */
const HALF: Record<string, [number, number]> = {
  bus: [3.8, 1.05],
  lorry: [2.85, 1],
  van: [2.1, 0.98],
  car: [1.87, 0.9],
}
const furniture = cityFurniture()
const pieces = cityPieces()

describe('street furniture', () => {
  it('stands where the City has a use for it', () => {
    const count = (model: string) => furniture.filter((p) => p.model === model).length
    expect(new Set(furniture.map((p) => p.model))).toEqual(LOW_DETAIL_HIDES)
    expect(count('traffic-light')).toBeGreaterThan(20)
    expect(count('bus-shelter')).toBe(6)
    expect(count('bench')).toBe(3 * pieces.filter((p) => p.model === 'park').length)
    for (const p of furniture.filter((f) => f.model === 'bollard'))
      for (const bx of BRIDGE_XS) expect(Math.abs(p.x - bx)).toBeGreaterThan(ROAD / 2 + 1)
  })

  it('stays off the roads', () => {
    for (const p of furniture) {
      const across = p.model === 'bus-shelter' ? 0.5 : REACH[p.model]
      for (const s of cityStreets()) {
        const [x0, x1] = [Math.min(s.x1, s.x2) - ROAD / 2, Math.max(s.x1, s.x2) + ROAD / 2]
        const [z0, z1] = [Math.min(s.z1, s.z2) - ROAD / 2, Math.max(s.z1, s.z2) + ROAD / 2]
        // The bridge spans run bank to bank; their own width is what counts.
        const inX = p.x + REACH[p.model] > x0 && p.x - REACH[p.model] < x1
        const inZ = p.z + across > z0 && p.z - across < z1
        expect(inX && inZ, `${p.model} at ${p.x},${p.z}`).toBe(false)
      }
    }
  })

  it('is never touched by the traffic, corners included', () => {
    const graph = buildRoadGraph()
    const vehicles = pieces
      .filter((p) => ROAD_MODELS.has(p.model) && !p.parked)
      .map((p, i) =>
        createRoadVehicle(graph, p.x, p.z, p.turn, ...(HALF[p.model] ?? HALF.car), 6, i)
      )
      .filter((v) => v !== null)
    separateInitialOverlaps(vehicles)
    const posts = [...furniture, ...pieces.filter((p) => p.model === 'lamp')]
    let nearest = Infinity
    for (let t = 0; t < 4000; t++) {
      stepRoadTraffic(vehicles, 0.05)
      if (t % 4) continue
      for (const v of vehicles) {
        const [c, s] = [Math.cos(v.turn), Math.sin(v.turn)]
        for (const p of posts) {
          const [dx, dz] = [p.x - v.x, p.z - v.z]
          const along = Math.abs(dx * c - dz * s) - v.halfLen
          const across = Math.abs(dx * s + dz * c) - v.halfWid
          nearest = Math.min(nearest, Math.max(along, across))
        }
      }
    }
    expect(nearest).toBeGreaterThan(0.25)
  })

  it('keeps clear of trees, lamps and other furniture', () => {
    const standing = [...pieces.filter((p) => /^(tree|lamp)/.test(p.model)), ...furniture]
    for (const p of furniture)
      for (const q of standing)
        if (q !== p)
          expect(
            Math.hypot(p.x - q.x, p.z - q.z),
            `${p.model} ${p.x},${p.z} by ${q.model}`
          ).toBeGreaterThan(REACH[p.model] + 0.15)
  })
})

describe('cityLampPositions', () => {
  const lamps = cityLampPositions()

  it('gives one light for each street lamp, over the pavement of its lot', () => {
    expect(lamps).toHaveLength(pieces.filter((p) => p.model === 'lamp').length)
    const lots = cityLots()
    for (const { x, y, z } of lamps) {
      expect(y).toBeCloseTo(KERB + LAMP_HEAD.up)
      expect(lots.some((l) => Math.abs(x - l.x) <= l.w / 2 && Math.abs(z - l.z) <= l.d / 2)).toBe(
        true
      )
    }
  })

  it('matches the glass of the lamp model', () => {
    const { meshes, materials, accessors } = read('lamp')
    const parts = meshes.flatMap((m) => m.primitives)
    const box = (ps: typeof parts, c: number) => [
      Math.min(...ps.map((p) => accessors[p.attributes.POSITION].min![c])) * KIT_SCALE,
      Math.max(...ps.map((p) => accessors[p.attributes.POSITION].max![c])) * KIT_SCALE,
    ]
    const glass = parts.filter((p) => materials[p.material].name?.startsWith('G|'))
    expect(glass).toHaveLength(1)
    // The site stands a piece on the middle of its outline.
    const middle = (box(parts, 0)[0] + box(parts, 0)[1]) / 2
    expect((box(glass, 0)[0] + box(glass, 0)[1]) / 2 - middle).toBeCloseTo(LAMP_HEAD.along, 1)
    expect(box(glass, 1)[0]).toBeCloseTo(LAMP_HEAD.up, 1)
  })
})

describe('trees', () => {
  const trees = pieces.filter((p) => p.model.startsWith('tree'))

  it('differ in size and shade, the same way on every visit', () => {
    expect(new Set(trees.map((p) => p.size)).size).toBeGreaterThan(trees.length * 0.9)
    for (const p of trees) {
      expect(p.size).toBeGreaterThanOrEqual(0.86)
      expect(p.size).toBeLessThanOrEqual(1.14)
    }
    expect(cityPieces()).toEqual(pieces)
  })

  it('are light to draw', () => {
    const each = new Map([...new Set(trees.map((p) => p.model))].map((m) => [m, triangles(m)]))
    for (const n of each.values()) expect(n).toBeLessThanOrEqual(300)
    expect(trees.reduce((n, p) => n + each.get(p.model)!, 0)).toBeLessThan(150_000)
  })
})

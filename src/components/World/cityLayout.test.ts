// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import { AIRPORT_ROAD_X, LAND, RAIL_Z, cityLots, cityPieces, cityStreets } from './cityLayout'

const overlap = (
  a: { x: number; z: number; w: number; d: number },
  b: { x: number; z: number; w: number; d: number }
) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.z - b.z) * 2 < a.d + b.d

describe('city layout', () => {
  const lots = cityLots()

  it('gives every building you can open exactly one lot', () => {
    for (const b of ALL_BUILDINGS)
      expect(lots.filter((l) => l.buildingId === b.id).length, b.id).toBe(1)
  })

  it('never lets two lots overlap', () => {
    for (let i = 0; i < lots.length; i++)
      for (let j = i + 1; j < lots.length; j++)
        expect(
          overlap(lots[i], lots[j]),
          `${lots[i].x},${lots[i].z} / ${lots[j].x},${lots[j].z}`
        ).toBe(false)
  })

  it('keeps streets off the building lots', () => {
    const half = 3
    for (const st of cityStreets()) {
      const road = {
        x: (st.x1 + st.x2) / 2,
        z: (st.z1 + st.z2) / 2,
        w: Math.abs(st.x2 - st.x1) + half * 2,
        d: Math.abs(st.z2 - st.z1) + half * 2,
      }
      for (const lot of lots.filter((l) => l.buildingId)) {
        const inner = { ...lot, w: lot.w - 0.5, d: lot.d - 0.5 }
        expect(overlap(road, inner), `${lot.buildingId} crosses a street`).toBe(false)
      }
    }
  })

  it('places the town on land, the launch site on its island and the boats on the river', () => {
    for (const b of ALL_BUILDINGS.filter((x) => x.id !== 'launch-site')) {
      expect(b.x, b.id).toBeGreaterThan(LAND.minX)
      expect(b.x, b.id).toBeLessThan(LAND.maxX)
    }
    expect(ALL_BUILDINGS.find((b) => b.id === 'launch-site')!.x).toBeGreaterThan(LAND.maxX)
    for (const p of cityPieces().filter((x) => x.model === 'boat'))
      expect(p.x).toBeGreaterThan(LAND.maxX)
  })

  it('centres the airport on the road that leads to it and keeps its runway on land south of the rail', () => {
    const airportLot = lots.find((l) => l.buildingId === 'airport')!
    expect(airportLot.x).toBe(AIRPORT_ROAD_X)
    expect(airportLot.w).toBeGreaterThanOrEqual(100)
    expect(airportLot.x - airportLot.w / 2).toBeGreaterThan(LAND.minX)
    expect(airportLot.x + airportLot.w / 2).toBeLessThan(LAND.maxX)
    expect(airportLot.z - airportLot.d / 2).toBeGreaterThan(RAIL_Z)
    expect(airportLot.z + airportLot.d / 2).toBeLessThan(LAND.maxZ)
  })

  it('looks the same on every visit', () => {
    expect(cityPieces()).toEqual(cityPieces())
  })
})

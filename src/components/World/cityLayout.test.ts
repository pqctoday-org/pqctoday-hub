// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  AIRPORT_ROAD_X,
  BRIDGE_XS,
  GULF_MAX_X,
  LAND,
  RAIL_Z,
  RING_GAP,
  RING_REACH,
  ROAD,
  bufferStops,
  RIVER_MAX_Z,
  RIVER_MIN_Z,
  SHORE_X,
  cityLots,
  cityPieces,
  cityStreets,
  bankWidth,
  deckHeight,
  STREET_Y,
} from './cityLayout'

const overlap = (
  a: { x: number; z: number; w: number; d: number },
  b: { x: number; z: number; w: number; d: number }
) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.z - b.z) * 2 < a.d + b.d

describe('city layout (Austin-to-Texas-Coast miniature)', () => {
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

  it('keeps streets off the building lots and out of Lady Bird Lake except on the 3 bridges', () => {
    const half = 3
    const bridgeSet = new Set<number>(BRIDGE_XS)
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
      const crossesRiver =
        Math.min(st.z1, st.z2) < RIVER_MAX_Z && Math.max(st.z1, st.z2) > RIVER_MIN_Z
      if (crossesRiver) {
        expect(st.x1).toBe(st.x2)
        expect(bridgeSet.has(st.x1), `non-bridge street ${st.x1} crosses Lady Bird Lake`).toBe(true)
      }
    }
  })

  it('keeps every land lot clear of Lady Bird Lake and places Starbase & cargo boats in the Gulf Bay', () => {
    for (const lot of lots.filter((l) => l.buildingId !== 'launch-site')) {
      expect(lot.x - lot.w / 2, lot.buildingId ?? lot.fill).toBeGreaterThanOrEqual(LAND.minX)
      expect(lot.x + lot.w / 2, lot.buildingId ?? lot.fill).toBeLessThanOrEqual(LAND.maxX)
      const inRiverBand = lot.z + lot.d / 2 > RIVER_MIN_Z && lot.z - lot.d / 2 < RIVER_MAX_Z
      expect(inRiverBand, `${lot.buildingId ?? lot.fill} overlaps Lady Bird Lake`).toBe(false)
    }
    const launch = ALL_BUILDINGS.find((b) => b.id === 'launch-site')!
    expect(launch.x).toBeGreaterThan(SHORE_X + 16)
    expect(launch.x).toBeLessThan(GULF_MAX_X - 16)
    expect(launch.z).toBeGreaterThan(RIVER_MIN_Z + 16)
    expect(launch.z).toBeLessThan(LAND.maxZ - 16)
    for (const p of cityPieces().filter((x) => x.model === 'boat')) {
      expect(p.x).toBeGreaterThan(SHORE_X)
      expect(p.x).toBeLessThan(GULF_MAX_X)
      expect(p.z).toBeGreaterThan(RIVER_MIN_Z)
      expect(p.z).toBeLessThan(launch.z - 20)
    }
  })

  it('centres Austin-Bergstrom Airport on its road and keeps its runway on SE land south of the rail', () => {
    const airportLot = lots.find((l) => l.buildingId === 'airport')!
    expect(airportLot.x).toBe(AIRPORT_ROAD_X)
    expect(airportLot.w).toBeGreaterThanOrEqual(100)
    expect(airportLot.x - airportLot.w / 2).toBeGreaterThan(LAND.minX)
    expect(airportLot.x + airportLot.w / 2).toBeLessThan(LAND.maxX)
    expect(airportLot.z - airportLot.d / 2).toBeGreaterThan(RAIL_Z)
    expect(airportLot.z + airportLot.d / 2).toBeLessThan(LAND.maxZ)
  })

  it('raises the modelled bridge decks over the lake and meets the street at both banks', () => {
    for (const x of BRIDGE_XS) {
      expect(deckHeight(x, RIVER_MIN_Z - 1)).toBeCloseTo(STREET_Y)
      expect(deckHeight(x, RIVER_MAX_Z + 1)).toBeCloseTo(STREET_Y)
      expect(deckHeight(x, (RIVER_MIN_Z + RIVER_MAX_Z) / 2)).toBeGreaterThan(1.5)
      expect(deckHeight(x, -40)).toBe(STREET_Y)
    }
    expect(deckHeight(-30, 9)).toBe(STREET_Y)
  })

  it('keeps the planted banks off the bridges and the paddlers on open water', () => {
    for (const side of [1, -1] as const) {
      for (const bx of BRIDGE_XS) expect(bankWidth(bx + 4, side)).toBe(0)
      for (let x = LAND.minX; x < SHORE_X; x++) expect(bankWidth(x, side)).toBeLessThan(3.3)
    }
    const paddlers = cityPieces().filter((p) => p.model === 'kayak' || p.model === 'paddleboard')
    expect(paddlers.length).toBeGreaterThan(0)
    for (const p of paddlers) {
      for (const bx of BRIDGE_XS) expect(Math.abs(p.x - bx)).toBeGreaterThan(10)
      expect(p.z).toBeGreaterThan(RIVER_MIN_Z + 6)
      expect(p.z).toBeLessThan(RIVER_MAX_Z - 6)
    }
  })

  it('looks the same on every visit', () => {
    expect(cityPieces()).toEqual(cityPieces())
  })

  it('ties every cab, robot, rover and drone to a service of the building it opens, clear of the lots', () => {
    const machines = cityPieces().filter((p) => p.opens)
    expect(new Set(machines.map((p) => p.model))).toEqual(
      new Set(['robocab', 'robot', 'delivery-rover', 'drone'])
    )
    for (const m of machines) {
      const b = ALL_BUILDINGS.find((x) => x.id === m.opens?.buildingId)
      expect(b?.useCaseIds, m.opens?.label).toContain(m.opens?.useCaseId)
      // A sidewalk robot or delivery rover travels in front of a building, on the side the default view looks from.
      if (m.model === 'robot' || m.model === 'delivery-rover')
        for (const l of cityLots())
          expect(
            Math.abs(m.x - l.x) < l.w / 2 + 2 && m.z < l.z && m.z > l.z - l.d / 2 - 3,
            `${m.x},${m.z}`
          ).toBe(false)
    }
  })

  it('has room in the street for the rings of two neighbours', () => {
    expect(RING_REACH * 2).toBeLessThan(ROAD)
    expect(RING_REACH - RING_GAP).toBeGreaterThan(1)
  })

  it('ends the railway at a buffer stop that stands across both rails', () => {
    const parts = bufferStops(LAND.minX, SHORE_X - 6)
    for (const end of [LAND.minX, SHORE_X - 6]) {
      const here = parts.filter((p) => Math.abs(p.x - end) < 5)
      const beam = here.find((p) => p.part === 'beam')!
      expect(beam.d / 2).toBeGreaterThan(0.5)
      expect(beam.z).toBe(RAIL_Z)
      // It stands on its posts, above the rails, and the bank behind it stays clear of the quay.
      for (const post of here.filter((p) => p.part === 'post'))
        expect(post.y + post.h).toBeGreaterThan(beam.y)
      for (const bank of here.filter((p) => p.part === 'bank'))
        expect(bank.x + bank.w / 2).toBeLessThan(SHORE_X)
    }
    expect(parts).toHaveLength(14)
  })

  it('has no two terrace blocks alike, and drones smaller than the cabs below them', () => {
    const pieces = cityPieces()
    const blocks = lots
      .filter((l) => l.fill === 'rows')
      .map((l) =>
        JSON.stringify(
          pieces
            .filter(
              (p) =>
                /^(rowhomes|flats|modern-house|bungalow)/.test(p.model) &&
                Math.abs(p.x - l.x) < l.w / 2 &&
                Math.abs(p.z - l.z) < l.d / 2
            )
            .map((p) => [p.model, p.tall?.toFixed(1)])
        )
      )
    expect(blocks.length).toBeGreaterThan(3)
    expect(new Set(blocks).size).toBe(blocks.length)
    const width = (model: string) =>
      Math.max(...pieces.filter((p) => p.model === model).map((p) => p.width!))
    expect(width('drone')).toBeLessThanOrEqual(width('robocab') / 2)
  })
})

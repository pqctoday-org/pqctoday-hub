// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  GRID_X,
  NORTH_GRID_Z,
  PITCH,
  SOUTH_GRID_Z,
  cityPieces,
} from './cityLayout'
import {
  separateInitialOverlaps,
  stepRoadTraffic,
  vehiclesOverlap,
  type RoadBounds,
  type RoadVehicle,
} from './cityTraffic'

const BOUNDS: RoadBounds = {
  minX: GRID_X[0] - PITCH / 2 + 2,
  maxX: GRID_X[GRID_X.length - 1] + PITCH / 2 - 2,
  minZ: NORTH_GRID_Z[0] - PITCH / 2 + 2,
  maxZ: SOUTH_GRID_Z[SOUTH_GRID_Z.length - 1] + PITCH / 2 - 2,
}

describe('cityTraffic collision avoidance', () => {
  it('prevents a faster car from rear-ending a slower bus in the same lane', () => {
    const vehicles: RoadVehicle[] = [
      { axis: 'x', dir: 1, x: 0, z: 10, halfLen: 2.0, halfWid: 1.0, maxSpeed: 8.2, curSpeed: 8.2 },
      { axis: 'x', dir: 1, x: 14, z: 10, halfLen: 4.5, halfWid: 1.2, maxSpeed: 4.2, curSpeed: 4.2 },
    ]
    for (let f = 0; f < 600; f++) {
      stepRoadTraffic(vehicles, 1 / 60, BOUNDS)
      expect(vehiclesOverlap(vehicles[0], vehicles[1])).toBe(false)
    }
  })

  it('yields at intersections so perpendicular vehicles do not T-bone or deadlock', () => {
    const vehicles: RoadVehicle[] = [
      { axis: 'x', dir: 1, x: -10, z: 0, halfLen: 2.0, halfWid: 1.0, maxSpeed: 6.0, curSpeed: 6.0 },
      { axis: 'z', dir: 1, x: 0, z: -10, halfLen: 2.0, halfWid: 1.0, maxSpeed: 6.0, curSpeed: 6.0 },
    ]
    for (let f = 0; f < 300; f++) {
      stepRoadTraffic(vehicles, 1 / 60, BOUNDS)
      expect(vehiclesOverlap(vehicles[0], vehicles[1])).toBe(false)
    }
    // Both vehicles must have cleared the intersection (no deadlock).
    expect(vehicles[0].x).toBeGreaterThan(5)
    expect(vehicles[1].z).toBeGreaterThan(5)
  })

  it('keeps the full City road fleet overlap-free over 3,000 frames', () => {
    const roadModels = new Set(['car-a', 'car-b', 'car-c', 'robocab', 'bus'])
    const vehicles: RoadVehicle[] = cityPieces()
      .filter((p) => roadModels.has(p.model))
      .map((p, i) => {
        const dx = Math.cos(p.turn)
        const dz = -Math.sin(p.turn)
        const axis: 'x' | 'z' = Math.abs(dx) > 0.5 ? 'x' : 'z'
        const dir: 1 | -1 = (axis === 'x' ? dx : dz) >= 0 ? 1 : -1
        const isBus = p.model === 'bus'
        const maxSpeed = isBus ? 4.2 : 5.5 + (i % 4) * 0.9
        return {
          axis,
          dir,
          x: p.x,
          z: p.z,
          halfLen: isBus ? 4.4 : 2.1,
          halfWid: isBus ? 1.2 : 0.95,
          maxSpeed,
          curSpeed: maxSpeed,
        }
      })

    separateInitialOverlaps(vehicles, BOUNDS)

    let overlaps = 0
    const moved = new Float64Array(vehicles.length)
    for (let f = 0; f < 3000; f++) {
      stepRoadTraffic(vehicles, 1 / 60, BOUNDS)
      for (let i = 0; i < vehicles.length; i++) {
        moved[i] += vehicles[i].curSpeed / 60
        for (let j = i + 1; j < vehicles.length; j++) {
          if (vehiclesOverlap(vehicles[i], vehicles[j])) overlaps++
        }
      }
    }
    expect(overlaps).toBe(0)
    // Every vehicle should keep flowing over 50s of traffic (no permanent deadlocks).
    for (let i = 0; i < vehicles.length; i++) {
      expect(moved[i], `vehicle ${i} should not deadlock`).toBeGreaterThan(20)
    }
  })
})

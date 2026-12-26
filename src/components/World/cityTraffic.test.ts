// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { cityPieces } from './cityLayout'
import {
  buildRoadGraph,
  createRoadVehicle,
  separateInitialOverlaps,
  stepRoadTraffic,
  vehiclesOverlap,
  type RoadVehicle,
} from './cityTraffic'

describe('cityTraffic graph turning and collision avoidance', () => {
  it('turns vehicles smoothly at city edges instead of teleporting or vanishing', () => {
    const graph = buildRoadGraph()
    const v = createRoadVehicle(graph, 72, -4 + 1.5, 0, 2.1, 0.95, 6.0, 1)
    expect(v).not.toBeNull()
    const vehicles = [v!]

    let maxStepDist = 0
    let turned = false
    for (let f = 0; f < 600; f++) {
      const px = vehicles[0].x
      const pz = vehicles[0].z
      stepRoadTraffic(vehicles, 1 / 60)
      const d = Math.hypot(vehicles[0].x - px, vehicles[0].z - pz)
      if (d > maxStepDist) maxStepDist = d
      if (Math.abs(vehicles[0].turn) > 0.5) turned = true
    }
    // No teleport jumps (at 6 units/s and 60fps, max step is ~0.1 units).
    expect(maxStepDist).toBeLessThan(0.3)
    expect(turned).toBe(true)
  })

  it('prevents a faster car from rear-ending a slower bus on the same street', () => {
    const graph = buildRoadGraph()
    const car = createRoadVehicle(graph, -32, -4 + 1.5, 0, 2.0, 0.95, 8.2, 1)!
    const bus = createRoadVehicle(graph, -22, -4 + 1.5, 0, 4.4, 1.2, 4.2, 2)!
    const vehicles = [car, bus]

    for (let f = 0; f < 600; f++) {
      stepRoadTraffic(vehicles, 1 / 60)
      expect(vehiclesOverlap(car, bus)).toBe(false)
    }
  })

  it('keeps the full City road fleet overlap-free, continuous, and deadlock-free over 15,000 frames', () => {
    const graph = buildRoadGraph()
    const roadModels = new Set(['car-a', 'car-b', 'car-c', 'robocab', 'bus'])
    const vehicles: RoadVehicle[] = []

    cityPieces()
      .filter((p) => roadModels.has(p.model))
      .forEach((p, i) => {
        const isBus = p.model === 'bus'
        const maxSpeed = isBus ? 4.2 : 5.5 + (i % 4) * 0.9
        const v = createRoadVehicle(
          graph,
          p.x,
          p.z,
          p.turn,
          isBus ? 4.4 : 2.1,
          isBus ? 1.2 : 0.95,
          maxSpeed,
          i
        )
        if (v) vehicles.push(v)
      })

    expect(vehicles.length).toBeGreaterThan(10)
    separateInitialOverlaps(vehicles)

    let overlaps = 0
    let maxStepDist = 0
    const stoppedFrames = new Int32Array(vehicles.length)
    const maxStoppedFrames = new Int32Array(vehicles.length)

    for (let f = 0; f < 15000; f++) {
      const prev = vehicles.map((v) => [v.x, v.z] as const)
      stepRoadTraffic(vehicles, 1 / 60)
      for (let i = 0; i < vehicles.length; i++) {
        const d = Math.hypot(vehicles[i].x - prev[i][0], vehicles[i].z - prev[i][1])
        if (d > maxStepDist) maxStepDist = d
        if (d < 0.001) {
          stoppedFrames[i]++
          if (stoppedFrames[i] > maxStoppedFrames[i]) maxStoppedFrames[i] = stoppedFrames[i]
        } else {
          stoppedFrames[i] = 0
        }
        for (let j = i + 1; j < vehicles.length; j++) {
          if (vehiclesOverlap(vehicles[i], vehicles[j])) overlaps++
        }
      }
    }

    expect(overlaps).toBe(0)
    expect(maxStepDist).toBeLessThan(0.3)
    // No vehicle may stay stopped for more than 15 seconds (900 frames) at any point in 4+ minutes.
    for (let i = 0; i < vehicles.length; i++) {
      expect(maxStoppedFrames[i], `vehicle ${i} got stuck`).toBeLessThan(900)
    }
  })
})

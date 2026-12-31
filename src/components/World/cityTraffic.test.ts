// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ROAD_MODELS, cityPieces } from './cityLayout'
import {
  buildRoadGraph,
  createRoadVehicle,
  separateInitialOverlaps,
  stepRoadTraffic,
  vehiclesOverlap,
  type RoadVehicle,
} from './cityTraffic'

/** Half the length and half the width of each road vehicle as the City draws it, and its top speed. */
const SIZE: Record<string, [length: number, width: number, speed: number]> = {
  bus: [3.8, 1.05, 4.2],
  lorry: [2.85, 1, 4.2],
  van: [2.1, 0.98, 5.5],
  robocab: [1.8, 0.9, 5.5],
  car: [1.87, 0.9, 5.5],
}
const sizeOf = (model: string) => SIZE[model] ?? SIZE.car

/** Drives the fleet and says how often two vehicles met, and the longest any of them stood still. */
function drive(vehicles: RoadVehicle[], frames: number) {
  separateInitialOverlaps(vehicles)
  const still = new Int32Array(vehicles.length)
  let overlaps = 0
  let longestStop = 0
  let longestStep = 0
  for (let f = 0; f < frames; f++) {
    const before = vehicles.map((v) => [v.x, v.z] as const)
    stepRoadTraffic(vehicles, 1 / 60)
    vehicles.forEach((v, i) => {
      const step = Math.hypot(v.x - before[i][0], v.z - before[i][1])
      longestStep = Math.max(longestStep, step)
      still[i] = step < 0.001 ? still[i] + 1 : 0
      longestStop = Math.max(longestStop, still[i])
      for (let j = i + 1; j < vehicles.length; j++) if (vehiclesOverlap(v, vehicles[j])) overlaps++
    })
  }
  return { overlaps, longestStop, longestStep }
}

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
    const roadModels = ROAD_MODELS
    const vehicles: RoadVehicle[] = []

    cityPieces()
      .filter((p) => roadModels.has(p.model) && !p.parked)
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
  it('never lets two vehicles touch, wherever a mixed fleet of buses, lorries and cars starts', () => {
    const fleet = ['bus', 'bus', 'bus', 'lorry', 'lorry', 'van', 'van', ...Array(14).fill('car-a')]
    for (let seed = 1; seed <= 8; seed++) {
      let state = seed * 7919
      const chance = () => (state = (state * 48271) % 2147483647) / 2147483647
      const graph = buildRoadGraph()
      const nodes = [...graph.nodes.values()]
      const vehicles = fleet.flatMap((model, i) => {
        const a = nodes[Math.floor(chance() * nodes.length)]
        const b = a.neighbors[Math.floor(chance() * a.neighbors.length)]
        const t = 0.3 + 0.4 * chance()
        const [length, width, speed] = sizeOf(model)
        const v = createRoadVehicle(
          graph,
          a.x + (b.x - a.x) * t,
          a.z + (b.z - a.z) * t,
          Math.atan2(a.z - b.z, b.x - a.x),
          length,
          width,
          speed + chance(),
          i
        )
        return v ? [v] : []
      })
      expect(vehicles.length).toBeGreaterThan(15)
      const { overlaps, longestStop } = drive(vehicles, 6000)
      expect(overlaps, `start ${seed}`).toBe(0)
      expect(longestStop, `start ${seed}`).toBeLessThan(900)
    }
  }, 60_000)

  it('drives the City’s own fleet at its true sizes without a touch', () => {
    const graph = buildRoadGraph()
    const vehicles = cityPieces()
      .filter((p) => ROAD_MODELS.has(p.model) && !p.parked)
      .flatMap((p, i) => {
        const [length, width, speed] = sizeOf(p.model)
        return (
          createRoadVehicle(graph, p.x, p.z, p.turn, length, width, speed + (i % 4) * 0.9, i) ?? []
        )
      })
    const { overlaps, longestStop, longestStep } = drive(vehicles, 15000)
    expect({ overlaps }).toEqual({ overlaps: 0 })
    expect(longestStop).toBeLessThan(900)
    expect(longestStep).toBeLessThan(0.3)
  }, 60_000)
})

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Collision-free road traffic simulation for the 3D City.
 * Vehicles stay in their lanes, hold safe following distance behind slower traffic
 * (e.g. cars behind buses), and yield to cross-traffic at intersections without deadlocking.
 */

export interface RoadBounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface RoadVehicle {
  /** Axis the vehicle drives along ('x' = east/west, 'z' = north/south). */
  axis: 'x' | 'z'
  /** Direction along its axis: +1 or -1. */
  dir: 1 | -1
  x: number
  z: number
  /** Half-length along the travel axis (City units). */
  halfLen: number
  /** Half-width across the travel axis (City units). */
  halfWid: number
  /** Cruising speed when the road ahead is clear (City units/s). */
  maxSpeed: number
  /** Current speed (City units/s). */
  curSpeed: number
}

const FOLLOW_BUFFER = 2.0
const FOLLOW_SLOW_ZONE = 9.0
const CROSS_BUFFER = 1.8
const CROSS_APPROACH = 12.0
const ACCEL = 6.5
const DECEL = 28

export function wrapCoord(v: number, min: number, max: number): number {
  const span = max - min
  return ((((v - min) % span) + span) % span) + min
}

/** Forward distance from `from` to `to` along `dir` on a periodic loop `[min, max]`. */
function forwardDist(from: number, to: number, dir: 1 | -1, span: number): number {
  const raw = (to - from) * dir
  return ((raw % span) + span) % span
}

/** Signed distance along `dir` wrapped into `[-span/2, span/2)`. Positive means `to` is ahead. */
function signedApproach(from: number, to: number, dir: 1 | -1, span: number): number {
  const fwd = forwardDist(from, to, dir, span)
  return fwd > span / 2 ? fwd - span : fwd
}

/** True when two road vehicles' axis-aligned footprints overlap (with optional safety margin). */
export function vehiclesOverlap(a: RoadVehicle, b: RoadVehicle, margin = 0): boolean {
  const ax = a.axis === 'x' ? a.halfLen : a.halfWid
  const az = a.axis === 'x' ? a.halfWid : a.halfLen
  const bx = b.axis === 'x' ? b.halfLen : b.halfWid
  const bz = b.axis === 'x' ? b.halfWid : b.halfLen
  return Math.abs(a.x - b.x) < ax + bx + margin && Math.abs(a.z - b.z) < az + bz + margin
}

/**
 * Push apart any vehicles that happen to spawn on top of each other (e.g. random cars
 * landing near manually placed buses or driverless cabs).
 */
export function separateInitialOverlaps(vehicles: RoadVehicle[], bounds: RoadBounds): void {
  const spanX = bounds.maxX - bounds.minX
  const spanZ = bounds.maxZ - bounds.minZ
  for (let pass = 0; pass < 8; pass++) {
    let moved = false
    for (let i = 0; i < vehicles.length; i++) {
      const a = vehicles[i]
      for (let j = i + 1; j < vehicles.length; j++) {
        const b = vehicles[j]
        if (!vehiclesOverlap(a, b, 1.2)) continue
        const shift = a.halfLen + b.halfLen + 2.4
        if (b.axis === 'x') {
          b.x = wrapCoord(b.x - b.dir * shift, bounds.minX, bounds.maxX)
        } else {
          b.z = wrapCoord(b.z - b.dir * shift, bounds.minZ, bounds.maxZ)
        }
        moved = true
      }
    }
    if (!moved) break
  }
  // Keep coordinates cleanly inside bounds (guards against tiny floating drift).
  for (const v of vehicles) {
    if (v.axis === 'x' && spanX > 0) v.x = wrapCoord(v.x, bounds.minX, bounds.maxX)
    if (v.axis === 'z' && spanZ > 0) v.z = wrapCoord(v.z, bounds.minZ, bounds.maxZ)
  }
}

/**
 * Advance all road vehicles by `dt` seconds while preventing same-lane rear-ending
 * and cross-street intersection collisions.
 */
export function stepRoadTraffic(vehicles: RoadVehicle[], dt: number, bounds: RoadBounds): void {
  if (dt <= 0 || vehicles.length === 0) return
  const step = Math.min(dt, 0.05)
  const spanX = bounds.maxX - bounds.minX
  const spanZ = bounds.maxZ - bounds.minZ

  const targets = new Float64Array(vehicles.length)
  const hardStop = new Uint8Array(vehicles.length)

  for (let i = 0; i < vehicles.length; i++) {
    const a = vehicles[i]
    let target = a.maxSpeed
    const spanA = a.axis === 'x' ? spanX : spanZ

    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue
      const b = vehicles[j]

      if (a.axis === b.axis) {
        // Same-axis check: only vehicles in the same lane moving in the same direction.
        if (a.dir !== b.dir) continue
        const crossDiff = a.axis === 'x' ? Math.abs(a.z - b.z) : Math.abs(a.x - b.x)
        if (crossDiff >= a.halfWid + b.halfWid + 0.5) continue

        const posA = a.axis === 'x' ? a.x : a.z
        const posB = a.axis === 'x' ? b.x : b.z
        const fwd = forwardDist(posA, posB, a.dir, spanA)
        const minSep = a.halfLen + b.halfLen + FOLLOW_BUFFER
        if (fwd <= minSep) {
          target = 0
          hardStop[i] = 1
          break
        }
        const gap = fwd - minSep
        if (gap < FOLLOW_SLOW_ZONE) {
          // Kinematic braking cap so faster cars always stop cleanly before minSep.
          const brakeCap = Math.sqrt(Math.max(0, 2 * DECEL * gap))
          const blend = gap / FOLLOW_SLOW_ZONE
          const followCap = b.curSpeed + (a.maxSpeed - b.curSpeed) * blend
          const capped = Math.min(brakeCap, followCap)
          if (capped < target) target = Math.max(0, capped)
        }
      } else {
        // Perpendicular check: yield at the intersection of their two lanes.
        const ix = a.axis === 'x' ? b.x : a.x
        const iz = a.axis === 'x' ? a.z : b.z
        const posA = a.axis === 'x' ? a.x : a.z
        const intA = a.axis === 'x' ? ix : iz
        const da = signedApproach(posA, intA, a.dir, spanA)

        const clearA = a.halfLen + b.halfWid + CROSS_BUFFER
        // If `a` is already inside or past the intersection box, keep moving to clear it.
        if (da < clearA || da > clearA + CROSS_APPROACH) continue

        const spanB = b.axis === 'x' ? spanX : spanZ
        const posB = b.axis === 'x' ? b.x : b.z
        const intB = b.axis === 'x' ? ix : iz
        const db = signedApproach(posB, intB, b.dir, spanB)
        const clearB = b.halfLen + a.halfWid + CROSS_BUFFER

        const bInside = db > -clearB && db < clearB
        // Never yield to a perpendicular vehicle that is already stopped outside the intersection.
        const bApproaching = db >= clearB && db <= clearB + CROSS_APPROACH && b.curSpeed >= 0.4
        if (!bInside && !bApproaching) continue

        // Deterministic tie-breaker prevents deadlocks: north/south ('z') has right-of-way over east/west ('x')
        // when both arrive at similar times; otherwise whoever is closer to the box goes first.
        let mustYield = bInside
        if (!mustYield && bApproaching) {
          const etaA = (da - clearA) / Math.max(a.curSpeed, a.maxSpeed * 0.5, 1)
          const etaB = (db - clearB) / Math.max(b.curSpeed, b.maxSpeed * 0.5, 1)
          if (etaB + 0.45 < etaA) {
            mustYield = true
          } else if (Math.abs(etaA - etaB) <= 0.45 && a.axis === 'x') {
            mustYield = true
          }
        }
        if (!mustYield) continue

        const gapToLine = da - clearA
        if (gapToLine <= 0.5) {
          target = 0
          hardStop[i] = 1
          break
        }
        const capped = Math.sqrt(Math.max(0, 2 * DECEL * (gapToLine - 0.3)))
        if (capped < target) target = Math.max(0, capped)
      }
    }
    targets[i] = target
  }

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i]
    const target = targets[i]
    if (hardStop[i]) {
      v.curSpeed = 0
    } else if (v.curSpeed > target) {
      v.curSpeed = Math.max(target, v.curSpeed - DECEL * step)
    } else if (v.curSpeed < target) {
      v.curSpeed = Math.min(target, v.curSpeed + ACCEL * step)
    }
    if (v.curSpeed <= 0) continue

    const prevX = v.x
    const prevZ = v.z
    const move = v.dir * v.curSpeed * step
    if (v.axis === 'x') {
      v.x = wrapCoord(v.x + move, bounds.minX, bounds.maxX)
    } else {
      v.z = wrapCoord(v.z + move, bounds.minZ, bounds.maxZ)
    }
    // Final safety guard: never allow a move that enters another vehicle's footprint.
    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue
      if (vehiclesOverlap(v, vehicles[j], 0.15)) {
        v.x = prevX
        v.z = prevZ
        v.curSpeed = 0
        break
      }
    }
  }
}

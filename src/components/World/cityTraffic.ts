// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Collision-free, continuous road traffic on the 3D City's street graph.
 * Vehicles drive in right-hand lanes along paved segments from `cityStreets()`,
 * turn smoothly around corners and onto bridges (never vanishing at city edges),
 * keep safe following distance, and yield to cross-traffic without deadlocking.
 */
import { ROAD, cityStreets, type Street } from './cityLayout'

const LANE = ROAD / 4
const TURN_R = ROAD / 2
const FOLLOW_BUFFER = 2.0
const SLOW_ZONE = 8.5
const ACCEL = 6.5
const DECEL = 28

interface Node {
  key: string
  x: number
  z: number
  neighbors: Node[]
}

export interface RoadGraph {
  nodes: Map<string, Node>
}

interface ActiveTurn {
  sx: number
  sz: number
  cx: number
  cz: number
  ex: number
  ez: number
  len: number
  u: number
  nextFrom: Node
  nextTo: Node
}

export interface RoadVehicle {
  x: number
  z: number
  /** Heading in radians (0 = +x east, -PI/2 = +z south, PI = -x west, PI/2 = -z north). */
  turn: number
  halfLen: number
  halfWid: number
  maxSpeed: number
  curSpeed: number
  /** Current road segment endpoints on the street graph. */
  from: Node
  to: Node
  /** Active smooth turn curve when transitioning between segments. */
  turning: ActiveTurn | null
  /** Deterministic counter for choosing turns at intersections. */
  turnCount: number
}

const nodeKey = (x: number, z: number) => `${Math.round(x)},${Math.round(z)}`

/** Build the bidirectional street graph from `cityStreets()`. */
export function buildRoadGraph(streets: Street[] = cityStreets()): RoadGraph {
  const nodes = new Map<string, Node>()
  const getOrAdd = (x: number, z: number): Node => {
    const key = nodeKey(x, z)
    let n = nodes.get(key)
    if (!n) {
      n = { key, x, z, neighbors: [] }
      nodes.set(key, n)
    }
    return n
  }
  for (const s of streets) {
    const a = getOrAdd(s.x1, s.z1)
    const b = getOrAdd(s.x2, s.z2)
    if (!a.neighbors.includes(b)) a.neighbors.push(b)
    if (!b.neighbors.includes(a)) b.neighbors.push(a)
  }
  return { nodes }
}

function dirOf(a: Node, b: Node): [number, number] {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.hypot(dx, dz) || 1
  return [dx / len, dz / len]
}

function lanePoint(x: number, z: number, dx: number, dz: number): [number, number] {
  // Right-hand lane offset for travel direction (dx, dz): normal is (-dz, dx).
  return [x - dz * LANE, z + dx * LANE]
}

/**
 * Snap a placed road piece `(x, z, turn)` onto its matching directed edge in the street graph.
 */
export function createRoadVehicle(
  graph: RoadGraph,
  x: number,
  z: number,
  turn: number,
  halfLen: number,
  halfWid: number,
  maxSpeed: number,
  seed: number
): RoadVehicle | null {
  const hx = Math.cos(turn)
  const hz = -Math.sin(turn)
  let best: { from: Node; to: Node; dist: number; px: number; pz: number } | null = null

  for (const a of graph.nodes.values()) {
    for (const b of a.neighbors) {
      const [dx, dz] = dirOf(a, b)
      // Must point in the same direction as the placed vehicle.
      if (dx * hx + dz * hz < 0.7) continue
      const [ax, az] = lanePoint(a.x, a.z, dx, dz)
      const [bx, bz] = lanePoint(b.x, b.z, dx, dz)
      const segDx = bx - ax
      const segDz = bz - az
      const segLenSq = segDx * segDx + segDz * segDz
      if (segLenSq < 1) continue
      const t = Math.max(0.05, Math.min(0.95, ((x - ax) * segDx + (z - az) * segDz) / segLenSq))
      const px = ax + segDx * t
      const pz = az + segDz * t
      const dist = Math.hypot(x - px, z - pz)
      if (!best || dist < best.dist) {
        best = { from: a, to: b, dist, px, pz }
      }
    }
  }
  if (!best) return null
  const [dx, dz] = dirOf(best.from, best.to)
  return {
    x: best.px,
    z: best.pz,
    turn: Math.atan2(-dz, dx),
    halfLen,
    halfWid,
    maxSpeed,
    curSpeed: maxSpeed,
    from: best.from,
    to: best.to,
    turning: null,
    turnCount: seed,
  }
}

/** True when two vehicles' footprints overlap (with optional safety margin). */
export function vehiclesOverlap(a: RoadVehicle, b: RoadVehicle, margin = 0): boolean {
  const ac = Math.abs(Math.cos(a.turn))
  const as = Math.abs(Math.sin(a.turn))
  const bc = Math.abs(Math.cos(b.turn))
  const bs = Math.abs(Math.sin(b.turn))
  const ax = a.halfLen * ac + a.halfWid * as
  const az = a.halfLen * as + a.halfWid * ac
  const bx = b.halfLen * bc + b.halfWid * bs
  const bz = b.halfLen * bs + b.halfWid * bc
  return Math.abs(a.x - b.x) < ax + bx + margin && Math.abs(a.z - b.z) < az + bz + margin
}

/** Push apart any vehicles that spawn overlapping on the same segment. */
export function separateInitialOverlaps(vehicles: RoadVehicle[]): void {
  for (let pass = 0; pass < 12; pass++) {
    let moved = false
    for (let i = 0; i < vehicles.length; i++) {
      const a = vehicles[i]
      for (let j = i + 1; j < vehicles.length; j++) {
        const b = vehicles[j]
        if (!vehiclesOverlap(a, b, 1.2)) continue
        const [dx, dz] = dirOf(b.from, b.to)
        const [ax, az] = lanePoint(b.from.x, b.from.z, dx, dz)
        const [bx, bz] = lanePoint(b.to.x, b.to.z, dx, dz)
        const segLen = Math.hypot(bx - ax, bz - az) || 1
        const shift = a.halfLen + b.halfLen + 2.4
        const curProj = (b.x - ax) * dx + (b.z - az) * dz
        const backProj = curProj - shift
        if (backProj >= TURN_R) {
          b.x = ax + dx * backProj
          b.z = az + dz * backProj
        } else {
          // Move `b` onto an adjacent segment so it starts well clear of `a`.
          const next = pickNextNode(b)
          b.from = b.to
          b.to = next
          const [ndx, ndz] = dirOf(b.from, b.to)
          const [nax, naz] = lanePoint(b.from.x, b.from.z, ndx, ndz)
          const [nbx, nbz] = lanePoint(b.to.x, b.to.z, ndx, ndz)
          b.x = (nax + nbx) / 2
          b.z = (naz + nbz) / 2
          b.turn = Math.atan2(-ndz, ndx)
        }
        if (segLen > 0) moved = true
      }
    }
    if (!moved) break
  }
}

function pickNextNode(v: RoadVehicle): Node {
  const [dx, dz] = dirOf(v.from, v.to)
  const options = v.to.neighbors.filter((n) => n !== v.from)
  if (options.length === 0) return v.from // dead-end: smooth U-turn

  const straight = options.find((n) => {
    const [ndx, ndz] = dirOf(v.to, n)
    return dx * ndx + dz * ndz > 0.7
  })
  const turns = options.filter((n) => n !== straight)
  v.turnCount++

  // If straight is open, keep going straight most of the time and occasionally turn onto cross streets.
  if (straight && (turns.length === 0 || v.turnCount % 4 !== 0)) {
    return straight
  }
  if (turns.length > 0) {
    return turns[v.turnCount % turns.length]
  }
  return options[0]
}

function startTurn(v: RoadVehicle, nextTo: Node): void {
  const [inDx, inDz] = dirOf(v.from, v.to)
  const [outDx, outDz] = dirOf(v.to, nextTo)
  const dot = inDx * outDx + inDz * outDz

  // Continuing straight: simply advance to the next segment without a curve.
  if (dot > 0.7) {
    v.from = v.to
    v.to = nextTo
    return
  }

  const sx = v.x
  const sz = v.z
  const [ex, ez] = lanePoint(v.to.x + outDx * TURN_R, v.to.z + outDz * TURN_R, outDx, outDz)

  let cx: number
  let cz: number
  if (dot < -0.7) {
    // 180° U-turn at a dead-end: smooth loop past the node centre into the opposite lane.
    cx = v.to.x + inDx * (TURN_R * 0.85)
    cz = v.to.z + inDz * (TURN_R * 0.85)
  } else {
    // 90° corner: control point is the exact intersection of the incoming and outgoing lane lines.
    const [inLx, inLz] = lanePoint(v.to.x, v.to.z, inDx, inDz)
    const [outLx, outLz] = lanePoint(v.to.x, v.to.z, outDx, outDz)
    cx = Math.abs(inDx) > 0.5 ? outLx : inLx
    cz = Math.abs(inDx) > 0.5 ? inLz : outLz
  }

  // Approximate quadratic Bezier arc length cleanly.
  const chord = Math.hypot(ex - sx, ez - sz)
  const poly = Math.hypot(cx - sx, cz - sz) + Math.hypot(ex - cx, ez - cz)
  const len = Math.max(1.5, (chord + poly) / 2)

  v.turning = {
    sx,
    sz,
    cx,
    cz,
    ex,
    ez,
    len,
    u: 0,
    nextFrom: v.to,
    nextTo,
  }
}

/**
 * Advance all road vehicles by `dt` seconds along the street graph with smooth turns,
 * safe following distance, and intersection yielding.
 */
export function stepRoadTraffic(vehicles: RoadVehicle[], dt: number): void {
  if (dt <= 0 || vehicles.length === 0) return
  const step = Math.min(dt, 0.05)

  const targets = new Float64Array(vehicles.length)
  const hardStop = new Uint8Array(vehicles.length)

  for (let i = 0; i < vehicles.length; i++) {
    const a = vehicles[i]
    const ahx = Math.cos(a.turn)
    const ahz = -Math.sin(a.turn)
    let target = a.maxSpeed

    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue
      const b = vehicles[j]
      const vx = b.x - a.x
      const vz = b.z - a.z
      const distSq = vx * vx + vz * vz
      if (distSq > 260) continue // > 16 units away: no conflict

      const fwd = vx * ahx + vz * ahz
      if (fwd <= -0.5) continue // behind `a`
      const lat = Math.abs(-vx * ahz + vz * ahx)

      const bhx = Math.cos(b.turn)
      const bhz = -Math.sin(b.turn)
      const align = ahx * bhx + ahz * bhz

      if (align > 0.5) {
        // Same direction: same-lane following distance.
        if (lat >= a.halfWid + b.halfWid + 0.55) continue
        const minSep = a.halfLen + b.halfLen + FOLLOW_BUFFER
        if (fwd <= minSep) {
          target = 0
          hardStop[i] = 1
          break
        }
        const gap = fwd - minSep
        if (gap < SLOW_ZONE) {
          const brakeCap = Math.sqrt(Math.max(0, 2 * DECEL * gap))
          const followCap = b.curSpeed + (a.maxSpeed - b.curSpeed) * (gap / SLOW_ZONE)
          const capped = Math.min(brakeCap, followCap)
          if (capped < target) target = Math.max(0, capped)
        }
      } else if (align > -0.5) {
        // Perpendicular / turning conflict ahead of `a`.
        const corridor = a.halfWid + b.halfLen + 1.6
        if (lat >= corridor) continue
        // Check if `b` is already moving away from `a`'s path (no need to yield).
        const bFwdToA = -vx * bhx - vz * bhz
        const bLatToA = Math.abs(vx * bhz - vz * bhx)
        const bAlreadyPast = bFwdToA < -(b.halfLen + a.halfWid + 0.8)
        if (bAlreadyPast && lat > a.halfWid + b.halfWid + 0.8) continue

        // Deterministic tie-breaker when both approach each other's path so they never deadlock:
        // whoever is closer to the other's path goes first; ties broken by index (lower index goes first).
        const bYieldsToA =
          bFwdToA > 0 &&
          bLatToA < b.halfWid + a.halfLen + 1.6 &&
          (fwd + 0.6 < bFwdToA || (Math.abs(fwd - bFwdToA) <= 0.6 && i < j))
        if (bYieldsToA && fwd > a.halfLen + b.halfWid + 0.9) continue

        const minSep = a.halfLen + b.halfWid + FOLLOW_BUFFER
        if (fwd <= minSep) {
          target = 0
          hardStop[i] = 1
          break
        }
        const gap = fwd - minSep
        if (gap < SLOW_ZONE) {
          const capped = Math.sqrt(Math.max(0, 2 * DECEL * gap))
          if (capped < target) target = Math.max(0, capped)
        }
      } else {
        // Opposite direction (e.g. during a U-turn): only brake if directly in front in our lane.
        if (lat >= a.halfWid + b.halfWid + 0.3) continue
        const minSep = a.halfLen + b.halfLen + 1.2
        if (fwd <= minSep && i > j) {
          target = 0
          hardStop[i] = 1
          break
        }
      }
    }
    targets[i] = target
  }

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i]
    const target = targets[i]
    // Slightly slow down while cornering so turns look natural.
    const cornerCap = v.turning ? Math.min(target, 4.2) : target
    if (hardStop[i]) {
      v.curSpeed = 0
    } else if (v.curSpeed > cornerCap) {
      v.curSpeed = Math.max(cornerCap, v.curSpeed - DECEL * step)
    } else if (v.curSpeed < cornerCap) {
      v.curSpeed = Math.min(cornerCap, v.curSpeed + ACCEL * step)
    }
    if (v.curSpeed <= 0) continue

    const prevX = v.x
    const prevZ = v.z
    const prevTurn = v.turn
    const prevTurning = v.turning ? { ...v.turning } : null
    const prevFrom = v.from
    const prevTo = v.to

    const dist = v.curSpeed * step
    if (v.turning) {
      const tr = v.turning
      tr.u = Math.min(1, tr.u + dist / tr.len)
      const u = tr.u
      const inv = 1 - u
      v.x = inv * inv * tr.sx + 2 * inv * u * tr.cx + u * u * tr.ex
      v.z = inv * inv * tr.sz + 2 * inv * u * tr.cz + u * u * tr.ez
      const tx = 2 * inv * (tr.cx - tr.sx) + 2 * u * (tr.ex - tr.cx)
      const tz = 2 * inv * (tr.cz - tr.sz) + 2 * u * (tr.ez - tr.cz)
      if (tx * tx + tz * tz > 1e-6) {
        v.turn = Math.atan2(-tz, tx)
      }
      if (tr.u >= 1) {
        v.from = tr.nextFrom
        v.to = tr.nextTo
        const [dx, dz] = dirOf(v.from, v.to)
        v.turn = Math.atan2(-dz, dx)
        v.turning = null
      }
    } else {
      const [dx, dz] = dirOf(v.from, v.to)
      const [endX, endZ] = lanePoint(v.to.x - dx * TURN_R, v.to.z - dz * TURN_R, dx, dz)
      const rem = (endX - v.x) * dx + (endZ - v.z) * dz
      if (dist >= rem) {
        v.x = endX
        v.z = endZ
        startTurn(v, pickNextNode(v))
      } else {
        v.x += dx * dist
        v.z += dz * dist
        v.turn = Math.atan2(-dz, dx)
      }
    }

    // Final safety guard: never allow a step that enters another vehicle's footprint.
    for (let j = 0; j < vehicles.length; j++) {
      if (i === j) continue
      if (vehiclesOverlap(v, vehicles[j], 0.1)) {
        v.x = prevX
        v.z = prevZ
        v.turn = prevTurn
        v.turning = prevTurning
        v.from = prevFrom
        v.to = prevTo
        v.curSpeed = 0
        break
      }
    }
  }
}

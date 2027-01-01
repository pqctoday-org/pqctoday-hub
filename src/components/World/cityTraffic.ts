// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Collision-free, deadlock-free road traffic on the 3D City's street graph.
 * Vehicles drive in right-hand lanes along paved segments from `cityStreets()`,
 * turn smoothly around corners and onto bridges (never vanishing at city edges),
 * keep safe following distance, and reserve intersections ("don't block the box")
 * so no vehicle ever stops mid-turn or gridlocks an intersection.
 */
import { ROAD, cityStreets, type Street } from './cityLayout'

const LANE = ROAD / 4
const TURN_R = ROAD / 2
const FOLLOW_BUFFER = 2.0
/** From the crossing to the nose of a waiting vehicle, so that the corner of a turning bus passes it. */
const STOP_GAP = 3.5
const SLOW_ZONE = 8.5
const ACCEL = 7.0
const DECEL = 30

interface Node {
  key: string
  x: number
  z: number
  neighbors: Node[]
}

export interface RoadGraph {
  nodes: Map<string, Node>
}

type Point = readonly [x: number, z: number]

interface ActiveTurn {
  nodeKey: string
  /** The curve through the crossing: where it starts, two points that shape it, and where it ends. */
  curve: readonly [Point, Point, Point, Point]
  /** Which way it goes in, and which way it comes out. */
  into: Point
  out: Point
  /** Length of the curve itself. */
  len: number
  /** From the middle of the vehicle to each of its axles, which both keep to the curve. */
  axle: number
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
  /** Intersection node key currently reserved by this vehicle while crossing/turning. */
  heldNode: string | null
  /** Committed outgoing node after reserving `to` at the stop line. */
  pendingNext: Node | null
  /** Seconds it has stood still: whoever has waited longest goes first. */
  waited: number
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
      if (dx * hx + dz * hz < 0.7) continue
      const [ax, az] = lanePoint(a.x, a.z, dx, dz)
      const [bx, bz] = lanePoint(b.x, b.z, dx, dz)
      const segDx = bx - ax
      const segDz = bz - az
      const segLenSq = segDx * segDx + segDz * segDz
      if (segLenSq < 1) continue
      const t = Math.max(0.15, Math.min(0.85, ((x - ax) * segDx + (z - az) * segDz) / segLenSq))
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
    heldNode: null,
    pendingNext: null,
    waited: 0,
    turnCount: seed,
  }
}

/** True when two vehicles' oriented rectangular footprints overlap (2D SAT, with optional margin). */
export function vehiclesOverlap(a: RoadVehicle, b: RoadVehicle, margin = 0): boolean {
  const dx = b.x - a.x
  const dz = b.z - a.z
  // Quick bounding-circle reject.
  const rSum = a.halfLen + b.halfLen + a.halfWid + b.halfWid + margin
  if (dx * dx + dz * dz > rSum * rSum) return false

  const ax = Math.cos(a.turn)
  const az = -Math.sin(a.turn)
  const bx = Math.cos(b.turn)
  const bz = -Math.sin(b.turn)

  // Four separating axes: a-forward, a-right, b-forward, b-right.
  const axes: [number, number][] = [
    [ax, az],
    [-az, ax],
    [bx, bz],
    [-bz, bx],
  ]
  const aL = a.halfLen + margin * 0.5
  const aW = a.halfWid + margin * 0.5
  const bL = b.halfLen + margin * 0.5
  const bW = b.halfWid + margin * 0.5

  for (const [ux, uz] of axes) {
    const dist = Math.abs(dx * ux + dz * uz)
    const projA = aL * Math.abs(ax * ux + az * uz) + aW * Math.abs(-az * ux + ax * uz)
    const projB = bL * Math.abs(bx * ux + bz * uz) + bW * Math.abs(-bz * ux + bx * uz)
    if (dist >= projA + projB) return false
  }
  return true
}

/** Before the start: move vehicles out of the crossings, and apart where they overlap. */
export function separateInitialOverlaps(vehicles: RoadVehicle[]): void {
  // Two vehicles that began inside one crossing would wait for each other.
  for (const v of vehicles) {
    // One already under way, while others still arrive, keeps its place.
    if (v.heldNode) continue
    const [dx, dz] = dirOf(v.from, v.to)
    const block = Math.hypot(v.to.x - v.from.x, v.to.z - v.from.z)
    const along = (v.x - v.from.x) * dx + (v.z - v.from.z) * dz
    const at = Math.min(block - stopDist(v), Math.max(along, TURN_R + v.halfLen + 0.4))
    ;[v.x, v.z] = lanePoint(v.from.x + dx * at, v.from.z + dz * at, dx, dz)
  }
  for (let pass = 0; pass < 12; pass++) {
    let moved = false
    for (let i = 0; i < vehicles.length; i++) {
      const a = vehicles[i]
      for (let j = i + 1; j < vehicles.length; j++) {
        const b = vehicles[j]
        if (!vehiclesOverlap(a, b, 1.4)) continue
        const next = pickCandidateNodes(b)[0] ?? b.from
        b.from = b.to
        b.to = next
        const [ndx, ndz] = dirOf(b.from, b.to)
        const [nax, naz] = lanePoint(b.from.x, b.from.z, ndx, ndz)
        const [nbx, nbz] = lanePoint(b.to.x, b.to.z, ndx, ndz)
        b.x = (nax + nbx) / 2
        b.z = (naz + nbz) / 2
        b.turn = Math.atan2(-ndz, ndx)
        moved = true
      }
    }
    if (!moved) break
  }
}

/** Half the length from which a vehicle takes a right turn only where there is no other way. */
const LONG = 2.6
/** How a long vehicle takes one: how far straight on before it turns, and how far out it straightens. */
const WIDE = { swing: 4.2, beyond: 1.5 }

/** From the middle to each axle. A short vehicle follows its path well enough by its middle alone. */
const axleOf = (v: RoadVehicle) => (v.halfLen < LONG ? 0 : 0.6 * v.halfLen)

const isRight = (inX: number, inZ: number, outX: number, outZ: number) =>
  inX * outZ - inZ * outX > 0.7

/** Ordered candidate outgoing nodes from `v.to` (preferred choice first, U-turn last). */
function pickCandidateNodes(v: RoadVehicle): Node[] {
  const [dx, dz] = dirOf(v.from, v.to)
  const allOptions = v.to.neighbors.filter((n) => n !== v.from)
  // Avoid turning into dead-end stubs when through-streets are available.
  const through = allOptions.filter((n) => n.neighbors.length > 1)
  const options = through.length > 0 ? through : allOptions
  if (options.length === 0) return [v.from]

  const straight = options.find((n) => {
    const [ndx, ndz] = dirOf(v.to, n)
    return dx * ndx + dz * ndz > 0.7
  })
  const turns = options.filter((n) => n !== straight)
  const ordered: Node[] = []
  const wantTurn = turns.length > 0 && v.turnCount % 4 === 3
  if (wantTurn) {
    const firstIdx = v.turnCount % turns.length
    for (let k = 0; k < turns.length; k++) ordered.push(turns[(firstIdx + k) % turns.length])
    if (straight) ordered.push(straight)
  } else {
    if (straight) ordered.push(straight)
    const firstIdx = turns.length > 0 ? v.turnCount % turns.length : 0
    for (let k = 0; k < turns.length; k++) ordered.push(turns[(firstIdx + k) % turns.length])
  }
  if (v.halfLen < LONG) return ordered
  // A right turn is tight: the middle of a long vehicle would cut over the pavement.
  const tight = (n: Node) => {
    const [ndx, ndz] = dirOf(v.to, n)
    return isRight(dx, dz, ndx, ndz)
  }
  return [...ordered.filter((n) => !tight(n)), ...ordered.filter(tight)]
}

/** True if the entry of outgoing lane `fromNode -> toNode` has room for `v` ("don't block the box"). */
function exitLaneHasRoom(
  v: RoadVehicle,
  fromNode: Node,
  toNode: Node,
  vehicles: RoadVehicle[]
): boolean {
  const [dx, dz] = dirOf(fromNode, toNode)
  const [ex, ez] = lanePoint(fromNode.x + dx * TURN_R, fromNode.z + dz * TURN_R, dx, dz)
  const needed = v.halfLen * 2 + FOLLOW_BUFFER + 5.5
  for (const other of vehicles) {
    if (other === v) continue
    const vx = other.x - ex
    const vz = other.z - ez
    const fwd = vx * dx + vz * dz
    const lat = Math.abs(-vx * dz + vz * dx)
    // Only check the actual exit lane (opposite lane is 2*LANE = 3.0 away).
    if (
      fwd > -other.halfLen - 1.0 &&
      fwd < needed + other.halfLen &&
      lat < v.halfWid + other.halfWid + 0.5
    ) {
      return false
    }
  }
  return true
}

/** Distance from an intersection node centre where a vehicle's centre sits when its nose is at the stop line. */
const stopDist = (v: RoadVehicle) => TURN_R + v.halfLen + STOP_GAP

/** Room kept between a turning vehicle's sides and everyone else. */
const SWEEP_MARGIN = 0.5

/**
 * True if `v`, turning at `v.to` towards `next`, would brush against someone on its way round: a long
 * vehicle swings its nose and tail beyond its own lane.
 */
function sweepsInto(v: RoadVehicle, next: Node, vehicles: RoadVehicle[]): boolean {
  const [inDx, inDz] = dirOf(v.from, v.to)
  const [outDx, outDz] = dirOf(v.to, next)
  if (inDx * outDx + inDz * outDz > 0.7) return false
  const from = TURN_R + axleOf(v)
  const [x, z] = lanePoint(v.to.x - inDx * from, v.to.z - inDz * from, inDx, inDz)
  const ghost: RoadVehicle = { ...v, x, z, pendingNext: null }
  beginCrossingOrTurn(ghost, next)
  const near = vehicles.filter(
    (o) => o !== v && Math.hypot(o.x - v.to.x, o.z - v.to.z) < v.halfLen + o.halfLen + 9
  )
  if (near.length === 0) return false
  const tr = ghost.turning!
  for (let k = 0; k <= 12; k++) {
    placeOnTurn(ghost, tr, k / 12)
    if (near.some((o) => vehiclesOverlap(ghost, o, SWEEP_MARGIN))) return true
  }
  return false
}

/** A point `d` along a turn's curve, or on the straight road before and after it. */
function pointOnTurn({ curve: [a, b, c, e], into, out, len }: ActiveTurn, d: number): Point {
  if (d <= 0) return [a[0] + into[0] * d, a[1] + into[1] * d]
  if (d >= len) return [e[0] + out[0] * (d - len), e[1] + out[1] * (d - len)]
  const u = d / len
  const w = 1 - u
  const mix = (k: 0 | 1) =>
    w * w * w * a[k] + 3 * w * w * u * b[k] + 3 * w * u * u * c[k] + u * u * u * e[k]
  return [mix(0), mix(1)]
}

/** Where a vehicle is and which way it points, `u` of the way round its turn: both axles on the curve. */
function placeOnTurn(v: RoadVehicle, tr: ActiveTurn, u: number): void {
  const d = u * (tr.len + 2 * tr.axle) - tr.axle
  const [fx, fz] = pointOnTurn(tr, d + Math.max(tr.axle, 0.05))
  const [bx, bz] = pointOnTurn(tr, d - Math.max(tr.axle, 0.05))
  v.x = (fx + bx) / 2
  v.z = (fz + bz) / 2
  v.turn = Math.atan2(bz - fz, fx - bx)
}

/** True if any other vehicle's footprint is physically inside the intersection box around `node`. */
function intersectionBoxBusy(
  v: RoadVehicle,
  node: Node,
  vehicles: RoadVehicle[],
  heldBy: Map<string, RoadVehicle>
): boolean {
  const holder = heldBy.get(node.key)
  if (holder && holder !== v) return true
  for (const other of vehicles) {
    if (other === v) continue
    const oc = Math.abs(Math.cos(other.turn))
    const os = Math.abs(Math.sin(other.turn))
    const ox = other.halfLen * oc + other.halfWid * os
    const oz = other.halfLen * os + other.halfWid * oc
    if (
      Math.abs(other.x - node.x) < TURN_R + 0.4 + ox &&
      Math.abs(other.z - node.z) < TURN_R + 0.4 + oz
    ) {
      return true
    }
  }
  return false
}

function beginCrossingOrTurn(v: RoadVehicle, nextTo: Node): void {
  const [inDx, inDz] = dirOf(v.from, v.to)
  const [outDx, outDz] = dirOf(v.to, nextTo)
  const dot = inDx * outDx + inDz * outDz

  v.turnCount++
  v.heldNode = v.to.key

  // Straight through: keep moving straight and release heldNode once past the intersection box.
  if (dot > 0.7) {
    v.from = v.to
    v.to = nextTo
    return
  }

  const axle = axleOf(v)
  const start: Point = [v.x + inDx * axle, v.z + inDz * axle]
  // A long vehicle takes a right turn wide, over the middle of the crossing, to keep off the pavement.
  const wide = axle > 0 && isRight(inDx, inDz, outDx, outDz)
  const beyond = TURN_R + (wide ? WIDE.beyond : 0)
  const [ex, ez] = lanePoint(v.to.x + outDx * beyond, v.to.z + outDz * beyond, outDx, outDz)

  let b: Point
  let c: Point
  if (wide) {
    b = [start[0] + inDx * WIDE.swing, start[1] + inDz * WIDE.swing]
    c = [ex - outDx * WIDE.swing, ez - outDz * WIDE.swing]
  } else {
    let cx: number
    let cz: number
    if (dot < -0.7) {
      // 180° U-turn at a dead-end.
      cx = v.to.x + inDx * (TURN_R * 0.85)
      cz = v.to.z + inDz * (TURN_R * 0.85)
    } else {
      // 90° turn: the curve bends about the point where the incoming and outgoing lanes meet.
      const [inLx, inLz] = lanePoint(v.to.x, v.to.z, inDx, inDz)
      const [outLx, outLz] = lanePoint(v.to.x, v.to.z, outDx, outDz)
      cx = Math.abs(inDx) > 0.5 ? outLx : inLx
      cz = Math.abs(inDx) > 0.5 ? inLz : outLz
    }
    b = [start[0] + ((cx - start[0]) * 2) / 3, start[1] + ((cz - start[1]) * 2) / 3]
    c = [ex + ((cx - ex) * 2) / 3, ez + ((cz - ez) * 2) / 3]
  }

  const curve = [start, b, c, [ex, ez]] as const
  const gap = (p: Point, q: Point) => Math.hypot(q[0] - p[0], q[1] - p[1])
  const around = gap(start, b) + gap(b, c) + gap(c, curve[3])

  v.turning = {
    nodeKey: v.to.key,
    curve,
    into: [inDx, inDz],
    out: [outDx, outDz],
    len: Math.max(1.5, (gap(start, curve[3]) + around) / 2),
    axle,
    u: 0,
    nextFrom: v.to,
    nextTo,
  }
}

/**
 * Advance all road vehicles by `dt` seconds along the street graph with smooth turns,
 * safe following distance, and exclusive intersection reservation (no gridlock).
 */
export function stepRoadTraffic(vehicles: RoadVehicle[], dt: number): void {
  if (dt <= 0 || vehicles.length === 0) return
  const step = Math.min(dt, 0.05)

  // Release intersection reservations once a vehicle has cleared the box.
  const heldBy = new Map<string, RoadVehicle>()
  for (const v of vehicles) {
    if (v.heldNode && !v.turning && !v.pendingNext) {
      // Vehicle has finished crossing/turning: `v.from` is the intersection it just cleared.
      // Its tail must be out of the box. On a short block it may have to wait at the next stop line before
      // it is any further: there it lets go too, or two long vehicles would each wait for the other's box.
      const block = Math.hypot(v.to.x - v.from.x, v.to.z - v.from.z)
      const clearDist = Math.max(
        TURN_R + v.halfLen + 0.4,
        Math.min(stopDist(v) + 0.5, block - stopDist(v) - 0.6)
      )
      const [dx, dz] = dirOf(v.from, v.to)
      const past = (v.x - v.from.x) * dx + (v.z - v.from.z) * dz
      if (past > clearDist) {
        v.heldNode = null
      }
    }
    if (v.heldNode) heldBy.set(v.heldNode, v)
  }

  const targets = new Float64Array(vehicles.length)
  const hardStop = new Uint8Array(vehicles.length)

  const order = vehicles.map((_, i) => i).sort((i, j) => vehicles[j].waited - vehicles[i].waited)
  for (const i of order) {
    const a = vehicles[i]
    const ahx = Math.cos(a.turn)
    const ahz = -Math.sin(a.turn)
    let target = a.turning ? Math.min(a.maxSpeed, 4.5) : a.maxSpeed

    // 1. Same-lane following distance (applies on straight segments, including pulling into an intersection).
    if (!a.turning) {
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue
        const b = vehicles[j]
        const vx = b.x - a.x
        const vz = b.z - a.z
        if (vx * vx + vz * vz > 260) continue
        const fwd = vx * ahx + vz * ahz
        if (fwd <= 0) continue
        const lat = Math.abs(-vx * ahz + vz * ahx)
        const bhx = Math.cos(b.turn)
        const bhz = -Math.sin(b.turn)
        const align = ahx * bhx + ahz * bhz
        // Only follow vehicles in front in our lane corridor (not opposite-lane oncoming traffic).
        if (align < -0.5 && lat > a.halfWid + b.halfWid + 0.1) continue
        if (lat >= a.halfWid + (align > 0.5 ? b.halfWid : b.halfLen) + 0.6) continue

        const minSep = a.halfLen + (align > 0.5 ? b.halfLen : b.halfWid) + FOLLOW_BUFFER
        if (fwd <= minSep) {
          target = 0
          hardStop[i] = 1
          break
        }
        const gap = fwd - minSep
        if (gap < SLOW_ZONE) {
          const brakeCap = Math.sqrt(Math.max(0, 2 * DECEL * gap))
          const followCap =
            align > 0.5 ? b.curSpeed + (a.maxSpeed - b.curSpeed) * (gap / SLOW_ZONE) : brakeCap
          const capped = Math.min(brakeCap, followCap)
          if (capped < target) target = Math.max(0, capped)
        }
      }
    }

    // 2. Intersection stop-line check: reserve `a.to` exclusively before pulling into the box.
    if (!a.turning && !a.pendingNext && !hardStop[i]) {
      const [dx, dz] = dirOf(a.from, a.to)
      const sd = stopDist(a)
      const [stopX, stopZ] = lanePoint(a.to.x - dx * sd, a.to.z - dz * sd, dx, dz)
      const rem = (stopX - a.x) * dx + (stopZ - a.z) * dz

      if (rem <= SLOW_ZONE) {
        const candidates = pickCandidateNodes(a)
        const busy = intersectionBoxBusy(a, a.to, vehicles, heldBy)
        const openNext = !busy
          ? (candidates.find(
              (cand) => exitLaneHasRoom(a, a.to, cand, vehicles) && !sweepsInto(a, cand, vehicles)
            ) ?? null)
          : null

        if (openNext && rem <= 0.6) {
          // Reserve the intersection exclusively and pull straight forward to the turn point.
          heldBy.set(a.to.key, a)
          a.heldNode = a.to.key
          a.pendingNext = openNext
        } else if (!openNext) {
          // Brake smoothly to the stop line (`stopX`, where the vehicle's nose is clear of the box).
          if (rem <= 0.3) {
            target = 0
            hardStop[i] = 1
          } else {
            const capped = Math.sqrt(Math.max(0, 2 * DECEL * (rem - 0.15)))
            if (capped < target) target = Math.max(0, capped)
          }
        }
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
    v.waited = v.curSpeed > 0 ? 0 : v.waited + step
    if (v.curSpeed <= 0) continue

    const prevX = v.x
    const prevZ = v.z
    const prevTurn = v.turn
    const prevTurning = v.turning ? { ...v.turning } : null
    const prevFrom = v.from
    const prevTo = v.to
    const prevHeld = v.heldNode
    const prevPending = v.pendingNext

    const dist = v.curSpeed * step
    if (v.turning) {
      const tr = v.turning
      tr.u = Math.min(1, tr.u + dist / (tr.len + 2 * tr.axle))
      placeOnTurn(v, tr, tr.u)
      if (tr.u >= 1) {
        v.from = tr.nextFrom
        v.to = tr.nextTo
        const [dx, dz] = dirOf(v.from, v.to)
        v.turn = Math.atan2(-dz, dx)
        v.turning = null
        // Keep `v.heldNode` until the vehicle's tail has cleared the intersection box.
      }
    } else if (v.pendingNext) {
      // Reserved intersection: pull straight up to `TURN_R` before starting the crisp turn curve.
      const [dx, dz] = dirOf(v.from, v.to)
      const from = TURN_R + axleOf(v)
      const [turnX, turnZ] = lanePoint(v.to.x - dx * from, v.to.z - dz * from, dx, dz)
      const rem = (turnX - v.x) * dx + (turnZ - v.z) * dz
      if (dist >= rem) {
        if (rem > 0) {
          v.x = turnX
          v.z = turnZ
        }
        const next = v.pendingNext
        v.pendingNext = null
        beginCrossingOrTurn(v, next)
      } else {
        v.x += dx * dist
        v.z += dz * dist
        v.turn = Math.atan2(-dz, dx)
      }
    } else {
      const [dx, dz] = dirOf(v.from, v.to)
      const sd = stopDist(v)
      const [stopX, stopZ] = lanePoint(v.to.x - dx * sd, v.to.z - dz * sd, dx, dz)
      const rem = (stopX - v.x) * dx + (stopZ - v.z) * dz
      if (dist >= rem) {
        // Hold cleanly at the stop line until the intersection is reserved.
        if (rem > 0) {
          v.x = stopX
          v.z = stopZ
        }
        v.curSpeed = 0
      } else {
        v.x += dx * dist
        v.z += dz * dist
        v.turn = Math.atan2(-dz, dx)
      }
    }

    // Final safety guard on straightaways (turning vehicles own the intersection exclusively and must finish clearing it).
    if (!v.turning) {
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue
        if (vehiclesOverlap(v, vehicles[j], 0.05)) {
          v.x = prevX
          v.z = prevZ
          v.turn = prevTurn
          v.turning = prevTurning
          v.from = prevFrom
          v.to = prevTo
          v.heldNode = prevHeld
          v.pendingNext = prevPending
          v.curSpeed = 0
          break
        }
      }
    }
  }
}

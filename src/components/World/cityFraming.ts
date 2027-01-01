// SPDX-License-Identifier: AGPL-3.0-only
// How the City's camera looks at a place: from the side where the least stands in the way, and at the
// size that fits the part of the screen no panel covers. Plain geometry, so it is tested without a browser.
import * as THREE from 'three'

/** A part of the screen, in pixels from the top left corner of the City. */
export interface ScreenRect {
  x: number
  y: number
  w: number
  h: number
}

/** Something that can stand in the way: a building, as a pile of boxes. */
export interface Solid {
  id: string
  boxes: readonly THREE.Box3[]
}

/** The City's camera: its opening angle, and the size of the picture. */
export interface Lens {
  fov: number
  width: number
  height: number
}

/** A direction to look from: `turn` in degrees from south, `rise` in degrees above the ground. */
export interface Angle {
  turn: number
  rise: number
}

const RAD = Math.PI / 180

/** The angles tried for every place. The fronts face south, so none of them looks at a back wall. */
export const PLACE_ANGLES: readonly Angle[] = [38, 50].flatMap((rise) =>
  [0, 20, -20, 40, -40, 60, -60].map((turn) => ({ turn, rise }))
)

/** From the place towards the camera. */
export function directionOf({ turn, rise }: Angle): THREE.Vector3 {
  return new THREE.Vector3(
    Math.sin(turn * RAD) * Math.cos(rise * RAD),
    Math.sin(rise * RAD),
    Math.cos(turn * RAD) * Math.cos(rise * RAD)
  )
}

/** How much of the place may be hidden before a turn or a steeper look is worth it. */
const TURN_COST = 0.1 / 60
const STEEP_COST = 0.05

/**
 * The angle to look from: the one that hides least, where a small gain is not worth a large turn.
 * `hidden` says which share of the place, from 0 to 1, cannot be seen from an angle.
 */
export function chooseAngle(
  hidden: (angle: Angle) => number,
  angles: readonly Angle[] = PLACE_ANGLES
): Angle {
  const lowest = Math.min(...angles.map((a) => a.rise))
  const cost = (a: Angle) =>
    hidden(a) + Math.abs(a.turn) * TURN_COST + (a.rise > lowest ? STEEP_COST : 0)
  let best = angles[0]
  let least = Infinity
  for (const a of angles) {
    const c = cost(a)
    if (c < least - 1e-9) {
      best = a
      least = c
    }
  }
  return best
}

/** Whether the straight line between two points meets the box. */
export function lineMeets(box: THREE.Box3, from: THREE.Vector3, to: THREE.Vector3): boolean {
  let enter = 0
  let leave = 1
  for (const axis of ['x', 'y', 'z'] as const) {
    const a = from[axis]
    const d = to[axis] - a
    if (Math.abs(d) < 1e-9) {
      if (a < box.min[axis] || a > box.max[axis]) return false
      continue
    }
    const t0 = (box.min[axis] - a) / d
    const t1 = (box.max[axis] - a) / d
    enter = Math.max(enter, Math.min(t0, t1))
    leave = Math.min(leave, Math.max(t0, t1))
    if (enter > leave) return false
  }
  return true
}

/** Points spread over the sides and the top of a place that face the camera, just clear of its walls. */
export function facingPoints(boxes: readonly THREE.Box3[], eye: THREE.Vector3): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const across = [0.12, 0.5, 0.88]
  boxes.forEach((box, i) => {
    const { min, max } = box
    const at = (f: number, a: number, b: number) => a + (b - a) * f
    const y = (min.y + max.y) / 2
    if (eye.z > max.z || eye.z < min.z)
      for (const f of across)
        points.push(
          new THREE.Vector3(at(f, min.x, max.x), y, eye.z > max.z ? max.z + 0.05 : min.z - 0.05)
        )
    if (eye.x > max.x || eye.x < min.x)
      for (const f of across)
        points.push(
          new THREE.Vector3(eye.x > max.x ? max.x + 0.05 : min.x - 0.05, y, at(f, min.z, max.z))
        )
    if (i === boxes.length - 1 && eye.y > max.y)
      points.push(new THREE.Vector3((min.x + max.x) / 2, max.y + 0.05, (min.z + max.z) / 2))
  })
  // A lower part's wall can lie inside a wider part of the same place, where nobody sees it.
  return points.filter((p) => !boxes.some((b) => b.containsPoint(p)))
}

export interface Hidden {
  /** The share of the points that cannot be seen from the camera, from 0 to 1. */
  share: number
  /** The share each thing in the way hides by itself. */
  by: Map<string, number>
}

/** What stands between the camera and the points of a place. */
export function hiddenFrom(
  points: readonly THREE.Vector3[],
  eye: THREE.Vector3,
  solids: readonly Solid[]
): Hidden {
  const by = new Map<string, number>()
  if (points.length === 0) return { share: 0, by }
  const near = new THREE.Box3().setFromPoints([...points, eye])
  const inReach = solids.filter((s) => s.boxes.some((b) => b.intersectsBox(near)))
  let lost = 0
  for (const p of points) {
    let seen = true
    for (const s of inReach) {
      if (!s.boxes.some((b) => lineMeets(b, eye, p))) continue
      seen = false
      by.set(s.id, (by.get(s.id) ?? 0) + 1 / points.length)
    }
    if (!seen) lost++
  }
  return { share: lost / points.length, by }
}

/** How far past the land the point the camera turns about may be moved. */
const AROUND = 12
/** The camera is never lower than this: above the street, the quay and the waves. */
export const LOWEST_EYE = 3

/**
 * Keep the camera over the City: what it turns about stays on the land or close to it, and comes down to
 * the ground as it is moved about; the camera moves along with it and stays above the surface.
 * `moved` is how far it was moved since the last time.
 */
export function keepOverLand(
  target: THREE.Vector3,
  eye: THREE.Vector3,
  land: { minX: number; maxX: number; minZ: number; maxZ: number },
  moved: number
): void {
  const offset = eye.clone().sub(target)
  target.x = Math.min(land.maxX + AROUND, Math.max(land.minX - AROUND, target.x))
  target.z = Math.min(land.maxZ + AROUND, Math.max(land.minZ - AROUND, target.z))
  target.y = Math.max(0, target.y - Math.max(0, moved) / 2)
  eye.copy(target).add(offset)
  eye.y = Math.max(LOWEST_EYE, eye.y)
}

export interface Framing {
  /** How far the camera stands from what it turns about. */
  distance: number
  /** Where on the screen that point goes. */
  at: { x: number; y: number }
}

/**
 * Where to stand, and where on the screen to put `centre`, so that all `points` fill `fill` of a part of
 * the screen and are in its middle.
 */
export function fitInto(
  points: readonly THREE.Vector3[],
  centre: THREE.Vector3,
  direction: THREE.Vector3,
  lens: Lens,
  rect: ScreenRect,
  { fill = 1, nearest = 0, furthest = Infinity } = {}
): Framing {
  const back = direction.clone().normalize()
  const right = new THREE.Vector3(0, 1, 0).cross(back).normalize()
  const up = back.clone().cross(right)
  const focal = lens.height / (2 * Math.tan((lens.fov * RAD) / 2))
  const seen = points.map((p) => {
    const d = p.clone().sub(centre)
    return { x: d.dot(right), y: d.dot(up), z: d.dot(back) }
  })
  const extent = (distance: number) => {
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }
    for (const { x, y, z } of seen) {
      const s = focal / Math.max(0.1, distance - z)
      box.x0 = Math.min(box.x0, x * s)
      box.x1 = Math.max(box.x1, x * s)
      box.y0 = Math.min(box.y0, -y * s)
      box.y1 = Math.max(box.y1, -y * s)
    }
    return box
  }
  const fits = (distance: number) => {
    const b = extent(distance)
    return b.x1 - b.x0 <= rect.w * fill && b.y1 - b.y0 <= rect.h * fill
  }
  let near = Math.max(nearest, ...seen.map((p) => p.z + 1))
  let far = Math.max(near, Math.min(furthest, 2000))
  if (fits(near)) far = near
  else if (fits(far))
    for (let i = 0; i < 24; i++) {
      const mid = (near + far) / 2
      if (fits(mid)) far = mid
      else near = mid
    }
  const b = extent(far)
  return {
    distance: far,
    at: {
      x: rect.x + rect.w / 2 - (b.x0 + b.x1) / 2,
      y: rect.y + rect.h / 2 - (b.y0 + b.y1) / 2,
    },
  }
}

/** The part of the screen that shows the points largest, and how to stand for it. */
export function fitBest(
  points: readonly THREE.Vector3[],
  centre: THREE.Vector3,
  direction: THREE.Vector3,
  lens: Lens,
  rects: readonly ScreenRect[],
  options?: Parameters<typeof fitInto>[5]
): Framing & { rect: ScreenRect } {
  let best: (Framing & { rect: ScreenRect }) | null = null
  for (const rect of rects) {
    const f = fitInto(points, centre, direction, lens, rect, options)
    const closer = !best || f.distance < best.distance - 0.5
    const roomier =
      best !== null &&
      f.distance < best.distance + 0.5 &&
      rect.w * rect.h > best.rect.w * best.rect.h
    if (closer || roomier) best = { ...f, rect }
  }
  if (!best) throw new Error('no part of the screen to show the place in')
  return best
}

const TRIANGLE = [0, 1, 2] as const

/**
 * What a model fills, as a pile of `count` boxes one above the other, from the ground up, each as wide
 * as the model is at that height. A tower on a wide foot is not taken for a tower as wide as the foot.
 */
export function pileOf(root: THREE.Object3D, count = 6): THREE.Box3[] {
  root.updateWorldMatrix(true, true)
  const whole = new THREE.Box3()
  const meshes: THREE.Mesh[] = []
  root.traverseVisible((o) => {
    const mesh = o as THREE.Mesh
    if (mesh.isMesh) meshes.push(mesh)
  })
  for (const mesh of meshes) whole.expandByObject(mesh)
  if (whole.isEmpty()) return []
  const step = Math.max(0.01, (whole.max.y - whole.min.y) / count)
  const pile = Array.from({ length: count }, () => new THREE.Box3())
  const corners = TRIANGLE.map(() => new THREE.Vector3())
  const part = new THREE.Box3()
  const layerOf = (y: number) =>
    Math.min(count - 1, Math.max(0, Math.floor((y - whole.min.y) / step)))
  for (const mesh of meshes) {
    const at = mesh.geometry.getAttribute('position')
    const { index } = mesh.geometry
    const n = index ? index.count : at.count
    for (let t = 0; t + 2 < n; t += 3) {
      for (const k of TRIANGLE)
        corners[k]
          .fromBufferAttribute(at, index ? index.getX(t + k) : t + k)
          .applyMatrix4(mesh.matrixWorld)
      part.setFromPoints(corners)
      const last = layerOf(part.max.y - 1e-4)
      for (let i = Math.min(last, layerOf(part.min.y + 1e-4)); i <= last; i++) {
        const box = pile[i]
        box.expandByPoint(part.min).expandByPoint(part.max)
      }
    }
  }
  return pile.flatMap((box, i) => {
    if (box.isEmpty()) return []
    box.min.y = whole.min.y + i * step
    box.max.y = box.min.y + step
    return [box]
  })
}

/** The eight corners of a box. */
export function cornersOf({ min, max }: THREE.Box3): THREE.Vector3[] {
  return [min.x, max.x].flatMap((x) =>
    [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new THREE.Vector3(x, y, z)))
  )
}

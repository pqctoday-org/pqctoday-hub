// SPDX-License-Identifier: AGPL-3.0-only
// How the 3D City is finished: soft shadows on the ground, drawn as a few shared see-through
// squares. Every texture is computed here, so nothing extra is downloaded.
import * as THREE from 'three'
import { PALETTE } from './cityPalette'

/** 0 at `from`, 1 at `to`, eased at both ends. */
const smooth = (from: number, to: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - from) / (to - from)))
  return k * k * (3 - 2 * k)
}

/**
 * How dark a soft shadow is at a point of its square, from 0 (clear) to 1. The point runs from -1 to
 * 1 each way. `core` is the share of the square that stays fully dark; `corner` rounds it, from 2 (an
 * ellipse) upwards (a box with rounded corners).
 */
export function softShadowAt(x: number, y: number, core: number, corner: number): number {
  const r = Math.pow(Math.pow(Math.abs(x), corner) + Math.pow(Math.abs(y), corner), 1 / corner)
  return 1 - smooth(core, 1, r)
}

export interface SoftShadows {
  mesh: THREE.InstancedMesh
  /** Lay shadow `i` on the ground: its centre, its size along and across, its heading and slope. */
  set: (
    i: number,
    x: number,
    y: number,
    z: number,
    along: number,
    across: number,
    turn?: number,
    slope?: number
  ) => void
}

/** Up to `count` soft shadows in one draw call. All start hidden (no size) until they are set. */
export function createSoftShadows(
  count: number,
  { core, corner, strength }: { core: number; corner: number; strength: number }
): SoftShadows {
  const side = 64
  const data = new Uint8Array(side * side * 4)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const at = (v: number) => ((v + 0.5) / side) * 2 - 1
      data.fill(255, (j * side + i) * 4, (j * side + i) * 4 + 3)
      data[(j * side + i) * 4 + 3] = Math.round(255 * softShadowAt(at(i), at(j), core, corner))
    }
  const map = new THREE.DataTexture(data, side, side)
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  const material = new THREE.MeshBasicMaterial({
    color: PALETTE.shadow,
    map,
    transparent: true,
    opacity: strength,
    depthWrite: false,
    // Wins over the ground it lies on, at any distance.
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const geometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0)
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden)
  const out = new THREE.Matrix4()
  const step = new THREE.Matrix4()
  return {
    mesh,
    set: (i, x, y, z, along, across, turn = 0, slope = 0) => {
      out.makeTranslation(x, y, z).multiply(step.makeRotationY(turn))
      if (slope !== 0) out.multiply(step.makeRotationZ(slope))
      out.multiply(step.makeScale(along, 1, across))
      mesh.setMatrixAt(i, out)
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

/** A piece's outline where it meets the ground: centre and size along x and z, in the scene's units. */
export interface Footprint {
  x: number
  z: number
  w: number
  d: number
}

/** The outline of what stands within `reach` of a model's lowest point, or null if it draws nothing. */
export function groundFootprint(root: THREE.Object3D, reach: number): Footprint | null {
  root.updateWorldMatrix(true, true)
  const points: THREE.Vector3[] = []
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || !mesh.visible) return
    const position = mesh.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++)
      points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld))
  })
  if (points.length === 0) return null
  let floor = Infinity
  for (const p of points) floor = Math.min(floor, p.y)
  const box = new THREE.Box3()
  for (const p of points) if (p.y <= floor + reach) box.expandByPoint(p)
  return {
    x: (box.min.x + box.max.x) / 2,
    z: (box.min.z + box.max.z) / 2,
    w: box.max.x - box.min.x,
    d: box.max.z - box.min.z,
  }
}

/**
 * A plain vertical sky, wrapped round the whole scene: `horizon` at eye level rising to `zenith`, and
 * `below` under the horizon.
 */
export function createSky(horizon: string, zenith: string, below: string): THREE.DataTexture {
  const rows = 256
  // Twice as wide as high, the shape three.js expects of a sky it makes reflections from.
  const wide = rows * 2
  const data = new Uint8Array(rows * wide * 4)
  const [mid, top, low] = [horizon, zenith, below].map((c) => new THREE.Color(c))
  const at = new THREE.Color()
  const rgb = { r: 0, g: 0, b: 0 }
  for (let j = 0; j < rows; j++) {
    // From -1 straight down to 1 straight up; most of the change is close to the horizon.
    const up = ((j + 0.5) / rows) * 2 - 1
    if (up >= 0) at.lerpColors(mid, top, 1 - Math.pow(1 - up, 2.2))
    else at.lerpColors(mid, low, smooth(0, 0.25, -up))
    at.getRGB(rgb, THREE.SRGBColorSpace)
    const pixel = [rgb.r, rgb.g, rgb.b, 1].map((v) => Math.round(v * 255))
    for (let i = 0; i < wide; i++) data.set(pixel, (j * wide + i) * 4)
  }
  const sky = new THREE.DataTexture(data, wide, rows)
  sky.mapping = THREE.EquirectangularReflectionMapping
  sky.colorSpace = THREE.SRGBColorSpace
  sky.magFilter = THREE.LinearFilter
  sky.minFilter = THREE.LinearFilter
  sky.needsUpdate = true
  return sky
}

/** Many small waves of different length and heading, so the tile shows no pattern of its own. */
const WAVES = Array.from({ length: 28 }, (_, i) => {
  const heading = i * 2.399 + 0.4
  const length = 4 + ((i * 7) % 28) * 0.5
  // Whole numbers of waves across the tile, so its edges meet.
  const a = Math.round(Math.cos(heading) * length)
  const b = Math.round(Math.sin(heading) * length)
  return { a, b, size: 1 / Math.max(1, Math.hypot(a, b)), at: i * 1.7 }
})

/** The height of the calm water surface at a point of its repeating tile (0 to 1 each way). */
export function rippleHeight(u: number, v: number): number {
  return WAVES.reduce(
    (h, { a, b, size, at }) => h + size * Math.sin(2 * Math.PI * (a * u + b * v) + at),
    0
  )
}

/** Small ripples as a repeating normal map. Moving its offset makes the water drift. */
export function createRipples(): THREE.DataTexture {
  const side = 256
  const data = new Uint8Array(side * side * 4)
  const step = 1 / side
  const n = new THREE.Vector3()
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const u = i * step
      const v = j * step
      n.set(
        (rippleHeight(u - step, v) - rippleHeight(u + step, v)) * 6,
        (rippleHeight(u, v - step) - rippleHeight(u, v + step)) * 6,
        1
      ).normalize()
      data.set(
        [n.x, n.y, n.z, 1].map((c) => Math.round((c * 0.5 + 0.5) * 255)),
        (j * side + i) * 4
      )
    }
  const map = new THREE.DataTexture(data, side, side)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  return map
}

// SPDX-License-Identifier: AGPL-3.0-only
// Bats streaming east from under the Congress Avenue bridge, in one instanced draw. They are made to be
// seen from afar; near the camera, where flat wings would look like litter, they are left out.
import * as THREE from 'three'
import { RIVER_Z } from './cityLayout'
import { PALETTE } from './cityPalette'

/** Nearer to the camera than this there are none, and from further off than that they have their full size. */
const GONE = 42
const WHOLE = 70

/** How large a bat is drawn at this distance from the camera, from 0 to 1. */
export function batShare(distance: number): number {
  const t = Math.min(1, Math.max(0, (distance - GONE) / (WHOLE - GONE)))
  return t * t * (3 - 2 * t)
}

/** One wing, from the body outwards: the front edge bends at the wrist, the back edge is scalloped. */
const WING = [
  // ahead, up, out
  [0.1, 0, 0.03],
  [0.17, 0.1, 0.2],
  [0.04, 0.2, 0.46],
  [-0.07, 0.13, 0.31],
  [-0.15, 0.1, 0.24],
  [-0.08, 0.05, 0.13],
  [-0.14, 0, 0.03],
] as const

function batShape(): THREE.BufferGeometry {
  const at: number[] = []
  const triangle = (...corners: (readonly number[])[]) => corners.forEach((c) => at.push(...c))
  for (const side of [1, -1]) {
    const wing = WING.map(([ahead, up, out]) => [ahead, up, side * out])
    // A fan from the wrist, which sees every other corner.
    for (let i = 2; i < wing.length - 1; i++) triangle(wing[1], wing[i], wing[i + 1])
    triangle(wing[1], wing[6], wing[0])
    // Half of the body, with an ear.
    triangle([0.2, 0, 0], [-0.17, 0, 0], [0.02, 0.02, side * 0.06])
    triangle([0.2, 0, 0], [0.16, 0.07, side * 0.05], [0.11, 0.01, side * 0.04])
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  return shape
}

export function buildBats(count = 130) {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(PALETTE.steel).multiplyScalar(0.35),
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.InstancedMesh(batShape(), mat, count)
  mesh.frustumCulled = false
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 0, 1)
  const at = new THREE.Vector3()
  const size = new THREE.Vector3()
  /** `t` in seconds; `eye` is where the camera stands. */
  const update = (t: number, eye: THREE.Vector3) => {
    for (let i = 0; i < count; i++) {
      const seed = i * 2.399
      const u = (t * 0.045 + i / count) % 1
      const spread = 0.8 + 5 * u
      at.set(
        2 + 34 * u + Math.sin(seed * 3 + t * 0.7) * spread * 0.5,
        0.9 + 13 * Math.pow(u, 1.4) + Math.sin(seed + t * 1.3) * spread * 0.35,
        RIVER_Z + Math.cos(seed * 1.7 + t * 0.5) * spread
      )
      const s = 0.95 * Math.min(1, u * 9, (1 - u) * 6) * batShare(at.distanceTo(eye))
      // Squeezing the raised wings makes them beat.
      size.set(s, s * Math.sin(t * 14 + seed), s)
      q.setFromAxisAngle(up, 0.35)
      mesh.setMatrixAt(i, m.compose(at, q, size))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return { mesh, update }
}

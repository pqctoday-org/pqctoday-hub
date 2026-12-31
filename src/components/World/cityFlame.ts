// SPDX-License-Identifier: AGPL-3.0-only
// The rocket's flame: a white-hot core inside a wider orange plume. Both add their light to what is behind
// them and fade away towards the tip.
import * as THREE from 'three'
import { FLAME } from './cityPalette'

const LAYERS = [
  { color: FLAME.plume, width: 1, length: 1, strength: 0.75 },
  { color: FLAME.core, width: 0.5, length: 0.62, strength: 1 },
] as const

/** Put the flame in the place of the plain cone a model brings, at the same size. */
export function buildFlame(plume: THREE.Object3D): void {
  plume.updateWorldMatrix(true, true)
  const toPlume = plume.matrixWorld.clone().invert()
  const box = new THREE.Box3()
  const plain: THREE.Mesh[] = []
  plume.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    plain.push(mesh)
    mesh.geometry.computeBoundingBox()
    box.union(
      mesh.geometry
        .boundingBox!.clone()
        .applyMatrix4(new THREE.Matrix4().multiplyMatrices(toPlume, mesh.matrixWorld))
    )
  })
  if (box.isEmpty()) return
  const size = box.getSize(new THREE.Vector3())
  const middle = box.getCenter(new THREE.Vector3())
  for (const { color, width, length, strength } of LAYERS) {
    const high = size.y * length
    const cone = new THREE.ConeGeometry((Math.max(size.x, size.z) / 2) * width, high, 20, 6, true)
    cone.rotateX(Math.PI)
    cone.translate(middle.x, box.max.y - high / 2, middle.z)
    // Added light: black adds nothing, so the flame ends where its colour does.
    const at = cone.getAttribute('position')
    const glow = new THREE.Color(color)
    const colors = new Float32Array(at.count * 3)
    for (let i = 0; i < at.count; i++) {
      const share = strength * Math.pow((at.getY(i) - (box.max.y - high)) / high, 1.3)
      glow
        .clone()
        .multiplyScalar(share)
        .toArray(colors, i * 3)
    }
    cone.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    plume.add(
      new THREE.Mesh(
        cone,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      )
    )
  }
  for (const mesh of plain) {
    if (mesh === plume) mesh.geometry = new THREE.BufferGeometry()
    else mesh.removeFromParent()
  }
}

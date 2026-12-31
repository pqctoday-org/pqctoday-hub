// SPDX-License-Identifier: AGPL-3.0-only
// Fewer, larger pieces to draw. A model comes as many small parts, one for each colour; the parts that
// share a finish become one mesh that carries its colours in its points. It looks exactly the same.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Everything about a material except its colour. Null for one that cannot share a mesh. */
function finishOf(m: THREE.Material | THREE.Material[]): string | null {
  if (!(m instanceof THREE.MeshStandardMaterial) || m.map || m.normalMap || m.vertexColors)
    return null
  return [
    m.roughness,
    m.metalness,
    m.side,
    m.transparent,
    m.opacity,
    m.flatShading,
    m.emissive.getHex(),
    m.emissiveIntensity,
    m.envMap?.uuid,
    m.envMapIntensity,
  ].join('|')
}

/**
 * Join a model's still parts in place, one mesh for each finish. Parts that move on their own are named
 * by `keep` and stay as they are, and so do hidden ones.
 */
export function mergeStillParts(
  root: THREE.Object3D,
  keep: (mesh: THREE.Mesh) => boolean = () => false
): void {
  root.updateWorldMatrix(true, true)
  const toRoot = root.matrixWorld.clone().invert()
  const byFinish = new Map<string, THREE.Mesh[]>()
  root.traverseVisible((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || mesh === root || mesh.children.length > 0 || keep(mesh)) return
    const finish = finishOf(mesh.material)
    if (finish === null || !mesh.geometry.index || !mesh.geometry.getAttribute('normal')) return
    byFinish.set(finish, [...(byFinish.get(finish) ?? []), mesh])
  })
  for (const meshes of byFinish.values()) {
    if (meshes.length < 2) continue
    const parts = meshes.map((mesh) => {
      const part = new THREE.BufferGeometry()
      const { index } = mesh.geometry
      part.setIndex([...(index?.array ?? [])])
      for (const name of ['position', 'normal'])
        part.setAttribute(name, mesh.geometry.getAttribute(name).clone())
      const place = new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld)
      part.applyMatrix4(place)
      // A mirrored part would show its inside.
      if (place.determinant() < 0) {
        const at = part.getIndex()!
        for (let i = 0; i < at.count; i += 3) {
          const first = at.getX(i)
          at.setX(i, at.getX(i + 1))
          at.setX(i + 1, first)
        }
      }
      const { r, g, b } = (mesh.material as THREE.MeshStandardMaterial).color
      const count = part.getAttribute('position').count
      const colors = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
      part.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      return part
    })
    const geometry = mergeGeometries(parts)
    if (!geometry) continue
    const material = (meshes[0].material as THREE.MeshStandardMaterial).clone()
    material.color.set('#ffffff')
    material.vertexColors = true
    const merged = new THREE.Mesh(geometry, material)
    merged.castShadow = meshes[0].castShadow
    merged.receiveShadow = meshes[0].receiveShadow
    for (const mesh of meshes) mesh.removeFromParent()
    root.add(merged)
  }
  root.updateMatrixWorld(true)
}

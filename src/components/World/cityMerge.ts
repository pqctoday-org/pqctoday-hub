// SPDX-License-Identifier: AGPL-3.0-only
// Fewer, larger pieces to draw. A model comes as many small parts, one for each colour; the parts that
// share a finish become one mesh that carries its colours, surfaces and baked light in its points. It
// looks exactly the same.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SURFACE_ATTRIBUTE } from './citySurfaces'

/** Everything about a material except its colour. Null for one that cannot share a mesh. */
function finishOf(m: THREE.Material | THREE.Material[]): string | null {
  if (!(m instanceof THREE.MeshStandardMaterial) || m.map || m.normalMap) return null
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

/** What a point carries besides its place, and what a part without it stands in with. */
const CARRIED: { name: string; plain: number[]; raw?: true }[] = [
  { name: 'uv', plain: [0, 0] },
  { name: 'color', plain: [1, 1, 1] },
  // Plain paint under an open sky.
  { name: SURFACE_ATTRIBUTE, plain: [0, 255, 0, 0], raw: true },
]

/** A copy of one of a part's attributes, written out plainly whatever way the model packed it. */
function unpacked(
  from: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined,
  count: number,
  plain: number[],
  raw = false
): THREE.BufferAttribute {
  const size = plain.length
  const values = raw ? new Uint8Array(count * size) : new Float32Array(count * size)
  for (let i = 0; i < count; i++)
    for (let k = 0; k < size; k++) values[i * size + k] = from ? from.getComponent(i, k) : plain[k]
  return new THREE.BufferAttribute(values, size)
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
    const carried = CARRIED.filter(
      ({ name }) => name === 'color' || meshes.some((mesh) => mesh.geometry.hasAttribute(name))
    )
    const parts = meshes.map((mesh) => {
      const part = new THREE.BufferGeometry()
      const { index } = mesh.geometry
      part.setIndex([...(index?.array ?? [])])
      const { count } = mesh.geometry.getAttribute('position')
      for (const name of ['position', 'normal'])
        part.setAttribute(name, unpacked(mesh.geometry.getAttribute(name), count, [0, 0, 0]))
      for (const { name, plain, raw } of carried)
        part.setAttribute(name, unpacked(mesh.geometry.getAttribute(name), count, plain, raw))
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
      const color = part.getAttribute('color')
      for (let i = 0; i < count; i++)
        color.setXYZ(i, color.getX(i) * r, color.getY(i) * g, color.getZ(i) * b)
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

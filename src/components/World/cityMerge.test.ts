// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { mergeStillParts } from './cityMerge'

const box = (color: string, x: number, roughness = 0.8) => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color, roughness })
  )
  mesh.position.x = x
  return mesh
}
const meshes = (root: THREE.Object3D) => {
  const found: THREE.Mesh[] = []
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && found.push(o as THREE.Mesh)))
  return found
}

describe('joining a model’s still parts', () => {
  it('makes one mesh for each finish and keeps every place and colour', () => {
    const root = new THREE.Group()
    root.position.set(5, 0, 0)
    root.add(box('#ff0000', 0), box('#0000ff', 4), box('#ffffff', 8, 0.1))
    const before = new THREE.Box3().setFromObject(root, true)
    mergeStillParts(root)
    const after = meshes(root)
    expect(after).toHaveLength(2)
    expect(new THREE.Box3().setFromObject(root, true)).toEqual(before)
    const joined = after.find((m) => (m.material as THREE.MeshStandardMaterial).vertexColors)!
    const color = joined.geometry.getAttribute('color')
    expect([color.getX(0), color.getY(0), color.getZ(0)]).toEqual([1, 0, 0])
    expect([color.getX(24), color.getY(24), color.getZ(24)]).toEqual([0, 0, 1])
  })

  it('leaves moving and hidden parts alone', () => {
    const root = new THREE.Group()
    const rotor = box('#111111', 0)
    const hidden = box('#222222', 1)
    hidden.visible = false
    root.add(rotor, hidden, box('#333333', 2), box('#444444', 3))
    mergeStillParts(root, (m) => m === rotor)
    expect(meshes(root)).toHaveLength(3)
    expect(rotor.parent).toBe(root)
    expect(hidden.parent).toBe(root)
  })

  it('keeps a mirrored part facing outwards', () => {
    const root = new THREE.Group()
    const mirrored = box('#ff0000', 0)
    mirrored.scale.x = -1
    root.add(mirrored, box('#00ff00', 5))
    mergeStillParts(root)
    const { geometry } = meshes(root)[0]
    const index = geometry.getIndex()!
    const at = (i: number) =>
      new THREE.Vector3().fromBufferAttribute(geometry.getAttribute('position'), index.getX(i))
    const [a, b, c] = [at(0), at(1), at(2)]
    const face = b.sub(a).cross(c.sub(a)).normalize()
    const normal = new THREE.Vector3().fromBufferAttribute(
      geometry.getAttribute('normal'),
      index.getX(0)
    )
    expect(face.dot(normal)).toBeCloseTo(1)
  })
})

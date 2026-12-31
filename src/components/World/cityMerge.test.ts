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

  it('keeps the texture places, colours and surfaces the points carry', () => {
    const root = new THREE.Group()
    const rich = box('#ff0000', 0)
    const count = rich.geometry.getAttribute('position').count
    // Packed the way the models are: half red, as whole numbers.
    const packed = new Uint16Array(count * 4).fill(65535)
    for (let i = 0; i < count; i++) packed[i * 4] = 32768
    rich.geometry.setAttribute('color', new THREE.BufferAttribute(packed, 4, true))
    const surface = new Uint8Array(count * 4)
    for (let i = 0; i < count; i++) surface.set([2, 100, 7, 9], i * 4)
    rich.geometry.setAttribute('_surface', new THREE.BufferAttribute(surface, 4))
    ;(rich.material as THREE.MeshStandardMaterial).vertexColors = true
    const uv = rich.geometry.getAttribute('uv').clone()
    const plain = box('#00ff00', 5)
    plain.geometry.deleteAttribute('uv')
    root.add(rich, plain)
    mergeStillParts(root)
    expect(meshes(root)).toHaveLength(1)
    const { geometry } = meshes(root)[0]
    const at = (name: string, i: number, n: number) =>
      Array.from({ length: n }, (_, k) => geometry.getAttribute(name).getComponent(i, k))
    expect(at('uv', 1, 2)).toEqual([uv.getX(1), uv.getY(1)])
    expect(at('uv', count + 1, 2)).toEqual([0, 0])
    expect(at('color', 0, 3)).toEqual([expect.closeTo(0.5, 3), 0, 0])
    expect(at('color', count, 3)).toEqual([0, 1, 0])
    expect(at('_surface', 0, 4)).toEqual([2, 100, 7, 9])
    // A part that carries no surface is plain paint under an open sky.
    expect(at('_surface', count, 4)).toEqual([0, 255, 0, 0])
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { createGhosts } from './cityGhosts'

describe('a town building in front of the open place', () => {
  it('goes completely, without an outline left behind, and comes back', () => {
    const scene = new THREE.Scene()
    const inst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(),
      new THREE.MeshStandardMaterial(),
      1
    )
    inst.setMatrixAt(0, new THREE.Matrix4().makeTranslation(3, 0, 0))
    scene.add(inst)
    const ghosts = createGhosts({ scene, instant: false, dress: () => {}, onPlace: () => {} })
    ghosts.addTown('town', [inst], 0)

    ghosts.set(new Set(['town']))
    ghosts.step(0.1)
    const copy = scene.children.find((o) => o instanceof THREE.Group)!
    expect(copy.visible).toBe(true)
    expect(ghosts.opacityOf('town')).toBeLessThan(1)
    ghosts.step(1)
    expect(ghosts.opacityOf('town')).toBe(0)
    expect(copy.visible).toBe(false)

    ghosts.set(new Set())
    ghosts.step(1)
    expect(scene.children).toEqual([inst])
    const at = new THREE.Matrix4()
    inst.getMatrixAt(0, at)
    expect(at.elements[12]).toBe(3)
  })
})

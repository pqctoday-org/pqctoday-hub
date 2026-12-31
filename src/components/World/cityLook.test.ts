// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createSoftShadows, softShadowAt } from './cityLook'

describe('soft shadows', () => {
  it('are dark in the middle and gone at the edge of their square', () => {
    expect(softShadowAt(0, 0, 0.35, 3)).toBe(1)
    for (const [x, y] of [
      [1, 0],
      [0, -1],
      [1, 1],
    ])
      expect(softShadowAt(x, y, 0.35, 3)).toBe(0)
    expect(softShadowAt(0.7, 0, 0.35, 3)).toBeGreaterThan(softShadowAt(0.9, 0, 0.35, 3))
  })

  it('stay hidden until they are laid on the ground', () => {
    const shadows = createSoftShadows(2, { core: 0.35, corner: 3, strength: 0.5 })
    const m = new THREE.Matrix4()
    shadows.set(1, 4, 0.1, -6, 3, 2)
    shadows.mesh.getMatrixAt(0, m)
    expect(new THREE.Vector3().setFromMatrixScale(m).length()).toBe(0)
    shadows.mesh.getMatrixAt(1, m)
    expect(new THREE.Vector3().setFromMatrixPosition(m).toArray()).toEqual([
      4,
      expect.closeTo(0.1),
      -6,
    ])
    expect(new THREE.Vector3().setFromMatrixScale(m).toArray()).toEqual([3, 1, 2])
  })
})

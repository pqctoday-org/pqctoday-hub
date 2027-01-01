// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { batShare, buildBats } from './cityBats'

/** The size of the largest bat as the camera at `eye` sees them. */
function largest(eye: THREE.Vector3): number {
  const { mesh, update } = buildBats()
  update(1, eye)
  const m = new THREE.Matrix4()
  return Math.max(
    ...Array.from({ length: mesh.count }, (_, i) => {
      mesh.getMatrixAt(i, m)
      return new THREE.Vector3().setFromMatrixScale(m).x
    })
  )
}

describe('the bats at the bridge', () => {
  it('are there from afar and gone when the camera is among them', () => {
    expect(largest(new THREE.Vector3(4, 230, 260))).toBeGreaterThan(0.9)
    expect(largest(new THREE.Vector3(18, 20, 24))).toBe(0)
  })

  it('come and go little by little', () => {
    expect(batShare(40)).toBe(0)
    expect(batShare(56)).toBeCloseTo(0.5)
    expect(batShare(80)).toBe(1)
  })
})

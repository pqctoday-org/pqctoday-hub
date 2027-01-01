// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  createSky,
  createSoftShadows,
  groundFootprint,
  rippleHeight,
  softShadowAt,
} from './cityLook'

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

describe('ground footprint', () => {
  it('measures what stands on the ground, not what reaches out above it', () => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 2))
    base.position.set(3, 0.5, -1)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(10, 1, 10))
    roof.position.y = 5
    const model = new THREE.Group().add(base, roof)
    expect(groundFootprint(model, 0.6)).toEqual({ x: 3, z: -1, w: 4, d: 2 })
    expect(groundFootprint(new THREE.Group(), 0.6)).toBeNull()
  })
})

describe('sky and water', () => {
  it('goes from below the horizon to the zenith, with the horizon colour at eye level', () => {
    const sky = createSky('#dde9ee', '#8db8d6', '#c9d0d3')
    const { data, width, height } = sky.image as { data: Uint8Array; width: number; height: number }
    expect(width).toBe(height * 2)
    const row = (j: number) => [...data.slice(j * width * 4, j * width * 4 + 3)]
    const near = (got: number[], want: number[]) =>
      got.forEach((v, i) => expect(Math.abs(v - want[i])).toBeLessThan(4))
    near(row(0), [0xc9, 0xd0, 0xd3])
    near(row(height / 2), [0xdd, 0xe9, 0xee])
    near(row(height - 1), [0x8d, 0xb8, 0xd6])
  })

  it('repeats its ripples without a seam', () => {
    for (const v of [0, 0.3, 0.77]) {
      expect(rippleHeight(0, v)).toBeCloseTo(rippleHeight(1, v), 6)
      expect(rippleHeight(v, 0)).toBeCloseTo(rippleHeight(v, 1), 6)
    }
  })
})

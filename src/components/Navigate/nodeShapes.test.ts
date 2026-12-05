// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  OVERVIEW_SHAPE_SCALE,
  SHAPE_SCALE_FAR_DISTANCE,
  SHAPE_SCALE_NEAR_DISTANCE,
  shapeScaleForDistance,
  writeNodeLayerMatrices,
} from './nodeShapes'

describe('shapeScaleForDistance', () => {
  it('keeps the zoomed-in size from the near distance in', () => {
    expect(shapeScaleForDistance(5)).toBe(1)
    expect(shapeScaleForDistance(SHAPE_SCALE_NEAR_DISTANCE)).toBe(1)
  })

  it('draws shapes bigger in the overview', () => {
    expect(shapeScaleForDistance(SHAPE_SCALE_FAR_DISTANCE)).toBe(OVERVIEW_SHAPE_SCALE)
    expect(shapeScaleForDistance(90)).toBe(OVERVIEW_SHAPE_SCALE)
  })

  it('grows steadily in between, with no jump', () => {
    let previous = shapeScaleForDistance(SHAPE_SCALE_NEAR_DISTANCE)
    for (let d = SHAPE_SCALE_NEAR_DISTANCE + 1; d <= SHAPE_SCALE_FAR_DISTANCE; d++) {
      const s = shapeScaleForDistance(d)
      expect(s).toBeGreaterThanOrEqual(previous)
      expect(s - previous).toBeLessThan(0.1)
      previous = s
    }
  })
})

describe('writeNodeLayerMatrices', () => {
  it('multiplies the radius by the scale and keeps hidden instances at zero', () => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 2)
    mesh.userData.positions = [new THREE.Vector3(1, 2, 3), new THREE.Vector3()]
    mesh.userData.hidden = [false, true]
    mesh.userData.radius = 0.4
    writeNodeLayerMatrices(mesh, new THREE.Quaternion(), 2)
    const m = new THREE.Matrix4()
    const pos = new THREE.Vector3()
    const scale = new THREE.Vector3()
    mesh.getMatrixAt(0, m)
    m.decompose(pos, new THREE.Quaternion(), scale)
    expect(pos.toArray()).toEqual([1, 2, 3])
    expect(scale.x).toBeCloseTo(0.8)
    // decompose() reports a zero-scale matrix as scale 1, so read the basis columns directly.
    mesh.getMatrixAt(1, m)
    expect(m.elements.slice(0, 11).every((v) => v === 0)).toBe(true)
  })
})

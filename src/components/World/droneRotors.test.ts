// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

interface GltfNode {
  name?: string
  mesh?: number
  translation?: [number, number, number]
}

function readDroneGlbJson(): { nodes?: GltfNode[] } {
  const buf = readFileSync('public/models/world/city/drone.glb')
  // GLB header: 12 bytes (magic, version, length), then JSON chunk: 4-byte len + 4-byte type
  const jsonLen = buf.readUInt32LE(12)
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as { nodes?: GltfNode[] }
}

describe('drone.glb rotor rig', () => {
  it('exports the body and four hub-pivoted rotor meshes for Y-axis spin', () => {
    const gltf = readDroneGlbJson()
    const nodes = gltf.nodes ?? []
    const byName = new Map(nodes.map((n) => [n.name, n]))

    expect(byName.get('drone-body')?.mesh).toBeTypeOf('number')

    for (const rotor of ['rotor-1', 'rotor-2', 'rotor-3', 'rotor-4']) {
      const node = byName.get(rotor)
      expect(node?.mesh, `${rotor} must be a separate mesh node`).toBeTypeOf('number')
      const [x = 0, y = 0, z = 0] = node?.translation ?? []
      expect(Math.hypot(x, z), `${rotor} must be pivoted at its corner hub`).toBeGreaterThan(0.2)
      expect(y, `${rotor} must sit above the drone motor plane`).toBeGreaterThan(0.2)
    }
  })
})

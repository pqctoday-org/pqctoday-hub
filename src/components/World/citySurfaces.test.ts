// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { SURFACES, SURFACE_ATTRIBUTE, addSurfaces, createSurfaces } from './citySurfaces'

const DIR = join(process.cwd(), 'public/models/world/city')

describe('the City’s surfaces', () => {
  it('fit into the standard shader of the installed three.js', () => {
    const { vertexShader, fragmentShader } = THREE.ShaderLib.physical
    const shader = { vertexShader, fragmentShader }
    addSurfaces(shader)
    expect(shader.vertexShader).toContain(`attribute vec4 ${SURFACE_ATTRIBUTE}`)
    expect(shader.fragmentShader).toContain('diffuseColor.rgb *= cityTint')
    expect(shader.fragmentShader).toContain('reflectedLight.indirectDiffuse *= cityBounce')
  })

  it('have one square each in the sheet', () => {
    const file = readFileSync(join(DIR, 'surfaces.webp'))
    expect(file.toString('latin1', 12, 16)).toBe('VP8 ')
    const [wide, high] = [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff]
    expect(high).toBe(wide * SURFACES.length)
  })

  it('are named, with their light, by every point of every model', () => {
    for (const name of readdirSync(DIR).filter((f) => f.endsWith('.glb'))) {
      const file = readFileSync(join(DIR, name))
      const { meshes } = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12))) as {
        meshes: { primitives: { attributes: Record<string, number> }[] }[]
      }
      for (const { primitives } of meshes)
        for (const { attributes } of primitives)
          // The loader gives a model's own attributes in small letters.
          expect(Object.keys(attributes), name).toContain(SURFACE_ATTRIBUTE.toUpperCase())
    }
  })

  it('share one program between pieces of the same sort, and change with the detail', () => {
    const surfaces = createSurfaces('surfaces.webp')
    const [a, b, ground] = [0, 1, 2].map(() => new THREE.MeshStandardMaterial())
    surfaces.dress(a, { surface: 'brick' })
    surfaces.dress(b, { surface: 'stucco' })
    surfaces.dress(ground, { surface: 'asphalt', ground: true })
    expect(a.customProgramCacheKey()).toBe(b.customProgramCacheKey())
    expect(a.customProgramCacheKey()).not.toBe(ground.customProgramCacheKey())
    const before = [a.customProgramCacheKey(), a.version] as const
    // Leaving out the relief is a switch in the same program; plain colours need another one.
    surfaces.setDetail('light')
    expect([a.customProgramCacheKey(), a.version]).toEqual(before)
    surfaces.setDetail('flat')
    expect(a.customProgramCacheKey()).not.toBe(before[0])
    expect(a.version).toBeGreaterThan(before[1])
    surfaces.dispose()
  })
})

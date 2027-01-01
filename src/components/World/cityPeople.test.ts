// SPDX-License-Identifier: AGPL-3.0-only
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { cityFurniture } from './cityFurniture'
import { KERB, ROAD, cityPieces, cityStreets } from './cityLayout'
import { cityPeople, onePerson, stepAt, type Person } from './cityPeople'
import { cityScenery } from './cityScenery'

const people = cityPeople()
const walkers = people.filter((p) => p.round)
/** Where each walker comes by, all the way round. */
const placesOf = (p: Person) =>
  p.round ? Array.from({ length: 80 }, (_, i) => stepAt(p, p.round!, i * 0.7)) : [p]

describe('the people of the City', () => {
  it('are many, and the same on every visit', () => {
    expect(walkers.length).toBeGreaterThan(80)
    expect(people.filter((p) => p.posture === 'stand').length).toBeGreaterThan(80)
    expect(people.filter((p) => p.posture === 'sit').length).toBeGreaterThan(25)
    expect(cityPeople()).toEqual(people)
  })

  it('do not all look alike', () => {
    for (const part of ['skin', 'hair', 'top', 'legs', 'build'] as const)
      expect(new Set(people.map((p) => p[part])).size, part).toBeGreaterThan(
        part === 'build' ? 1 : 5
      )
  })

  it('keep off the roads', () => {
    const onRoad: string[] = []
    for (const p of people)
      for (const { x, z } of placesOf(p))
        for (const s of cityStreets()) {
          const inX =
            x > Math.min(s.x1, s.x2) - ROAD / 2 - 0.05 && x < Math.max(s.x1, s.x2) + ROAD / 2 + 0.05
          const inZ =
            z > Math.min(s.z1, s.z2) - ROAD / 2 - 0.05 && z < Math.max(s.z1, s.z2) + ROAD / 2 + 0.05
          if (inX && inZ) onRoad.push(`${p.posture} ${x},${z}`)
        }
    expect(onRoad).toEqual([])
  })

  it('do not walk through what stands on the pavement', () => {
    const standing = [...cityPieces(), ...cityFurniture(), ...cityScenery()].filter((q) =>
      /^(tree|lamp|traffic-light|bollard|litter-bin|planter|cafe-table|picnic-table|post-box)/.test(
        q.model
      )
    )
    // One assertion for all: millions of single ones take half a minute on a slow machine.
    const hits: string[] = []
    for (const p of people.filter((q) => q.posture !== 'sit'))
      for (const { x, z } of placesOf(p))
        for (const q of standing)
          if (!(Math.hypot(q.x - x, q.z - z) > 0.33))
            hits.push(`${p.posture} ${x},${z} by ${q.model}`)
    expect(standing.length).toBeGreaterThan(0)
    expect(hits).toEqual([])
  })

  it('leave the robots and the rovers their way', () => {
    const machines = cityPieces().filter((q) => /^(robot|delivery-rover)$/.test(q.model))
    expect(machines.length).toBe(6)
    for (const p of people.filter((q) => q.y === KERB))
      for (const { x, z } of placesOf(p))
        for (const m of machines)
          expect(
            Math.abs(z - m.z) > 0.6 || Math.abs(x - m.x) > m.reach!.x + 0.5,
            `${x},${z} by ${m.model}`
          ).toBe(true)
  })
})

describe('stepAt', () => {
  it('walks on smoothly, facing the way it goes, and keeps to its round', () => {
    for (const p of walkers) {
      const { halfX, halfZ, speed } = p.round!
      for (let t = 0; t < 30; t += 0.05) {
        const a = stepAt(p, p.round!, t)
        const b = stepAt(p, p.round!, t + 0.01)
        const [dx, dz] = [b.x - a.x, b.z - a.z]
        expect(Math.hypot(dx, dz)).toBeLessThan(speed * 0.0101)
        expect(Math.abs(a.x - p.x)).toBeLessThan(halfX + 1e-6)
        expect(Math.abs(a.z - p.z)).toBeLessThan(halfZ + 1e-6)
        // The tightest corners turn a walker round in a tenth of a second or so.
        const ahead = (dx * Math.cos(a.turn) - dz * Math.sin(a.turn)) / Math.hypot(dx, dz)
        expect(ahead).toBeGreaterThan(0.9)
      }
    }
  })
})

describe('onePerson', () => {
  it('knows which part is skin, sleeve, trousers and shoe', () => {
    const root = new THREE.Group()
    const part = (name: string, own: boolean) => {
      const shape = new THREE.BoxGeometry()
      const n = shape.getAttribute('position').count
      shape.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * n).fill(0.5), 3))
      const kind = new Uint8Array(4 * n)
      for (let i = 0; i < n; i++) kind[4 * i + 2] = own ? 255 : 0
      shape.setAttribute('_surface', new THREE.BufferAttribute(kind, 4))
      const mesh = new THREE.Mesh(shape)
      mesh.name = name
      mesh.position.y = 2
      root.add(mesh)
      return n
    }
    const n = part('head', false)
    for (const [name, own] of [
      ['arm-a', false],
      ['arm-b', true],
      ['leg-a', false],
      ['leg-b', true],
    ] as const)
      part(name, own)
    const shape = onePerson(root)
    const worn = [0, 1, 2, 3, 4].map((i) => shape.getAttribute('worn').getX(i * n))
    expect(worn).toEqual([1, 3, 1, 4, 0])
    const swing = [0, 1, 2, 3, 4].map((i) => Math.sign(shape.getAttribute('limb').getX(i * n)))
    expect(swing).toEqual([0, -1, 1, 1, -1])
    expect(shape.getAttribute('limb').getZ(n)).toBe(2)
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as THREE from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { beforeAll, describe, expect, it } from 'vitest'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  LOWEST_EYE,
  PLACE_ANGLES,
  chooseAngle,
  cornersOf,
  directionOf,
  facingPoints,
  fitBest,
  fitInto,
  hiddenFrom,
  keepOverLand,
  lineMeets,
  pileOf,
  type Solid,
} from './cityFraming'
import { KERB, KIT_SCALE, cityPieces } from './cityLayout'

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const box = (x: number, z: number, w: number, h: number) =>
  new THREE.Box3(v(x - w / 2, 0, z - w / 2), v(x + w / 2, h, z + w / 2))
const lens = { fov: 40, width: 1200, height: 800 }

describe('chooseAngle', () => {
  it('looks from the south when nothing is in the way', () => {
    expect(chooseAngle(() => 0)).toEqual({ turn: 0, rise: 38 })
  })

  it('turns only as far as it has to, and only for a real gain', () => {
    expect(chooseAngle(({ turn }) => (Math.abs(turn) < 40 ? 0.6 : 0)).turn).toBe(40)
    expect(chooseAngle(({ turn }) => (turn === 0 ? 0.02 : 0)).turn).toBe(0)
  })

  it('takes the angle that hides least when every one hides something', () => {
    expect(chooseAngle(({ turn, rise }) => (turn === -60 && rise === 38 ? 0.3 : 0.9)).turn).toBe(
      -60
    )
  })
})

describe('what stands in the way', () => {
  it('meets a box between two points, not one beside or beyond them', () => {
    expect(lineMeets(box(0, 0, 4, 4), v(0, 2, 20), v(0, 2, -20))).toBe(true)
    expect(lineMeets(box(9, 0, 4, 4), v(0, 2, 20), v(0, 2, -20))).toBe(false)
    expect(lineMeets(box(0, 40, 4, 4), v(0, 2, 20), v(0, 2, -20))).toBe(false)
  })

  it('finds a tower in front of a low house, and names it', () => {
    const eye = v(0, 40, 60)
    const points = facingPoints([box(0, 0, 10, 6)], eye)
    expect(hiddenFrom(points, eye, []).share).toBe(0)
    const tower: Solid = { id: 'tower', boxes: [box(0, 16, 12, 30)] }
    const { share, by } = hiddenFrom(points, eye, [tower])
    expect(share).toBeGreaterThan(0.9)
    expect(by.get('tower')).toBeCloseTo(share)
  })
})

describe('fitting a place on the screen', () => {
  const points = cornersOf(box(0, 0, 12, 14))
  const centre = v(0, 7, 0)
  const rect = { x: 380, y: 100, w: 360, h: 500 }

  it('puts it in the middle of the free part, and inside it', () => {
    const direction = directionOf({ turn: 20, rise: 38 })
    const { distance, at } = fitInto(points, centre, direction, lens, rect)
    const camera = new THREE.PerspectiveCamera(lens.fov, lens.width / lens.height, 1, 1000)
    camera.position.copy(centre).addScaledVector(direction, distance)
    camera.lookAt(centre)
    camera.setViewOffset(
      lens.width,
      lens.height,
      lens.width / 2 - at.x,
      lens.height / 2 - at.y,
      lens.width,
      lens.height
    )
    camera.updateMatrixWorld()
    const seen = new THREE.Box2().setFromPoints(
      points.map((p) => {
        const q = p.clone().project(camera)
        return new THREE.Vector2(((q.x + 1) / 2) * lens.width, ((1 - q.y) / 2) * lens.height)
      })
    )
    expect(seen.min.x).toBeGreaterThanOrEqual(rect.x - 1)
    expect(seen.max.x).toBeLessThanOrEqual(rect.x + rect.w + 1)
    expect(seen.min.y).toBeGreaterThanOrEqual(rect.y - 1)
    expect(seen.max.y).toBeLessThanOrEqual(rect.y + rect.h + 1)
    expect((seen.min.x + seen.max.x) / 2).toBeCloseTo(rect.x + rect.w / 2, 0)
  })

  it('takes the free part that shows it largest', () => {
    const narrow = { x: 0, y: 0, w: 60, h: 700 }
    const direction = directionOf({ turn: 0, rise: 38 })
    expect(fitBest(points, centre, direction, lens, [narrow, rect]).rect).toBe(rect)
  })
})

describe('a City that is moved about', () => {
  const land = { minX: -90, maxX: 90, minZ: -90, maxZ: 100 }

  it('stays under the camera, however far it is pushed', () => {
    const target = v(400, 9, -700)
    const eye = v(400, 13, -676)
    keepOverLand(target, eye, land, 50)
    expect(target.x).toBeLessThan(110)
    expect(target.z).toBeGreaterThan(-110)
    expect(target.y).toBe(0)
    // The camera goes along, so the City is seen from the same side.
    expect(eye.clone().sub(target).toArray()).toEqual([0, 4, 24])
  })

  it('never lets the camera under the surface', () => {
    const target = v(0, 0, 0)
    const eye = v(0, -40, 60)
    keepOverLand(target, eye, land, 0)
    expect(eye.y).toBe(LOWEST_EYE)
  })

  it('leaves a camera over the land where it is', () => {
    const target = v(10, 6, 20)
    const eye = v(10, 30, 60)
    keepOverLand(target, eye, land, 0)
    expect([target.toArray(), eye.toArray()]).toEqual([
      [10, 6, 20],
      [10, 30, 60],
    ])
  })
})

describe('every place in the City', () => {
  const solids: Solid[] = []

  beforeAll(async () => {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const models = new Map<string, Promise<THREE.Object3D>>()
    const model = (name: string) => {
      const file = readFileSync(join(process.cwd(), `public/models/world/city/${name}.glb`))
      const bytes = new ArrayBuffer(file.byteLength)
      new Uint8Array(bytes).set(file)
      const loading =
        models.get(name) ??
        loader.parseAsync(bytes, '').then((gltf) => gltf.scene as THREE.Object3D)
      models.set(name, loading)
      return loading
    }
    /** The model on its plot, as wide as the City draws it. */
    const standing = (src: THREE.Object3D, x: number, z: number, width?: number, tall = 1) => {
      const outline = new THREE.Box3().setFromObject(src, true)
      const size = outline.getSize(v(0, 0, 0))
      const c = outline.getCenter(v(0, 0, 0))
      const s = width ? width / Math.max(size.x, size.z) : KIT_SCALE
      return new THREE.Matrix4()
        .makeTranslation(x, KERB, z)
        .multiply(new THREE.Matrix4().makeScale(s, s * tall, s))
        .multiply(new THREE.Matrix4().makeTranslation(-c.x, -outline.min.y, -c.z))
    }
    for (const b of ALL_BUILDINGS) {
      const boxes: THREE.Box3[] = []
      const n = b.models.length
      for (const [i, name] of b.models.entries()) {
        const src = await model(name)
        const at = standing(src, b.x + (i - (n - 1) / 2) * (b.size / n), b.z, b.size / n)
        boxes.push(...pileOf(src).map((p) => p.applyMatrix4(at)))
      }
      solids.push({ id: b.id, boxes })
    }
    for (const [i, p] of cityPieces().entries()) {
      if (!/^(tower|office|flats|shops|rowhomes|warehouse)/.test(p.model)) continue
      const src = await model(p.model)
      const at = standing(src, p.x, p.z, p.width, p.tall)
      solids.push({ id: `${p.model}:${i}`, boxes: pileOf(src).map((q) => q.applyMatrix4(at)) })
    }
  }, 60_000)

  it.each(ALL_BUILDINGS.map((b) => b.id))(
    '%s is in clear view from the south and from another side',
    (id) => {
      const { boxes } = solids.find((s) => s.id === id)!
      const others = solids.filter((s) => s.id !== id)
      const target = boxes.reduce((all, b) => all.union(b), new THREE.Box3()).getCenter(v(0, 0, 0))
      const hidden = PLACE_ANGLES.map((angle) => {
        const eye = target.clone().addScaledVector(directionOf(angle), 80)
        return { angle, share: hiddenFrom(facingPoints(boxes, eye), eye, others).share }
      })
      const clear = new Set(hidden.filter((h) => h.share <= 0.12).map((h) => h.angle.turn))
      const found = hidden.map((h) => `${h.angle.turn}/${h.angle.rise}: ${h.share.toFixed(2)}`)
      // The camera comes from the south unless something is in the way there.
      expect([...clear], found.join(', ')).toContain(0)
      expect(clear.size, found.join(', ')).toBeGreaterThanOrEqual(2)
    }
  )
})

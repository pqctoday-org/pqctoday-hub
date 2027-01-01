// SPDX-License-Identifier: AGPL-3.0-only
// The people of the City: walking the pavements and the river paths, standing about in twos and threes,
// sitting in the parks, waiting for a bus or a plane, at work on the quay and the apron, and playing
// football. Everyone of one build and posture is one draw; the walkers' limbs swing on the graphics chip.
import * as THREE from 'three'
import { KERB, KIT_SCALE, cityPieces, type Piece } from './cityLayout'
import { cityFurniture } from './cityFurniture'
import { createSoftShadows } from './cityLook'
import { PEOPLE } from './cityPalette'
import { STANDING, WALKS } from './cityPeople.data'
import { PITCH_AT, cityScenery } from './cityScenery'

export type Posture = 'walk' | 'stand' | 'sit'

/** A round someone walks: a rectangle with rounded corners, as thin as the pavement leaves room for. */
export interface Round {
  halfX: number
  halfZ: number
  start: number
  way: number
  /** City units a second. */
  speed: number
}

export interface Person {
  posture: Posture
  x: number
  y: number
  z: number
  turn: number
  build: 'a' | 'b'
  skin: string
  hair: string
  top: string
  legs: string
  round?: Round
}

/** Hip to sole, and how far a leg swings at most, for someone 1.2 high. */
const LEG = 0.62
const STRIDE = 0.44
/** Ground covered between one footfall and the next. */
const STEP = 2 * LEG * Math.sin(STRIDE)

/** Steady numbers from 0 to 1 for a place, the same on every visit. */
function chances(x: number, z: number): (n: number) => number {
  return (n) => {
    const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453
    return v - Math.floor(v)
  }
}
const pick = <T>(list: readonly T[], c: number): T => list[Math.floor(c * list.length)]

type Place = Pick<Person, 'posture' | 'x' | 'y' | 'z' | 'turn' | 'round'>
function dressed(at: Place, wear: Partial<Person> = {}): Person {
  const chance = chances(at.x, at.z)
  return {
    ...at,
    build: chance(1) < 0.5 ? 'a' : 'b',
    skin: pick(PEOPLE.skin, chance(2)),
    hair: pick(PEOPLE.hair, chance(3)),
    top: pick(PEOPLE.tops, chance(4)),
    legs: pick(PEOPLE.legs, chance(5)),
    ...wear,
  }
}

/** Seats on each model: across, along, and the way someone sitting there looks, in the model's own frame. */
const SEATS: Record<string, readonly (readonly [x: number, z: number, turn: number])[]> = {
  bench: [
    [-0.36, 0.02, -Math.PI / 2],
    [0.34, 0.02, -Math.PI / 2],
  ],
  'bus-shelter': [
    [-0.6, -0.21, -Math.PI / 2],
    [0.5, -0.21, -Math.PI / 2],
  ],
  'cafe-table': [
    [0.58, 0, Math.PI],
    [-0.58, 0, 0],
  ],
  'picnic-table': [
    [-0.4, 0.55, Math.PI / 2],
    [0.35, 0.55, Math.PI / 2],
    [0, -0.55, -Math.PI / 2],
  ],
}

function seated(pieces: readonly Piece[]): Person[] {
  return pieces.flatMap((p) => {
    const seats = Object.hasOwn(SEATS, p.model) ? SEATS[p.model] : []
    const [c, s] = [Math.cos(p.turn), Math.sin(p.turn)]
    return seats.flatMap(([dx, dz, turn]) => {
      const at = {
        posture: 'sit' as const,
        x: p.x + dx * c + dz * s,
        z: p.z - dx * s + dz * c,
        y: p.y ?? KERB,
        turn: p.turn + turn,
      }
      return chances(at.x, at.z)(9) < 0.5 ? [dressed(at)] : []
    })
  })
}

/** Two sides of seven, a referee, and a keeper in each goal. */
function footballers(): Person[] {
  const { x, z, w, d } = PITCH_AT
  const y = 0.05
  const spots = [
    [-0.62, -0.5],
    [-0.6, 0.45],
    [-0.32, 0.02],
    [-0.15, -0.62],
    [-0.12, 0.6],
    [0.14, -0.2],
    [0.3, 0.34],
  ]
  const run = (px: number, pz: number, top: string, legs: string, n: number) => {
    const chance = chances(px, pz)
    const round = {
      halfX: 1 + 1.2 * chance(6),
      halfZ: 0.6 + 0.9 * chance(7),
      start: chance(8),
      way: n % 2 ? 1 : -1,
      speed: 1.5 + 0.8 * chance(9),
    }
    return dressed({ posture: 'walk', x: px, z: pz, y, turn: 0, round }, { top, legs })
  }
  return [
    ...[1, -1].flatMap((side, t) =>
      spots.map(([u, v], n) =>
        run(x + side * u * (w - 1.5), z + side * v * (d - 1.5), PEOPLE.teams[t], PEOPLE.shorts, n)
      )
    ),
    run(x + 1.5, z + 1.8, PEOPLE.referee, PEOPLE.referee, 1),
    ...[1, -1].map((side) =>
      dressed(
        { posture: 'stand', x: x + side * (w - 0.8), z: z + 0.3, y, turn: side > 0 ? Math.PI : 0 },
        { top: PEOPLE.keeper }
      )
    ),
  ]
}

/** Everyone in the City, the same people in the same places on every visit. */
export function cityPeople(): Person[] {
  return [
    ...WALKS.map(([x, z, y, halfX, halfZ, start, way]) => {
      const speed = 0.72 + 0.3 * chances(x, start)(6)
      const round = { halfX, halfZ, start, way, speed }
      return { ...dressed({ posture: 'walk', x, z, y, turn: 0 }), ...lookOf(x, z, start), round }
    }),
    ...STANDING.map(([x, z, y, turn, work]) => {
      const crew = work === 'crew'
      return dressed(
        { posture: 'stand', x, z, y, turn },
        crew ? { top: pick(PEOPLE.crew, chances(x, z)(4)), legs: PEOPLE.crewLegs } : {}
      )
    }),
    ...seated([...cityFurniture(), ...cityScenery(), ...cityPieces()]),
    ...footballers(),
  ]
}
/** Several people share one round, so what they wear goes by where on it they start as well. */
function lookOf(x: number, z: number, start: number): Partial<Person> {
  const { build, skin, hair, top, legs } = dressed({
    posture: 'walk',
    x: x + 31 * start,
    z,
    y: 0,
    turn: 0,
  })
  return { build, skin, hair, top, legs }
}

export interface Step {
  x: number
  z: number
  turn: number
  /** Angle of the forward leg, radians. */
  swing: number
  /** How much lower the body is than when standing straight, so that the feet stay on the ground. */
  drop: number
}

/** Where someone on a round is after `t` seconds, and how they stand. */
export function stepAt(p: Pick<Person, 'x' | 'z'>, round: Round, t: number): Step {
  const { halfX, halfZ, start, way, speed } = round
  const r = Math.min(halfX, halfZ, 0.7)
  const [a, b] = [halfX - r, halfZ - r]
  const quarter = (Math.PI / 2) * r
  const all = 4 * (a + b) + 4 * quarter
  const gone = start * all + way * speed * t
  let d = ((gone % all) + all) % all
  let x = 0
  let z = 0
  let turn = 0
  // Four sides, each followed by a corner; the first side runs along +x on the south.
  for (const [side, cx, cz, heading] of [
    [2 * a, a, b, 0],
    [2 * b, a, -b, Math.PI / 2],
    [2 * a, -a, -b, Math.PI],
    [2 * b, -a, b, -Math.PI / 2],
  ]) {
    const [hx, hz] = [Math.cos(heading), -Math.sin(heading)]
    if (d <= side) {
      // Out from the corner's centre by the radius, and back along the side by what is left of it.
      x = cx - hz * r - hx * (side - d)
      z = cz + hx * r - hz * (side - d)
      turn = heading
      break
    }
    d -= side
    if (d <= quarter) {
      turn = heading + d / Math.max(r, 1e-6)
      x = cx + Math.sin(turn) * r
      z = cz + Math.cos(turn) * r
      break
    }
    d -= quarter
  }
  const phase = (((gone / STEP) % 2) + 2) % 2
  const sine = Math.sin(STRIDE) * (phase < 1 ? 2 * phase - 1 : 3 - 2 * phase)
  return {
    x: p.x + x,
    z: p.z + z,
    turn: way > 0 ? turn : turn + Math.PI,
    swing: Math.asin(sine),
    drop: LEG * (1 - Math.sqrt(1 - sine * sine)),
  }
}

/** What a part of the model is: its own colour, or one the person brings. */
const WORN: Record<string, number> = { head: 1, hair: 2, top: 3, 'arm-a': 3, 'arm-b': 3 }
const LEGS = 4
const LIMB: Record<string, number> = { 'leg-a': 1, 'leg-b': -1, 'arm-a': -0.75, 'arm-b': 0.75 }
/** Marks a part that keeps its own colour, in the model's surface attribute. */
const OWN_COLOUR = 0.5

/** One shape out of a person's parts, each point knowing what it is and how it swings. */
export function onePerson(root: THREE.Object3D): THREE.BufferGeometry {
  root.updateWorldMatrix(true, true)
  const out = {
    position: [] as number[],
    normal: [] as number[],
    color: [] as number[],
    worn: [] as number[],
    limb: [] as number[],
  }
  const index: number[] = []
  const at = new THREE.Vector3()
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const name = [mesh.name, mesh.parent?.name ?? ''].find((n) => n in WORN || /^leg/.test(n)) ?? ''
    const { geometry } = mesh
    const [position, normal, color, surface] = ['position', 'normal', 'color', '_surface'].map(
      (key) => geometry.getAttribute(key)
    )
    const hinge = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld)
    const turned = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)
    const first = out.position.length / 3
    for (let i = 0; i < position.count; i++) {
      out.position.push(...at.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld))
      out.normal.push(...at.fromBufferAttribute(normal, i).applyMatrix3(turned).normalize())
      const own = surface !== undefined && surface.getZ(i) > OWN_COLOUR
      out.color.push(color.getX(i), color.getY(i), color.getZ(i))
      // A hand at the end of a sleeve is the same skin as the face.
      const worn = /^leg/.test(name) ? LEGS : (WORN[name] ?? 0)
      const hand = own && name.startsWith('arm')
      if (hand) out.color.splice(-3, 3, 1, 1, 1)
      out.worn.push(hand ? 1 : own ? 0 : worn)
      out.limb.push(LIMB[name] ?? 0, hinge.x, hinge.y)
    }
    const points = geometry.getIndex()
    const count = points?.count ?? position.count
    for (let i = 0; i < count; i++) index.push(first + (points ? points.getX(i) : i))
  })
  const shape = new THREE.BufferGeometry()
  const add = (name: string, values: number[], size: number) =>
    shape.setAttribute(name, new THREE.Float32BufferAttribute(values, size))
  add('position', out.position, 3)
  add('normal', out.normal, 3)
  add('color', out.color, 3)
  add('worn', out.worn, 1)
  add('limb', out.limb, 3)
  shape.setIndex(index)
  return shape
}

const VERTEX_HEAD = /* glsl */ `
  attribute float worn;
  attribute vec3 limb;
  attribute vec3 ownSkin;
  attribute vec3 ownHair;
  attribute vec3 ownTop;
  attribute vec3 ownLegs;
  attribute float ownSwing;
  varying vec3 vWorn;
  vec2 swung(vec2 v) {
    float a = limb.x * ownSwing;
    return vec2(cos(a) * v.x - sin(a) * v.y, sin(a) * v.x + cos(a) * v.y);
  }
`
const VERTEX_WORN = /* glsl */ `
  vWorn = worn < 0.5 ? vec3(1.0) : worn < 1.5 ? ownSkin : worn < 2.5 ? ownHair : worn < 3.5 ? ownTop : ownLegs;
`

export interface CityPeople {
  /** Move the walkers to where they are after `seconds`. */
  step: (seconds: number) => void
  /** Leave everyone out, for a slow computer. */
  setShown: (shown: boolean) => void
  dispose: () => void
}

/** Adds the City's people to `scene` as their models arrive. */
export function createPeople(stage: {
  scene: THREE.Scene
  model: (name: string) => Promise<THREE.Object3D>
  onError: () => void
}): CityPeople {
  const people = cityPeople()
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  material.onBeforeCompile = (shader) => {
    const after = (source: string, chunk: string, code: string) => {
      const at = `#include <${chunk}>`
      if (!source.includes(at)) throw new Error(`three.js shader has no ${chunk}`)
      return source.replace(at, `${at}\n${code}`)
    }
    let v = after(shader.vertexShader, 'common', VERTEX_HEAD)
    v = after(v, 'beginnormal_vertex', 'objectNormal.xy = swung(objectNormal.xy);')
    v = after(v, 'begin_vertex', 'transformed.xy = limb.yz + swung(transformed.xy - limb.yz);')
    shader.vertexShader = after(v, 'color_vertex', VERTEX_WORN)
    const f = after(shader.fragmentShader, 'common', 'varying vec3 vWorn;')
    shader.fragmentShader = after(f, 'color_fragment', 'diffuseColor.rgb *= vWorn;')
  }

  const group = new THREE.Group()
  stage.scene.add(group)
  const shadows = createSoftShadows(people.length, { core: 0.1, corner: 2, strength: 0.6 })
  group.add(shadows.mesh)
  const shade = (i: number, x: number, z: number, turn: number) => {
    const wide = people[i].posture === 'sit' ? 0.6 : 0.72
    shadows.set(i, x, people[i].y + 0.045, z, wide, wide, turn)
  }
  people.forEach((p, i) => shade(i, p.x, p.z, p.turn))

  const crowds: {
    inst: THREE.InstancedMesh
    swing: THREE.InstancedBufferAttribute
    who: number[]
  }[] = []
  const shapes: THREE.BufferGeometry[] = []
  const matrix = new THREE.Matrix4()
  const size = new THREE.Matrix4().makeScale(KIT_SCALE, KIT_SCALE, KIT_SCALE)
  const put = (
    inst: THREE.InstancedMesh,
    k: number,
    x: number,
    y: number,
    z: number,
    turn: number
  ) => inst.setMatrixAt(k, matrix.makeRotationY(turn).setPosition(x, y, z).multiply(size))

  let now = 0
  const walk = () => {
    for (const { inst, swing, who } of crowds) {
      who.forEach((i, k) => {
        const p = people[i]
        if (!p.round) return
        const s = stepAt(p, p.round, now)
        put(inst, k, s.x, p.y - s.drop, s.z, s.turn)
        swing.setX(k, s.swing)
        shade(i, s.x, s.z, s.turn)
      })
      inst.instanceMatrix.needsUpdate = true
      swing.needsUpdate = true
    }
  }

  let gone = false
  for (const posture of ['walk', 'stand', 'sit'] as const)
    for (const build of ['a', 'b'] as const) {
      const who = people.flatMap((p, i) => (p.posture === posture && p.build === build ? [i] : []))
      if (who.length === 0) continue
      stage
        .model(`person-${posture}-${build}`)
        .then((src) => {
          if (gone) return
          const shape = onePerson(src)
          shapes.push(shape)
          const inst = new THREE.InstancedMesh(shape, material, who.length)
          for (const [name, wear] of [
            ['ownSkin', 'skin'],
            ['ownHair', 'hair'],
            ['ownTop', 'top'],
            ['ownLegs', 'legs'],
          ] as const) {
            const values = who.flatMap((i) => new THREE.Color(people[i][wear]).toArray())
            shape.setAttribute(
              name,
              new THREE.InstancedBufferAttribute(new Float32Array(values), 3)
            )
          }
          const swing = new THREE.InstancedBufferAttribute(new Float32Array(who.length), 1)
          shape.setAttribute('ownSwing', swing)
          who.forEach((i, k) => put(inst, k, people[i].x, people[i].y, people[i].z, people[i].turn))
          inst.frustumCulled = false
          inst.receiveShadow = true
          group.add(inst)
          if (posture === 'walk') {
            crowds.push({ inst, swing, who })
            walk()
          }
        })
        .catch(stage.onError)
    }

  return {
    step: (seconds) => {
      now = seconds
      if (group.visible) walk()
    },
    setShown: (shown) => {
      group.visible = shown
    },
    dispose: () => {
      gone = true
      for (const shape of shapes) shape.dispose()
      material.dispose()
    },
  }
}

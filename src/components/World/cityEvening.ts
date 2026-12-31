// SPDX-License-Identifier: AGPL-3.0-only
// The City in the evening: a low warm sun, a dusk sky that the water and glass reflect, lit windows and
// street lamps. Nothing is downloaded for it. The only light that casts a shadow is still the sun, whose
// shadows are drawn once when the light changes; windows and lamps glow by themselves.
import * as THREE from 'three'
import { makeBuildingBadgeCanvas } from './cityIcons'
import type { CityLight } from './cityLight'
import { createSky } from './cityLook'
import { BADGE_INK, EVENING, LAMP_GLOW, LIGHT_COLOR, PALETTE } from './cityPalette'
import { SURFACES, SURFACE_ATTRIBUTE } from './citySurfaces'

/** How much two colours differ in brightness, from 1 (not at all) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [a, b].map((c) => {
    const { r, g, b: blue } = new THREE.Color(c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue + 0.05
  })
  return Math.max(x, y) / Math.min(x, y)
}

/** `color`, darkened only as far as a white icon needs to stand out on it. */
export function badgeBacking(color: string, least = 3.2): string {
  const c = new THREE.Color(color)
  while (contrastRatio(`#${c.getHexString()}`, BADGE_INK) < least) c.multiplyScalar(0.94)
  return `#${c.getHexString()}`
}

/**
 * The point attribute that says what glows: 0 nothing, 1 to 254 the number of the window a point
 * belongs to, 255 a lamp, which is always lit.
 */
export const GLOW_ATTRIBUTE = '_glow'
export const LAMP = 255
const WINDOW = SURFACES.indexOf('window')
const CURTAIN = SURFACES.indexOf('curtain')

/** The groups of points that hang together, by their triangles or by being in the same place. */
function groupsOf(geometry: THREE.BufferGeometry, wanted: (i: number) => boolean): number[][] {
  const at = geometry.getAttribute('position')
  const parent = new Map<number, number>()
  const rootOf = (i: number): number => {
    let r = i
    while (parent.get(r) !== r) r = parent.get(r)!
    while (parent.get(i) !== r) {
      const up = parent.get(i)!
      parent.set(i, r)
      i = up
    }
    return r
  }
  const samePlace = new Map<string, number>()
  for (let i = 0; i < at.count; i++) {
    if (!wanted(i)) continue
    const key = [at.getX(i), at.getY(i), at.getZ(i)].map((v) => Math.round(v * 2000)).join()
    const first = samePlace.get(key)
    if (first === undefined) samePlace.set(key, i)
    parent.set(i, first ?? i)
  }
  const { index } = geometry
  for (let t = 0; index && t < index.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => index.getX(t + k))
    for (const other of [b, c])
      if (parent.has(a) && parent.has(other)) parent.set(rootOf(other), rootOf(a))
  }
  const groups = new Map<number, number[]>()
  for (const i of parent.keys()) {
    const r = rootOf(i)
    const group = groups.get(r)
    if (group) group.push(i)
    else groups.set(r, [i])
  }
  return [...groups.values()]
}

const boxOf = (geometry: THREE.BufferGeometry, points: number[]): THREE.Box3 => {
  const box = new THREE.Box3()
  const p = new THREE.Vector3()
  const at = geometry.getAttribute('position')
  for (const i of points) box.expandByPoint(p.fromBufferAttribute(at, i))
  return box
}

/** Some models use window glass on thin square posts, which must stay dark. */
export function isPost({ x, y, z }: { x: number; y: number; z: number }): boolean {
  return Math.max(x, z) < 0.3 * y && Math.min(x, z) > 0.6 * Math.max(x, z)
}

/** A steady number from 1 to 254 for a place, the same on every visit. */
export function windowNumber({ x, y, z }: { x: number; y: number; z: number }): number {
  const at = [x, y, z].map((v) => Math.round(v * 50))
  const mixed = Math.sin(at[0] * 12.9898 + at[1] * 78.233 + at[2] * 37.719) * 43758.5453
  return 1 + Math.floor((mixed - Math.floor(mixed)) * 254)
}

/** Number each window of a shape, so that it is lit or dark as a whole. False if there are none. */
export function markWindows(geometry: THREE.BufferGeometry): boolean {
  const surface = geometry.getAttribute(SURFACE_ATTRIBUTE)
  if (!surface) return false
  if (geometry.hasAttribute(GLOW_ATTRIBUTE)) return true
  const kind = (i: number) => surface.getX(i)
  const glow = new Uint8Array(surface.count)
  let any = false
  for (let i = 0; i < surface.count; i++)
    if (kind(i) === CURTAIN) {
      // A glass wall is divided into its panes where it is drawn.
      glow[i] = 1
      any = true
    }
  for (const group of groupsOf(geometry, (i) => kind(i) === WINDOW)) {
    const box = boxOf(geometry, group)
    if (isPost(box.getSize(new THREE.Vector3()))) continue
    const n = windowNumber(box.getCenter(new THREE.Vector3()))
    for (const i of group) glow[i] = n
    any = true
  }
  if (any) geometry.setAttribute(GLOW_ATTRIBUTE, new THREE.BufferAttribute(glow, 1))
  return any
}

/** Mark a shape that is a glass wall all over, such as a band of windows drawn by the City itself. */
export function markGlassWall(geometry: THREE.BufferGeometry): void {
  const glow = new Uint8Array(geometry.getAttribute('position').count).fill(1)
  geometry.setAttribute(GLOW_ATTRIBUTE, new THREE.BufferAttribute(glow, 1))
}

/** Lamp glass is the only bright, strongly yellow colour on a lamp post or a bridge. */
const isLampGlass = (r: number, b: number) => r > 0.6 && b < r * 0.7

/** Make a model's lamp glass glow, and say where each lamp is, in the model's own coordinates. */
export function markLamps(root: THREE.Object3D): THREE.Vector3[] {
  root.updateWorldMatrix(true, true)
  const toRoot = root.matrixWorld.clone().invert()
  const lamps: THREE.Vector3[] = []
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const { geometry } = mesh
    const color = geometry.getAttribute('color')
    if (!color) return
    const groups = groupsOf(geometry, (i) => isLampGlass(color.getX(i), color.getZ(i)))
    if (groups.length === 0) return
    const glow = new Uint8Array(color.count)
    const place = new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld)
    for (const group of groups) {
      for (const i of group) glow[i] = LAMP
      const at = boxOf(geometry, group).getCenter(new THREE.Vector3()).applyMatrix4(place)
      // The parts of one lamp share its light.
      if (!lamps.some((l) => l.distanceTo(at) < 0.12 * (1 + at.length() / 4))) lamps.push(at)
    }
    geometry.setAttribute(GLOW_ATTRIBUTE, new THREE.BufferAttribute(glow, 1))
  })
  return lamps
}

const VERTEX_HEAD = /* glsl */ `
#ifdef CITY_SHEET
  attribute float ${GLOW_ATTRIBUTE};
  flat varying vec2 vCityLit;
#endif
`
const VERTEX_BODY = /* glsl */ `
#ifdef CITY_SHEET
  // The window's number, and a number for where the building stands: two of a kind differ.
  vec2 cityPlot = floor(cityPlace[3].xz * 2.0 + 0.5);
  vCityLit = vec2(${GLOW_ATTRIBUTE}, fract(sin(dot(cityPlot, vec2(12.9898, 78.233))) * 43758.5453));
#endif
`
const FRAGMENT_HEAD = /* glsl */ `
  uniform float cityEvening;
  uniform float cityOwnLight;
#ifdef CITY_SHEET
  flat varying vec2 vCityLit;
  float cityChance(vec4 at) {
    return fract(sin(dot(at, vec4(12.9898, 78.233, 37.719, 91.177))) * 43758.5453);
  }
#endif
`
const glslColor = (hex: string) => {
  const { r, g, b } = new THREE.Color(hex)
  return `vec3(${[r, g, b].map((v) => v.toFixed(4)).join(', ')})`
}
const FRAGMENT_GLOW = /* glsl */ `
  totalEmissiveRadiance += diffuseColor.rgb * (cityOwnLight * cityEvening);
#ifdef CITY_SHEET
  if (cityEvening > 0.0 && vCityLit.x > 0.5) {
    if (vCityLit.x > 254.5) {
      totalEmissiveRadiance += ${glslColor(LAMP_GLOW.head)} * cityEvening;
    } else if (!cityTop) {
      bool cityWall = cityKind == ${CURTAIN};
      // In a glass wall, rooms are two panes wide and one storey high.
      vec2 cityRoom = cityWall ? floor(cityFlat / 1.35) : vec2(vCityLit.x, 0.0);
      vec4 cityAsk = vec4(cityRoom, vCityLit.y * 64.0, citySide ? 1.0 : 0.0);
      float cityLitShare = mix(0.35, 0.65, vCityLit.y);
      if (cityChance(cityAsk) < cityLitShare) {
        float cityMood = cityChance(cityAsk + 7.0);
        vec3 cityLamp = cityMood > 0.93
          ? ${glslColor(EVENING.windowCool)}
          : mix(${glslColor(EVENING.windowWarm)}, ${glslColor(EVENING.windowPale)}, cityMood);
        // Light comes through the glass, less through curtains and blinds, and hardly off the frame.
        float cityThrough = cityWall
          ? mix(0.75, 0.12, smoothstep(1.02, 1.4, cityShade))
          : mix(mix(1.0, 0.6, smoothstep(1.0, 1.8, cityShade)), 0.12, smoothstep(2.7, 3.2, cityShade));
        totalEmissiveRadiance += cityLamp * (cityThrough * (0.55 + 0.45 * cityChance(cityAsk + 3.0)) * cityEvening);
      }
    }
  }
#endif
`

type Shader = Parameters<THREE.Material['onBeforeCompile']>[0]

const after = (source: string, chunk: string, code: string) => {
  const at = `#include <${chunk}>`
  if (!source.includes(at)) throw new Error(`three.js shader has no ${chunk}`)
  return source.replace(at, `${at}\n${code}`)
}

/** What glows, worked into a shader that already has the City's surfaces. */
export function addGlow(shader: Pick<Shader, 'vertexShader' | 'fragmentShader'>): void {
  // The surfaces' own code follows straight after the same places, and the glow comes after it.
  shader.vertexShader = after(shader.vertexShader, 'common', VERTEX_HEAD)
  shader.vertexShader = after(shader.vertexShader, 'project_vertex', VERTEX_BODY)
  shader.fragmentShader = after(
    after(shader.fragmentShader, 'common', FRAGMENT_HEAD),
    'emissivemap_fragment',
    FRAGMENT_GLOW
  )
}

/** A round glow, brightest in the middle. */
function createGlowMap(): THREE.DataTexture {
  const side = 64
  const data = new Uint8Array(side * side * 4)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const r = Math.hypot(((i + 0.5) / side) * 2 - 1, ((j + 0.5) / side) * 2 - 1)
      const v = Math.pow(Math.max(0, 1 - r), 2.2)
      data.fill(Math.round(255 * v), (j * side + i) * 4, (j * side + i) * 4 + 4)
    }
  const map = new THREE.DataTexture(data, side, side)
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export interface LampAt {
  x: number
  /** The height of the lamp itself, not of its foot. */
  y: number
  z: number
  /** The height of the ground it lights; leave it out for a lamp that lights none. */
  ground?: number
}

export interface CityEvening {
  /** For `createSurfaces`: works the glow into every dressed material. */
  extend: (shader: Shader, material: THREE.Material) => void
  /**
   * Let the windows under `root` light up, and its signs shine brighter: every material with a glow of
   * its own, or an `eveningGlow` in its user data. Windows are lit by place, so only on what stands still.
   */
  lightUp: (root: THREE.Object3D) => void
  /** A building that opens: its windows light up, and its own colours stay easy to tell apart. */
  landmark: (root: THREE.Object3D, materials: THREE.Material[]) => void
  /** In the evening this material shows `share` of its own colour whatever light falls on it. */
  ownLight: (material: THREE.Material, share: number) => void
  /** A sign lit from inside. With `badge`, a rooftop icon whose backing is darkened where it must be. */
  sign: (face: THREE.MeshStandardMaterial, badge?: { id: string; color: string }) => void
  /** Add street lamps: a glow round each lamp and a pool of light under it. Call it any time. */
  addLamps: (lamps: LampAt[]) => void
  /**
   * Head and tail lights on the road for `count` vehicles `halfLen` long from the middle, unseen by day.
   * Call what it gives back whenever a vehicle has moved.
   */
  addBeams: (
    count: number,
    halfLen: number
  ) => (i: number, x: number, y: number, z: number, turn: number) => void
  set: (light: CityLight) => void
  /** On a computer too slow for more, evening is a change of light and sky only. */
  tintOnly: () => void
  dispose: () => void
}

/** The sun and sky of each time of day. The low sun stands further off, to have the whole City before it. */
const SETUP = {
  day: {
    sun: { color: LIGHT_COLOR.sun, power: 2.3, at: [60, 80, 42] },
    sky: { color: LIGHT_COLOR.sky, ground: LIGHT_COLOR.ground, power: 0.95 },
    room: 0.15,
    horizon: PALETTE.sky,
    zenith: PALETTE.zenith,
    street: PALETTE.streetReflection,
    kerb: PALETTE.kerb,
    fog: [330, 950],
  },
  evening: {
    sun: { color: EVENING.sun, power: 1.3, at: [-176, 96, 104] },
    sky: { color: EVENING.skyLight, ground: EVENING.groundLight, power: 0.95 },
    room: 0.05,
    horizon: EVENING.horizon,
    zenith: EVENING.zenith,
    street: EVENING.street,
    kerb: EVENING.street,
    fog: [330, 950],
  },
} as const

export function createEvening(stage: {
  scene: THREE.Scene
  sun: THREE.DirectionalLight
  skyLight: THREE.HemisphereLight
  /** The generator that made the two reflections below. Kept and released here. */
  reflections: THREE.PMREMGenerator
  /** What water and glass reflect; drawn anew when the light changes. */
  waterSky: THREE.WebGLRenderTarget
  glassSky: THREE.WebGLRenderTarget
  redrawShadows: () => void
}): CityEvening {
  const { reflections, scene, sun, skyLight } = stage
  const evening = { value: 0 }
  let light: CityLight = 'day'
  let simple = false

  const shares = new WeakMap<THREE.Material, { value: number }>()
  const shareOf = (m: THREE.Material) => {
    let share = shares.get(m)
    if (!share) shares.set(m, (share = { value: 0 }))
    return share
  }
  const extend: CityEvening['extend'] = (shader, material) => {
    shader.uniforms.cityEvening = evening
    shader.uniforms.cityOwnLight = shareOf(material)
    addGlow(shader)
  }
  const ownLight: CityEvening['ownLight'] = (material, share) => {
    shareOf(material).value = share
    if (!(material instanceof THREE.MeshStandardMaterial)) return
    // A material with a surface has the glow already; any other gets it here.
    if (Object.hasOwn(material, 'onBeforeCompile')) return
    material.onBeforeCompile = (shader) => extend(shader, material)
    material.customProgramCacheKey = () => 'city-own-light'
    material.needsUpdate = true
  }

  /** Materials with a glow of their own: how strong it is by day, and in the evening. */
  const glowing = new Map<THREE.MeshStandardMaterial, [day: number, evening: number]>()
  const lightUp: CityEvening['lightUp'] = (root) =>
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      markWindows(mesh.geometry)
      for (const m of [mesh.material].flat()) {
        if (!(m instanceof THREE.MeshStandardMaterial) || glowing.has(m) || signs.has(m)) continue
        if (m.emissive.getHex() === 0) continue
        const day = m.emissiveIntensity
        const own = m.userData.eveningGlow as number | undefined
        glowing.set(m, [day, own ?? Math.max(day, Math.min(1.4, day * 2.5))])
        m.emissiveIntensity = glowing.get(m)![light === 'evening' ? 1 : 0]
      }
    })

  const signs = new Map<
    THREE.MeshStandardMaterial,
    { base: THREE.Color; badge?: { id: string; color: string; backing: string } }
  >()
  const lightSign = (face: THREE.MeshStandardMaterial) => {
    const sign = signs.get(face)
    if (!sign) return
    const lit = light === 'evening'
    // A badge turns to face the viewer, away from the sun as often as not, so it is lit from inside by
    // day as well.
    const own = lit || sign.badge !== undefined
    face.emissiveMap = own ? face.map : null
    face.emissive.setScalar(own ? 1 : 0)
    face.color.copy(sign.base)
    if (own) face.color.setScalar(0)
    const { badge } = sign
    if (badge && face.map && badge.backing !== badge.color) {
      face.map.image = makeBuildingBadgeCanvas(badge.id, lit ? badge.backing : badge.color)
      face.map.needsUpdate = true
    }
    face.needsUpdate = true
  }
  const sign: CityEvening['sign'] = (face, badge) => {
    signs.set(face, {
      base: face.color.clone(),
      badge: badge && { ...badge, backing: badgeBacking(badge.color) },
    })
    if (light === 'evening' || badge) lightSign(face)
  }

  // Every lamp's glow is one draw, and so is every pool of light.
  const glowMap = createGlowMap()
  const lamps: LampAt[] = []
  const halo = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({
      color: LAMP_GLOW.halo,
      map: glowMap,
      size: 5.5,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  )
  halo.frustumCulled = false
  halo.renderOrder = 3
  const poolShape = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const poolLight = new THREE.MeshBasicMaterial({
    color: LAMP_GLOW.pool,
    map: glowMap,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  })
  const POOL_SIZE = 13
  let pools: THREE.InstancedMesh | null = null
  const beams: THREE.InstancedMesh[] = []
  const beamLight = poolLight.clone()
  beamLight.color.set(0xffffff)
  const addBeams: CityEvening['addBeams'] = (count, halfLen) => {
    const mesh = new THREE.InstancedMesh(poolShape, beamLight, 2 * count)
    const head = new THREE.Color(LAMP_GLOW.head).multiplyScalar(0.5)
    const tail = new THREE.Color(LAMP_GLOW.tail).multiplyScalar(0.55)
    for (let i = 0; i < count; i++) {
      mesh.setColorAt(2 * i, head)
      mesh.setColorAt(2 * i + 1, tail)
    }
    mesh.frustumCulled = false
    mesh.renderOrder = 2
    mesh.visible = light === 'evening' && !simple
    scene.add(mesh)
    beams.push(mesh)
    const at = new THREE.Matrix4()
    const size = new THREE.Matrix4()
    return (i, x, y, z, turn) => {
      const [c, s] = [Math.cos(turn), -Math.sin(turn)]
      const lay = (k: number, along: number, long: number, wide: number) =>
        mesh.setMatrixAt(
          k,
          at
            .makeRotationY(turn)
            .setPosition(x + c * along, y + 0.03, z + s * along)
            .multiply(size.makeScale(long, 1, wide))
        )
      lay(2 * i, halfLen + 2.1, 6.5, 3.4)
      lay(2 * i + 1, -halfLen - 0.3, 2.6, 2.6)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  const showLamps = () => {
    const shown = light === 'evening' && !simple && lamps.length > 0
    halo.visible = shown
    if (pools) pools.visible = shown
    for (const b of beams) b.visible = light === 'evening' && !simple
  }
  const addLamps: CityEvening['addLamps'] = (more) => {
    lamps.push(...more)
    halo.geometry.dispose()
    halo.geometry = new THREE.BufferGeometry().setFromPoints(
      lamps.map(({ x, y, z }) => new THREE.Vector3(x, y, z))
    )
    pools?.removeFromParent()
    pools?.dispose()
    const lighting = lamps.filter((l) => l.ground !== undefined)
    pools = new THREE.InstancedMesh(poolShape, poolLight, lighting.length)
    const at = new THREE.Matrix4()
    lighting.forEach(({ x, z, ground = 0 }, i) =>
      pools!.setMatrixAt(i, at.makeScale(POOL_SIZE, 1, POOL_SIZE).setPosition(x, ground + 0.06, z))
    )
    pools.frustumCulled = false
    pools.renderOrder = 2
    scene.add(pools)
    showLamps()
  }
  scene.add(halo)
  showLamps()

  const set: CityEvening['set'] = (next) => {
    if (next === light) return
    light = next
    const s = SETUP[next]
    evening.value = next === 'evening' ? 1 : 0
    sun.color.set(s.sun.color)
    sun.intensity = s.sun.power
    sun.position.fromArray(s.sun.at)
    skyLight.color.set(s.sky.color)
    skyLight.groundColor.set(s.sky.ground)
    skyLight.intensity = s.sky.power
    scene.environmentIntensity = s.room
    const old = scene.background
    scene.background = createSky(s.horizon, s.zenith, s.horizon)
    if (old instanceof THREE.Texture) old.dispose()
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(s.horizon)
      ;[scene.fog.near, scene.fog.far] = s.fog
    }
    for (const [target, below] of [
      [stage.waterSky, s.kerb],
      [stage.glassSky, s.street],
    ] as const) {
      const sky = createSky(s.horizon, s.zenith, below)
      reflections.fromEquirectangular(sky, target)
      sky.dispose()
    }
    for (const face of signs.keys()) lightSign(face)
    for (const [m, [day, late]] of glowing) m.emissiveIntensity = next === 'evening' ? late : day
    showLamps()
    stage.redrawShadows()
  }

  return {
    extend,
    lightUp,
    landmark: (root, materials) => {
      lightUp(root)
      for (const m of materials)
        if (!signs.has(m as THREE.MeshStandardMaterial)) ownLight(m, OWN_LIGHT.building)
    },
    ownLight,
    sign,
    addLamps,
    addBeams,
    set,
    tintOnly: () => {
      simple = true
      showLamps()
    },
    dispose: () => {
      reflections.dispose()
      if (scene.background instanceof THREE.Texture) scene.background.dispose()
      halo.geometry.dispose()
      halo.material.dispose()
      pools?.dispose()
      poolShape.dispose()
      poolLight.dispose()
      beamLight.dispose()
      for (const b of beams) b.dispose()
      glowMap.dispose()
    },
  }
}

/** How much of its own colour a thing keeps in the evening. */
export const OWN_LIGHT = {
  /** A building that opens stands out a little from the rest of the town. */
  building: 0.14,
  pad: 0.12,
  /** In the Quantum view its paving turns red with its exposure, which has to show. */
  padExposed: 0.4,
  /** The edge in its group's colour. */
  ring: 0.85,
} as const

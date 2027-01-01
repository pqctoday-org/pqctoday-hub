// SPDX-License-Identifier: AGPL-3.0-only
// The City's water. The river is greener and calm with a steady flow; the sea is deeper blue with longer
// waves. Both turn pale over the shallows and break in a thin line of foam where they meet the land, and
// from low down they mirror the City. Where the land lies is measured once, from the City itself.
import * as THREE from 'three'
import { LAND, RIVER_W, RIVER_Z, SHORE_X } from './cityLayout'
import { WATER } from './cityPalette'

/** The square of the world whose shores are measured: its middle, its side, and pixels along a side. */
const SHORE = { x: 26, z: 4, side: 420, pixels: 1024 }
/** The furthest from land that is told apart, in City units. */
export const SHORE_REACH = 16
/** Below this height the water mirrors the City; it is fully clear a little lower. */
const MIRROR = { from: 46, full: 26 }

/**
 * How far each water pixel is from the nearest land one, in pixels, given the land as 1 and water as 0.
 * Two sweeps over the picture (a chamfer distance), close enough for a shoreline.
 */
export function distanceToLand(land: Uint8Array, side: number): Float32Array {
  const out = new Float32Array(side * side)
  for (let i = 0; i < out.length; i++) out[i] = land[i] ? 0 : 1e6
  const near = (i: number, j: number, di: number, dj: number, cost: number) => {
    const [a, b] = [i + di, j + dj]
    if (a < 0 || b < 0 || a >= side || b >= side) return
    const d = out[b * side + a] + cost
    if (d < out[j * side + i]) out[j * side + i] = d
  }
  for (const way of [1, -1])
    for (let n = 0; n < side * side; n++) {
      const at = way === 1 ? n : side * side - 1 - n
      const i = at % side
      const j = (at - i) / side
      near(i, j, -way, 0, 1)
      near(i, j, 0, -way, 1)
      near(i, j, -way, -way, Math.SQRT2)
      near(i, j, way, -way, Math.SQRT2)
    }
  return out
}

const glsl = (hex: string) => {
  const { r, g, b } = new THREE.Color(hex)
  return `vec3(${[r, g, b].map((v) => v.toFixed(4)).join(', ')})`
}

const VERTEX_HEAD = /* glsl */ `
  varying vec3 vWaterAt;
  varying vec4 vMirrorAt;
  uniform mat4 mirrorFrom;
`
const VERTEX_BODY = /* glsl */ `
  vWaterAt = (modelMatrix * vec4(position, 1.0)).xyz;
  vMirrorAt = mirrorFrom * vec4(vWaterAt, 1.0);
`
const FRAGMENT_HEAD = /* glsl */ `
  varying vec3 vWaterAt;
  varying vec4 vMirrorAt;
  uniform sampler2D shore;
  uniform sampler2D mirror;
  uniform sampler2D waterRipples;
  uniform float mirrorShare;
  uniform float shoreKnown;
  uniform float waterTime;
  float waterRiver;
  float waterAway;
  float waterFoam;
  float waterNear;
  vec2 waterSlope;
  vec2 waterWave(vec2 at, float size, vec2 drift) {
    return texture2D(waterRipples, at / size + drift * waterTime).xy * 2.0 - 1.0;
  }
`
const FRAGMENT_COLOR = /* glsl */ `
  {
    vec2 at = vWaterAt.xz;
    // River between its banks, sea everywhere else. At both mouths the one runs out into the other in a
    // rounded plume: quickly at the coast upstream, slowly into the bay.
    float offMiddle = abs(at.y - ${RIVER_Z.toFixed(1)});
    float past = max(max(${(LAND.minX + 6).toFixed(1)} - at.x, 0.0) / 12.0, max(at.x - ${(SHORE_X - 8).toFixed(1)}, 0.0) / 24.0);
    waterRiver = (1.0 - smoothstep(0.0, 1.0, past * (0.8 + offMiddle * offMiddle / 90.0)))
      * (1.0 - smoothstep(${(RIVER_W / 2 + 4).toFixed(1)}, ${(RIVER_W / 2 + 8).toFixed(1)}, offMiddle));
    vec2 shoreAt = (at - vec2(${SHORE.x.toFixed(1)}, ${SHORE.z.toFixed(1)})) / ${SHORE.side.toFixed(1)} + 0.5;
    waterAway = ${SHORE_REACH.toFixed(1)};
    if (shoreKnown > 0.5 && all(greaterThan(shoreAt, vec2(0.0))) && all(lessThan(shoreAt, vec2(1.0))))
      waterAway *= texture2D(shore, shoreAt).r;
    float far = length(vViewPosition);
    float close = 1.0 - smoothstep(60.0, 260.0, far);
    // Long slow swell, and small ripples across it; the river's run with the stream.
    vec2 sea = waterWave(at, 74.0, vec2(0.004, 0.0026)) + waterWave(at.yx, 23.0, vec2(-0.009, 0.006)) * mix(0.45, 0.9, close);
    vec2 stream = waterWave(at * vec2(0.6, 1.0), 26.0, vec2(-0.014, 0.0012)) * 0.7;
    vec2 small = close > 0.0 ? waterWave(at.yx + 3.1, 6.5, vec2(0.02, -0.014)) * close : vec2(0.0);
    waterSlope = mix(sea * 0.13, stream * 0.075, waterRiver) + small * mix(0.075, 0.05, waterRiver);
    // Close by, the finest ripples break the sun's glint into sparkles instead of white patches.
    waterNear = 1.0 - smoothstep(30.0, 130.0, far);
    if (waterNear > 0.0) waterSlope += (waterWave(at, 1.9, vec2(-0.03, 0.024)) * 0.16 + waterWave(at.yx, 0.83, vec2(0.05, 0.03)) * 0.1) * waterNear;
    // Wind lays broad dull and bright patches on open water.
    float patchy = texture2D(waterRipples, at / 310.0 + 0.2).x + texture2D(waterRipples, at.yx / 137.0).y - 1.0;
    vec3 deep = mix(${glsl(WATER.sea)}, ${glsl(WATER.river)}, waterRiver) * (1.0 + 0.17 * patchy);
    vec3 shallow = mix(${glsl(WATER.shallows)}, ${glsl(WATER.riverEdge)}, waterRiver);
    float depth = waterAway / mix(5.2, 2.6, waterRiver);
    diffuseColor.rgb = mix(shallow, deep, 1.0 - exp(-1.7 * depth));
    // Foam: one line that laps at the land, a second further out that comes and goes.
    float lace = texture2D(waterRipples, at / 3.7 + waterTime * 0.012).x * 0.6 + texture2D(waterRipples, at.yx / 9.1).y * 0.4;
    float lap = 0.35 * sin(waterTime * 0.9 + 5.0 * patchy + 0.12 * (at.x + at.y));
    float edge = 1.0 - smoothstep(0.25, 0.85 + lap, waterAway + (lace - 0.5) * 1.3);
    float beyond = waterAway - 2.2 - 1.6 * lap - 2.2 * (lace - 0.5);
    float second = (1.0 - smoothstep(0.0, 0.32, abs(beyond))) * smoothstep(0.46, 0.62, lace) * 0.6;
    // Here and there a small crest breaks out at sea.
    float crest = smoothstep(0.72, 0.86, lace) * smoothstep(0.35, 0.8, sea.x) * close * 0.2;
    waterFoam = shoreKnown * clamp(mix(edge * 0.85 + second, edge * 0.28, waterRiver), 0.0, 1.0) + crest * (1.0 - waterRiver);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(WATER.foam)}, waterFoam);
  }
`
const FRAGMENT_ROUGHNESS = /* glsl */ `
  roughnessFactor = mix(roughnessFactor + 0.12 * waterNear, 0.85, waterFoam);
`
const FRAGMENT_NORMAL = /* glsl */ `
  normal = normalize((viewMatrix * vec4(normalize(vec3(waterSlope.x, 1.0, waterSlope.y)), 0.0)).xyz);
`
const FRAGMENT_MIRROR = /* glsl */ `
  if (mirrorShare > 0.0) {
    vec2 seen = vMirrorAt.xy / vMirrorAt.w + waterSlope * vec2(0.22, 0.5) / (1.0 + 0.045 * length(vViewPosition));
    float grazing = 1.0 - clamp(dot(normalize(vViewPosition), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0);
    float share = mirrorShare * (1.0 - waterFoam) * mix(0.1, 0.82, grazing * grazing * grazing);
    outgoingLight = mix(outgoingLight, texture2D(mirror, clamp(seen, 0.002, 0.998)).rgb, share);
  }
`

export interface CityWater {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>
  /** Measure the shores again from these pieces of land, seen from straight above. */
  mapShores: (land: readonly THREE.Object3D[]) => void
  /** Before each frame: the time on the water's own clock, and what the mirror leaves out. */
  step: (
    seconds: number,
    camera: THREE.PerspectiveCamera,
    unseen: readonly THREE.Object3D[]
  ) => void
  /** Without the mirror, for a slower computer. */
  plain: () => void
  dispose: () => void
}

export function createWater(stage: {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  /** The sky it reflects. */
  sky: THREE.Texture
  ripples: THREE.Texture
  height: number
  size: number
}): CityWater {
  const { renderer, scene, height } = stage
  const none = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  none.needsUpdate = true
  let shoreMap: THREE.DataTexture | null = null
  const target = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType })
  const uniforms = {
    shore: { value: none as THREE.Texture },
    shoreKnown: { value: 0 },
    mirror: { value: target.texture },
    mirrorFrom: { value: new THREE.Matrix4() },
    mirrorShare: { value: 0 },
    waterRipples: { value: stage.ripples },
    waterTime: { value: 0 },
  }
  const material = new THREE.MeshStandardMaterial({
    color: WATER.sea,
    roughness: 0.16,
    envMap: stage.sky,
    envMapIntensity: 0.8,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    const add = (source: string, chunk: string, code: string, before = false) => {
      const at = `#include <${chunk}>`
      if (!source.includes(at)) throw new Error(`three.js shader has no ${chunk}`)
      return source.replace(at, before ? `${code}\n${at}` : `${at}\n${code}`)
    }
    shader.vertexShader = add(
      add(shader.vertexShader, 'common', VERTEX_HEAD),
      'begin_vertex',
      VERTEX_BODY
    )
    let f = add(shader.fragmentShader, 'common', FRAGMENT_HEAD)
    f = add(f, 'color_fragment', FRAGMENT_COLOR)
    f = add(f, 'roughnessmap_fragment', FRAGMENT_ROUGHNESS)
    f = add(f, 'normal_fragment_maps', FRAGMENT_NORMAL)
    shader.fragmentShader = add(f, 'opaque_fragment', FRAGMENT_MIRROR, true)
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(stage.size, stage.size), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(10, height, 4)
  mesh.receiveShadow = true

  const mapShores: CityWater['mapShores'] = (land) => {
    const { x, z, side, pixels } = SHORE
    const above = new THREE.OrthographicCamera(-side / 2, side / 2, side / 2, -side / 2, 0.1, 60)
    above.position.set(x, height + 60, z)
    above.up.set(0, 0, -1)
    above.lookAt(x, height, z)
    // Only what stands clear of the water counts.
    above.far = 59.96
    above.updateProjectionMatrix()
    above.updateMatrixWorld()
    const LAND_LAYER = 9
    for (const o of land) o.traverse((part) => part.layers.enable(LAND_LAYER))
    above.layers.set(LAND_LAYER)
    const picture = new THREE.WebGLRenderTarget(pixels, pixels)
    const white = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false })
    const kept = {
      material: scene.overrideMaterial,
      background: scene.background,
      shadows: renderer.shadowMap.needsUpdate,
      target: renderer.getRenderTarget(),
    }
    scene.overrideMaterial = white
    scene.background = null
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(picture)
    renderer.clear()
    renderer.render(scene, above)
    const seen = new Uint8Array(pixels * pixels * 4)
    renderer.readRenderTargetPixels(picture, 0, 0, pixels, pixels, seen)
    renderer.setRenderTarget(kept.target)
    scene.overrideMaterial = kept.material
    scene.background = kept.background
    renderer.shadowMap.needsUpdate = kept.shadows
    for (const o of land) o.traverse((part) => part.layers.disable(LAND_LAYER))
    picture.dispose()
    white.dispose()

    const isLand = new Uint8Array(pixels * pixels)
    // The picture's rows run from south to north; the map's from north to south.
    for (let j = 0; j < pixels; j++)
      for (let i = 0; i < pixels; i++)
        isLand[(pixels - 1 - j) * pixels + i] = seen[(j * pixels + i) * 4] > 127 ? 1 : 0
    const away = distanceToLand(isLand, pixels)
    const values = new Uint8Array(pixels * pixels)
    const unit = side / pixels / SHORE_REACH
    for (let i = 0; i < values.length; i++) values[i] = Math.min(255, away[i] * unit * 255)
    shoreMap?.dispose()
    shoreMap = new THREE.DataTexture(values, pixels, pixels, THREE.RedFormat)
    shoreMap.magFilter = shoreMap.minFilter = THREE.LinearFilter
    shoreMap.needsUpdate = true
    uniforms.shore.value = shoreMap
    uniforms.shoreKnown.value = 1
  }

  let mirrored = true
  const under = new THREE.PerspectiveCamera()
  const size = new THREE.Vector2()
  const plane = new THREE.Plane()
  const clip = new THREE.Vector4()
  const corner = new THREE.Vector4()
  const flip = new THREE.Matrix4().makeScale(1, -1, 1)
  const toPicture = new THREE.Matrix4().set(
    0.5,
    0,
    0,
    0.5,
    0,
    0.5,
    0,
    0.5,
    0,
    0,
    0.5,
    0.5,
    0,
    0,
    0,
    1
  )
  const drawMirror = (camera: THREE.PerspectiveCamera, unseen: readonly THREE.Object3D[]) => {
    renderer
      .getDrawingBufferSize(size)
      .multiplyScalar(0.5)
      .floor()
      .min(new THREE.Vector2(1280, 960))
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y)
    // The City upside down below the water: the same eye, mirrored in it.
    camera.updateMatrixWorld()
    const eye = camera.matrixWorld
    under.matrixAutoUpdate = false
    under.matrix
      .makeTranslation(0, 2 * height, 0)
      .multiply(flip)
      .multiply(eye)
      // A mirrored eye would turn every face inside out, so its picture is mirrored back.
      .multiply(flip)
    under.matrixWorld.copy(under.matrix)
    under.matrixWorldInverse.copy(under.matrixWorld).invert()
    under.projectionMatrix.copy(camera.projectionMatrix)
    uniforms.mirrorFrom.value
      .copy(toPicture)
      .multiply(camera.projectionMatrix)
      .multiply(under.matrixWorldInverse)
    // Nothing under the water shows in it: the near plane is laid along the surface.
    plane.set(new THREE.Vector3(0, 1, 0), -height - 0.02).applyMatrix4(under.matrixWorldInverse)
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    const { elements: p } = under.projectionMatrix
    corner.set(
      (Math.sign(clip.x) + p[8]) / p[0],
      (Math.sign(clip.y) + p[9]) / p[5],
      -1,
      (1 + p[10]) / p[14]
    )
    clip.multiplyScalar(2 / clip.dot(corner))
    p[2] = clip.x
    p[6] = clip.y
    p[10] = clip.z + 1
    p[14] = clip.w
    under.projectionMatrixInverse.copy(under.projectionMatrix).invert()

    const hidden = [mesh, ...unseen].filter((o) => o.visible)
    for (const o of hidden) o.visible = false
    const shadows = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(scene, under)
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate = shadows
    for (const o of hidden) o.visible = true
  }

  return {
    mesh,
    mapShores,
    step: (seconds, camera, unseen) => {
      uniforms.waterTime.value = seconds
      const { y } = camera.position
      const share = mirrored
        ? THREE.MathUtils.clamp((MIRROR.from - y) / (MIRROR.from - MIRROR.full), 0, 1)
        : 0
      uniforms.mirrorShare.value = share
      if (share > 0) drawMirror(camera, unseen)
    },
    plain: () => {
      mirrored = false
    },
    dispose: () => {
      target.dispose()
      shoreMap?.dispose()
      none.dispose()
    },
  }
}

/** How white the water is behind a boat: `back` 0 at the bow to 1 at the end, `side` -1 to 1 across. */
export function wakeAt(back: number, side: number): number {
  const arm = 0.14 + 0.7 * back
  const across = Math.abs(side)
  const crest = Math.exp(-(((across - arm) / (0.05 + 0.06 * back)) ** 2)) * (1 - back) ** 1.1
  const churned = Math.exp(-((side / 0.16) ** 2)) * (1 - back) ** 1.6 * 0.75
  const broken = 0.72 + 0.28 * Math.sin(back * 61 + across * 23) * Math.sin(back * 37 - across * 41)
  return Math.min(1, (crest + churned) * broken) * Math.min(1, back * 9)
}

export interface Wakes {
  mesh: THREE.InstancedMesh
  /** Lay wake `i` behind a boat; `share` is its speed as a share of its full speed. */
  set: (i: number, x: number, z: number, turn: number, long: number, share: number) => void
}

/** The white water behind every boat under way, in one draw. */
export function createWakes(count: number, height: number): Wakes {
  const [wide, high] = [128, 64]
  const data = new Uint8Array(wide * high * 4).fill(255)
  for (let j = 0; j < high; j++)
    for (let i = 0; i < wide; i++)
      data[(j * wide + i) * 4 + 3] = Math.round(
        255 * wakeAt(1 - (i + 0.5) / wide, ((j + 0.5) / high) * 2 - 1)
      )
  const map = new THREE.DataTexture(data, wide, high)
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  const mesh = new THREE.InstancedMesh(
    // From the bow, at the origin, back along -x.
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(-0.5, 0, 0),
    new THREE.MeshLambertMaterial({
      color: WATER.foam,
      map,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    count
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  const at = new THREE.Matrix4()
  const size = new THREE.Matrix4()
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, at.makeScale(0, 0, 0))
  return {
    mesh,
    set: (i, x, z, turn, long, share) => {
      const bow = 0.46 * long
      const back = long * (0.7 + 1.5 * share)
      at.makeRotationY(turn)
        .setPosition(x + Math.cos(turn) * bow, height + 0.04, z - Math.sin(turn) * bow)
        .multiply(size.makeScale(back * share, 1, 0.42 * back * share))
      mesh.setMatrixAt(i, at)
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

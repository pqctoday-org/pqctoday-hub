// SPDX-License-Identifier: AGPL-3.0-only
// What the 3D City is made of: brick, stone, glass, asphalt, grass. One small sheet of repeating
// squares (surfaces.webp) lightens and darkens the City's own colours, and each point of a model says
// which square it uses and how much open sky it sees. It is all one shader, so the parts of a building
// still draw together. The sheet and the light in the models were computed for the City; no photograph
// or outside texture is used.
import * as THREE from 'three'

/** The squares of the sheet, in order from its top. */
export const SURFACES = [
  'paint',
  'ashlar',
  'brick',
  'stucco',
  'cladding',
  'gravel',
  'shingle',
  'asphalt',
  'paving',
  'grass',
  'leaves',
  'sand',
  'wood',
  'curtain',
  'window',
  'street',
  'ribbed',
  'foliage',
] as const
export type Surface = (typeof SURFACES)[number]

/** How many City units one square covers. A storey is 1.35, so glass repeats every two storeys. */
export const SURFACE_SIZE: Record<Surface, number> = {
  paint: 4,
  ashlar: 3.6,
  brick: 2.2,
  stucco: 4,
  cladding: 4.05,
  gravel: 5,
  shingle: 3,
  asphalt: 7,
  paving: 4.8,
  grass: 7,
  leaves: 2.4,
  sand: 6,
  wood: 1.6,
  curtain: 2.7,
  window: 1,
  street: 20,
  ribbed: 3.6,
  foliage: 3,
}

/** How much of its relief a surface shows: 0 for one that is flat or whose sheet shows depth of its own. */
const RELIEF: Record<Surface, number> = {
  paint: 0,
  ashlar: 0.05,
  brick: 0.035,
  stucco: 0.012,
  cladding: 0.04,
  gravel: 0.008,
  shingle: 0.05,
  asphalt: 0.006,
  paving: 0.04,
  grass: 0.02,
  leaves: 0.06,
  sand: 0.02,
  wood: 0.015,
  curtain: 0,
  window: 0,
  street: 0,
  ribbed: 0.05,
  foliage: 0.07,
}

/** `rich`: the full sheet with relief. `light`: half the size, no relief. `flat`: plain colours. */
export type SurfaceDetail = 'rich' | 'light' | 'flat'
const SHEET_SIDE: Record<Exclude<SurfaceDetail, 'flat'>, number> = { rich: 512, light: 256 }

/** The point attribute the models carry: surface, open sky (0 to 255), and a place in the window square. */
export const SURFACE_ATTRIBUTE = '_surface'

const glslList = (of: Record<Surface, number>) =>
  `float[${SURFACES.length}](${SURFACES.map((s) => of[s].toFixed(3)).join(', ')})`

const VERTEX_HEAD = /* glsl */ `
#ifdef CITY_POINTS
  attribute vec4 ${SURFACE_ATTRIBUTE};
#endif
  varying float vCityOpen;
#ifdef CITY_SHEET
  uniform float citySurface;
  flat varying float vCityLayer;
  varying vec2 vCityPane;
  varying vec3 vCityAt;
  varying vec3 vCityFacing;
  flat varying vec3 vCityX;
  flat varying vec3 vCityY;
#endif
`

const VERTEX_BODY = /* glsl */ `
#ifdef CITY_POINTS
  vCityOpen = ${SURFACE_ATTRIBUTE}.y / 255.0;
#if defined(USE_COLOR) && defined(USE_INSTANCING_COLOR)
  // Tyres, trim and shoes keep their own colour, whatever the paint or the clothes are.
  if (${SURFACE_ATTRIBUTE}.z > 254.5 && abs(${SURFACE_ATTRIBUTE}.x - ${SURFACES.indexOf('window')}.0) > 0.5) vColor.rgb = color.rgb;
#endif
#else
  vCityOpen = 1.0;
#endif
#ifdef CITY_SHEET
#ifdef CITY_POINTS
  vCityLayer = ${SURFACE_ATTRIBUTE}.x;
  vCityPane = ${SURFACE_ATTRIBUTE}.zw / 255.0;
#else
  vCityLayer = citySurface;
  vCityPane = vec2(0.0);
#endif
  mat4 cityPlace = modelMatrix;
#ifdef USE_INSTANCING
  cityPlace = cityPlace * instanceMatrix;
#endif
#ifdef CITY_GROUND
  // The ground is laid in the City's own coordinates, so it runs on from one slab to the next.
  vCityAt = (cityPlace * vec4(position, 1.0)).xyz;
  vCityX = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vCityY = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
#else
  // Everything else carries its surface with it, at the City's scale.
  vCityAt = position * vec3(length(cityPlace[0].xyz), length(cityPlace[1].xyz), length(cityPlace[2].xyz));
  vCityX = normalize((viewMatrix * cityPlace[0]).xyz);
  vCityY = normalize((viewMatrix * cityPlace[1]).xyz);
#endif
  vCityFacing = normal;
#endif
`

const FRAGMENT_HEAD = /* glsl */ `
  varying float vCityOpen;
#ifdef CITY_SHEET
  precision highp sampler2DArray;
  flat varying float vCityLayer;
  varying vec2 vCityPane;
  varying vec3 vCityAt;
  varying vec3 vCityFacing;
  flat varying vec3 vCityX;
  flat varying vec3 vCityY;
  uniform sampler2DArray citySheet;
  uniform bool cityRelief;
  const float CITY_SIZE[${SURFACES.length}] = ${glslList(SURFACE_SIZE)};
  const float CITY_RELIEF[${SURFACES.length}] = ${glslList(RELIEF)};
  // Half the square root of the factor is stored.
  vec3 citySample(vec2 uv, float layer) {
    vec3 t = 2.0 * texture(citySheet, vec3(uv, layer)).rgb;
    return t * t;
  }
  float cityShade = 1.0;
#endif
`

const FRAGMENT_COLOR = /* glsl */ `
#ifdef CITY_SHEET
  int cityKind = int(vCityLayer + 0.5);
  vec3 cityAway = abs(vCityFacing);
  // Look at the surface straight on: from above, from the front or from the side.
  bool cityTop = cityAway.y > max(cityAway.x, cityAway.z);
  bool citySide = !cityTop && cityAway.x > cityAway.z;
  vec2 cityFlat = cityTop ? vCityAt.xz : citySide ? vCityAt.zy : vCityAt.xy;
  bool cityPane = cityKind == ${SURFACES.indexOf('window')};
  vec2 cityUv = cityPane ? vCityPane : cityFlat / CITY_SIZE[cityKind];
  vec3 cityTint = citySample(cityUv, float(cityKind));
#ifdef CITY_GROUND
  // A second, much larger look at the same square hides that it repeats.
  cityTint *= mix(vec3(1.0), citySample(cityUv * 0.137 + 0.31, float(cityKind)), 0.5);
  if (cityKind == ${SURFACES.indexOf('asphalt')}) {
    // The streets run along the edges of 20-unit blocks, in step from bank to bank of the lake.
    float cityAlong = vCityAt.z < 9.0 ? vCityAt.z + 4.0 : min(vCityAt.z - 2.0, 70.0);
    cityTint *= citySample(vec2(vCityAt.x, cityAlong) / CITY_SIZE[${SURFACES.indexOf('street')}], ${SURFACES.indexOf('street')}.0);
  }
#endif
  if (cityKind == ${SURFACES.indexOf('grass')}) {
    // A lawn is never one green: finer blades close by, and worn, lush and dry patches from afar.
    vec3 cityBlades = citySample(cityUv * 3.7 + 0.13, float(cityKind));
    cityTint *= mix(vec3(1.0), cityBlades, 0.6 * (1.0 - smoothstep(30.0, 90.0, length(vViewPosition))));
    float cityPatch = dot(citySample(cityUv * 0.071 + 0.4, float(cityKind)), vec3(0.3, 0.6, 0.1));
    float cityWide = dot(citySample(cityUv * 0.019 + 0.7, float(cityKind)), vec3(0.3, 0.6, 0.1));
    float cityDry = clamp((cityPatch * cityWide - 1.0) * 2.6, -1.0, 1.0);
    cityTint *= cityDry > 0.0 ? mix(vec3(1.0), vec3(1.12, 1.03, 0.8), cityDry) : mix(vec3(1.0), vec3(0.72, 0.86, 0.66), -cityDry);
  }
#ifdef CITY_LEAFY
  if (cityKind == ${SURFACES.indexOf('foliage')}) {
    // The edge of a crown is cut along its leaves, with sky in the gaps.
    float cityFaceOn = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    if (dot(cityTint, vec3(0.3, 0.6, 0.1)) < 1.08 * (1.0 - smoothstep(0.12, 0.6, cityFaceOn))) discard;
  }
#endif
  if (cityKind == ${SURFACES.indexOf('sand')} || cityKind == ${SURFACES.indexOf('grass')}) {
    // Wet at the water's edge.
    cityTint *= mix(0.62, 1.0, smoothstep(-0.22, 0.12, vCityAt.y));
  }
  cityShade = dot(cityTint, vec3(0.3, 0.6, 0.1));
  diffuseColor.rgb *= cityTint;
#endif
  // Corners and the foot of a wall are a little dull even in the sun.
  diffuseColor.rgb *= mix(0.8, 1.0, vCityOpen);
`

const FRAGMENT_ROUGHNESS = /* glsl */ `
#ifdef CITY_SHEET
  // Blinds, frames and floor slabs behind glass are paler than the glass, and do not mirror the sky.
  if (cityPane || cityKind == ${SURFACES.indexOf('curtain')})
    roughnessFactor = mix(roughnessFactor, 0.7, smoothstep(1.3, 2.2, cityShade));
  else roughnessFactor = clamp(roughnessFactor + 0.22 * (1.0 - cityShade), 0.05, 1.0);
#endif
`

const FRAGMENT_NORMAL = /* glsl */ `
#ifdef CITY_SHEET
  float cityDepth = cityRelief ? CITY_RELIEF[cityKind] : 0.0;
  // Relief fades out where the surface is too far away for it to show.
  cityDepth *= 1.0 - smoothstep(70.0, 130.0, length(vViewPosition));
  if (cityDepth > 0.001) {
    vec3 cityZ = cross(vCityX, vCityY);
    vec3 cityU = citySide ? cityZ : vCityX;
    vec3 cityV = cityTop ? cityZ : vCityY;
    const float cityStep = 1.5 / 512.0;
    const vec3 cityGrey = vec3(0.3, 0.6, 0.1);
    float cityHere = dot(citySample(cityUv, float(cityKind)), cityGrey);
    float cityRight = dot(citySample(cityUv + vec2(cityStep, 0.0), float(cityKind)), cityGrey);
    float cityAbove = dot(citySample(cityUv + vec2(0.0, cityStep), float(cityKind)), cityGrey);
    vec2 citySlope = clamp((vec2(cityRight, cityAbove) - cityHere) * cityDepth / (cityStep * CITY_SIZE[cityKind]), -1.2, 1.2);
    normal = normalize(normal - cityU * citySlope.x - cityV * citySlope.y);
  }
#endif
`

const FRAGMENT_LIGHT = /* glsl */ `
  // Closed-in places get less light from the sky; what does arrive has bounced off the walls around.
  vec3 cityBounce = max(vec3(vCityOpen), ((vCityOpen * (2.04 * diffuseColor.rgb - 0.33) - (4.8 * diffuseColor.rgb - 0.64)) * vCityOpen + (2.76 * diffuseColor.rgb + 0.69)) * vCityOpen);
  reflectedLight.indirectDiffuse *= cityBounce;
  reflectedLight.indirectSpecular *= vCityOpen;
`

/** The three.js shader with the City's surfaces worked in. */
export function addSurfaces(shader: { vertexShader: string; fragmentShader: string }): void {
  const after = (source: string, chunk: string, code: string) => {
    const at = `#include <${chunk}>`
    if (!source.includes(at)) throw new Error(`three.js shader has no ${chunk}`)
    return source.replace(at, `${at}\n${code}`)
  }
  shader.vertexShader = after(
    after(shader.vertexShader, 'common', VERTEX_HEAD),
    'begin_vertex',
    VERTEX_BODY
  )
  let fragment = after(shader.fragmentShader, 'common', FRAGMENT_HEAD)
  fragment = after(fragment, 'color_fragment', FRAGMENT_COLOR)
  fragment = after(fragment, 'roughnessmap_fragment', FRAGMENT_ROUGHNESS)
  fragment = after(fragment, 'normal_fragment_maps', FRAGMENT_NORMAL)
  shader.fragmentShader = after(fragment, 'aomap_fragment', FRAGMENT_LIGHT)
}

/** A sheet in which every surface leaves its colour as it is, until the real one arrives. */
function plainSheet(): THREE.DataArrayTexture {
  const sheet = new THREE.DataArrayTexture(
    new Uint8Array(SURFACES.length * 4).fill(128),
    1,
    1,
    SURFACES.length
  )
  sheet.needsUpdate = true
  return sheet
}

/** Cut the picture into its squares, each `side` pixels wide, as one repeating texture. */
function sheetOf(picture: CanvasImageSource, side: number): THREE.DataArrayTexture {
  const canvas = document.createElement('canvas')
  canvas.width = side
  canvas.height = side * SURFACES.length
  const paint = canvas.getContext('2d', { willReadFrequently: true })
  if (!paint) return plainSheet()
  paint.drawImage(picture, 0, 0, canvas.width, canvas.height)
  const { data } = paint.getImageData(0, 0, canvas.width, canvas.height)
  const sheet = new THREE.DataArrayTexture(new Uint8Array(data.buffer), side, side, SURFACES.length)
  sheet.wrapS = sheet.wrapT = THREE.RepeatWrapping
  sheet.magFilter = THREE.LinearFilter
  sheet.minFilter = THREE.LinearMipmapLinearFilter
  sheet.generateMipmaps = true
  sheet.anisotropy = side >= 512 ? 8 : 4
  sheet.needsUpdate = true
  // The graphics chip has its own copy once it is drawn.
  sheet.onUpdate = () => {
    sheet.image.data = null as unknown as Uint8Array<ArrayBuffer>
    sheet.onUpdate = null
  }
  return sheet
}

export interface CitySurfaces {
  /**
   * Give a material its surface. Models carry theirs in their points (`points`); anything else is one
   * `surface` all over. `leafy` cuts the edges of crowns along their leaves. `ground` lays it in the City's coordinates instead of the piece's own.
   */
  dress: (
    material: THREE.Material,
    how: { points: true; leafy?: boolean } | { surface: Surface; ground?: boolean }
  ) => void
  /** Dress every mesh under `root`, by what its points carry; plain ones become `surface`. */
  dressAll: (root: THREE.Object3D, surface?: Surface, leafy?: boolean) => void
  setDetail: (detail: SurfaceDetail) => void
  dispose: () => void
}

/** `extend` adds to the shader of every material after its surface has been worked in. */
export function createSurfaces(
  sheetUrl: string,
  extend?: (
    shader: Parameters<THREE.Material['onBeforeCompile']>[0],
    material: THREE.Material
  ) => void
): CitySurfaces {
  const sheet: { value: THREE.DataArrayTexture } = { value: plainSheet() }
  const dressed = new Set<THREE.Material>()
  let detail: SurfaceDetail = 'rich'
  /** A switch, not a program of its own: building every program again would stop the City for seconds. */
  const relief = { value: true }
  let alive = true
  const picture = new Image()
  const cut = () => {
    if (!alive || detail === 'flat' || !picture.complete || picture.naturalWidth === 0) return
    sheet.value.dispose()
    sheet.value = sheetOf(picture, SHEET_SIDE[detail])
  }
  // Without the sheet the City keeps its plain colours.
  picture.onload = cut
  picture.src = sheetUrl

  const dress: CitySurfaces['dress'] = (material, how) => {
    if (!(material instanceof THREE.MeshStandardMaterial) || dressed.has(material)) return
    dressed.add(material)
    material.addEventListener('dispose', () => dressed.delete(material))
    const points = 'points' in how
    const leafy = points && how.leafy === true
    const ground = !points && how.ground === true
    const surface = { value: points ? 0 : SURFACES.indexOf(how.surface) }
    material.onBeforeCompile = (shader) => {
      shader.uniforms.citySheet = sheet
      shader.uniforms.citySurface = surface
      shader.uniforms.cityRelief = relief
      const defines: string[] = []
      if (points) defines.push('CITY_POINTS')
      if (leafy) defines.push('CITY_LEAFY')
      if (ground) defines.push('CITY_GROUND')
      if (detail !== 'flat') defines.push('CITY_SHEET')
      const head = defines.map((d) => `#define ${d}\n`).join('')
      addSurfaces(shader)
      extend?.(shader, material)
      shader.vertexShader = head + shader.vertexShader
      shader.fragmentShader = head + shader.fragmentShader
    }
    material.customProgramCacheKey = () => `city|${points}|${leafy}|${ground}|${detail !== 'flat'}`
    material.needsUpdate = true
  }

  return {
    dress,
    dressAll: (root, surface = 'paint', leafy = false) =>
      root.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        const points = mesh.geometry.hasAttribute(SURFACE_ATTRIBUTE)
        for (const m of [mesh.material].flat()) dress(m, points ? { points, leafy } : { surface })
      }),
    setDetail: (next) => {
      if (next === detail) return
      const newProgram = next === 'flat' || detail === 'flat'
      detail = next
      relief.value = next === 'rich'
      if (next === 'flat') {
        sheet.value.dispose()
        sheet.value = plainSheet()
      } else cut()
      if (newProgram) for (const m of dressed) m.needsUpdate = true
    },
    dispose: () => {
      alive = false
      picture.onload = null
      sheet.value.dispose()
      dressed.clear()
    },
  }
}

// SPDX-License-Identifier: AGPL-3.0-only
// The sky over the City: a pale haze along the horizon with far hills in it, and soft clouds above that
// drift slowly. It is drawn last, only where nothing stands in front, and nothing is downloaded for it.
import * as THREE from 'three'
import type { CityLight } from './cityLight'
import { EVENING, PALETTE, SKY } from './cityPalette'

const VERTEX = /* glsl */ `
  varying vec3 vWay;
  void main() {
    vWay = position;
    // Around the eye, wherever it goes, and behind everything else.
    vec4 at = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = at.xyww;
  }
`
const FRAGMENT = /* glsl */ `
  varying vec3 vWay;
  uniform vec3 horizon;
  uniform vec3 zenith;
  uniform vec3 cloudLit;
  uniform vec3 cloudShade;
  uniform vec3 sunColor;
  uniform vec3 sunWay;
  uniform vec3 hills;
  uniform float skyTime;
  uniform float cloudy;
  float chance(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
  }
  float billow(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 9.7; a *= 0.5; }
    return v;
  }
  void main() {
    vec3 way = normalize(vWay);
    float up = max(way.y, 0.0);
    vec3 color = mix(horizon, zenith, 1.0 - pow(1.0 - up, 3.5));
    // The air glows a little towards the sun.
    float toSun = max(dot(way, sunWay), 0.0);
    color += sunColor * (0.10 * pow(toSun, 6.0) + 0.35 * pow(toSun, 90.0));
    if (way.y > 0.004) {
      // Clouds lie on a level sheet overhead, so they draw together towards the horizon.
      vec2 at = way.xz / (way.y + 0.16) * 1.5 + vec2(skyTime * 0.004, skyTime * 0.0016);
      float thick = billow(at * 1.35 + 0.6 * noise(at * 0.7));
      float cover = smoothstep(1.0 - cloudy, 1.24 - cloudy, thick) * smoothstep(0.012, 0.13, way.y);
      float lit = clamp(0.55 + 1.9 * (thick - billow((at + sunWay.xz * 0.16) * 1.35 + 0.6 * noise(at * 0.7))), 0.0, 1.0);
      vec3 cloud = mix(cloudShade, cloudLit, lit);
      color = mix(color, mix(horizon, cloud, smoothstep(0.02, 0.3, way.y)), cover * 0.88);
    }
    // Two rows of far hills, the further one paler, north and west of the City.
    float round = atan(way.x, -way.z);
    float side = smoothstep(2.2, 1.2, abs(round + 0.35));
    float back = 0.022 * side * (0.45 + noise(vec2(round * 5.0, 3.0)) * 0.8 + 0.25 * noise(vec2(round * 17.0, 8.0)));
    float front = 0.014 * side * (0.2 + noise(vec2(round * 7.0, 21.0)) + 0.3 * noise(vec2(round * 26.0, 5.0)));
    color = mix(color, mix(horizon, hills, 0.24), smoothstep(back, back - 0.0016, way.y) * step(0.0005, back));
    color = mix(color, mix(horizon, hills, 0.42), smoothstep(front, front - 0.0016, way.y) * step(0.0005, front));
    // Haze lies along the sea and hides where it ends.
    color = mix(color, horizon, 1.0 - smoothstep(-0.002, 0.011, way.y));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

const LOOK = {
  day: {
    horizon: PALETTE.sky,
    zenith: SKY.zenith,
    lit: SKY.cloud,
    shade: SKY.cloudShade,
    sun: SKY.sunGlow,
    hills: SKY.hills,
  },
  evening: {
    horizon: EVENING.horizon,
    zenith: EVENING.zenith,
    lit: SKY.eveningCloud,
    shade: SKY.eveningCloudShade,
    sun: EVENING.sun,
    hills: SKY.eveningHills,
  },
} as const

export interface SkyDome {
  mesh: THREE.Mesh
  set: (light: CityLight, sun: THREE.Vector3) => void
  step: (seconds: number) => void
}

export function createSkyDome(): SkyDome {
  const color = () => ({ value: new THREE.Color() })
  const uniforms = {
    horizon: color(),
    zenith: color(),
    cloudLit: color(),
    cloudShade: color(),
    sunColor: color(),
    hills: color(),
    sunWay: { value: new THREE.Vector3(0, 1, 0) },
    skyTime: { value: 0 },
    cloudy: { value: 0.5 },
  }
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(100, 48, 32),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      depthFunc: THREE.LessEqualDepth,
    })
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  mesh.raycast = () => {}
  const set: SkyDome['set'] = (light, sun) => {
    const look = LOOK[light]
    uniforms.horizon.value.set(look.horizon)
    uniforms.zenith.value.set(look.zenith)
    uniforms.cloudLit.value.set(look.lit)
    uniforms.cloudShade.value.set(look.shade)
    uniforms.sunColor.value.set(look.sun)
    uniforms.hills.value.set(look.hills)
    uniforms.sunWay.value.copy(sun).normalize()
    uniforms.cloudy.value = light === 'evening' ? 0.46 : 0.5
  }
  return { mesh, set, step: (seconds) => (uniforms.skyTime.value = seconds) }
}

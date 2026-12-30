// SPDX-License-Identifier: AGPL-3.0-only
// The still picture of the City behind the flat map, and where each place is on it. The picture is
// taken from the 3D City with this camera, so a point of the City lands on the same spot in both.
// Take the picture again when buildings move or change.
import { PALETTE } from './cityPalette'

export const CITY_PICTURE = {
  src: '/images/world/city-map.webp',
  width: 2400,
  height: 1500,
  /** The sea's colour at the picture's edge, continued around it. */
  sea: PALETTE.pictureSea,
}

export const PICTURE_CAMERA = {
  fov: 24,
  position: [16, 410, 319],
  target: [16, 0, 13],
} as const

type V3 = readonly [number, number, number]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a: V3): V3 => {
  const n = Math.sqrt(dot(a, a))
  return [a[0] / n, a[1] / n, a[2] / n]
}

const forward = unit(sub(PICTURE_CAMERA.target, PICTURE_CAMERA.position))
const right = unit(cross(forward, [0, 1, 0]))
const up = cross(right, forward)
const tan = Math.tan((PICTURE_CAMERA.fov * Math.PI) / 360)

/** Where a point of the City is on the picture, as parts of its width and height (0 to 1). */
export function onPicture(x: number, y: number, z: number): readonly [number, number] {
  const d = sub([x, y, z], PICTURE_CAMERA.position)
  const depth = dot(d, forward) * tan
  const aspect = CITY_PICTURE.width / CITY_PICTURE.height
  return [0.5 + dot(d, right) / (2 * depth * aspect), 0.5 - dot(d, up) / (2 * depth)]
}

/** The name on the map: the start of a long name ("Power plant" for "Power plant & substation"). */
export const mapName = (name: string) => name.split(/ & | everyone /)[0]

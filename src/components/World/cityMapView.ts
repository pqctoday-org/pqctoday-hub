// SPDX-License-Identifier: AGPL-3.0-only
// How much of the City's picture the flat map shows, and how its names keep apart. The map opens on
// every place, clear of the controls around it; zooming out ends at the whole island with its coast.
import { ALL_BUILDINGS, type CityBuilding } from './cityBuildings'
import { CITY_PICTURE, mapName, onPicture } from './cityPicture'

export interface MapView {
  /** Pixels per picture width. */
  w: number
  /** The picture point in the middle of the screen. */
  cx: number
  cy: number
}

export interface Size {
  w: number
  h: number
}

/** The pixels at each edge that controls and cards keep for themselves. */
export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

interface Part {
  x0: number
  x1: number
  y0: number
  y1: number
}

export const PICTURE_RATIO = CITY_PICTURE.height / CITY_PICTURE.width

/** Below this width the names in full would cover each other: the short ones take their place. */
export const FULL_NAMES_WIDTH = 1390

/** From this width on a phone has names on the map; below it, numbers and a list. */
export const PHONE_NAMES_WIDTH = 1300

/** The part of the picture that holds every place, from the roofs at the back to the airport. */
const PLACES: Part = { x0: 0.23, x1: 0.848, y0: 0.158, y1: 0.828 }
/** Room for the names under the last row of places, in pixels. */
const LAST_NAMES = 20
/** The whole island with its coast, and the launch site's own island. */
const ISLAND: Part = { x0: 0.115, x1: 0.89, y0: 0.095, y1: 0.965 }
/** On a phone the empty east coast runs off the edge, so that the places stand further apart. */
const PHONE_ISLAND: Part = { x0: 0.165, x1: 0.865, y0: 0.115, y1: 0.93 }

/** The largest view that keeps a part of the picture clear of the edges, in the middle of its room. */
export function fitPart(part: Part, size: Size, inset: Insets, under = 0): MapView {
  const roomW = Math.max(120, size.w - inset.left - inset.right)
  const roomH = Math.max(120, size.h - inset.top - inset.bottom - under)
  const w = Math.min(roomW / (part.x1 - part.x0), roomH / ((part.y1 - part.y0) * PICTURE_RATIO))
  return {
    w,
    cx: (part.x0 + part.x1) / 2 - (inset.left - inset.right) / 2 / w,
    cy: (part.y0 + part.y1) / 2 - (inset.top - inset.bottom - under) / 2 / (w * PICTURE_RATIO),
  }
}

export const everyPlace = (size: Size, inset: Insets) => fitPart(PLACES, size, inset, LAST_NAMES)
export const wholeIsland = (size: Size, inset: Insets) => fitPart(ISLAND, size, inset)
export const phoneIsland = (size: Size, inset: Insets) => fitPart(PHONE_ISLAND, size, inset)

/** The height the whole island takes on a phone of this width. */
export const phoneIslandHeight = (width: number) =>
  (width / (PHONE_ISLAND.x1 - PHONE_ISLAND.x0)) *
  PICTURE_RATIO *
  (PHONE_ISLAND.y1 - PHONE_ISLAND.y0)

/** Names of one word or two, for a map too small for the longer ones. */
const SHORT_NAMES: Readonly<Record<string, string>> = {
  'digital-asset-exchange-custody-vault': 'Digital assets',
  'insurance-office': 'Insurance',
  'software-company': 'Software',
  'university-campus': 'University',
}

export const shortMapName = (b: Pick<CityBuilding, 'id' | 'name'>): string =>
  Object.hasOwn(SHORT_NAMES, b.id) ? SHORT_NAMES[b.id] : mapName(b.name)

/** Each place's number, from the back of the City to the front, and from west to east. */
export const MAP_NUMBER: ReadonlyMap<string, number> = new Map(
  [...ALL_BUILDINGS].sort((a, b) => a.z - b.z || a.x - b.x).map((b, i) => [b.id, i + 1])
)

/** Where a place's name stands, as parts of the picture. */
export function nameSpot(b: CityBuilding): readonly [number, number] {
  const half = b.size / 2 + 0.5
  return onPicture(b.x, 0, b.z + Math.min(half, 7))
}

/** About how wide a short name is drawn, with its box, in pixels. */
export const nameWidth = (name: string, marked: boolean) =>
  name.length * 6.3 + 9 + (marked ? 14 : 0)

/**
 * How far each short name steps aside, in pixels, so that neighbours in a row do not cover each other.
 * The names share the step: each moves only as far as it must.
 */
export function spreadNames(
  buildings: readonly CityBuilding[],
  w: number,
  marked: (b: CityBuilding) => boolean
): Map<string, number> {
  const names = buildings.map((b) => {
    const [x, y] = nameSpot(b)
    return {
      id: b.id,
      home: x * w,
      x: x * w,
      y: y * w * PICTURE_RATIO,
      half: nameWidth(shortMapName(b), marked(b)) / 2,
    }
  })
  const rows: (typeof names)[] = []
  for (const n of [...names].sort((a, b) => a.y - b.y)) {
    const row = rows.at(-1)
    if (row && n.y - row[0].y < 16) row.push(n)
    else rows.push([n])
  }
  for (const row of rows) {
    row.sort((a, b) => a.home - b.home)
    for (let pass = 0; pass < 40; pass++)
      for (let i = 1; i < row.length; i++) {
        const [a, b] = [row[i - 1], row[i]]
        const over = a.half + b.half + 2 - (b.x - a.x)
        if (over > 0.1) {
          a.x -= over / 2
          b.x += over / 2
        }
      }
  }
  return new Map(names.map((n) => [n.id, Math.round(n.x - n.home)]))
}

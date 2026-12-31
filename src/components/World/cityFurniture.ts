// SPDX-License-Identifier: AGPL-3.0-only
// What stands along the City's streets: signals at the main crossings, shelters where the buses run,
// benches in the parks and bollards on the quay. Plain data, like the rest of the plan, so tests can
// check that nothing stands in a road.
import {
  BRIDGE_XS,
  KERB,
  LOT,
  NORTH_GRID_Z,
  PARK_LAWN,
  PITCH,
  RIVER_MAX_Z,
  RIVER_MIN_Z,
  ROAD,
  SOUTH_GRID_Z,
  cityLots,
  cityPieces,
  type Piece,
} from './cityLayout'
import { PAINT } from './cityPalette'
import { FRONTAGE } from './cityPeople.data'

/** The crossings with zebra stripes: Congress Avenue and the streets either side of it. */
export const MAIN_CROSSINGS = {
  xs: [-20, 0, 20],
  zs: [-44, -24, -4, 22],
} as const

/** Small things a slow computer does without. */
export const LOW_DETAIL_HIDES: ReadonlySet<string> = new Set([
  'bench',
  'bollard',
  'bus-shelter',
  'cafe-table',
  'cycle-rack',
  'litter-bin',
  'picnic-table',
  'planter',
  'traffic-light',
])

/** Top of the quay wall. */
const QUAY_Y = 0.19
/** Street centre to where a post stands on the pavement. */
const AT_KERB = ROAD / 2 + 0.4

/** One signal for each way in, on the driver's right, facing them. */
function signals(): Piece[] {
  const lots = cityLots()
  const onLot = (x: number, z: number) =>
    lots.some((l) => Math.abs(x - l.x) <= l.w / 2 && Math.abs(z - l.z) <= l.d / 2)
  const pieces: Piece[] = []
  for (const cx of MAIN_CROSSINGS.xs)
    for (const cz of MAIN_CROSSINGS.zs)
      for (const [dx, dz, back] of [
        // Two corners have a street lamp close by, the other two a tree, which needs more room.
        [0, -1, 5],
        [0, 1, 5],
        [1, 0, 5.9],
        [-1, 0, 5.9],
      ]) {
        const x = cx - dx * back - dz * AT_KERB
        const z = cz - dz * back + dx * AT_KERB
        if (onLot(x, z)) pieces.push({ model: 'traffic-light', x, z, turn: Math.atan2(-dx, -dz) })
      }
  return pieces
}

/** Shelters on the two lakeside avenues, where the pavement is wide and no door is behind them. */
function shelters(): Piece[] {
  const north = NORTH_GRID_Z[NORTH_GRID_Z.length - 1]
  const south = SOUTH_GRID_Z[0]
  const edge = LOT / 2 - 0.75
  return [
    ...[-70, -30, 30].map((x) => ({ x: x + 3.4, z: north + edge, turn: 0 })),
    ...[-10, 30, 50].map((x) => ({ x: x + 1, z: south - edge, turn: Math.PI })),
  ].map((p) => ({ model: 'bus-shelter', ...p }))
}

/** Bollards along the quay between the avenues and the lake downtown, clear of the bridges. */
function bollards(): Piece[] {
  const pieces: Piece[] = []
  for (const z of [RIVER_MIN_Z - 0.3, RIVER_MAX_Z + 0.3])
    for (let x = GRID_FROM; x <= GRID_TO; x += 2.5)
      if (BRIDGE_XS.every((bx) => Math.abs(x - bx) > ROAD / 2 + 2))
        pieces.push({ model: 'bollard', x, z, y: QUAY_Y, turn: 0 })
  return pieces
}
const GRID_FROM = -3 * PITCH + ROAD
const GRID_TO = 3 * PITCH

/** Benches on the path of each park: place in the park, and turn. */
const BENCHES = [
  [-2.3, -0.95, 0],
  [-2.7, 0.55, Math.PI],
  [3.4, 0.55, Math.PI],
] as const

function benches(parks: Piece[]): Piece[] {
  return parks.flatMap((park) => {
    const way = Math.cos(park.turn)
    return BENCHES.map(([dx, dz, turn]) => ({
      model: 'bench',
      x: park.x + way * dx,
      z: park.z + way * dz,
      y: KERB + PARK_LAWN,
      turn: park.turn + turn,
    }))
  })
}

/** On the paved edges of each park: tables to eat at, somewhere to leave a bicycle, and a bin. */
const PARK_EDGE: readonly (readonly [model: string, x: number, z: number, turn: number])[] = [
  ['picnic-table', -2.5, 5, 0],
  ['picnic-table', 1.9, 4.9, 0.3],
  ['litter-bin', 0, 4.4, 0],
  ['cycle-rack', -2.6, -4.8, 0],
  ['cafe-table', 0.8, -5.1, 0.5],
  ['cafe-table', 3, -4.9, 1.4],
]
function parkEdges(parks: Piece[]): Piece[] {
  return parks.flatMap((park, i) =>
    PARK_EDGE.map(([model, dx, dz, turn]) => ({
      model,
      x: park.x + dx,
      z: park.z + dz,
      y: KERB,
      turn: turn * (1 + (i % 3)),
      ...(model === 'cafe-table' && { paint: PAINT.parasols[i % PAINT.parasols.length] }),
    }))
  )
}

/** Planters and bins along the pavements in front of the places that open. */
function frontages(): Piece[] {
  return FRONTAGE.map(([model, x, z]) => ({ model, x, z, y: KERB, turn: 0 }))
}

export function cityFurniture(): Piece[] {
  const parks = cityPieces().filter((p) => p.model === 'park')
  return [
    ...signals(),
    ...shelters(),
    ...bollards(),
    ...benches(parks),
    ...parkEdges(parks),
    ...frontages(),
  ]
}

/** Where a street lamp's light is: along its arm from the middle of the model, and above the kerb. */
export const LAMP_HEAD = { along: 0.29, up: 3.81 }

/** The light of every street lamp, in the City's coordinates. */
export function cityLampPositions(): { x: number; y: number; z: number }[] {
  return cityPieces()
    .filter((p) => p.model === 'lamp')
    .map((p) => ({
      x: p.x + Math.cos(p.turn) * LAMP_HEAD.along,
      y: (p.y ?? KERB) + LAMP_HEAD.up,
      z: p.z - Math.sin(p.turn) * LAMP_HEAD.along,
    }))
}

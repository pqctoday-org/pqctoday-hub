// SPDX-License-Identifier: AGPL-3.0-only
// The city's plan: districts laid out like a real town (a tall downtown, civic buildings around it, homes and
// shops to the west, industry and the port along the river to the east, the airport and the launch site on the
// outskirts), its streets, and the ordinary buildings, trees and traffic that fill the blocks between the
// buildings you can open. Plain data, so the plan can be tested without a browser.

import { ALL_BUILDINGS } from './cityBuildings'

/** Street grid: block centres every PITCH units, streets ROAD wide between the blocks. */
export const PITCH = 20
export const ROAD = 6
export const LOT = PITCH - ROAD
export const GRID_X = [-80, -60, -40, -20, 0, 20, 40, 60]
export const GRID_Z = [-70, -50, -30, -10, 10, 30]
/** Where the land meets the river, and the railway line south of the town. */
export const SHORE_X = 74
export const RAIL_Z = 50
/** The airport road runs south from the town along this line. */
export const AIRPORT_ROAD_X = -30
export const LAND = { minX: -104, maxX: SHORE_X, minZ: -94, maxZ: 96 }
/** Height of the kerb: lots stand this much above the street. */
export const KERB = 0.3

/** What fills a block that has no building you can open. */
export type FillKind = 'downtown' | 'tall' | 'midrise' | 'rows' | 'suburb' | 'park' | 'industrial'

export interface Lot {
  x: number
  z: number
  w: number
  d: number
  /** The building you can open on this lot, or what fills it. */
  buildingId?: string
  fill?: FillKind
  ground: 'pavement' | 'lawn' | 'yard'
}

/**
 * The district map, one row per street-block row from north (top) to south. Codes: S suburb houses,
 * R townhouse rows, M mid-rise flats above shops, D downtown offices, T tall towers, I industrial sheds,
 * K park, B a building you can open (placed from cityBuildings.ts), - nothing (a lot taken by a larger site).
 */
const MAP = [
  'S S R T T T B -',
  'S R M B B D I I',
  'S B M B B B B B',
  'S R B B D B B I',
  'S B B B B B I B',
  'K S M B M K I -',
]
const FILL: Record<string, FillKind> = {
  S: 'suburb',
  R: 'rows',
  M: 'midrise',
  D: 'downtown',
  T: 'tall',
  I: 'industrial',
  K: 'park',
}
const GROUND: Record<FillKind, Lot['ground']> = {
  downtown: 'pavement',
  tall: 'pavement',
  midrise: 'pavement',
  rows: 'lawn',
  suburb: 'lawn',
  park: 'lawn',
  industrial: 'yard',
}

/** Sites larger than one block: their lot spans what they need. */
const SPECIAL_LOTS: Record<string, { w: number; d: number }> = {
  'power-plant-substation': { w: PITCH + LOT, d: LOT },
  'container-port': { w: 21, d: LOT },
  airport: { w: 108, d: 28 },
  'train-station-railway': { w: 18, d: 11 },
  'launch-site': { w: 20, d: 20 },
}

export function cityLots(): Lot[] {
  const lots: Lot[] = []
  const byCell = new Map(ALL_BUILDINGS.map((b) => [`${b.x},${b.z}`, b]))
  MAP.forEach((row, r) => {
    row.split(' ').forEach((code, c) => {
      const x = GRID_X[c]
      const z = GRID_Z[r]
      if (code === 'B' || code === '-') return
      lots.push({ x, z, w: LOT, d: LOT, fill: FILL[code], ground: GROUND[FILL[code]] })
      if (byCell.has(`${x},${z}`)) throw new Error(`lot ${x},${z} is both a building and ${code}`)
    })
  })
  for (const b of ALL_BUILDINGS) {
    const special = SPECIAL_LOTS[b.id]
    lots.push({
      x: b.x,
      z: b.z,
      w: special?.w ?? LOT,
      d: special?.d ?? LOT,
      buildingId: b.id,
      ground: b.id === 'airport' || b.id === 'launch-site' ? 'yard' : 'pavement',
    })
  }
  return lots
}

/** A street segment, centre line from (x1, z1) to (x2, z2). */
export interface Street {
  x1: number
  z1: number
  x2: number
  z2: number
}

/** Streets run between the blocks; none runs through a site larger than one block (power plant, port). */
export function cityStreets(): Street[] {
  const xs = [GRID_X[0] - PITCH / 2, ...GRID_X.map((x) => x + PITCH / 2)]
  const zs = [GRID_Z[0] - PITCH / 2, ...GRID_Z.map((z) => z + PITCH / 2)]
  const big = ALL_BUILDINGS.filter((b) => SPECIAL_LOTS[b.id]).map((b) => ({
    ...b,
    ...SPECIAL_LOTS[b.id],
  }))
  const through = (x: number, z: number) =>
    big.some((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2)
  const streets: Street[] = []
  for (const x of xs)
    for (let i = 0; i < zs.length - 1; i++)
      if (!through(x, (zs[i] + zs[i + 1]) / 2))
        streets.push({ x1: x, z1: zs[i], x2: x, z2: zs[i + 1] })
  for (const z of zs)
    for (let i = 0; i < xs.length - 1; i++)
      if (!through((xs[i] + xs[i + 1]) / 2, z))
        streets.push({ x1: xs[i], z1: z, x2: xs[i + 1], z2: z })
  return streets
}

/** One ordinary building, tree, lamp, car or boat. */
export interface Piece {
  model: string
  x: number
  z: number
  /** Turn about the vertical axis, radians; 0 faces south (towards the default view). */
  turn: number
  /** Kit pieces share one scale so heights compare; older city pieces are fitted to a width instead. */
  width?: number
  /** Stretch upwards (towers vary in height). */
  tall?: number
}

/** City units per kit unit (one storey of the kit is 0.3, so a storey here is 1.35). */
export const KIT_SCALE = 4.5

/** Small seeded random numbers, so the city looks the same on every visit. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const S = 0
const N = Math.PI

function fillLot(lot: Lot, rand: () => number): Piece[] {
  const at = (model: string, dx: number, dz: number, turn = S, extra: Partial<Piece> = {}) => ({
    model,
    x: lot.x + dx,
    z: lot.z + dz,
    turn,
    ...extra,
  })
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)]
  const tree = (dx: number, dz: number) =>
    at(rand() < 0.3 ? 'tree-pine' : 'tree', dx, dz, rand() * 6)
  switch (lot.fill) {
    case 'downtown':
      return [
        at(pick(['office-a', 'office-c']), -3.2, -3.2, N, { tall: 0.55 + rand() * 0.2 }),
        at('office-b', 3.4, -3.4, N, { tall: 0.42 + rand() * 0.15 }),
        at(pick(['office-a', 'apartment-c']), -3.2, 3.4, S, { tall: 0.5 + rand() * 0.2 }),
        at('office-c', 3.2, 3.4, S, { tall: 0.45 + rand() * 0.2 }),
      ]
    case 'tall':
      return [
        at('office-b', -3.4, -3.4, N, { tall: 0.62 + rand() * 0.18 }),
        at(pick(['office-a', 'office-b']), 3.4, -3.4, N, { tall: 0.6 + rand() * 0.15 }),
        at('office-c', -3, 3.4, S, { tall: 0.6 + rand() * 0.2 }),
        at('office-a', 3.4, 3.4, S, { tall: 0.6 + rand() * 0.2 }),
      ]
    case 'midrise':
      return [
        at('shops', 0, 4.2, S),
        at(pick(['apartment-a', 'apartment-b']), -3.4, -3.2, N),
        at(pick(['apartment-c', 'apartment-b']), 3.6, -3.2, N, { tall: 0.8 }),
      ]
    case 'rows':
      return [
        at('townhouses', -3.5, 4.4, S),
        at('townhouses', 3.6, 4.4, S),
        at('townhouses', -3.5, -4.4, N),
        at('townhouses', 3.6, -4.4, N),
        tree(-1, 0),
        tree(2.5, 0.4),
      ]
    case 'suburb':
      return [
        at(pick(['house', 'house-b']), -3.6, 3.4, S, { width: 6 }),
        at(pick(['house', 'house-b']), 3.6, 3.4, S, { width: 6 }),
        at(pick(['house', 'house-b']), -3.6, -3.4, N, { width: 6 }),
        at(pick(['house', 'house-b']), 3.6, -3.4, N, { width: 6 }),
        tree(-6, 0),
        tree(0, 0.3),
        tree(6, -0.5),
      ]
    case 'park':
      return [
        at('park', 0, 0, rand() < 0.5 ? S : N, { width: 12 }),
        tree(-5.5, -5.5),
        tree(5.5, -5.2),
        tree(-5.2, 5.6),
        tree(5.6, 5.4),
      ]
    case 'industrial':
      return [
        at('warehouse', 0, -3.2, rand() < 0.5 ? S : N),
        at('warehouse', 0.4, 3.6, S),
        at('car-d', -5.6, 0.4, Math.PI / 2),
      ]
    default:
      return []
  }
}

/** Every ordinary piece of the city, the same on every visit. */
export function cityPieces(): Piece[] {
  const rand = seeded(1208)
  const lots = cityLots()
  const pieces: Piece[] = []
  for (const lot of lots) {
    if (lot.fill) pieces.push(...fillLot(lot, rand))
    // Street lamps at the corners of every town lot; trees line the leafy and open-building lots.
    if (!SPECIAL_LOTS[lot.buildingId ?? '']) {
      const e = LOT / 2 - 0.6
      for (const [sx, sz] of [
        [-1, -1],
        [1, 1],
      ])
        pieces.push({
          model: 'lamp',
          x: lot.x + sx * e,
          z: lot.z + sz * e,
          turn: sx > 0 ? 0 : Math.PI,
        })
      if (lot.buildingId)
        for (const [sx, sz] of [
          [1, -1],
          [-1, 1],
        ])
          pieces.push({
            model: 'tree',
            x: lot.x + sx * (e - 0.4),
            z: lot.z + sz * (e - 0.4),
            turn: rand() * 6,
          })
    }
  }
  // Traffic: cars keep to the right-hand lane, a bus runs along the main street.
  const cars = ['car-a', 'car-b', 'car-c', 'car-a', 'car-c']
  for (const st of cityStreets()) {
    const len = Math.hypot(st.x2 - st.x1, st.z2 - st.z1)
    const along = st.x1 === st.x2 ? 'z' : 'x'
    const count = rand() < 0.78 ? 0 : 1
    for (let i = 0; i < count; i++) {
      const t = 0.2 + rand() * 0.6
      const dir = rand() < 0.5 ? 1 : -1
      const lane = (ROAD / 4) * dir
      const x = along === 'x' ? st.x1 + (st.x2 - st.x1) * t : st.x1 - lane
      const z = along === 'z' ? st.z1 + (st.z2 - st.z1) * t : st.z1 + lane
      // A kit car points along +x, so a turn of 0 drives east.
      const turn = along === 'x' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? -Math.PI / 2 : Math.PI / 2
      if (len > 8) pieces.push({ model: cars[Math.floor(rand() * cars.length)], x, z, turn })
    }
  }
  pieces.push({ model: 'bus', x: -6, z: GRID_Z[3] + PITCH / 2 + ROAD / 4, turn: 0 })
  pieces.push({ model: 'bus', x: 2, z: GRID_Z[1] + PITCH / 2 - ROAD / 4, turn: Math.PI })
  // Cargo boats on the river in three separated shipping lanes (16 units apart, clear of each other and the launch island).
  for (const [x, z, turn] of [
    [82, 40, Math.PI / 2],
    [98, -10, -Math.PI / 2],
    [114, -30, Math.PI / 2],
  ])
    pieces.push({ model: 'boat', x, z, turn, width: 13 })
  // A tree belt along the railway and the town's west edge.
  for (let x = LAND.minX + 6; x < SHORE_X - 20; x += 7)
    if (Math.abs(x - 40) > 12 && Math.abs(x - AIRPORT_ROAD_X) > 6)
      pieces.push({ model: 'tree', x, z: RAIL_Z - 4.5, turn: rand() * 6 })
  for (let z = LAND.minZ + 8; z < RAIL_Z - 6; z += 8)
    pieces.push({ model: 'tree-pine', x: GRID_X[0] - PITCH / 2 - 5, z, turn: rand() * 6 })
  return pieces
}

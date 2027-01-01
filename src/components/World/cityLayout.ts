// SPDX-License-Identifier: AGPL-3.0-only
// The city's plan: an Austin-to-Texas-Coast miniature — UT Forty Acres & the Capitol Complex to the north,
// Downtown towers along Congress Avenue (x = 0) down to Cesar Chavez, Lady Bird Lake / Colorado River
// flowing east–west across the city under the Pennybacker, Congress Ave, and I-35 bridges before widening into
// the Southeast Texas Gulf / Boca Chica Bay (container port, shipping lanes, and coastal launch pad),
// Zilker Park, South Congress (SoCo), Giga corridor, CapMetro rail, and Austin-Bergstrom Airport to the south.
// Plain data, so the plan can be tested without a browser.

import { ALL_BUILDINGS } from './cityBuildings'
import { PAINT } from './cityPalette'

/** Street grid: block centres every PITCH units, streets ROAD wide between the blocks. */
export const PITCH = 20
export const ROAD = 6
export const LOT = PITCH - ROAD
export const GRID_X = [-70, -50, -30, -10, 10, 30, 50, 70]
export const NORTH_GRID_Z = [-74, -54, -34, -14]
export const SOUTH_GRID_Z = [32, 52]
export const GRID_Z = [...NORTH_GRID_Z, ...SOUTH_GRID_Z]

/** Lady Bird Lake / Colorado River channel cutting east–west across the city. */
export const RIVER_MIN_Z = 0
export const RIVER_MAX_Z = 18
export const RIVER_Z = (RIVER_MIN_Z + RIVER_MAX_Z) / 2
export const RIVER_W = RIVER_MAX_Z - RIVER_MIN_Z

/** Three Austin bridges crossing Lady Bird Lake: the Pennybacker arch (-60), Congress Ave (0), and I-35 (40).
 * The real Pennybacker stands a few miles upstream; the miniature brings it into view. */
export const BRIDGE_XS = [-60, 0, 40] as const

/** The model of each bridge, by x. */
export const BRIDGE_MODELS: Record<(typeof BRIDGE_XS)[number], string> = {
  [-60]: 'bridge-pennybacker',
  0: 'bridge-congress',
  40: 'bridge-interstate',
}
/** Height of the road surface on the streets. */
export const STREET_Y = 0.04
const DECK_LENGTH = 20
const DECK_RISE = 1.6
const DECK_RAMP = 6

/** Height of the road surface at a point; the raised decks climb smoothly from both banks.
 * The bridge models are built to this same curve. */
export function deckHeight(x: number, z: number): number {
  const onBridge = BRIDGE_XS.some((bx) => Math.abs(x - bx) <= ROAD / 2)
  if (!onBridge) return STREET_Y
  const t = Math.min(1, Math.max(0, (DECK_LENGTH / 2 - Math.abs(z - RIVER_Z)) / DECK_RAMP))
  return STREET_Y + DECK_RISE * t * t * (3 - 2 * t)
}

/** Slope of the road surface along z (rise per unit travelled south). */
export function deckSlope(x: number, z: number): number {
  return (deckHeight(x, z + 0.1) - deckHeight(x, z - 0.1)) / 0.2
}

/** Where Southeast Austin meets the Texas Gulf Bay, plus the rail corridor and airport road. */
export const SHORE_X = 84
export const GULF_MAX_X = 144
export const RAIL_Z = 68
export const AIRPORT_ROAD_X = 20
export const LAND = { minX: -94, maxX: SHORE_X, minZ: -94, maxZ: 106 }
/** Round a place picked out by a filter: pale paving up to here from its lot, and its ring up to there. */
export const RING_GAP = 1.3
export const RING_REACH = 2.7

interface StopPart {
  part: 'bank' | 'post' | 'beam' | 'stripe'
  w: number
  d: number
  h: number
  x: number
  /** Its underside. */
  y: number
  z: number
}

/** The buffer stop at each end of the railway: a striped beam on two posts before a bank of gravel. */
export function bufferStops(from: number, to: number): StopPart[] {
  return [
    { end: from, out: -1 },
    { end: to, out: 1 },
  ].flatMap(({ end, out }): StopPart[] => [
    { part: 'bank', w: 3.4, d: 4.6, h: 0.5, x: end + out * 1.7, y: 0, z: RAIL_Z },
    { part: 'bank', w: 1.8, d: 3.4, h: 0.5, x: end + out * 1.9, y: 0.5, z: RAIL_Z },
    ...[-0.8, 0.8].map((dz): StopPart => ({
      part: 'post',
      w: 0.4,
      d: 0.4,
      h: 1.3,
      x: end - out * 0.3,
      y: 0.12,
      z: RAIL_Z + dz,
    })),
    { part: 'beam', w: 0.45, d: 2.8, h: 0.5, x: end - out * 0.55, y: 1, z: RAIL_Z },
    ...[-0.7, 0.7].map((dz): StopPart => ({
      part: 'stripe',
      w: 0.5,
      d: 0.6,
      h: 0.46,
      x: end - out * 0.56,
      y: 1.02,
      z: RAIL_Z + dz,
    })),
  ])
}

/** Height of the kerb: lots stand this much above the street. */
export const KERB = 0.3

const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** How far the planted bank reaches into the lake at x; it stops short of the bridges.
 * The lakeside model is built to this same curve. side: 1 north bank, -1 south bank. */
export function bankWidth(x: number, side: 1 | -1): number {
  let gate = ease((83 - x) / 8)
  for (const bx of BRIDGE_XS) gate *= ease((Math.abs(x - bx) - 5) / 4)
  return gate * (2.3 + 0.5 * Math.sin(0.21 * x + side) + 0.35 * Math.sin(0.47 * x + 2 * side))
}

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
 * The district map, one row per street-block row from north (top) to south across NORTH_GRID_Z + SOUTH_GRID_Z.
 * Codes: S suburb houses, R townhouse rows, M mid-rise flats above shops, D downtown offices, T tall towers,
 * I industrial sheds, K park, B a building you can open (placed from cityBuildings.ts), - taken by a larger site.
 * A building you can open has nothing tall in the block south of it, the side the camera looks from: tall
 * towers stand at the back or where only ordinary blocks are behind them.
 */
const MAP = [
  'S R B B B T B B', // z = -74: NW Hills, Hyde Park, UT Campus, Capitol, Dell Seton Medical, Mueller towers, Data Centre, Taylor Fab
  'S M R K R D B -', // z = -54: Tarrytown, Clarksville, Judges' Hill, Capitol Mall, Medical District, Red River, Power Plant
  'S T B B B B I I', // z = -34: Westlake, Seaholm towers, Notary/Law, Bank, Shared Trust HQ, Software Co, East 6th yards
  'B B B K B K B B', // z = -14: Tom Miller Dam, PQC Today, Insurance, Republic Square, Federal ID, Waterloo, Custody Vault, Telecom
  'K K M B B B B -', // z =  32: Zilker Park, Auditorium Shores, South Lamar, SoCo Shop, Cinema/ACL, Street & Car, Giga Factory, Gulf Port
  'S R R S R K I I', // z =  52: Barton Hills, South Manchaca, Travis Heights, Bouldin, St. Elmo, McKinney greenbelt, SE freight yards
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

/** Streets run between the blocks on each bank of Lady Bird Lake, connected by the 3 Austin bridges. */
export function cityStreets(): Street[] {
  const xs = [GRID_X[0] - PITCH / 2, ...GRID_X.map((x) => x + PITCH / 2)]
  const northZs = [NORTH_GRID_Z[0] - PITCH / 2, ...NORTH_GRID_Z.map((z) => z + PITCH / 2)]
  const southZs = [SOUTH_GRID_Z[0] - PITCH / 2, ...SOUTH_GRID_Z.map((z) => z + PITCH / 2)]
  const big = ALL_BUILDINGS.filter((b) => SPECIAL_LOTS[b.id]).map((b) => ({
    ...b,
    ...SPECIAL_LOTS[b.id],
  }))
  const through = (x: number, z: number) =>
    big.some((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2)

  const streets: Street[] = []
  for (const bankZs of [northZs, southZs]) {
    for (const x of xs)
      for (let i = 0; i < bankZs.length - 1; i++)
        if (!through(x, (bankZs[i] + bankZs[i + 1]) / 2))
          streets.push({ x1: x, z1: bankZs[i], x2: x, z2: bankZs[i + 1] })
    for (const z of bankZs)
      for (let i = 0; i < xs.length - 1; i++)
        if (!through((xs[i] + xs[i + 1]) / 2, z))
          streets.push({ x1: xs[i], z1: z, x2: xs[i + 1], z2: z })
  }

  // Three bridge spans across Lady Bird Lake (Pennybacker, Congress Ave, I-35).
  const northShoreStreetZ = northZs[northZs.length - 1]
  const southShoreStreetZ = southZs[0]
  for (const bx of BRIDGE_XS) {
    streets.push({ x1: bx, z1: northShoreStreetZ, x2: bx, z2: southShoreStreetZ })
  }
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
  /** Height it stands at, when that is not the kerb. */
  y?: number
  /** Stretch upwards (towers vary in height). */
  tall?: number
  /** Larger or smaller all round, and lighter or darker (red, green, blue): no two trees are the same. */
  size?: number
  tint?: [number, number, number]
  /** The colour of its paint: the white parts of the model take it, the rest keeps its own. */
  paint?: string
  /** A vehicle that stands where it is. */
  parked?: true
  /** A machine you can select: what it is called and the use case whose stories it opens. */
  opens?: MachineLink
  /** How far it moves each way from its place: robots pace along x, drones fly a loop. */
  reach?: { x: number; z: number }
}

/** The driverless cabs, robots and drones of the City, each tied to the service that controls it. */
export interface MachineLink {
  label: string
  buildingId: string
  useCaseId: string
}
export const MACHINES = {
  cab: {
    label: 'Driverless cab: who controls the fleet',
    buildingId: 'street-car',
    useCaseId: 'auto-telematics-authentication',
  },
  robot: {
    label: 'Humanoid robot: who gives it commands',
    buildingId: 'smart-home-factory-floor',
    useCaseId: 'iot-robot-fleet',
  },
  drone: {
    label: 'Delivery drone: its control link',
    buildingId: 'airport',
    useCaseId: 'aero-drone-link',
  },
  deliveryRover: {
    label: 'Delivery rover: its fleet link',
    buildingId: 'smart-home-factory-floor',
    useCaseId: 'iot-robot-fleet',
  },
} as const satisfies Record<string, MachineLink>

/** Kayaks and paddleboards float at the lake's surface. */
export const PADDLE_Y = -0.18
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

/** Height of a park's lawn and paths above the kerb. */
export const PARK_LAWN = 0.22
/** The trees on a park's lawn, clear of its paths. */
const PARK_TREES = [
  ['tree-oak', -3.87, -1.61],
  ['tree', -0.65, 1.29],
  ['tree-oak', 2.9, -1.81],
  ['tree', 4.52, 1.61],
  ['tree', -4.19, 1.94],
] as const

/** Three numbers from 0 to 1 for a place, always the same ones. */
function chanceAt(x: number, z: number): [number, number, number] {
  const rand = seeded(Math.round(x * 97) * 7919 + Math.round(z * 89) * 104729)
  return [rand(), rand(), rand()]
}

const oneOf = (list: readonly string[], chance: number) =>
  list[Math.min(list.length - 1, Math.floor(chance * list.length))]

/** What drives on the streets, and what its paint is. */
const ROAD_PAINT: Record<string, (chance: number) => string> = {
  'car-a': (c) => oneOf(PAINT.cars, c),
  'car-b': (c) => oneOf(PAINT.cars, c),
  'car-c': (c) => oneOf(PAINT.cars, c),
  van: (c) => oneOf(PAINT.vans, c),
  lorry: (c) => oneOf(PAINT.lorries, c),
  taxi: () => PAINT.taxi,
  bus: () => PAINT.bus,
}
/** Every model that takes part in the street traffic, unless it is parked. */
export const ROAD_MODELS: ReadonlySet<string> = new Set([...Object.keys(ROAD_PAINT), 'robocab'])

/** Street trees come in three kinds. */
const STREET_TREES = ['tree', 'tree', 'tree-maple', 'tree-birch', 'tree'] as const

/** A vehicle in its own paint. */
export function painted(p: Piece): Piece {
  if (p.paint || !Object.hasOwn(ROAD_PAINT, p.model)) return p
  return { ...p, paint: ROAD_PAINT[p.model](chanceAt(p.x, p.z)[1]) }
}

/** A tree's own size and shade, by where it stands. */
export function grown(p: Piece): Piece {
  if (!/^(tree|shrub|hedge)/.test(p.model)) return painted(p)
  const [size, light, warm] = chanceAt(p.x, p.z)
  const shade = 0.88 + 0.24 * light
  return {
    ...p,
    model: p.model === 'tree' ? oneOf(STREET_TREES, chanceAt(p.z, p.x)[0]) : p.model,
    size: 0.86 + 0.28 * size,
    tint: [shade * (0.88 + 0.2 * warm), shade, shade * (1.12 - 0.2 * warm)],
  }
}

/** The two buildings of each industrial yard, back and front. */
const INDUSTRIAL = [
  ['warehouse', 'warehouse-brick'],
  ['warehouse-logistics', 'depot-yard'],
  ['depot-yard', 'warehouse'],
  ['warehouse-brick', 'warehouse-logistics'],
] as const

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
    at(rand() < 0.3 ? 'tree-pine' : 'tree-oak', dx, dz, rand() * 6)
  switch (lot.fill) {
    case 'downtown':
      return [
        at('flats-terrace', -3.3, -3.2, N),
        at('office-limestone', 3.5, -3.4, N, { tall: 0.9 }),
        at('office-limestone', -3.4, 3.4, S),
        at('flats-limestone', 3.5, 3.4, S),
      ]
    case 'tall':
      // Two downtown clusters: the shifted blocks and the sail to the west, the folded crown to the east.
      return lot.x < 0
        ? [
            at('tower-stacked', -3.4, -3.4, S),
            at('tower-rounded', 3.4, -3.4, S, { tall: 0.82 }),
            at('office-limestone', -3.4, 3.5, S, { tall: 0.9 }),
            at('tower-sail', 3.4, 3.4, S, { tall: 0.85 }),
          ]
        : [
            at('tower-rounded', -3.4, -3.4, S),
            at('tower-sail', 3.4, -3.4, S, { tall: 0.95 }),
            at('tower-folded-crown', -3, 3.4, S),
            at('office-limestone', 3.5, 3.5, S, { tall: 1.1 }),
          ]
    case 'midrise':
      return [
        at('shops', 0, 4.2, S),
        at(pick(['flats-limestone', 'flats-brick']), -3.4, -3.2, S),
        at(pick(['flats-terrace', 'flats-brick']), 3.6, -3.2, S, { tall: 0.85 }),
      ]
    case 'rows': {
      // Three kinds of terrace, so that no two blocks side by side are the same.
      const kinds = ['rowhomes', 'rowhomes-bay', 'rowhomes-modern']
      const first = (GRID_X.indexOf(lot.x) + GRID_Z.indexOf(lot.z)) % 3
      /** Each terrace has its own height and its own brick, by where it stands. */
      const terrace = (kind: number, dx: number, dz: number, turn: number) => {
        const [height, light, warm] = chanceAt(lot.x + dx, lot.z + dz)
        const shade = 0.78 + 0.3 * light
        return at(kinds[kind % 3], dx, dz, turn, {
          tall: 0.84 + 0.4 * height,
          tint: [shade * (0.94 + 0.14 * warm), shade, shade * (1.06 - 0.16 * warm)],
        })
      }
      // One corner differs from block to block: flats, two newer houses, or one more terrace.
      const corner = [
        [at('flats-terrace', 3.5, 4, S, { tall: 0.72 })],
        [
          at('modern-house', 2, 4.2, S, { width: 4.6 }),
          at('bungalow', 5.4, 4.2, S, { width: 3.6 }),
        ],
        [terrace(first + 1, 3.6, 4.4, S)],
      ][GRID_X.indexOf(lot.x) % 3]
      return [
        terrace(first, -3.5, 4.4, S),
        ...corner,
        terrace(first + 2, -3.5, -4.4, N),
        terrace(first, 3.6, -4.4, N),
        ...[-3.45, 3.5].flatMap((dx) => [at('garden', dx, 1.35, S), at('garden', dx, -1.35, N)]),
        tree(-1, 0),
        tree(2.5, 0.4),
      ]
    }
    case 'suburb':
      return [
        at(pick(['bungalow', 'modern-house']), -3.6, 3.4, S, { width: 6 }),
        at(pick(['bungalow', 'modern-house']), 3.6, 3.4, S, { width: 6 }),
        at(pick(['bungalow', 'modern-house']), -3.6, -3.4, N, { width: 6 }),
        at(pick(['bungalow', 'modern-house']), 3.6, -3.4, N, { width: 6 }),
        tree(-6, 0),
        tree(0, 0.3),
        tree(6, -0.5),
        ...[
          [-3.2, 0.2],
          [3.4, -0.1],
          [-1.7, -0.4],
          [0.1, -5.1],
          [-0.1, 4.9],
        ].map(([dx, dz]) => at('shrub', dx, dz, dx * 3)),
      ]
    case 'park': {
      const turn = rand() < 0.5 ? S : N
      const way = Math.cos(turn)
      return [
        at('park', 0, 0, turn, { width: 12 }),
        ...PARK_TREES.map(([model, dx, dz]) =>
          at(model, way * dx, way * dz, dx + dz, { y: KERB + PARK_LAWN })
        ),
        tree(-5.5, -5.5),
        tree(5.5, -5.2),
        tree(-5.2, 5.6),
        tree(5.6, 5.4),
      ]
    }
    case 'industrial': {
      const [back, front] =
        INDUSTRIAL[(GRID_X.indexOf(lot.x) + 2 * GRID_Z.indexOf(lot.z)) % INDUSTRIAL.length]
      const parked = { parked: true } as const
      return [
        at(back, 0, -3.2, rand() < 0.5 ? S : N),
        at(front, 0.4, 3.6, S),
        at('van', -5.9, 0.4, Math.PI / 2, parked),
        at('car-b', 5.9, 0.2, -Math.PI / 2, parked),
        at('shrub', -5.6, 5.4, 1),
      ]
    }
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
  // Traffic: east–west avenues carry continuous lane traffic; north–south moving traffic runs along
  // the three bridged corridors (Pennybacker, Congress Ave, and I-35) so cars cross Lady Bird Lake on bridges.
  // Their own chances, so that what stands on a lot does not move the cars. The traffic test drives this
  // very fleet for minutes; another number needs that test to pass again.
  const roadRand = seeded(8)
  const bridgeSet = new Set<number>(BRIDGE_XS)
  const cars = [
    'car-a',
    'car-b',
    'car-c',
    'taxi',
    'van',
    'car-c',
    'car-a',
    'lorry',
    'car-b',
    'car-c',
  ]
  for (const st of cityStreets()) {
    const len = Math.hypot(st.x2 - st.x1, st.z2 - st.z1)
    const along = st.x1 === st.x2 ? 'z' : 'x'
    if (along === 'z' && !bridgeSet.has(st.x1)) continue
    const count = roadRand() < (along === 'z' ? 0.55 : 0.78) ? 0 : 1
    for (let i = 0; i < count; i++) {
      const t = 0.2 + roadRand() * 0.6
      const dir = roadRand() < 0.5 ? 1 : -1
      const lane = (ROAD / 4) * dir
      const x = along === 'x' ? st.x1 + (st.x2 - st.x1) * t : st.x1 - lane
      const z = along === 'z' ? st.z1 + (st.z2 - st.z1) * t : st.z1 + lane
      // A kit car points along +x, so a turn of 0 drives east.
      const turn = along === 'x' ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? -Math.PI / 2 : Math.PI / 2
      if (len > 8) pieces.push({ model: cars[Math.floor(roadRand() * cars.length)], x, z, turn })
    }
  }
  // CapMetro Rapid buses cruising along Cesar Chavez St and down Congress Avenue across the bridge.
  pieces.push({ model: 'bus', x: -12, z: NORTH_GRID_Z[3] + PITCH / 2 + ROAD / 4, turn: 0 })
  pieces.push({ model: 'bus', x: -ROAD / 4, z: 6, turn: -Math.PI / 2 })
  // Cargo boats in the Southeast Texas Gulf Bay in three separated shipping lanes, north of Starbase pad (z = 86).
  for (const [x, z, turn] of [
    [92, 26, Math.PI / 2],
    [108, 42, -Math.PI / 2],
    [126, 22, Math.PI / 2],
  ])
    pieces.push({ model: 'boat', x, z, turn, width: 13 })
  // Bald cypress and live oak on the lake banks; the south bank is planted thinly so it hides little.
  const bankRand = seeded(1226)
  for (const [side, line, step] of [
    [1, RIVER_MIN_Z, 4.5],
    [-1, RIVER_MAX_Z, 10],
  ] as const)
    for (let x = LAND.minX + 4; x < SHORE_X - 6; x += step) {
      const tx = x + (bankRand() - 0.5) * 2
      const reach = bankWidth(tx, side)
      if (reach < 1.7 || Math.abs(tx - -78) < 3) continue
      pieces.push({
        model: bankRand() < 0.65 ? 'tree-cypress' : 'tree-oak',
        x: tx,
        z: line + side * reach * 0.62,
        y: 0.1,
        turn: bankRand() * 6,
        tall: 0.8 + bankRand() * 0.4,
      })
    }
  // Kayaks and paddleboards on the open water between the bridges.
  for (const [model, x, z] of [
    ['kayak', -38, 7.4],
    ['paddleboard', -27, 10.6],
    ['kayak', -14, 8],
    ['paddleboard', 14, 10.4],
    ['kayak', 25, 7.6],
    ['kayak', 55, 10.4],
    ['paddleboard', 66, 7.8],
  ] as const)
    pieces.push({ model, x, z, y: PADDLE_Y, turn: 0, width: 2.4 })
  // Driverless cabs on the avenues and over Congress Avenue, robots on the pavement by the smart home
  // and the shops, and drones on loops between the airport, the lake and downtown.
  const southAvenue = SOUTH_GRID_Z[0] - PITCH / 2
  const northAvenue = NORTH_GRID_Z[3] + PITCH / 2
  for (const [x, z, turn, opens] of [
    [22, southAvenue + ROAD / 4, 0, MACHINES.cab],
    [-36, southAvenue - ROAD / 4, Math.PI, MACHINES.cab],
    [46, northAvenue - ROAD / 4, Math.PI, MACHINES.cab],
    [ROAD / 4, -20, Math.PI / 2, MACHINES.cab],
  ] as const)
    pieces.push({ model: 'robocab', x, z, turn, width: 3.6, opens })
  for (const [x, z, reach] of [
    [50, 38.4, 4.5],
    [10.5, 38.4, 4.5],
    // Between two signals.
    [-10, -7.8, 3.4],
  ] as const)
    pieces.push({
      model: 'robot',
      x,
      z,
      y: KERB,
      turn: -Math.PI / 2,
      width: 1.15,
      reach: { x: reach, z: 0 },
      opens: MACHINES.robot,
    })
  for (const [x, z, y, rx, rz] of [
    [24, 62, 15, 22, 16],
    [-8, 9, 11, 24, 7],
    [34, -30, 25, 18, 20],
  ] as const)
    pieces.push({
      model: 'drone',
      x,
      z,
      y,
      turn: 0,
      width: 1.7,
      reach: { x: rx, z: rz },
      opens: MACHINES.drone,
    })
  // Six-wheel sidewalk delivery rovers carrying packages near the shops and residential blocks.
  for (const [x, z] of [
    [-10, 38.4],
    [-30, 38.4],
    [-50, -47.7],
  ] as const)
    pieces.push({
      model: 'delivery-rover',
      x,
      z,
      y: KERB,
      turn: 0,
      width: 1.75,
      reach: { x: 4.4, z: 0 },
      opens: MACHINES.deliveryRover,
    })
  // Tree belts along the railway, the western Hill Country edge (skipping Lady Bird Lake).
  for (let x = LAND.minX + 6; x < SHORE_X - 10; x += 7)
    if (Math.abs(x - -60) > 12 && Math.abs(x - AIRPORT_ROAD_X) > 6)
      pieces.push({ model: 'tree', x, z: RAIL_Z - 2.4, turn: rand() * 6 })
  for (let z = LAND.minZ + 8; z < RAIL_Z - 6; z += 8)
    if (z < RIVER_MIN_Z - 3 || z > RIVER_MAX_Z + 3)
      pieces.push({ model: 'tree-pine', x: GRID_X[0] - PITCH / 2 - 5, z, turn: rand() * 6 })
  return pieces.map(grown)
}

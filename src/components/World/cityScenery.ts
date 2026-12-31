// SPDX-License-Identifier: AGPL-3.0-only
// What fills the open ground around the City's blocks: farmland, a wood and a football pitch to the
// north-east, the lorry park behind the container port, aircraft and their vehicles on the airport's
// apron, the station forecourt, and boats and buoys on the sea. Plain data, like the rest of the plan.
import { KERB, STREET_Y, grown, type Piece } from './cityLayout'
import { FIELD, PALETTE, PAINT } from './cityPalette'

/** Height of the airport's apron and of its runway. */
export const APRON_Y = 0.56
export const RUNWAY = { y: 0.575, z: 91.7, from: -30, to: 70 }

/** A flat, coloured piece of ground: its size, its middle, how high it lies and how thick it is. */
export interface Ground {
  w: number
  d: number
  x: number
  z: number
  y: number
  color: string
  h: number
}
const ground = (w: number, d: number, x: number, z: number, color: string, y = 0, h = 0.03) => ({
  w,
  d,
  x,
  z,
  y,
  color,
  h,
})

/** The football pitch, its middle and half its size. */
export const PITCH_AT = { x: 98, z: -22, w: 13, d: 8 }
const FARM_TRACK_Z = -44
/** The forecourt south of the station. */
export const FORECOURT = { x: -60, z: 83.6, w: 22, d: 6 }

/** Stripes across x: `count` of them, one every `step`. */
const rows = (
  count: number,
  step: number,
  x: number,
  z: number,
  d: number,
  color: string,
  w: number
) =>
  Array.from({ length: count }, (_, i) =>
    ground(w, d, x + (i - (count - 1) / 2) * step, z, color, 0.03, 0.05)
  )

export function cityGround(): Ground[] {
  const { x, z, w, d } = PITCH_AT
  const line = (lw: number, ld: number, lx: number, lz: number) =>
    ground(lw, ld, lx, lz, FIELD.line, 0.045, 0.012)
  return [
    // Pitch: mown stripes and white lines
    ground(2 * w + 3, 2 * d + 3, x, z, FIELD.pitch),
    ...Array.from({ length: 6 }, (_, i) =>
      ground(2.2, 2 * d, x + (i - 2.5) * 4.4, z, FIELD.pitchStripe, 0.012, 0.03)
    ),
    line(2 * w, 0.12, x, z - d),
    line(2 * w, 0.12, x, z + d),
    ...[-w, 0, w].map((dx) => line(0.12, 2 * d, x + dx, z)),
    ...[-1, 1].flatMap((s) => [
      line(0.12, 7, x + s * (w - 3), z),
      line(3, 0.12, x + s * (w - 1.5), z - 3.5),
      line(3, 0.12, x + s * (w - 1.5), z + 3.5),
    ]),
    // The farm track and the fields beside it
    ground(62, 2.6, 114, FARM_TRACK_Z, PALETTE.yard),
    ground(2.6, 24, 142, -32, PALETTE.yard),
    ground(26, 16, 101, -56, FIELD.wheat),
    ...rows(9, 2.8, 101, -56, 15.4, FIELD.wheatRow, 0.5),
    ground(22, 16, 129, -56, FIELD.crop),
    ...rows(13, 1.7, 129, -56, 15.4, FIELD.cropRow, 0.55),
    // Lorry park behind the port: painted bays
    ...[25.7, 28.4, 31.1, 33.8].map((bz) => ground(8.6, 0.1, 68, bz, FIELD.line, KERB, 0.012)),
    ground(0.1, 13, 73.6, 32, FIELD.bay, KERB, 0.012),
    // Stands on the apron
    ...[-23, -11.5, 0, 41, 52, 63].flatMap((sx) => [
      ground(0.14, 9.6, sx, 83.4, FIELD.bay, APRON_Y, 0.014),
      ground(1.6, 0.14, sx, 88, FIELD.bay, APRON_Y, 0.014),
    ]),
    // Station forecourt, its taxi rank, and the road that brings the taxis
    ground(FORECOURT.w, FORECOURT.d, FORECOURT.x, FORECOURT.z, PALETTE.kerb, 0, KERB),
    ground(FORECOURT.w + 6, 5, FORECOURT.x, FORECOURT.z + 5.5, PALETTE.road, 0, STREET_Y),
    ...[-7.5, -2.5, 2.5, 7.5].map((dx) =>
      ground(0.12, 2, FORECOURT.x + dx, FORECOURT.z + 4.2, FIELD.line, STREET_Y, 0.012)
    ),
  ]
}

const TURN = { east: 0, north: Math.PI / 2, west: Math.PI, south: -Math.PI / 2 } as const

function port(): Piece[] {
  const parked = { parked: true, y: KERB } as const
  return [
    {
      model: 'container-lorry',
      x: 67.4,
      z: 27.05,
      turn: TURN.east,
      paint: PAINT.lorries[1],
      ...parked,
    },
    {
      model: 'container-lorry',
      x: 67.8,
      z: 29.75,
      turn: TURN.west,
      paint: PAINT.lorries[0],
      ...parked,
    },
    { model: 'lorry', x: 66.9, z: 32.45, turn: TURN.east, ...parked },
    { model: 'container-block', x: 65.6, z: 36.5, turn: 0, y: KERB },
    { model: 'container-block', x: 69.2, z: 36.5, turn: Math.PI, y: KERB },
    { model: 'reach-stacker', x: 72.2, z: 31.4, turn: TURN.south, y: KERB },
  ]
}

function airport(): Piece[] {
  const y = APRON_Y
  const stands = [-23, -11.5, 0, 41, 63]
  return [
    ...stands.map((x, i) => ({
      model: 'airliner',
      x,
      z: 83.2,
      y,
      turn: TURN.south,
      size: 0.85,
      paint: PAINT.airliners[i],
      parked: true as const,
    })),
    {
      model: 'airliner',
      x: 20,
      z: RUNWAY.z,
      y: RUNWAY.y,
      turn: 0,
      size: 0.85,
      paint: PAINT.airliners[2],
    },
    ...[-23, 41].map((x) => ({
      model: 'air-stairs',
      x: x + 2.3,
      z: 86.3,
      y,
      turn: TURN.west,
      size: 0.8,
    })),
    { model: 'baggage-train', x: -17.4, z: 82, y, turn: TURN.north },
    { model: 'baggage-train', x: 13, z: 87, y, turn: TURN.east },
    { model: 'baggage-train', x: 57.4, z: 82.5, y, turn: TURN.south },
    { model: 'fuel-truck', x: -5.6, z: 84.2, y, turn: TURN.north },
    { model: 'fuel-truck', x: 47, z: 81.5, y, turn: TURN.south },
    { model: 'van', x: 28.5, z: 86.8, y, turn: TURN.west, paint: PAINT.taxi, parked: true },
    { model: 'bus', x: 51.5, z: 86.6, y, turn: TURN.east, paint: PAINT.vans[0], parked: true },
  ]
}

function station(): Piece[] {
  const { x, z } = FORECOURT
  return [
    ...[-5, 0, 5].map((dx) => ({
      model: 'taxi',
      x: x + dx,
      z: z + 4.2,
      y: STREET_Y,
      turn: TURN.east,
      parked: true as const,
    })),
    { model: 'car-c', x: x - 11, z: z + 4.2, y: STREET_Y, turn: TURN.east, parked: true },
    { model: 'cycle-rack', x: x - 8.8, z: z + 0.6, turn: 0 },
    { model: 'cycle-rack', x: x - 6.6, z: z + 0.6, turn: 0 },
    ...[-3.6, 3.6, 8.6].map((dx) => ({ model: 'planter', x: x + dx, z: z + 1.9, turn: 0 })),
    { model: 'litter-bin', x: x + 5.4, z: z + 1.9, turn: 0 },
    { model: 'post-box', x: x + 6.6, z: z - 1.4, turn: 0 },
    { model: 'bench', x: x - 0.2, z: z + 1.7, turn: Math.PI },
    { model: 'bench', x: x + 7, z: z + 0.4, turn: 0 },
    { model: 'cafe-table', x: x + 3, z: z - 0.9, turn: 0.4, paint: PAINT.parasols[1] },
    { model: 'cafe-table', x: x + 9.2, z: z - 0.9, turn: 1.2, paint: PAINT.parasols[1] },
    { model: 'lamp', x: x - 10.4, z: z + 2.6, turn: 0 },
    { model: 'lamp', x: x + 10.4, z: z + 2.6, turn: Math.PI },
  ]
}

function countryside(): Piece[] {
  const y = 0
  const { x, z, w, d } = PITCH_AT
  const side = (model: string, list: readonly (readonly [number, number])[]) =>
    list.map(([px, pz]) => ({ model, x: px, z: pz, y, turn: (px * 1.7 + pz) % 6 }))
  /** Hedges in a line, with a gap to walk through. */
  const hedge = (from: number, to: number, at: number, along: 'x' | 'z', gap: number) => {
    const out: Piece[] = []
    for (let v = from + 2; v < to; v += 4)
      if (Math.abs(v - gap) > 2.5)
        out.push({
          model: 'hedge',
          x: along === 'x' ? v : at,
          z: along === 'x' ? at : v,
          y,
          turn: along === 'x' ? 0 : TURN.north,
        })
    return out
  }
  return [
    { model: 'football-goal', x: x - w - 0.1, z, y, turn: TURN.north },
    { model: 'football-goal', x: x + w + 0.1, z, y, turn: TURN.south },
    ...[-1, 1].flatMap((s) =>
      [-1, 1].map((t) => ({
        model: 'lamp',
        x: x + s * (w + 1),
        z: z + t * (d + 1),
        y,
        turn: s > 0 ? Math.PI : 0,
      }))
    ),
    ...[-6, 0, 6].map((dx) => ({ model: 'bench', x: x + dx, z: z - d - 1.1, y, turn: 0 })),
    ...hedge(88, 116, -65, 'x', 102),
    ...hedge(88, 116, -46.8, 'x', 92),
    ...hedge(117, 141, -65, 'x', 130),
    ...hedge(117, 141, -46.8, 'x', 138),
    ...hedge(-64, -48, 116.2, 'z', -40),
    ...hedge(-64, -48, 87.4, 'z', -40),
    { model: 'hay-bale', x: 94, z: -59, y, turn: 0.4 },
    { model: 'hay-bale', x: 99, z: -52, y, turn: 1.3 },
    { model: 'hay-bale', x: 105, z: -60, y, turn: 0.1 },
    { model: 'hay-bale', x: 110, z: -53, y, turn: 2.2 },
    { model: 'tractor', x: 125.6, z: -53, y, turn: TURN.north, paint: PAINT.cars[8] },
    { model: 'bungalow', x: 124, z: -38.6, y, turn: 0, width: 6 },
    { model: 'warehouse-brick', x: 133.5, z: -38, y, turn: Math.PI },
    { model: 'van', x: 128.6, z: -40.6, y, turn: TURN.south, parked: true },
    ...[
      [97, -78],
      [115, -82],
      [133, -74],
    ].map(([px, pz], i) => ({ model: 'wind-turbine', x: px, z: pz, y, turn: 0.3 + 0.1 * i })),
    // The wood by the water, and trees left standing between the fields
    ...side('tree-oak', [
      [121, -30],
      [126.5, -27],
      [131, -31],
      [124, -22],
      [130, -20],
      [135.5, -25],
      [119, -17],
      [138, -15],
      [127, -13],
      [104, -70],
      [86, -70],
      [140, -68],
    ]),
    ...side('tree-pine', [
      [123, -26],
      [128.5, -23.5],
      [133.5, -28.5],
      [133, -17],
      [122.5, -14],
      [137.5, -30],
      [88, -86],
      [92, -89],
      [108, -87],
      [122, -90],
    ]),
    ...side('tree-birch', [
      [128, -31],
      [136.5, -20],
      [120, -23],
      [131, -12.5],
      [125, -17.5],
      [86, -40],
      [106, -40.5],
    ]),
    ...side('tree', [
      [86.5, -8],
      [92, -6.8],
      [99, -8.5],
      [108, -7.2],
      [116, -9.4],
      [87, -31],
      [114, -33],
      [85, -52],
      [144, -50],
    ]),
    ...side('shrub', [
      [118, -26],
      [122, -33],
      [129.5, -16],
      [134.5, -13.5],
      [89, -9],
      [103, -7.4],
      [112.5, -9],
      [116.5, -44.5 + 3],
      [119.5, -40.5],
      [138, -35],
    ]),
    // Copses on the open south side
    ...side('tree-oak', [
      [-86, 86],
      [-82, 92],
      [-77, 97],
      [-46, 98],
      [-40, 90],
      [78, 96],
    ]),
    ...side('tree-birch', [
      [-84, 90],
      [-79, 88],
      [-43, 95],
      [-90, 60],
      [79, 88],
    ]),
    ...side('tree-pine', [
      [-89, 80],
      [-73, 93],
      [-50, 101],
      [20, 102],
      [28, 103.5],
      [-20, 102],
      [60, 101],
    ]),
    ...side('shrub', [
      [-80, 94],
      [-85, 83],
      [-44, 92],
      [-20, 103.6],
      [23, 104],
      [62, 99.6],
      [-75, 90],
    ]),
  ]
}

function sea(): Piece[] {
  const boat = (model: string, x: number, z: number, rx: number, rz: number, paint: string) => ({
    model,
    x,
    z,
    y: -0.3,
    turn: 0,
    paint,
    reach: { x: rx, z: rz },
  })
  return [
    boat('sailboat', -118, 40, 9, 16, PAINT.boats[0]),
    boat('sailboat', 34, 122, 24, 5, PAINT.boats[1]),
    boat('sailboat', -30, 126, 20, 6, PAINT.boats[2]),
    boat('sailboat', 152, 34, 8, 16, PAINT.boats[3]),
    boat('sailboat', 146, 108, 13, 8, PAINT.boats[0]),
    boat('motor-launch', 104, 8, 12, 4, PAINT.boats[1]),
    boat('motor-launch', 92, 104, 6, 12, PAINT.boats[0]),
    ...[10, 34, 58].flatMap((z) => [
      { model: 'buoy', x: 99.5, z, y: -0.36, turn: 0, paint: PAINT.buoys[0] },
      { model: 'buoy', x: 134, z, y: -0.36, turn: 0, paint: PAINT.buoys[1] },
    ]),
  ]
}

export function cityScenery(): Piece[] {
  return [...port(), ...airport(), ...station(), ...countryside(), ...sea()].map(grown)
}

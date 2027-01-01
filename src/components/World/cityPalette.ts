// SPDX-License-Identifier: AGPL-3.0-only
// The City's 3D colours, in one place. three.js materials, lights and fog take a colour value,
// not a CSS class, and cannot read the theme tokens, so these stay literal here. Anything drawn
// in the page itself (panels, legend, labels) uses theme tokens instead.

/** The three groups of places, used wherever one of them is meant. */
const TEAL = '#4b9a8c'
const AMBER = '#d5a35e'
const VIOLET = '#8a75ae'

/** Each building's trim and pad colour, by building id. */
export const BUILDING_COLOR = {
  airport: '#5b8fb9',
  'container-port': TEAL,
  'launch-site': VIOLET,
  bank: '#2f6f9f',
  'digital-asset-exchange-custody-vault': '#b8862b',
  'office-tower-every-organisation': '#5b6b7a',
  'data-centre': '#3a7d6b',
  'government-defence-building': '#6b5a8e',
  'hospital-pharmacy': '#c0504d',
  'shop-till-card': '#d08a3a',
  'software-company': '#4f81bd',
  'street-car': '#7a8c99',
  'chip-factory': '#8064a2',
  'smart-home-factory-floor': '#9bbb59',
  'cinema-broadcaster': '#c55a9a',
  'passport-office-border-gate': '#4bacc6',
  'telecom-mast-exchange': '#2e8b8b',
  'insurance-office': '#a67c52',
  'notary-law-office': '#7f6f5f',
  'power-plant-substation': '#e0a030',
  'train-station-railway': '#557a95',
  'university-campus': '#6a8f3a',
  'water-treatment-plant-dam': '#3f8fc0',
  'pqc-today': '#0b5f6f',
} as const satisfies Record<string, string>

/** Colours that more than one thing in the scene has. */
const NEAR_WHITE = '#f7f8fa'
const OFF_WHITE = '#f1f0ec'
const SILVER = '#c9d0d3'
const BLACK = '#26292e'
const BRICK_RED = '#a5433b'
const YELLOW = '#e0b03c'
const GREY_GREEN = '#4b7f6a'
const DEEP_TEAL = '#2f7f77'
const SEA_BLUE = '#5f92a8'
const GRASS = '#c2d4b0'
const BARE_GROUND = '#d8dcc8'
const WARM_STONE = '#c6c3b4'
const DARK_BLUE_GREY = '#27343f'
const PALE_GOLD = '#ffd98f'
const FIRE_ORANGE = '#ff7a1a'

/** The scene: ground, roads, water, rail, and the Protected / Quantum tints. */
export const PALETTE = {
  /** The sky at the horizon, and straight up. */
  sky: '#dde9ee',
  zenith: '#9abed6',
  /** What glass reflects below the horizon: shaded streets. */
  streetReflection: BUILDING_COLOR['office-tower-every-organisation'],
  /** The open land around the City. */
  ground: GRASS,
  road: '#8f9ba6',
  dash: NEAR_WHITE,
  kerb: SILVER,
  lawn: GRASS,
  yard: BARE_GROUND,
  island: BARE_GROUND,
  /** The sea as it looks in the flat map picture, to carry on around its edges. */
  pictureSea: '#6aa4c0',
  rail: WARM_STONE,
  sleeper: BUILDING_COLOR['notary-law-office'],
  steel: BUILDING_COLOR['street-car'],
  /** Soft shadows on the ground: a dark blue-grey, since open shade is lit by the sky. */
  shadow: DARK_BLUE_GREY,
  pad: '#eef0e6',
  wall: NEAR_WHITE,
  quantum: '#ad6d64',
  protected: TEAL,
  link: {
    'office-tower-every-organisation': VIOLET,
    'telecom-mast-exchange': BUILDING_COLOR.airport,
    'data-centre': AMBER,
  } as Record<string, string>,
  /** A link to a building with no colour of its own. */
  linkDefault: VIOLET,
}

/** The water: open sea, the river, the shallows of each, and foam. */
export const WATER = {
  sea: SEA_BLUE,
  river: '#6f9a90',
  shallows: '#96c6c1',
  riverEdge: '#a3b792',
  foam: NEAR_WHITE,
} as const

/** Clouds and far hills, by day and in the evening. */
export const SKY = {
  zenith: '#7fabd0',
  cloud: NEAR_WHITE,
  cloudShade: '#c3d0dc',
  sunGlow: '#fff2d6',
  hills: '#7f9aa8',
  eveningCloud: '#f0b7a0',
  eveningCloudShade: '#6c6a92',
  eveningHills: '#574f74',
} as const

/** Vehicle paint. Most cars in a city are white, silver, grey or black; the rest bring some colour. */
export const PAINT = {
  cars: [
    OFF_WHITE,
    SILVER,
    '#7d868c',
    '#2e3439',
    OFF_WHITE,
    BUILDING_COLOR.bank,
    BRICK_RED,
    BUILDING_COLOR['office-tower-every-organisation'],
    GREY_GREEN,
    '#c9b48e',
  ],
  vans: [
    OFF_WHITE,
    OFF_WHITE,
    BUILDING_COLOR.bank,
    BUILDING_COLOR['power-plant-substation'],
    SILVER,
  ],
  lorries: [BRICK_RED, BUILDING_COLOR.bank, GREY_GREEN, '#d07a34'],
  taxi: YELLOW,
  bus: DEEP_TEAL,
  airliners: ['#3f78a8', '#b8693e', DEEP_TEAL, '#7e4a5a', BUILDING_COLOR['power-plant-substation']],
  boats: [OFF_WHITE, '#2f4a5e', BRICK_RED, SEA_BLUE],
  buoys: ['#c2473b', '#3f8a5f'],
  parasols: [
    BUILDING_COLOR['hospital-pharmacy'],
    DEEP_TEAL,
    BUILDING_COLOR['power-plant-substation'],
  ],
} as const

/** Fields and markings on the ground. */
export const FIELD = {
  pitch: '#a9cf94',
  pitchStripe: '#b9dba4',
  wheat: '#dccb8c',
  wheatRow: '#cdb877',
  crop: '#9dbf7e',
  cropRow: '#8a7a5c',
  line: NEAR_WHITE,
  bay: YELLOW,
} as const

/** The people of the City: many shades of skin and hair, and what they wear. */
export const PEOPLE = {
  skin: ['#f0cdb0', '#e2b48f', '#c98f66', '#a56f4a', '#7c4f34', '#56362a'],
  hair: ['#2a2220', '#3d2b22', '#5e4230', '#8a6540', '#b9935c', '#8f8d8a', '#c9c7c2'],
  tops: [
    '#34516e',
    '#7a3f3f',
    '#e4e0d4',
    '#5b7a5a',
    BUILDING_COLOR['digital-asset-exchange-custody-vault'],
    '#3b3f47',
    '#8a5a78',
    '#5c9198',
    '#b8563f',
    PALETTE.road,
    '#2f6b66',
    '#d8c8a4',
  ],
  legs: [DARK_BLUE_GREY, '#3a4a63', '#4a4640', '#6b6455', BLACK, '#85796a'],
  /** High-visibility jackets and work trousers. */
  crew: [BUILDING_COLOR['power-plant-substation'], '#c9d64a'],
  crewLegs: '#2f3b52',
  /** The two sides on the football pitch, their keepers and the referee. */
  teams: [BRICK_RED, '#2f5f96'],
  keeper: YELLOW,
  referee: BLACK,
  shorts: OFF_WHITE,
} as const

/** Lights: a cool pale sky, sunlight bounced off warm ground, and a slightly warm late-morning sun. */
export const LIGHT_COLOR = {
  sky: NEAR_WHITE,
  ground: WARM_STONE,
  sun: '#fff8ec',
}

/** The City in the evening: a warm horizon under a blue dusk, and lamps behind the windows. */
export const EVENING = {
  horizon: '#d6a08c',
  zenith: '#2c4a80',
  /** What glass and water reflect below the horizon. */
  street: DARK_BLUE_GREY,
  sun: '#ffb083',
  skyLight: '#8ea8e6',
  groundLight: '#544e66',
  windowWarm: '#ffb347',
  windowPale: PALE_GOLD,
  windowCool: '#cfe4ff',
} as const

/** A street lamp: its glass, the glow round it and the light on the ground. */
export const LAMP_GLOW = {
  head: PALE_GOLD,
  halo: BUILDING_COLOR['shop-till-card'],
  pool: '#7a5229',
  tail: '#d8402c',
} as const

/** The rocket's flame: a wide plume round a pale core. */
export const FLAME = { plume: FIRE_ORANGE, core: PALE_GOLD } as const

/** The pads of the places that a quantum filter picks out. */
export const FOCUS_PAD_COLOR = {
  hndl: BUILDING_COLOR['hospital-pharmacy'],
  hnfl: FIRE_ORANGE,
  pqc: BUILDING_COLOR['data-centre'],
} as const

/** The ring under each building, by group. Same values as the legend's theme tokens
 * (--color-city-life / -support / -shared in src/styles/index.css); a test keeps them equal. */
export const GROUP_RING_COLOR: Record<'life' | 'support' | 'shared', string> = {
  life: TEAL,
  support: AMBER,
  shared: VIOLET,
}

/** Rooftop sector-icon foreground and rim ring colour. */
export const BADGE_INK = NEAR_WHITE

/** Commuter train livery colours, reusing the city palette so the train matches its station. */
export const TRAIN_PALETTE = {
  body: PALETTE.wall,
  stripe: BUILDING_COLOR['train-station-railway'],
  roof: PALETTE.kerb,
  window: BUILDING_COLOR['pqc-today'],
  bogie: BUILDING_COLOR['office-tower-every-organisation'],
  headlight: BUILDING_COLOR['power-plant-substation'],
  headlightGlow: BUILDING_COLOR['power-plant-substation'],
} as const

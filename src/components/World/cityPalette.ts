// SPDX-License-Identifier: AGPL-3.0-only
// The City's 3D colours, in one place. three.js materials, lights and fog take a colour value,
// not a CSS class, and cannot read the theme tokens, so these stay literal here. Anything drawn
// in the page itself (panels, legend, labels) uses theme tokens instead.

/** Links from the office tower, and from any building with no link colour of its own. */
const LINK_VIOLET = '#8a75ae'

/** The scene: ground, roads, water, rail, and the Protected / Quantum tints. */
export const PALETTE = {
  /** The sky at the horizon, and straight up. */
  sky: '#dde9ee',
  zenith: '#9abed6',
  /** What glass reflects below the horizon: shaded streets. */
  streetReflection: '#4b5c68',
  /** The open land around the City. */
  ground: '#c2d4b0',
  road: '#8f9ba6',
  dash: '#f3f4ef',
  kerb: '#c9d0d3',
  lawn: '#cfe3c6',
  yard: '#d9d6cc',
  island: '#d8dcc8',
  /** The water itself; the sky it reflects makes it lighter. */
  water: '#92b2be',
  /** The sea as it looks in the flat map picture, to carry on around its edges. */
  pictureSea: '#adcedf',
  rail: '#b9aea0',
  sleeper: '#8a6f57',
  steel: '#7d8894',
  /** Soft shadows on the ground: a dark blue-grey, since open shade is lit by the sky. */
  shadow: '#27343f',
  pad: '#eef0e6',
  wall: '#f7f8fa',
  /** Window glass by day: dark, with the sky in it. */
  glass: '#5d7a8c',
  quantum: '#ad6d64',
  protected: '#4b9a8c',
  link: {
    'office-tower-every-organisation': LINK_VIOLET,
    'telecom-mast-exchange': '#528ab1',
    'data-centre': '#d5a35e',
  } as Record<string, string>,
  /** A link to a building with no colour of its own. */
  linkDefault: LINK_VIOLET,
}

/** Lights: a cool pale sky, sunlight bounced off warm ground, and a slightly warm late-morning sun. */
export const LIGHT_COLOR = {
  sky: '#f3f8ff',
  ground: '#c6c3b4',
  sun: '#fff8ec',
}

/** The City in the evening: a warm horizon under a blue dusk, and lamps behind the windows. */
export const EVENING = {
  horizon: '#d6a08c',
  zenith: '#2c4a80',
  /** What glass and water reflect below the horizon. */
  street: '#2c3448',
  sun: '#ffb083',
  skyLight: '#8ea8e6',
  groundLight: '#544e66',
  windowWarm: '#ffb347',
  windowPale: '#ffd98f',
  windowCool: '#cfe4ff',
} as const

/** A street lamp: its glass, the glow round it and the light on the ground. */
export const LAMP_GLOW = { head: '#ffd894', halo: '#c98a45', pool: '#7a5229' } as const

/** The ring under each building, by group. Same values as the legend's theme tokens
 * (--color-city-life / -support / -shared in src/styles/index.css); a test keeps them equal. */
export const GROUP_RING_COLOR: Record<'life' | 'support' | 'shared', string> = {
  life: '#4b9a8c',
  support: '#d5a35e',
  shared: '#8a75ae',
}

/** Each building's trim and pad colour, by building id. */
export const BUILDING_COLOR = {
  airport: '#5b8fb9',
  'container-port': '#4b9a8c',
  'launch-site': '#8a75ae',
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

/** Rooftop sector-icon foreground and rim ring colour. */
export const BADGE_INK = '#ffffff'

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

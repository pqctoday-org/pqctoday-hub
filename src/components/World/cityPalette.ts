// SPDX-License-Identifier: AGPL-3.0-only
// The City's 3D colours, in one place. three.js materials, lights and fog take a colour value,
// not a CSS class, and cannot read the theme tokens, so these stay literal here; this is the one
// World file the colour ratchet allows (grammarGuards.baseline.json). Anything drawn in the page
// itself (panels, legend, labels) uses theme tokens instead.

/** The scene: ground, roads, water, rail, and the Protected / Quantum tints. */
export const PALETTE = {
  sky: '#dde9ee',
  ground: '#dfe5d6',
  road: '#8f9ba6',
  dash: '#f3f4ef',
  kerb: '#c9d0d3',
  lawn: '#cfe3c6',
  yard: '#d9d6cc',
  island: '#d8dcc8',
  water: '#a8c9da',
  rail: '#b9aea0',
  sleeper: '#8a6f57',
  steel: '#7d8894',
  pad: '#eef0e6',
  wall: '#f7f8fa',
  quantum: '#ad6d64',
  protected: '#4b9a8c',
  link: {
    'office-tower-every-organisation': '#8a75ae',
    'telecom-mast-exchange': '#528ab1',
    'data-centre': '#d5a35e',
  } as Record<string, string>,
  /** A link to a building with no colour of its own. */
  linkDefault: '#8a75ae',
}

/** Lights: a white sky over a green-grey ground, and a white sun. */
export const LIGHT_COLOR = {
  sky: '#ffffff',
  ground: '#b9c4bc',
  sun: '#ffffff',
}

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
export const BADGE_INK = LIGHT_COLOR.sky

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

/** Stylized airliner livery colours, reusing the city palette so the plane matches its airport. */
export const PLANE_PALETTE = {
  body: PALETTE.wall,
  wing: PALETTE.kerb,
  tail: BUILDING_COLOR.airport,
  cockpit: BUILDING_COLOR['pqc-today'],
  engine: PALETTE.steel,
} as const

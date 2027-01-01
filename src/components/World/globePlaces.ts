// SPDX-License-Identifier: AGPL-3.0-only
// What the Globe says about one place, as opposed to its kind of site. The Globe's records say what a
// place is and where it stands; the services, threats and deadlines come from the Hub's records for
// that kind of site. A record about another country, or about another kind of organisation, is left
// out or set apart, so a card never reads as a claim about a place it does not cover.
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { timelineData, timelineEventPageUrl } from '@/data/timelineData'
import {
  shownWorldRoutes,
  shownWorldSites,
  type WorldRoute,
  type WorldSite,
} from '@/data/worldSourcesData'
import { ALL_BUILDINGS } from './cityBuildings'
import { threatsUrl } from './cityThreats'
import {
  describeThreat,
  describeUse,
  GLOBE_LAYER_LINKS,
  globeCrypto,
  layerThreatRecords,
  layerUseCases,
  notStarted,
  type GlobeLayerCrypto,
  type GlobeUse,
} from './globeCrypto'
import { GLOBE_LAYER_OUTCOMES } from './globeLayerOutcomes'
import { countryInText, placeNameInText, recordCountries } from './globePlaceNames'
import { serviceName } from './cityServiceWords'
import { isQuantumExposed, type BreakMode } from './worldCrypto'

const EU_MEMBERS = new Set([
  'Austria',
  'Belgium',
  'Bulgaria',
  'Croatia',
  'Cyprus',
  'Czech Republic',
  'Denmark',
  'Estonia',
  'Finland',
  'France',
  'Germany',
  'Greece',
  'Hungary',
  'Ireland',
  'Italy',
  'Latvia',
  'Lithuania',
  'Luxembourg',
  'Malta',
  'Netherlands',
  'Poland',
  'Portugal',
  'Romania',
  'Slovakia',
  'Slovenia',
  'Spain',
  'Sweden',
])
const EUROPE = new Set([
  ...EU_MEMBERS,
  'European Union',
  'Iceland',
  'Norway',
  'Switzerland',
  'United Kingdom',
])

type Region = 'European Union' | 'Europe' | (string & {})

const inRegion = (country: string, region: Region): boolean =>
  region === 'European Union'
    ? country === 'European Union' || EU_MEMBERS.has(country)
    : region === 'Europe'
      ? EUROPE.has(country)
      : country === region

/** Use cases that describe one country's or region's own system. Every other one applies anywhere. */
const USE_REGION: Record<string, Region> = {
  'fin-instant-payments': 'Australia',
  'fin-payments-readiness': 'United States',
  'fin-open-banking': 'European Union',
  'ins-regulator-crypto-expectations': 'Australia',
  'hlth-clinician-identity': 'Japan',
  'hlth-us-epcs-prescribing': 'United States',
  'hlth-supply': 'United States',
  'edu-research-data': 'United States',
  'rail-ptc': 'United States',
  'rail-etcs': 'Europe',
  'rail-frmcs': 'Europe',
  'leg-icp-brasil': 'Brazil',
  'leg-qes': 'European Union',
  'leg-wallet': 'European Union',
  'leg-timestamp': 'European Union',
  'id-eudi-wallet': 'European Union',
  'pci-pboc-cards': 'China',
  'auto-tachograph': 'European Union',
  'aero-galileo-osnma': 'Europe',
}
const useRegion = (id: string): Region | undefined =>
  // eslint-disable-next-line security/detect-object-injection
  USE_REGION[id] ?? (id.startsWith('gov-') ? 'United States' : undefined)

/** Threats that concern some of an industry's kinds of site only. An empty list: none on the Globe. */
const THREAT_LAYERS: Record<string, readonly string[]> = {
  'CLOUD-001': ['cloud', 'ai'],
  'HSM-003': ['hsm'],
  'TELCO-001': ['telecom-centers'],
  'TELCO-005': ['telecom-centers'],
  'TELCO-011': ['telecom-centers'],
  'TELCO-012': ['telecom-centers', 'network-vendor'],
  'TELCO-013': ['telecom-centers'],
  'CROSS-009': ['dns-root'],
  'CROSS-010': ['internet-exchanges'],
  'CROSS-017': [],
  'FIN-002': [],
  'CRYPTO-001': ['bitcoin-mining'],
  'CRYPTO-002': ['validator-hosting', 'public-client-footprint'],
  'PCI-007': ['payment-acquirers', 'emv-payments'],
  'PCI-008': ['payment-processing', 'payment-acquirers'],
  'PCI-009': ['emv-payments'],
  'PCI-010': ['emv-payments', 'payment-acquirers'],
  'RETAIL-001': ['payment-processing', 'payment-acquirers'],
  'AERO-009': ['navigation-satellites'],
  'SUPPLY-006': ['commercial-shipping'],
  'SUPPLY-007': ['commercial-shipping'],
  'SUPPLY-008': ['commercial-shipping'],
  'SUPPLY-009': ['commercial-shipping', 'commercial-ports'],
  'GOV-013': [],
  'CI-004': ['grid-operators'],
  'CI-005': ['grid-operators'],
  'CI-006': [
    'nuclear-generation',
    'coal-generation',
    'gas-generation',
    'renewable-generation',
    'grid-operators',
    'grid-interconnectors',
  ],
  'IT-011': ['commercial-security-llms', 'open-security-llms', 'migrate-hq', 'cybersecurity-hq'],
}
/** Threats about one region's system whose record names no country. */
const THREAT_REGION: Record<string, Region> = { 'AERO-009': 'Europe', 'RAIL-006': 'Europe' }

function threatFits(t: ThreatData, layer: string, countries: readonly string[]): boolean {
  const only = THREAT_LAYERS[t.threatId]
  if (only && !only.includes(layer)) return false
  const region =
    THREAT_REGION[t.threatId] ??
    (t.country && t.country !== 'International' ? t.country : undefined)
  return !region || countries.some((c) => inRegion(c, region))
}

/** What each kind of place is, after "is on this map as". */
const KIND: Record<string, string> = {
  cloud: 'a place with cloud data centers',
  ai: 'a computing center for AI',
  hsm: 'the location of a maker of hardware security modules, the devices that guard keys',
  fab: 'a chip factory',
  tpm: 'the location of a maker of trusted platform modules, the chips that protect a computer’s keys',
  'device-factories': 'a factory or production site for security chips and devices',
  'network-vendor': 'a location of a network equipment maker',
  'telecom-centers': 'a place where telecom networks meet',
  subsea: 'an undersea cable',
  terrestrial: 'a land network that links research and education',
  'bitcoin-mining': 'a Bitcoin mining site',
  'validator-hosting': 'a place where blockchain validators are hosted',
  'public-client-footprint': 'an organization behind a public blockchain network or its software',
  'banking-payments': 'a system that settles payments between banks',
  'stock-exchanges': 'a stock exchange',
  'emv-payments': 'a card payment network',
  'payment-acquirers': 'a company that processes card payments for shops',
  'payment-processing': 'a payment processing location',
  'space-launch': 'a space launch site',
  'navigation-satellites': 'part of the ground control of a satellite navigation system',
  'migrate-hq': 'the head office of a technology supplier',
  'cybersecurity-hq': 'the head office of a cybersecurity company',
  'commercial-security-llms': 'an AI model offered as a service',
  'open-security-llms': 'an AI model anyone can download',
  'crypto-research': 'a cryptography research center',
  'cyber-education': 'a university that teaches cybersecurity',
  'ai-education': 'a university that teaches AI',
  'civil-air': 'an air corridor',
  'international-airports': 'an international airport',
  'passenger-rail': 'a passenger railway line',
  'commercial-shipping': 'a commercial shipping route',
  'commercial-ports': 'a commercial port',
  'car-makers-charging': 'a car maker or charging company',
  'device-makers': 'a maker of connected devices',
  'broadcasters-studios': 'a broadcaster or film studio',
  'identity-issuers': 'a maker of passports and identity documents',
  insurers: 'an insurer',
  'trust-service-providers': 'a provider of digital signatures and certificates',
  'food-supply': 'a food supply hub',
  'defense-naval': 'a national naval service',
  'defense-air': 'a national air service',
  'defense-ground': 'a national ground service',
  'emergency-services': 'an emergency management agency',
  'gas-pipelines': 'a natural gas pipeline',
  'oil-pipelines': 'an oil pipeline',
  'nuclear-generation': 'a nuclear power plant',
  'coal-generation': 'a coal-fired power plant',
  'gas-generation': 'a gas-fired power plant',
  'hydro-generation': 'a hydroelectric power plant',
  'renewable-generation': 'a solar or wind power plant',
  'grid-operators': 'an electricity grid operator',
  'grid-interconnectors': 'a power link between electricity grids',
  'water-treatment': 'a water treatment plant',
  hospitals: 'a hospital',
  'pharma-manufacturing': 'a medicine factory',
  'dns-root': 'one of the internet’s thirteen root name servers',
  'internet-exchanges': 'a place where internet networks exchange traffic',
  'certificate-authorities': 'an issuer of the certificates that identify websites',
}

/** Kinds of place whose map point is the office of an organization that can work in many countries:
 *  it is said to be based there, never that its service is "in" that country. */
const ORGANIZATION_LAYERS = new Set([
  'payment-acquirers',
  'payment-processing',
  'public-client-footprint',
  'car-makers-charging',
  'device-makers',
  'broadcasters-studios',
  'identity-issuers',
  'insurers',
  'trust-service-providers',
  'grid-operators',
  'certificate-authorities',
  'emv-payments',
])
/** Records that name several companies or systems at once, such as "AWS; Azure". */
const SEVERAL: Record<string, string> = {
  cloud: 'for their cloud data centers',
  ai: 'for a computing center for AI',
  'banking-payments': 'as systems that settle payments between banks',
  'dns-root': 'as two of the internet’s thirteen root name servers',
}
/** AI models: the map point is an office of the developer or its parent, not where the model runs. */
const MODEL_LAYERS = new Set(['commercial-security-llms', 'open-security-llms'])
/** Routes that join places, where "in A and B" would say too much. */
const BETWEEN_LAYERS = new Set([
  'subsea',
  'commercial-shipping',
  'civil-air',
  'passenger-rail',
  'gas-pipelines',
  'oil-pipelines',
  'grid-interconnectors',
])

interface WiderSystem {
  /** What it is, after "is on this map as", from the place's own record. */
  is: string
  /** The region whose records apply to it, when that is not the country of its map point. */
  region?: Region
}
/** Systems that serve more than the country their map point stands in, by the record's older id. */
export const WIDER_SYSTEMS: Record<string, WiderSystem> = {
  'banking-payments-t2-eurosystem-frankfurt-germany': {
    is: 'the Eurosystem’s service for settling large payments in euros. It serves the euro area, not one country; its map point is the European Central Bank’s city, Frankfurt',
    region: 'European Union',
  },
  'banking-payments-swift-interbank-messaging-la-hulpe-belgium': {
    is: 'the cooperative that carries payment messages between banks in many countries. It is based in Belgium',
  },
  'banking-payments-cips-cross-border-rmb-settlement-china': {
    is: 'a system that settles payments in renminbi, China’s currency, across borders',
  },
  'dns-root-iana': {
    is: 'the office that looks after the internet’s root zone, the list at the top of every web address. It is based in the United States',
  },
  'emergency-services-ercc-brussels': {
    is: 'the European Commission’s center for coordinating emergency help between countries. It is based in Belgium',
    region: 'European Union',
  },
}

export interface PlaceDeadline {
  text: string
  href: string
  /** Why this date is not the one the country's own card gives first. */
  note?: string
}

/** What one mode shows first on a place's card: the same on the Globe and on the phone. */
export interface PlaceScene {
  /** The card's heading in this mode. */
  heading: string
  /** The scene's own title. */
  title: string
  /** Quantum only: how many services are exposed, and how many have started to move. */
  exposure?: string
  text?: string
  /** An illustration, not something reported at this place. */
  illustrative: boolean
  gain?: string
  sources?: { label: string; href: string }[]
}

export interface GlobePlace {
  /** What the place is, from its own record. */
  what: string
  /** What the place is and why it matters, from its own record and its kind of site's. */
  why: string
  /** Each mode's scene. */
  scenes: Record<BreakMode, PlaceScene>
  /** Says which part is general to the kind of site. */
  general: string
  /** Up to four of the services recorded for this kind of place that apply in its country. */
  uses: GlobeUse[]
  total: number
  exposed: number
  unstarted: number
  /** Services the records describe for another country or region only. */
  elsewhere?: { label: string; uses: GlobeUse[] }
  threats: GlobeLayerCrypto['threats']
  threatsTotal: number
  /** The industry's records on the Threats page. */
  threatsHref?: string
  /** False when the kind of site's scene is about another region's system. */
  sceneFits: boolean
  /** The nearest national post-quantum deadline that covers this kind of place. */
  deadline?: PlaceDeadline
}

const list = (items: readonly string[]): string =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const upperFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

/** Timeline names under which a country's, the EU's or the shared international records are kept. */
function timelineOf(country: string) {
  const names =
    country === 'Global & International' ? ['Global', 'International', 'G7', 'NATO'] : [country]
  return timelineData
    .filter((c) => names.some((n) => c.countryName === n || c.countryName.startsWith(`${n} (`)))
    .flatMap((c) =>
      c.bodies.flatMap((b) => b.events.map((event) => ({ event, lane: c.countryName })))
    )
}

function nearestDeadline(country: string, year: number, industry?: string) {
  return timelineOf(country)
    .filter(
      ({ event }) =>
        event.phase === 'Deadline' &&
        event.endYear >= year &&
        (!industry || event.industries?.some((i) => i === 'Cross-Industry' || i === industry))
    )
    .sort((a, b) => a.event.endYear - b.event.endYear || a.event.startYear - b.event.startYear)
}

/** The nearest deadline for a kind of place in its country, or in the European Union for a member. */
function placeDeadline(
  countries: readonly string[],
  industry: string | undefined,
  year: number
): PlaceDeadline | undefined {
  // A route crosses borders: no single country's deadline is its own.
  if (!industry || countries.length !== 1) return undefined
  const [country] = countries
  const own = nearestDeadline(country, year)[0]
  const scopes = EU_MEMBERS.has(country) ? [country, 'European Union'] : [country]
  for (const scope of scopes) {
    const next = nearestDeadline(scope, year, industry)[0]
    if (!next) continue
    return {
      text: `${upperFirst(countryInText(scope))}, ${next.event.endYear}: ${next.event.title}`,
      href: timelineEventPageUrl(next.lane, next.event.eventId ?? next.event.title),
      note:
        scope !== country
          ? `${upperFirst(countryInText(country))} is a member of the European Union and has no deadline of its own on record for this kind of place.`
          : own && own.event.endYear < next.event.endYear
            ? `The country card for ${countryInText(country)} gives ${own.event.endYear} first: “${own.event.title}”. That record is not for this kind of place${own.event.industries?.length ? `; it covers ${list(own.event.industries)}` : ''}.`
            : undefined,
    }
  }
  return undefined
}

function recordById(id: string): WorldSite | WorldRoute | undefined {
  return (
    shownWorldSites.find((s) => s.siteId === id || s.legacyId === id) ??
    shownWorldRoutes.find((r) => r.routeId === id || r.legacyId === id)
  )
}

let casesById: ReadonlyMap<string, IndustryUseCase> | undefined

/** The regions that own use cases other places do not run, as a reader names them. */
const regionsOf = (uses: IndustryUseCase[]): string =>
  list([...new Set(uses.map((u) => useRegion(u.useCaseId)!))].map(countryInText))

/** "The services recorded … include A and B. 2 of the 3 rely on …", for the use cases given. */
function servicesText(uses: IndustryUseCase[], subject: string): string {
  const one = uses.length === 1
  // The same plain names as the list beneath the sentence.
  const labels = [...new Set(uses.map(serviceName))].map((name) => `“${name}”`)
  const names = labels.slice(0, 2)
  const verb =
    labels.length > names.length ? 'include' : one ? 'is' : names.length === 1 ? 'cover' : 'are'
  const services = `The ${one ? 'service' : 'services'} recorded for ${subject} ${verb} ${list(names)}.`
  const exposed = uses.filter(isQuantumExposed)
  if (!exposed.length)
    return `${services} ${one ? 'It does not rely' : 'None relies'} on public-key cryptography that a quantum computer could break.`
  const all = uses.length === 2 ? 'Both' : `All ${uses.length}`
  const some = exposed.length === uses.length ? all : `${exposed.length} of the ${uses.length}`
  const count = one ? 'It relies' : `${some} ${exposed.length === 1 ? 'relies' : 'rely'}`
  return `${services} ${count} on public-key cryptography that a large quantum computer could break, and ${exposed.length === 1 ? 'needs' : 'need'} a post-quantum replacement.`
}

/** Where the map point stands, in the words that fit what the record says stands there. */
function standsIn(record: WorldSite | WorldRoute, countries: string[]): string {
  if (!countries.length) return ''
  const where = list(countries.map(countryInText))
  if ('routeId' in record)
    return countries.length < 2 || !BETWEEN_LAYERS.has(record.layer)
      ? ` in ${where}`
      : record.layer === 'grid-interconnectors'
        ? `, linking ${where}`
        : ` between ${where}`
  if (MODEL_LAYERS.has(record.layer))
    return `. Its map point is an office of its developer or the developer’s parent, in ${where}`
  if (record.layer === 'navigation-satellites') return `, located in ${where}`
  // The server answers from many places around the world: only its operator has one.
  if (record.layer === 'dns-root') return `. Its operator is based in ${where}`
  // "…the chips that protect a computer’s keys, in Germany": the place belongs to the maker.
  if (!ORGANIZATION_LAYERS.has(record.layer))
    return `${KIND[record.layer]?.includes(',') ? ',' : ''} in ${where}`
  if (/registered-office$/.test(record.siteStatus))
    return `, with its registered office in ${where}`
  if (record.siteStatus === 'operator-city') return `, with an office in ${where}`
  return /headquarters$/.test(record.siteStatus) || record.layer === 'public-client-footprint'
    ? `, based in ${where}`
    : ` in ${where}`
}

/** One sentence on what the place is. */
function whatText(record: WorldSite | WorldRoute, countries: string[]): string {
  const name = upperFirst(placeNameInText(record))
  // An armed service's name already holds its country and what it is.
  if (record.layer.startsWith('defense-'))
    return `${name} is one of the national armed services on this map.`
  const wider = WIDER_SYSTEMS[record.legacyId]
  if (wider) return `${name} is on this map as ${wider.is}.`
  const several = / and |; /.test(name) ? SEVERAL[record.layer] : undefined
  if (several)
    return `${list(name.split(/; | and /))} are on this map ${several}${standsIn(record, countries)}.`
  const kind =
    record.layer === 'payment-processing' &&
    'siteStatus' in record &&
    /(headquarters|registered-office)$/.test(record.siteStatus)
      ? 'a payment company'
      : (KIND[record.layer] ?? 'a place')
  return `${name} is on this map as ${kind}${standsIn(record, countries)}.`
}

function whyText(
  record: WorldSite | WorldRoute,
  what: string,
  here: IndustryUseCase[],
  other: IndustryUseCase[]
): string {
  const { noRing, note } = GLOBE_LAYER_LINKS[record.layer]
  const services = noRing
    ? note
    : here.length
      ? servicesText(here, 'places of this kind')
      : !other.length
        ? 'The Hub has no service recorded for a route of this kind here yet.'
        : `The Hub has no service recorded for a place of this kind here yet. ${servicesText(other, `such places in ${regionsOf(other)}`)}`
  return `Why it matters: ${what} ${services}`
}

/** Said wherever a kind of place has no AI-assisted attack scene. */
export const NO_AI_SCENE =
  'The Hub has no AI-assisted attack scene for this kind of place. AI does not break the mathematics of cryptography: it helps attackers find flaws, steal keys or imitate people.'
/** The same, where the scene on record is about the services of another country or region. */
const AI_SCENE_ELSEWHERE =
  'The Hub’s AI-assisted attack scene for this kind of place is about services recorded for another country or region, so it is not shown here. AI does not break the mathematics of cryptography: it helps attackers find flaws, steal keys or imitate people.'

const SCENE_TITLE: Record<BreakMode, string> = {
  normal: 'While the cryptography holds',
  quantum: 'If a quantum computer breaks it',
  ai: 'In an AI-assisted attack',
}

/** How many of the recorded services are exposed, and how many have started to move. */
function exposureText(total: number, exposed: number, unstarted: number): string {
  const started = exposed - unstarted
  const has = (n: number) => (n === 1 ? 'has' : 'have')
  const breaks = 'on public-key cryptography a large quantum computer could break'
  if (total === 1)
    return `The service recorded for this kind of place relies ${breaks}. It has ${started ? 'a' : 'no'} post-quantum migration in pilot or production.`
  const moved = unstarted
    ? `${unstarted} ${has(unstarted)} no post-quantum migration in pilot or production${started ? `; ${started} ${has(started)} one in pilot or production` : ''}`
    : `${exposed === 1 ? 'It has' : 'All have'} a post-quantum migration in pilot or production`
  return `Across places of this kind, ${exposed} of ${total} services ${exposed === 1 ? 'relies' : 'rely'} ${breaks}. ${moved}.`
}

let layerCrypto: Record<string, GlobeLayerCrypto> | undefined

/** What each mode shows first for a place. */
function placeScenes(
  layer: GlobeLayerCrypto,
  /** Why a quantum computer breaks nothing that these sites do, where the records say so. */
  apart: string | undefined,
  place: Pick<GlobePlace, 'total' | 'exposed' | 'unstarted' | 'sceneFits'>
): Record<BreakMode, PlaceScene> {
  const scene = (mode: BreakMode): PlaceScene => {
    // A scene about another region's system is not this place's.
    const outcome = place.sceneFits ? layer[mode] : undefined
    const exposure =
      mode === 'quantum' && layer.level !== 'none' && place.exposed > 0
        ? exposureText(place.total, place.exposed, place.unstarted)
        : undefined
    const none = {
      normal: undefined,
      quantum: exposure
        ? undefined
        : (apart ??
          'The Hub records nothing at this kind of place here that a quantum computer would break.'),
      ai: layer.ai ? AI_SCENE_ELSEWHERE : NO_AI_SCENE,
    }[mode]
    return {
      heading:
        mode === 'ai'
          ? 'How attackers could use AI'
          : mode === 'quantum'
            ? 'What a quantum computer could break'
            : 'Protected by cryptography',
      title:
        outcome || exposure
          ? SCENE_TITLE[mode]
          : mode === 'ai'
            ? 'No AI-assisted attack scene here'
            : 'What the Hub has on record',
      exposure,
      text: outcome ? `${outcome.indicator}. ${outcome.impact}` : none,
      illustrative: !!outcome && mode !== 'normal',
      gain: outcome?.gain ? `${outcome.gain.actor}. ${outcome.gain.gain}` : undefined,
      sources:
        outcome && 'sources' in outcome ? (outcome.sources as PlaceScene['sources']) : undefined,
    }
  }
  return { normal: scene('normal'), quantum: scene('quantum'), ai: scene('ai') }
}

/** Spells out HNDL the first time a card uses it, in the order the card is read. */
function explainFirstHndl(place: GlobePlace): GlobePlace {
  let done = false
  const explain = (text: string) => {
    if (done || !/\bHNDL\b/.test(text)) return text
    done = true
    return text.replace(/\bHNDL\b/, 'HNDL (record now, decrypt later)')
  }
  const uses = (items: GlobeUse[]) => items.map((u) => ({ ...u, label: explain(u.label) }))
  return {
    ...place,
    why: explain(place.why),
    uses: uses(place.uses),
    elsewhere: place.elsewhere && { ...place.elsewhere, uses: uses(place.elsewhere.uses) },
    threats: place.threats.map((t) => ({ ...t, title: explain(t.title) })),
  }
}

/** What the Globe says about one place or route; undefined for a kind of place with no link to cryptography. */
export function globePlace(
  id: string,
  year: number = new Date().getFullYear()
): GlobePlace | undefined {
  const record = recordById(id)
  const link = record && GLOBE_LAYER_LINKS[record.layer]
  if (!record || !link) return undefined
  casesById ??= new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
  const countries = recordCountries(record)
  // "Europe" as a place on the map, such as a payment region, has no country of its own.
  const region = WIDER_SYSTEMS[record.legacyId]?.region
  const where = region
    ? [region]
    : !countries.length && 'place' in record && /\bEurope(an)?\b/.test(record.place)
      ? ['European Union']
      : countries
  const cases = layerUseCases(record.layer, casesById)
  const here = cases.filter((u) => {
    const region = useRegion(u.useCaseId)
    return !region || where.some((c) => inRegion(c, region))
  })
  const isRoute = 'routeId' in record
  // A route's card lists only what the route itself can run, never another region's system.
  const other = isRoute ? [] : cases.filter((u) => !here.includes(u))
  const { records, attacks, industry } = layerThreatRecords(record.layer, casesById)
  // A record of a cross-industry service, such as internet routing, can belong to a kind of site too.
  const shared = threatsData.filter(
    (t) => THREAT_LAYERS[t.threatId]?.includes(record.layer) && !records.includes(t)
  )
  const threats = [...records, ...shared].filter((t) => threatFits(t, record.layer, where))
  const exposed = here.filter(isQuantumExposed)
  const building = ALL_BUILDINGS.find((b) => b.id === link.building)!
  const name = placeNameInText(record)
  const what = whatText(record, countries)
  layerCrypto ??= globeCrypto(loadIndustryLandscape().useCases)
  const counts = {
    total: here.length,
    exposed: exposed.length,
    unstarted: exposed.filter(notStarted).length,
    sceneFits:
      // A railway scene describes any railway, whether or not its country's train control is on record.
      (here.length > 0 || isRoute) &&
      !other.some((u) => u.useCaseId === GLOBE_LAYER_OUTCOMES[record.layer]?.quantum?.useCaseId),
  }
  return explainFirstHndl({
    what,
    why: whyText(record, what, here, other),
    scenes: placeScenes(layerCrypto[record.layer], link.noRing ? link.note : undefined, counts),
    ...counts,
    general: !here.length
      ? isRoute
        ? `The scenes here describe this kind of route in general, as shown in the City’s ${building.name}. They are not a statement about ${name}.`
        : `What follows is for comparison. It is not a statement about ${name}.`
      : `The services, figures and threats below describe this kind of place in general, as shown in the City’s ${building.name}. They are not a statement about ${name}.`,
    uses: here.slice(0, 4).map((u) => describeUse(u, record.layer)),
    elsewhere: other.length
      ? {
          label: `Recorded for ${regionsOf(other)}, for comparison`,
          uses: other.slice(0, 4).map((u) => describeUse(u, record.layer)),
        }
      : undefined,
    threats: threats
      .slice(0, 4)
      .map((t) => describeThreat(t, attacks.has(t) || shared.includes(t), industry)),
    threatsTotal: threats.length,
    threatsHref: industry ? threatsUrl(industry) : undefined,
    deadline: placeDeadline(
      region ? [region] : countries,
      industry && canonicalThreatIndustry(industry),
      year
    ),
  })
}

/** Counts the Globe's country card already shows, for a country with nothing in the Timeline. */
export interface CountryCounts {
  people?: number
  frameworks?: number
}

/** One plain sentence on what a country is doing, built only from its records. */
export function countryLine(
  country: string,
  counts: CountryCounts = {},
  year: number = new Date().getFullYear()
): string {
  const name = countryInText(country)
  const Name = upperFirst(name)
  const all = timelineOf(country)
  const ahead = nearestDeadline(country, year)
  const next = ahead[0]?.event
  if (next) {
    const more = ahead.length - 1
    return `The next post-quantum deadline on record for ${name} is ${next.endYear}: “${next.title}”${more ? `; ${more} later ${more === 1 ? 'one follows' : 'ones follow'}` : ''}.`
  }
  // An entry planned for later is shown only when nothing has started yet.
  const begun = all.filter(({ event }) => event.startYear <= year)
  const latest = (begun.length ? begun : [...all]).sort(
    (a, b) => b.event.startYear - a.event.startYear
  )[0]?.event
  if (latest)
    return `${Name} has no post-quantum deadline ahead on record; its latest Timeline entry is “${latest.title}” (${latest.startYear}).`
  const held = [
    counts.frameworks &&
      `${counts.frameworks} compliance ${counts.frameworks === 1 ? 'framework' : 'frameworks'}`,
    counts.people &&
      `${counts.people} ${counts.people === 1 ? 'person' : 'people'} in the PQC community`,
  ].filter((x): x is string => !!x)
  return `${Name} has no post-quantum plan in the Hub’s Timeline yet${held.length ? `; the Hub lists ${list(held)}` : ''}.`
}

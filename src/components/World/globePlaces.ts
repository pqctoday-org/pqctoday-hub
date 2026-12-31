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
  layerThreatRecords,
  layerUseCases,
  notStarted,
  type GlobeLayerCrypto,
  type GlobeUse,
} from './globeCrypto'
import { GLOBE_LAYER_OUTCOMES } from './globeLayerOutcomes'
import { countryInText, placeNameInText, recordCountries } from './globePlaceNames'
import { isQuantumExposed } from './worldCrypto'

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
  // eslint-disable-next-line security/detect-object-injection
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
  'public-client-footprint': 'a place where many public blockchain nodes were counted',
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
  'dns-root': 'an operator of the internet’s root name servers',
  'internet-exchanges': 'a place where internet networks exchange traffic',
  'certificate-authorities': 'an issuer of the certificates that identify websites',
}

export interface PlaceDeadline {
  text: string
  href: string
}

export interface GlobePlace {
  /** What the place is and why it matters, from its own record and its kind of site's. */
  why: string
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
  const scopes = EU_MEMBERS.has(country) ? [country, 'European Union'] : [country]
  for (const scope of scopes) {
    const next = nearestDeadline(scope, year, industry)[0]
    if (!next) continue
    return {
      text: `${upperFirst(countryInText(scope))}, ${next.event.endYear}: ${next.event.title}`,
      href: timelineEventPageUrl(next.lane, next.event.eventId ?? next.event.title),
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
  const labels = [...new Set(uses.map((u) => u.useCaseLabel.split(' — ')[0]))]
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

function whyText(
  record: WorldSite | WorldRoute,
  here: IndustryUseCase[],
  other: IndustryUseCase[],
  countries: string[]
): string {
  const name = upperFirst(placeNameInText(record))
  const where = countries.length ? ` in ${list(countries.map(countryInText))}` : ''
  // An armed service's name already holds its country and what it is.
  const is = record.layer.startsWith('defense-')
    ? `${name} is one of the national armed services on this map.`
    : `${name} is on this map as ${KIND[record.layer] ?? 'a place'}${where}.`
  const { noRing, note } = GLOBE_LAYER_LINKS[record.layer]
  const services = noRing
    ? note
    : here.length
      ? servicesText(here, 'places of this kind')
      : `The Hub has no service recorded for a place of this kind here yet. ${servicesText(other, `such places in ${regionsOf(other)}`)}`
  return `Why it matters: ${is} ${services}`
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
  const where =
    !countries.length && 'place' in record && /\bEurope(an)?\b/.test(record.place)
      ? ['European Union']
      : countries
  const cases = layerUseCases(record.layer, casesById)
  const here = cases.filter((u) => {
    const region = useRegion(u.useCaseId)
    return !region || where.some((c) => inRegion(c, region))
  })
  const other = cases.filter((u) => !here.includes(u))
  const { records, attacks, industry } = layerThreatRecords(record.layer, casesById)
  // A record of a cross-industry service, such as internet routing, can belong to a kind of site too.
  const shared = threatsData.filter(
    (t) => THREAT_LAYERS[t.threatId]?.includes(record.layer) && !records.includes(t)
  )
  const threats = [...records, ...shared].filter((t) => threatFits(t, record.layer, where))
  const exposed = here.filter(isQuantumExposed)
  const building = ALL_BUILDINGS.find((b) => b.id === link.building)!
  const name = placeNameInText(record)
  return explainFirstHndl({
    why: whyText(record, here, other, countries),
    general: !here.length
      ? `What follows is for comparison. It is not a statement about ${name}.`
      : `The services, figures and threats below describe this kind of place in general, as shown in the City’s ${building.name}. They are not a statement about ${name}.`,
    uses: here.slice(0, 4).map(describeUse),
    total: here.length,
    exposed: exposed.length,
    unstarted: exposed.filter(notStarted).length,
    elsewhere: other.length
      ? {
          label: `Recorded for ${regionsOf(other)}, for comparison`,
          uses: other.slice(0, 4).map(describeUse),
        }
      : undefined,
    threats: threats
      .slice(0, 4)
      .map((t) => describeThreat(t, attacks.has(t) || shared.includes(t), industry)),
    threatsTotal: threats.length,
    threatsHref: industry ? threatsUrl(industry) : undefined,
    sceneFits:
      here.length > 0 &&
      !other.some((u) => u.useCaseId === GLOBE_LAYER_OUTCOMES[record.layer]?.quantum?.useCaseId),
    deadline: placeDeadline(countries, industry && canonicalThreatIndustry(industry), year),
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

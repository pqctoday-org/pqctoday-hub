// SPDX-License-Identifier: AGPL-3.0-only
// What a Globe place is called and which country it stands in, read from its own record. Shared by
// the Globe's cards and the phone's list of places.
import { leadersData } from '@/data/leadersData'
import { vendorMap } from '@/data/vendorData'
import type { Vendor } from '@/types/MigrateTypes'
import {
  shownWorldSites,
  worldLayers,
  type WorldRoute,
  type WorldSite,
} from '@/data/worldSourcesData'
import routesOfCountry from './globeRouteCountries.json'
import { GLOBE_COUNTRIES, globeCountryName } from './worldCoverage'

const LAYER_LABEL = new Map(worldLayers.map((l) => [l.layerId, l.label]))

/** Canonical label from world_layers, with an acronym-aware fallback for any unmapped slug. */
export function layerLabel(key: string): string {
  const fromCsv = LAYER_LABEL.get(key)
  if (fromCsv) return fromCsv
  return key
    .split('-')
    .map((word) => {
      if (
        word === 'ai' ||
        word === 'hsm' ||
        word === 'tpm' ||
        word === 'emv' ||
        word === 'dns' ||
        word === 'hq'
      )
        return word.toUpperCase()
      if (word === 'llms') return 'LLMs'
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

/** ISO-3 → canonical country name for sites whose country column carries an ISO-3 code. */
const ISO3_TO_COUNTRY: Record<string, string> = {
  ARE: 'United Arab Emirates',
  ARG: 'Argentina',
  AUS: 'Australia',
  AUT: 'Austria',
  BEL: 'Belgium',
  BGR: 'Bulgaria',
  BHR: 'Bahrain',
  BRA: 'Brazil',
  CAN: 'Canada',
  CHE: 'Switzerland',
  CHL: 'Chile',
  CHN: 'China',
  COL: 'Colombia',
  CRI: 'Costa Rica',
  CYP: 'Cyprus',
  CZE: 'Czech Republic',
  DEU: 'Germany',
  DNK: 'Denmark',
  DOM: 'Dominican Republic',
  EGY: 'Egypt',
  ESP: 'Spain',
  EST: 'Estonia',
  ETH: 'Ethiopia',
  FIN: 'Finland',
  FRA: 'France',
  GBR: 'United Kingdom',
  GHA: 'Ghana',
  GRC: 'Greece',
  HKG: 'Hong Kong',
  HRV: 'Croatia',
  HUN: 'Hungary',
  IDN: 'Indonesia',
  IND: 'India',
  IRL: 'Ireland',
  ISL: 'Iceland',
  ISR: 'Israel',
  ITA: 'Italy',
  JOR: 'Jordan',
  JPN: 'Japan',
  KAZ: 'Kazakhstan',
  KEN: 'Kenya',
  KOR: 'South Korea',
  LTU: 'Lithuania',
  LUX: 'Luxembourg',
  LVA: 'Latvia',
  MEX: 'Mexico',
  MLT: 'Malta',
  MYS: 'Malaysia',
  NGA: 'Nigeria',
  NLD: 'Netherlands',
  NOR: 'Norway',
  NZL: 'New Zealand',
  OMN: 'Oman',
  PAK: 'Pakistan',
  PER: 'Peru',
  PHL: 'Philippines',
  POL: 'Poland',
  PRT: 'Portugal',
  QAT: 'Qatar',
  ROU: 'Romania',
  RUS: 'Russia',
  SAU: 'Saudi Arabia',
  SGP: 'Singapore',
  SVK: 'Slovakia',
  SVN: 'Slovenia',
  SWE: 'Sweden',
  THA: 'Thailand',
  TUN: 'Tunisia',
  TUR: 'Turkey',
  TWN: 'Taiwan',
  UKR: 'Ukraine',
  URY: 'Uruguay',
  USA: 'United States',
  VNM: 'Vietnam',
  ZAF: 'South Africa',
}

const KNOWN_COUNTRY_LOWER = new Map<string, string>([
  ...Object.values(ISO3_TO_COUNTRY).map((c): [string, string] => [c.toLowerCase(), c]),
  ...[...GLOBE_COUNTRIES].map((c): [string, string] => [c.toLowerCase(), c]),
  ['usa', 'United States'],
  ['u.s.', 'United States'],
  ['u.s.a.', 'United States'],
  ['united states of america', 'United States'],
  ['uk', 'United Kingdom'],
  ['great britain', 'United Kingdom'],
  ['england', 'United Kingdom'],
  ['scotland', 'United Kingdom'],
  ['uae', 'United Arab Emirates'],
  ['türkiye', 'Turkey'],
  ['czechia', 'Czech Republic'],
  ['republic of korea', 'South Korea'],
])

export function normalizeCountryToken(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const clean = raw.trim()
  if (!clean) return undefined
  const upper = clean.toUpperCase()
  if (ISO3_TO_COUNTRY[upper]) return ISO3_TO_COUNTRY[upper]
  return globeCountryName(clean) ?? KNOWN_COUNTRY_LOWER.get(clean.toLowerCase())
}

export function siteDisplayName(s: WorldSite): string {
  if (s.vendorId) {
    const v = vendorMap.get(s.vendorId)
    if (v) return v.vendorDisplayName || v.vendorName
  }
  return s.operator || s.vendorId || s.siteId
}

/**
 * Derive a site's physical country FIRST (from ISO-3 `s.country` or trailing `s.place` country),
 * falling back to `vendor.hqCountry` ONLY for headquarters pins (`migrate-hq`) or when no physical
 * country is present — preventing a French vendor's Austin HSM site from matching "France".
 */
export function sitePhysicalCountry(s: WorldSite): string | undefined {
  if (s.country) {
    const fromIso = normalizeCountryToken(s.country)
    if (fromIso) return fromIso
  }
  if (s.place) {
    const parts = s.place
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
    for (let i = parts.length - 1; i >= Math.max(0, parts.length - 2); i--) {
      const hit = normalizeCountryToken(parts[i])
      if (hit) return hit
    }
  }
  if (s.vendorId && (s.layer === 'migrate-hq' || (!s.country && !s.place))) {
    const hq = vendorMap.get(s.vendorId)?.hqCountry
    if (hq) return normalizeCountryToken(hq) ?? hq.trim()
  }
  return undefined
}

/** Whole-country match (never raw substring `.includes`, so "Niger" never matches "Nigeria"). */
export function matchesCountry(s: WorldSite, query: string): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true
  const target = (normalizeCountryToken(trimmed) ?? trimmed).toLowerCase()
  if (s.country && s.country.trim().toLowerCase() === trimmed.toLowerCase()) return true
  const physical = sitePhysicalCountry(s)
  if (physical && physical.toLowerCase() === target) return true
  const segments = s.place
    .split(/[,;/]/)
    .map((seg) => (normalizeCountryToken(seg) ?? seg.trim()).toLowerCase())
    .filter(Boolean)
  return segments.includes(target)
}

const COUNTRIES_WITH_THE = new Set([
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Netherlands',
  'Czech Republic',
  'Philippines',
  'Dominican Republic',
  'European Union',
])

/** A country's name as it reads inside a sentence: "the United States", "Germany". */
export const countryInText = (name: string): string =>
  COUNTRIES_WITH_THE.has(name) ? `the ${name}` : name

const ARMED_SERVICE: Record<string, string> = {
  'defense-naval': 'naval service',
  'defense-air': 'air service',
  'defense-ground': 'ground service',
}

/** Kinds of place whose operator is matched by name to a vendor, or to a Community organisation. */
const VENDOR_LAYERS = new Set([
  'migrate-hq',
  'hsm',
  'tpm',
  'network-vendor',
  'cybersecurity-hq',
  'quantum-manufacturer-hq',
])
const RESEARCH_LAYERS = new Set(['crypto-research', 'cyber-education', 'ai-education'])

let vendorsByName: Map<string, Set<Vendor>> | undefined
let communityOrgs: Set<string> | undefined

function vendorOf(site: WorldSite): Vendor | undefined {
  if (site.vendorId) return vendorMap.get(site.vendorId)
  if (!VENDOR_LAYERS.has(site.layer)) return undefined
  if (!vendorsByName) {
    vendorsByName = new Map()
    for (const v of vendorMap.values())
      for (const name of [v.vendorName, v.vendorDisplayName, v.leiLegalName])
        if (name) vendorsByName.set(name, (vendorsByName.get(name) ?? new Set()).add(v))
  }
  const found = vendorsByName.get(site.operator.trim())
  return found?.size === 1 ? [...found][0] : undefined
}

/** The place's own pages on the Hub, by exact name only: the same links the Globe's card shows. */
export function placeHubLinks(site: WorldSite): { label: string; href: string; detail?: string }[] {
  const vendor = vendorOf(site)
  if (vendor) {
    const known = vendor.pqcCommitment && vendor.pqcCommitment !== 'Unknown'
    return [
      {
        label: `${vendor.vendorDisplayName || vendor.vendorName} on the Migrate page`,
        href: `/migrate?vendor=${encodeURIComponent(vendor.vendorId)}`,
        detail: `Post-quantum commitment: ${known ? vendor.pqcCommitment : 'not recorded'}`,
      },
    ]
  }
  if (!RESEARCH_LAYERS.has(site.layer)) return []
  communityOrgs ??= new Set(leadersData.flatMap((l) => l.organizations))
  const org = site.operator.trim()
  return org && communityOrgs.has(org)
    ? [{ label: `${org} on the Community page`, href: `/leaders?q=${encodeURIComponent(org)}` }]
    : []
}

const NAMED_IN_FULL = new Set(['crypto-research', 'validator-hosting'])

/** The place's name as it reads inside a sentence: "T2", "Italy’s naval service". */
export function placeNameInText(record: WorldSite | WorldRoute): string {
  if ('routeId' in record) return record.name
  const service = ARMED_SERVICE[record.layer]
  if (service) {
    const country = countryInText(record.place)
    return `${country}${country.endsWith('s') ? '’' : '’s'} ${service}`
  }
  const [name, ...rest] = siteDisplayName(record).split(' · ')
  // A research group or a network's hosting region means little without the name after the dot.
  return rest.length && NAMED_IN_FULL.has(record.layer) ? `${name} (${rest.join(', ')})` : name
}

/** Railway lines whose record names cities but no country. */
const ROUTE_COUNTRIES: Record<string, string[]> = {
  'passenger-rail-eurostar-london-paris': ['United Kingdom', 'France'],
  'passenger-rail-ice-frankfurt-cologne': ['Germany'],
  'passenger-rail-tgv-paris-lyon-marseille': ['France'],
  'passenger-rail-northeast-corridor': ['United States'],
}

/** The countries a place or a route stands in, as far as its record says. */
export function recordCountries(record: WorldSite | WorldRoute): string[] {
  if (!('routeId' in record)) {
    const one = sitePhysicalCountry(record)
    return one ? [one] : []
  }
  const known = ROUTE_COUNTRIES[record.legacyId]
  if (known) return known
  const named = record.name
    .split(/[–·(),/]/)
    .map((part) => normalizeCountryToken(part))
    .filter((c): c is string => !!c)
  const countries = [...new Set(named)]
  // One country found in a name such as "Bolivia–Brazil" is only half of the route.
  return countries.length > 1 ? countries : []
}

/** Where a route runs, from its record. Some records go on to say how the line is drawn on the map:
 *  that part is not for readers. The Globe leaves out the same parts. */
export const routeDetail = (route: WorldRoute): string =>
  route.detail
    .split(/;\s*|\.\s+(?=[A-Z])/)
    .map((part) => part.trim().replace(/\.$/, ''))
    .filter(
      (part) => part && !/^(render|show|draw|track|generali[sz]ed|one illustrative)\b/i.test(part)
    )
    .map((part) => part.replace(/^Select documented terrestrial legs of the/, 'Parts of the'))
    .join('; ')

/** Whether a route's line on the Globe passes through a country or lands beside its coast: the same
 *  answer as the Globe's country card, kept beside this file because the phone has no map lines. */
export function routeReaches(routeId: string, country: string): boolean {
  const name = normalizeCountryToken(country) ?? country
  return (routesOfCountry as Record<string, string[]>)[name]?.includes(routeId) ?? false
}

/** Kinds of place named by the place itself, not by an organization. */
const PLACE_FIRST = new Set([
  'cloud',
  'validator-hosting',
  'public-client-footprint',
  'defense-naval',
  'defense-air',
  'defense-ground',
])
const nameKey = (s: WorldSite): string =>
  siteDisplayName(s)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(' · ')[0]
    .replace(/[,.]/g, '')
    .replace(/\s+(gmbh|inc|ltd|plc|ag|se|spa|sa|co|corp|corporation)$/, '')
    .trim()
const sameName = (a: string, b: string): boolean =>
  a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(`${b} `) || b.startsWith(`${a} `)))
/** Within about 50 km of each other. */
function nearby(a: WorldSite, b: WorldSite): boolean {
  const rad = Math.PI / 180
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2
  return 2 * Math.asin(Math.sqrt(h)) < 0.008
}

let groupOf: Map<string, WorldSite[]> | undefined

/** The records of one organization at one place, as several kinds of site: one entry in a list, as
 *  on the Globe. Two records of one kind are two places. */
export function samePlaceRecords(site: WorldSite): WorldSite[] {
  if (!groupOf) {
    groupOf = new Map()
    const groups: { key: string; sites: WorldSite[] }[] = []
    for (const s of shownWorldSites) {
      const key = PLACE_FIRST.has(s.layer) ? '' : nameKey(s)
      const found = key
        ? groups.find((g) => g.key && nearby(g.sites[0], s) && sameName(g.key, key))
        : undefined
      const joins = found && !found.sites.some((o) => o.layer === s.layer)
      const group = joins ? found : { key, sites: [] as WorldSite[] }
      if (!joins) groups.push(group)
      group.sites.push(s)
      groupOf.set(s.siteId, group.sites)
    }
  }
  return groupOf.get(site.siteId) ?? [site]
}

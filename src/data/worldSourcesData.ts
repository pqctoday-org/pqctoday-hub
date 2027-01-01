// SPDX-License-Identifier: AGPL-3.0-only
// The World's own sources: the sites, routes and layers the Globe shows, and the evidence for them
// (world_layers / world_sites / world_routes / world_sources, newest dated file of each).
//
// They hold only what no other source on this site holds: where a site is, the routes, and the
// sources that support them. Anything another source holds is linked by its id, never repeated: a
// site run by a vendor in the Migrate catalogue carries that vendor's id, and its name, country and
// products come from the vendor and product files. Drawing aids (a country's representative point,
// a route drawn between regions) are marked illustrative.
//
// The Globe page is built from these files; the World's City reads the Globe layers through
// globeCrypto.ts. This loader serves the checks that keep the files and the City in step.
import { loadLatestCSV } from './csvUtils'

export interface WorldLayer {
  layerId: string
  category: string
  label: string
}

export interface WorldSite {
  siteId: string
  legacyId: string
  layer: string
  /** A Migrate vendor id when the site is that vendor's; its name comes from the vendor file. */
  vendorId: string
  /** The operator's name, only for a site with no vendor id. */
  operator: string
  place: string
  country: string
  lat: number
  lon: number
  coordinatePrecision: string
  /** What stands at the map point: a head office, a registered office, a plant… */
  siteStatus: string
  illustrative: boolean
  /** The fact the site stands for; a quote must back it for the site to count as verified. */
  claim: string
  /** What the record says about the place itself. */
  detail: string
}

export interface WorldRoute {
  routeId: string
  legacyId: string
  layer: string
  name: string
  illustrative: boolean
  claim: string
  detail: string
}

export interface WorldSource {
  sourceRowId: string
  recordId: string
  role: 'evidence' | 'evaluation' | 'geometry'
  /** The document's name. */
  title: string
  url: string
  quote: string
  quoteFound: boolean
  /** What the found quote backs: the place, the claim, or both. */
  supports: '' | 'place' | 'claim' | 'place and claim'
  /** Fingerprint of the claim text the quote was checked against (claimFingerprint). */
  claimBasis: string
}

type Raw = Record<string, string>
const active = (row: Raw) => row.status === 'active'

export const worldLayers: WorldLayer[] = loadLatestCSV<Raw, WorldLayer>(
  import.meta.glob('./world_layers_*.csv', { query: '?raw', import: 'default', eager: true }),
  /world_layers_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (r) => (active(r) ? { layerId: r.layer_id, category: r.category, label: r.label } : null)
).data

export const worldSites: WorldSite[] = loadLatestCSV<Raw, WorldSite>(
  import.meta.glob('./world_sites_*.csv', { query: '?raw', import: 'default', eager: true }),
  /world_sites_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (r) =>
    active(r)
      ? {
          siteId: r.site_id,
          legacyId: r.legacy_id,
          layer: r.layer,
          vendorId: r.vendor_id,
          operator: r.operator,
          place: r.place,
          country: r.country ?? '',
          lat: Number(r.lat),
          lon: Number(r.lon),
          coordinatePrecision: r.coordinate_precision,
          siteStatus: r.site_status ?? '',
          illustrative: r.illustrative === 'yes',
          claim: r.claim,
          detail: r.detail || r.scope || '',
        }
      : null
).data

export const worldRoutes: WorldRoute[] = loadLatestCSV<Raw, WorldRoute>(
  import.meta.glob('./world_routes_*.csv', { query: '?raw', import: 'default', eager: true }),
  /world_routes_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (r) =>
    active(r)
      ? {
          routeId: r.route_id,
          legacyId: r.legacy_id,
          layer: r.layer,
          name: r.name,
          illustrative: r.illustrative === 'yes',
          claim: r.claim,
          detail: r.detail || r.scope || '',
        }
      : null
).data

export const worldSources: WorldSource[] = loadLatestCSV<Raw, WorldSource>(
  import.meta.glob('./world_sources_*.csv', { query: '?raw', import: 'default', eager: true }),
  /world_sources_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  (r) =>
    active(r)
      ? {
          sourceRowId: r.source_row_id,
          recordId: r.record_id,
          role: r.role as WorldSource['role'],
          title: r.title,
          url: r.url,
          quote: r.quote,
          quoteFound: r.quote_found === 'yes',
          supports: (r.supports ?? '') as WorldSource['supports'],
          claimBasis: r.claim_basis ?? '',
        }
      : null
).data

/**
 * 8 hex digits (FNV-1a, 32 bit, over the claim's UTF-8 with spaces collapsed) naming the claim
 * text a quote was checked against. A quote backs a claim only while the claim still has this
 * fingerprint, so an edited claim is no longer verified by an older quote.
 */
export function claimFingerprint(claim: string): string {
  let h = 0x811c9dc5
  for (const b of new TextEncoder().encode(claim.split(/\s+/).filter(Boolean).join(' '))) {
    h = Math.imul(h ^ b, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export type EvidenceState = 'verified' | 'place confirmed' | 'unverified'

const claimOf = new Map<string, string>([
  ...worldSites.map((s): [string, string] => [s.siteId, s.claim]),
  ...worldRoutes.map((r): [string, string] => [r.routeId, r.claim]),
])

/**
 * verified: a found quote backs the record's current claim (or its place, when it states no claim);
 * place confirmed: found quotes back only where it is; otherwise unverified.
 * An evaluation source (a model card or evaluation report) backs the claim alone, never the place.
 */
export function evidenceState(recordId: string): EvidenceState {
  const backs = new Set<string>()
  const currentBasis = claimFingerprint(claimOf.get(recordId) ?? '')
  for (const s of worldSources) {
    if (s.recordId !== recordId || !s.quoteFound || s.quote.trim() === '') continue
    if (s.role === 'evidence' || s.role === 'geometry') {
      if (s.supports.includes('place')) backs.add('place')
      if (s.supports.includes('claim') && s.claimBasis === currentBasis) backs.add('claim')
    } else if (s.role === 'evaluation' && s.supports === 'claim' && s.claimBasis === currentBasis) {
      backs.add('claim')
    }
  }
  const hasClaim = (claimOf.get(recordId) ?? '').trim() !== ''
  if (backs.has('claim') || (backs.has('place') && !hasClaim)) return 'verified'
  return backs.has('place') ? 'place confirmed' : 'unverified'
}

/** A site or route is verified when a found quote backs its claim. */
export function isVerified(recordId: string): boolean {
  return evidenceState(recordId) === 'verified'
}

/**
 * Whether readers see a site or route: verified and place-confirmed records are shown, unverified
 * ones are left out until a source backs them (owner ruling, 10 Dec 2026). Their rows stay in the
 * files, so a record returns on its own once it is verified. The Globe build applies the same rule.
 */
export function isWorldRecordShown(recordId: string): boolean {
  return evidenceState(recordId) !== 'unverified'
}

/** The sites readers see. */
export const shownWorldSites: WorldSite[] = worldSites.filter((s) => isWorldRecordShown(s.siteId))

/** The routes readers see. */
export const shownWorldRoutes: WorldRoute[] = worldRoutes.filter((r) =>
  isWorldRecordShown(r.routeId)
)

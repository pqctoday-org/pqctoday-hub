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
  lat: number
  lon: number
  coordinatePrecision: string
  illustrative: boolean
}

export interface WorldRoute {
  routeId: string
  legacyId: string
  layer: string
  name: string
  illustrative: boolean
}

export interface WorldSource {
  sourceRowId: string
  recordId: string
  role: 'evidence' | 'evaluation' | 'geometry'
  url: string
  quote: string
  quoteFound: boolean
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
          lat: Number(r.lat),
          lon: Number(r.lon),
          coordinatePrecision: r.coordinate_precision,
          illustrative: r.illustrative === 'yes',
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
          url: r.url,
          quote: r.quote,
          quoteFound: r.quote_found === 'yes',
        }
      : null
).data

/** A site or route is verified when one of its evidence sources has a quote found in the saved page. */
export function isVerified(recordId: string): boolean {
  return worldSources.some(
    (s) =>
      s.recordId === recordId &&
      (s.role === 'evidence' || s.role === 'geometry') &&
      s.quoteFound &&
      s.quote.trim() !== ''
  )
}

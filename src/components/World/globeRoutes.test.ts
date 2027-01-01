// SPDX-License-Identifier: AGPL-3.0-only
// The phone counts a country's routes from globeRouteCountries.json. This works the same list out
// again from the Globe page's own map lines and country outlines, so the two can never differ.
// After a change of the Globe's routes, run this file with `-u` to write the list anew.
import { readFileSync } from 'node:fs'
import { geoCircle, geoContains, type GeoPermissibleObjects } from 'd3-geo'
import { format, resolveConfig } from 'prettier'
import { describe, expect, it } from 'vitest'
import { shownWorldRoutes } from '@/data/worldSourcesData'
import { normalizeCountryToken, routeDetail } from './globePlaceNames'

type Point = [number, number]
interface GlobeData {
  countries: { features: (GeoPermissibleObjects & { properties: { name: string } })[] }
  countryPresence: { country: string; name: string }[]
  routes: { id: string; route_id: string; layer: string }[]
  geometry: { id: string; segments: Point[][] }[]
}

const page = readFileSync('public/world/globe.html', 'utf8')
const start = page.indexOf('>', page.indexOf('id="world-data"')) + 1
const globe = JSON.parse(page.slice(start, page.indexOf('</script>', start))) as GlobeData

describe('routes on the phone and on the Globe', () => {
  it('reach the same countries', async () => {
    const lines = new Map(globe.geometry.map((g) => [g.id, g.segments]))
    const shore = geoCircle().radius(0.55).precision(30)
    const presence = new Map(globe.countryPresence.map((c) => [c.country, c.name]))
    const found: Record<string, string[]> = {}
    for (const feature of globe.countries.features) {
      const own = presence.get((feature as unknown as { id: string }).id) ?? feature.properties.name
      const country = normalizeCountryToken(own) ?? own
      const reached = globe.routes.filter((route) => {
        const coastal = route.layer === 'subsea' || route.layer === 'commercial-shipping'
        return lines.get(route.id)?.some(
          (segment) =>
            segment.some((p) => geoContains(feature, p)) ||
            (coastal &&
              [segment[0], segment.at(-1)!].some((end) =>
                shore
                  .center(end)()
                  .coordinates[0].some((p) => geoContains(feature, p as Point))
              ))
        )
      })
      if (reached.length) found[country] = reached.map((r) => r.route_id).sort()
    }
    const sorted = Object.fromEntries(Object.entries(found).sort(([a], [b]) => (a < b ? -1 : 1)))
    const file = 'src/components/World/globeRouteCountries.json'
    const text = await format(JSON.stringify(sorted), {
      ...(await resolveConfig(file)),
      filepath: file,
    })
    await expect(text).toMatchFileSnapshot('./globeRouteCountries.json')
  }, 60_000)

  it('say where they run, never how the line is drawn', () => {
    for (const r of shownWorldRoutes)
      expect(routeDetail(r), r.name).not.toMatch(
        /\b(render|generalized|illustrative|topology map)\b/i
      )
  })
})

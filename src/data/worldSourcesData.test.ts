// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { GLOBE_LAYER_LINKS } from '@/components/World/globeCrypto'
import { vendorMap, vendors } from './vendorData'
import { worldLayers, worldRoutes, worldSites, worldSources } from './worldSourcesData'

/** Points placed for a whole country or region: drawing aids. */
const ANCHOR_PRECISIONS = new Set(['country', 'country_or_region'])

const LEGAL_FORM =
  /[\s,]+(?:inc|incorporated|corp|corporation|co|company|ltd|limited|llc|plc|ag|sa|se|nv|bv|gmbh|s\.?a|n\.?v|b\.?v|k\.?k|oyj|ab|asa|spa|s\.p\.a)\.?$/

/** A company name compared without letter case or a trailing legal form ("NVIDIA" = "Nvidia Corporation"). */
function nameKey(name: string): string {
  let key = name.toLowerCase().replace(/&/g, ' and ').split(/\s+/).filter(Boolean).join(' ')
  for (;;) {
    const shorter = key.replace(LEGAL_FORM, '').replace(/^[\s,.]+|[\s,.]+$/g, '')
    if (shorter === key) return key
    key = shorter
  }
}

const layerIds = new Set(worldLayers.map((l) => l.layerId))

describe('World sources', () => {
  it('load every family', () => {
    expect(worldLayers.length).toBeGreaterThan(40)
    expect(worldSites.length).toBeGreaterThan(500)
    expect(worldRoutes.length).toBeGreaterThan(50)
    expect(worldSources.length).toBeGreaterThan(worldSites.length)
  })

  it('link a vendor site by id and never repeat the vendor name', () => {
    const names = new Set(
      vendors.flatMap((v) =>
        [v.vendorName, v.vendorDisplayName, v.leiLegalName].filter(Boolean).map((n) => nameKey(n!))
      )
    )
    for (const s of worldSites) {
      if (s.vendorId) {
        expect(vendorMap.has(s.vendorId), `${s.siteId} ${s.vendorId}`).toBe(true)
        expect(s.operator, s.siteId).toBe('')
      } else {
        expect(names.has(nameKey(s.operator)), `${s.siteId} ${s.operator}`).toBe(false)
      }
    }
  })

  it('place every site and route in a World layer', () => {
    for (const r of [...worldSites, ...worldRoutes])
      expect(layerIds.has(r.layer), r.layer).toBe(true)
  })

  it('give every site and route an evidence source', () => {
    const cited = new Set(
      worldSources.filter((s) => s.role !== 'evaluation').map((s) => s.recordId)
    )
    for (const r of [...worldSites.map((s) => s.siteId), ...worldRoutes.map((r) => r.routeId)])
      expect(cited.has(r), r).toBe(true)
  })

  it('mark drawing aids as illustrative', () => {
    for (const s of worldSites)
      if (ANCHOR_PRECISIONS.has(s.coordinatePrecision)) expect(s.illustrative, s.siteId).toBe(true)
  })

  it('only link the City to Globe layers that exist', () => {
    for (const id of Object.keys(GLOBE_LAYER_LINKS)) expect(layerIds.has(id), id).toBe(true)
  })
})

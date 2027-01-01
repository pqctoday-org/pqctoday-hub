// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GLOBE_VENDOR_IDS } from '../components/World/worldCoverage'
import { GLOBE_LAYER_LINKS } from '@/components/World/globeCrypto'
import { vendorMap, vendors } from './vendorData'
import {
  claimFingerprint,
  evidenceState,
  isVerified,
  isWorldRecordShown,
  shownWorldRoutes,
  shownWorldSites,
  worldLayers,
  worldRoutes,
  worldSites,
  worldSources,
} from './worldSourcesData'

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

  it('say what every found quote backs, and count a record verified only when its claim is backed', () => {
    for (const s of worldSources) {
      if (s.quoteFound && s.role === 'evaluation')
        // a model card or evaluation report backs the claim alone, never the place
        expect(s.supports, s.sourceRowId).toBe('claim')
      else if (s.quoteFound)
        expect(['place', 'claim', 'place and claim'], s.sourceRowId).toContain(s.supports)
      else expect(s.supports, s.sourceRowId).toBe('')
    }
    const claim = new Map(worldSites.map((s) => [s.siteId, s.claim]))
    for (const site of worldSites) {
      const state = evidenceState(site.siteId)
      expect(isVerified(site.siteId)).toBe(state === 'verified')
      const backs = worldSources
        .filter((s) => s.recordId === site.siteId && s.quoteFound)
        .filter((s) => s.role !== 'evaluation' || s.supports === 'claim')
        .map((s) => s.supports)
      if (state === 'verified')
        expect(
          backs.some((b) => b.includes('claim')) ||
            (backs.includes('place') && !claim.get(site.siteId)?.trim()),
          site.siteId
        ).toBe(true)
    }
  })

  it('show verified and place-confirmed records, and leave unverified ones out', () => {
    const shownSites = new Set(shownWorldSites.map((s) => s.siteId))
    const shownRoutes = new Set(shownWorldRoutes.map((r) => r.routeId))
    for (const site of worldSites) {
      const shown = evidenceState(site.siteId) !== 'unverified'
      expect(isWorldRecordShown(site.siteId), site.siteId).toBe(shown)
      expect(shownSites.has(site.siteId), site.siteId).toBe(shown)
    }
    for (const route of worldRoutes) {
      const shown = evidenceState(route.routeId) !== 'unverified'
      expect(isWorldRecordShown(route.routeId), route.routeId).toBe(shown)
      expect(shownRoutes.has(route.routeId), route.routeId).toBe(shown)
    }
    // a record no source backs is never shown; one with a backed claim always is
    expect(isWorldRecordShown('WS-NO-SUCH-RECORD')).toBe(false)
    const verified = worldSites.find((s) => evidenceState(s.siteId) === 'verified')
    expect(verified && isWorldRecordShown(verified.siteId)).toBe(true)
  })

  it('leave no World layer with records empty once unverified records are left out', () => {
    const shownLayers = new Set([...shownWorldSites, ...shownWorldRoutes].map((r) => r.layer))
    for (const layer of new Set([...worldSites, ...worldRoutes].map((r) => r.layer)))
      expect(shownLayers.has(layer), layer).toBe(true)
  })

  it('fingerprint a claim exactly as the maintenance tools do', () => {
    expect(claimFingerprint('')).toBe('811c9dc5')
    expect(claimFingerprint('a')).toBe('e40c292c')
    expect(claimFingerprint('foobar')).toBe('bf9cf968')
    expect(claimFingerprint('Région à Paris')).toBe('552db038')
    // the same whitespace-edge values are pinned on the other side
    expect(claimFingerprint('\ufeffRégion  à\u00a0Paris\u2003')).toBe('552db038')
    expect(claimFingerprint('a\u0085b')).toBe('ff844e4d')
    expect(claimFingerprint('a\u001cb')).toBe('28fe5ef6')
    expect(claimFingerprint('\ufeff')).toBe('811c9dc5')
    expect(claimFingerprint('  a   b ')).toBe(claimFingerprint('a b'))
  })

  it('stay in parity with the built public/world/globe.html bundle and vendor coverage', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/world/globe.html'), 'utf-8')
    const match = html.match(
      /<script type="application\/json" id="world-data">([\s\S]*?)<\/script>/
    )
    expect(match).not.toBeNull()
    const payload = JSON.parse(match![1]) as {
      nodes: { id: string; hub_links?: { url?: string }[] }[]
      routes: { id: string }[]
    }
    const globeNodeIds = new Set(payload.nodes.map((n) => n.id))
    const globeRouteIds = new Set(payload.routes.map((r) => r.id))

    const expectedSiteIds = new Set(shownWorldSites.map((s) => s.legacyId || s.siteId))
    const expectedRouteIds = new Set(shownWorldRoutes.map((r) => r.legacyId || r.routeId))
    expect([...expectedSiteIds].filter((id) => !globeNodeIds.has(id))).toEqual([])
    expect([...expectedRouteIds].filter((id) => !globeRouteIds.has(id))).toEqual([])

    for (const s of worldSites) {
      if (!isWorldRecordShown(s.siteId)) {
        expect(globeNodeIds.has(s.legacyId || s.siteId), s.siteId).toBe(false)
      }
    }

    // Bridge and analytics events expected by WorldView.tsx
    expect(html).toContain('pqc-world-site-opened')
    expect(html).toContain('pqc-world-navigate')
    expect(html).toContain('pqc-world-panel-state')
    expect(html).toMatch(/\bshow\(\w+\)\{/)
    expect(html).toContain('openVendor')

    // Every Migrate vendor linked in globe.html is listed in GLOBE_VENDOR_IDS (and vice versa)
    const globeVendorIds = new Set<string>()
    for (const node of payload.nodes) {
      for (const link of node.hub_links ?? []) {
        const m = link.url?.match(/^\/migrate\?vendor=(VND-\d+)$/)
        if (m) globeVendorIds.add(m[1])
      }
    }
    expect([...globeVendorIds].sort()).toEqual([...GLOBE_VENDOR_IDS].sort())
  })
})

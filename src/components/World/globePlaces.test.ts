// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { threatsData } from '@/data/threatsData'
import { timelineData } from '@/data/timelineData'
import { shownWorldRoutes, shownWorldSites } from '@/data/worldSourcesData'
import { GLOBE_LAYER_LINKS } from './globeCrypto'
import { recordCountries, siteDisplayName } from './globePlaceNames'
import { countryLine, globePlace } from './globePlaces'

const YEAR = 2026
const sites = shownWorldSites.filter((s) => GLOBE_LAYER_LINKS[s.layer])
const siteOf = (name: RegExp) => sites.find((s) => name.test(siteDisplayName(s)))!

describe('what the Globe says about one place', () => {
  it('covers every place and route whose kind of site has a City building', () => {
    for (const s of sites) expect(globePlace(s.siteId, YEAR), s.siteId).toBeTruthy()
    for (const r of shownWorldRoutes) expect(globePlace(r.routeId, YEAR), r.routeId).toBeTruthy()
    expect(globePlace('no-such-place', YEAR)).toBeUndefined()
  })

  it('names the place and its country, and says which part is general', () => {
    const place = globePlace(siteOf(/^Mercamadrid/).siteId, YEAR)!
    expect(place.why).toMatch(
      /^Why it matters: Mercamadrid is on this map as a food supply hub in Spain\./
    )
    expect(place.why).toMatch(/need(s)? a post-quantum replacement\.$/)
    expect(place.general).toContain('They are not a statement about Mercamadrid.')
  })

  it('shows a threat recorded for one country only at places in it', () => {
    const byId = new Map(threatsData.map((t) => [t.threatId, t]))
    for (const s of sites) {
      const here = recordCountries(s)
      for (const t of globePlace(s.siteId, YEAR)!.threats) {
        const of = byId.get(t.id)!.country
        if (!of || ['International', 'Europe', 'European Union'].includes(of)) continue
        expect(here, `${s.siteId} shows ${t.id}`).toContain(of)
      }
    }
  })

  it('keeps another region’s service out of a place’s own list, and says whose it is', () => {
    const gps = globePlace(siteOf(/^GPS Master Control/).siteId, YEAR)!
    expect(gps.uses).toEqual([])
    expect(gps.sceneFits).toBe(false)
    expect(gps.elsewhere!.label).toBe('Recorded for Europe, for comparison')
    expect(gps.threats).toEqual([])
    const galileo = globePlace(siteOf(/^Galileo Control Centre/).siteId, YEAR)!
    expect(galileo.uses.map((u) => u.id)).toEqual(['aero-galileo-osnma'])
    for (const s of sites.filter((x) => x.layer.startsWith('defense-') && x.country !== 'USA'))
      expect(globePlace(s.siteId, YEAR)!.uses, s.siteId).toEqual([])
  })

  it('counts what it lists', () => {
    for (const s of sites) {
      const p = globePlace(s.siteId, YEAR)!
      expect(p.exposed, s.siteId).toBeLessThanOrEqual(p.total)
      expect(p.unstarted, s.siteId).toBeLessThanOrEqual(p.exposed)
      expect(p.uses.length, s.siteId).toBe(Math.min(4, p.total))
    }
  })

  it('explains HNDL once, where a card first uses it', () => {
    for (const s of sites) {
      const p = globePlace(s.siteId, YEAR)!
      const text = [p.why, ...p.uses.map((u) => u.label), ...p.threats.map((t) => t.title)]
      const said = text.filter((line) => /\bHNDL\b/.test(line))
      if (said.length) expect(said[0], s.siteId).toContain('HNDL (record now, decrypt later)')
    }
  })
})

describe('the sentence on a country', () => {
  it('names a deadline that is in the country’s own Timeline records', () => {
    const line = countryLine('Germany', {}, YEAR)
    const [, year, title] = /is (\d{4}): “(.+?)”/.exec(line)!
    const events = timelineData
      .filter((c) => c.countryName === 'Germany')
      .flatMap((c) => c.bodies.flatMap((b) => b.events))
    const found = events.find((e) => e.title === title)
    expect(found?.phase).toBe('Deadline')
    expect(found?.endYear).toBe(Number(year))
    expect(
      events.filter((e) => e.phase === 'Deadline' && e.endYear >= YEAR && e.endYear < Number(year))
    ).toEqual([])
  })

  it('says so when nothing is recorded, with the counts it was given', () => {
    expect(countryLine('Atlantis', { people: 1, frameworks: 2 }, YEAR)).toBe(
      'Atlantis has no post-quantum plan in the Hub’s Timeline yet; the Hub lists 2 compliance frameworks and 1 person in the PQC community.'
    )
  })
})

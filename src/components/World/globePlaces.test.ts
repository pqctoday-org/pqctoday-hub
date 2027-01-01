// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { threatsData } from '@/data/threatsData'
import { timelineData } from '@/data/timelineData'
import { shownWorldRoutes, shownWorldSites } from '@/data/worldSourcesData'
import { GLOBE_LAYER_LINKS } from './globeCrypto'
import { recordCountries, siteDisplayName } from './globePlaceNames'
import { countryLine, globePlace, WIDER_SYSTEMS } from './globePlaces'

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

describe('what a route shows: only what fits the route itself', () => {
  const OT = 'OT & Industrial Control Systems PQC'
  const AIR = 'Aerospace PQC'
  /** Each kind of route: its services with the lesson each one links to. */
  const FITS: Record<string, [service: string, lesson: string | undefined][]> = {
    'civil-air': [
      ['aero-avionics-pki', AIR],
      ['aero-atc-datalink', AIR],
      ['aero-cpdlc', AIR],
    ],
    'commercial-shipping': [
      ['supply-maritime', undefined],
      ['supply-ebl', undefined],
    ],
    'gas-pipelines': [
      ['energy-pipeline', OT],
      ['energy-pipeline-authentication', OT],
    ],
    'oil-pipelines': [
      ['energy-pipeline', OT],
      ['energy-pipeline-authentication', OT],
    ],
    'grid-interconnectors': [['energy-scada', OT]],
    subsea: [['telco-routing', undefined]],
    terrestrial: [['telco-routing', undefined]],
  }
  const RAIL: Record<string, string[]> = {
    'passenger-rail-northeast-corridor': ['rail-ptc'],
    'passenger-rail-tgv-paris-lyon-marseille': ['rail-frmcs', 'rail-etcs'],
    'passenger-rail-tokaido-shinkansen': [],
  }
  const routesOf = (layer: string) => shownWorldRoutes.filter((r) => r.layer === layer)

  it('covers every kind of route', () => {
    expect([...new Set(shownWorldRoutes.map((r) => r.layer))].sort()).toEqual(
      [...Object.keys(FITS), 'passenger-rail'].sort()
    )
  })

  it.each(Object.entries(FITS))('%s', (layer, fits) => {
    for (const r of routesOf(layer)) {
      const place = globePlace(r.routeId, YEAR)!
      expect(
        place.uses.map((u) => [u.id, u.learn?.label]),
        r.name
      ).toEqual(fits)
      expect(place.total, r.name).toBe(fits.length)
      expect(place.elsewhere, r.name).toBeUndefined()
    }
  })

  it('passenger-rail: the train control of its own region, and never travel cards', () => {
    for (const r of routesOf('passenger-rail')) {
      const place = globePlace(r.routeId, YEAR)!
      const ids = place.uses.map((u) => u.id)
      for (const id of ids) expect(id, r.name).toMatch(/^rail-/)
      for (const u of place.uses) expect(u.learn?.label, r.name).toBe(OT)
      expect(place.elsewhere, r.name).toBeUndefined()
      if (RAIL[r.legacyId]) expect([...ids].sort(), r.name).toEqual([...RAIL[r.legacyId]].sort())
    }
    for (const id of Object.keys(RAIL)) expect(globePlace(id, YEAR), id).toBeTruthy()
  })

  it('a card with no service says so, and promises no list', () => {
    const empty = shownWorldRoutes.filter((r) => !globePlace(r.routeId, YEAR)!.total)
    expect(empty.length).toBeGreaterThan(0)
    for (const r of empty) {
      const place = globePlace(r.routeId, YEAR)!
      expect(place.why, r.name).toMatch(
        /The Hub has no service recorded for a route of this kind here yet\.$/
      )
      expect(place.general, r.name).not.toMatch(/service|below|follows/)
      for (const scene of Object.values(place.scenes))
        expect(scene.text ?? scene.exposure, r.name).toBeTruthy()
    }
  })

  it('shows no mobile-network scene on a cable, and no customs scene on a voyage', () => {
    for (const r of [...routesOf('subsea'), ...routesOf('terrestrial')])
      for (const scene of Object.values(globePlace(r.routeId, YEAR)!.scenes))
        expect(scene.text ?? '', r.name).not.toMatch(/roam|subscriber|call|operator/i)
    for (const r of routesOf('commercial-shipping')) {
      const { quantum } = globePlace(r.routeId, YEAR)!.scenes
      expect(quantum.text, r.name).toBeUndefined()
      expect(quantum.exposure, r.name).toBeTruthy()
    }
  })
})

describe('what a place is', () => {
  const textOf = (id: string) => globePlace(id, YEAR)!

  it('never says that a system for several countries is in one', () => {
    for (const [id, system] of Object.entries(WIDER_SYSTEMS)) {
      const place = textOf(id)
      expect(place.what, id).toContain(system.is)
      if (!place.what.includes('based in'))
        expect(place.what, id).not.toMatch(/ in (the )?[A-Z][a-z]+\.$/)
    }
    const t2 = textOf('banking-payments-t2-eurosystem-frankfurt-germany')
    expect(t2.what).toContain('serves the euro area, not one country')
    expect(t2.deadline?.text).toMatch(/^The European Union, /)
  })

  it('finds every such system: a payment or emergency record that speaks of several countries', () => {
    const wide =
      /cross-border|euro area|eurosystem|worldwide|countries|member states|participating states/i
    const known = new Set(Object.keys(WIDER_SYSTEMS))
    const missed = sites
      .filter((s) => ['banking-payments', 'emergency-services'].includes(s.layer))
      .filter((s) => wide.test(`${s.operator} ${s.claim} ${s.detail}`) && !known.has(s.legacyId))
      .map((s) => `${s.legacyId}: ${s.claim}`)
    expect(missed).toEqual([])
  })

  it('names services with the words of the list beneath', () => {
    for (const s of sites) {
      const place = textOf(s.siteId)
      const quoted = [...place.why.matchAll(/“([^”]+)”/g)].map((m) => m[1])
      const plain = (text: string) => text.replace(' (record now, decrypt later)', '')
      const listed = [...place.uses, ...(place.elsewhere?.uses ?? [])].map((u) => plain(u.label))
      for (const name of quoted) expect(listed, s.siteId).toContain(plain(name))
    }
  })

  it('gives each mode its own heading and scene', () => {
    for (const s of sites) {
      const { scenes } = textOf(s.siteId)
      expect(scenes.normal.heading).toBe('Protected by cryptography')
      expect(scenes.ai.heading).toBe('How attackers could use AI')
      expect(scenes.quantum.heading).toBe('What a quantum computer could break')
      for (const mode of ['quantum', 'ai'] as const) {
        // eslint-disable-next-line security/detect-object-injection
        const scene = scenes[mode]
        expect(scene.text ?? scene.exposure, `${s.siteId} ${mode}`).toBeTruthy()
      }
    }
  })

  it('says plainly where there is no AI-assisted attack scene', () => {
    for (const s of sites) {
      const { ai } = textOf(s.siteId).scenes
      if (ai.illustrative) continue
      expect(ai.title, s.siteId).toBe('No AI-assisted attack scene here')
      expect(ai.text, s.siteId).toMatch(/no AI-assisted attack scene|so it is not shown here/)
    }
  })

  it('explains a deadline that is not the first one on the country’s card', () => {
    let explained = 0
    for (const s of sites) {
      const { deadline } = textOf(s.siteId)
      const [country] = recordCountries(s)
      if (!deadline || !country || WIDER_SYSTEMS[s.legacyId]) continue
      const first = /is (\d{4}): “/.exec(countryLine(country, {}, YEAR))?.[1]
      const own = /, (\d{4}): /.exec(deadline.text)![1]
      if (first !== own) {
        explained++
        expect(deadline.note, s.siteId).toBeTruthy()
      }
    }
    expect(explained).toBeGreaterThan(0)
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

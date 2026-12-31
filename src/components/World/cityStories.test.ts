// SPDX-License-Identifier: AGPL-3.0-only
import { isPersonaId } from '@/data/personaIds'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { libraryData } from '@/data/libraryData'
import { threatsData } from '@/data/threatsData'
import { CITY_BUILDINGS, PQC_TODAY_TOWER } from './cityBuildings'
import { roomPicture } from './cityPlaces'
import { CITY_ROOMS } from './cityRooms'
import {
  CITY_STORIES,
  HELD_STORIES,
  openingStep,
  storiesForBuilding,
  storiesForUseCase,
} from './cityStories'
import { CITY_STORIES as RAW_STORIES } from './cityStories.data'
import { learnLink } from './worldNext'

const useCases = new Set(loadIndustryLandscape().useCases.map((u) => u.useCaseId))
const buildings = new Set(CITY_BUILDINGS.map((b) => b.id))

/** Their source gets no record: the story cites it itself (owner, 10 Dec). Only these may. */
const CITES_ITS_SOURCE = new Map([
  ['ledger_copy', 'https://zips.z.cash/zip-2005'],
  ['diploma', 'https://w3c.github.io/vc-forgery-defense/'],
  [
    'satellite-q',
    'https://indico.esa.int/event/528/attachments/5988/10187/A_Preliminary_Study_of_PQC_Implementations_for_Satellite_Communication_Networks.pdf',
  ],
  ['port-q', 'https://ieeexplore.ieee.org/document/9965491/'],
  [
    'airport-q',
    'https://sam.gov/api/prod/opps/v3/opportunities/resources/files/036a3ef22f4f43589f8edad59e3a8943/download',
  ],
  ['software-ai', 'https://www.anthropic.com/threat-intelligence-report-september-2026'],
  ['hospital-ai', 'https://www.anthropic.com/news/detecting-countering-misuse-aug-2025'],
  ['government-ai', 'https://www.anthropic.com/threat-intelligence-report-september-2026'],
  [
    'notary-ai',
    'https://www.interior.gob.es/opencms/es/detalle/articulo/La-Policia-Nacional-detiene-a-un-ciberdelincuente-que-utilizaba-una-tecnica-pionera-mediante-IA-para-obtener-certificados-de-firma-electronica/',
  ],
  ['telecom-ai', 'https://docs.fcc.gov/public/attachments/DOC-404951A1.pdf'],
  [
    'passport-ai',
    'https://www.dhs.gov/sites/default/files/2023-12/23_1222_st_risks_mitigation_strategies.pdf',
  ],
  [
    'private_messaging',
    'https://www.cisa.gov/news-events/alerts/2025/11/24/spyware-allows-cyber-threat-actors-target-users-messaging-applications',
  ],
  [
    'retail_checkout',
    'https://niccs.cisa.gov/sites/default/files/documents/pdf/ncsam_eskimming_508.pdf?trackDocs=ncsam_eskimming_508.pdf',
  ],
  [
    'pharma_trace',
    'https://www.fda.gov/drugs/drug-alerts-and-statements/fda-warns-consumers-not-use-counterfeit-ozempic-semaglutide-found-us-drug-supply-chain',
  ],
  [
    'instant_payment',
    'https://repository.gatech.edu/server/api/core/bitstreams/df3d1c19-47be-4738-a855-9c049b709d52/content',
  ],
])

/** Its source describes an ordinary sign-in flaw, so the story claims no AI and is not an AI story. */
const RESEARCH_WITHOUT_AI = 'cab_fleet_control_ai'

/** Pictures not drawn or not yet seen by the owner: held back until then. Empty before the release. */
const AWAITING_PICTURES = new Set<string>([
  'ledger_contract',
  'ledger_copy',
  'ot_remote_link',
  'secure_boot_ot',
  'os_update',
])

/** Waiting for a saved copy of their source. Shrinks only. */
const AWAITING_A_RECORD = new Set(['charging'])

/** Library rows added on a separate branch of a release, by story. Empty once they are in the library data. */
const ROW_LANDING_SEPARATELY = new Map<string, string>([])

describe('city stories', () => {
  it('belong to a real use case or building, each with at most one story of a kind', () => {
    expect(CITY_STORIES.length).toBeGreaterThan(30)
    const owners: string[] = []
    for (const s of CITY_STORIES) {
      expect(!!s.useCaseId !== !!s.buildingId, s.id).toBe(true)
      if (s.useCaseId) expect(useCases.has(s.useCaseId), s.id).toBe(true)
      if (s.buildingId) expect(buildings.has(s.buildingId), s.id).toBe(true)
      // A building tells one story. A use case may tell more than one, told apart by their kind, which
      // is what the button that opens each of them says.
      owners.push(s.useCaseId ? `${s.useCaseId}:${s.kind}` : `building:${s.buildingId}`)
    }
    expect(new Set(owners).size).toBe(owners.length)
    expect(new Set(CITY_STORIES.map((s) => s.id)).size).toBe(CITY_STORIES.length)
  })

  it('start when things work and end with what happens next', () => {
    for (const s of CITY_STORIES) {
      expect(s.steps[0].phase, s.id).toBe('normal')
      expect(s.steps.filter((x) => x.phase !== 'fix').at(-1)?.phase, s.id).toBe('impact')
      expect(
        s.steps.some((x) => x.phase === 'breach'),
        s.id
      ).toBe(true)
    }
  })

  it('tell each break from its own cause, never as a generic fictional breach', () => {
    for (const s of CITY_STORIES) {
      expect(s.steps.find((x) => x.phase === 'breach')?.text, s.id).toBeTruthy()
      for (const x of s.steps) expect(x.text, `${s.id} ${x.phase}`).not.toMatch(/fictional/i)
      // A story with several break steps keeps a different sentence on each.
      const breaks = s.steps.filter((x) => x.phase === 'breach').map((x) => x.text)
      expect(new Set(breaks).size, s.id).toBe(breaks.length)
    }
  })

  it('retell a record that exists, with an algorithm named by the use case', () => {
    const mechanisms = new Map(
      loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u.classicalMechanisms])
    )
    const threats = new Set(threatsData.map((t) => t.threatId))
    // Both Library collections: the main one and the AI one.
    const library = new Set([...libraryData, ...AI_DOCUMENTS].map((r) => r.referenceId))
    for (const s of CITY_STORIES) {
      expect(!!s.citedSource, s.id).toBe(CITES_ITS_SOURCE.has(s.id))
      if (s.citedSource) {
        expect(s.recordId, s.id).toBeUndefined()
        expect(s.citedSource.url, s.id).toBe(CITES_ITS_SOURCE.get(s.id))
        expect(s.citedSource.savedOn, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        // The document and who published it, by name: not "primary publication".
        const { title, publisher, alsoUrl, alsoTitle, alsoPublisher } = s.citedSource
        const names = alsoUrl ? [title, publisher, alsoTitle, alsoPublisher] : [title, publisher]
        for (const name of names) {
          expect(name?.length, s.id).toBeGreaterThan(4)
          expect(name, s.id).not.toMatch(/primary publication|second source|https?:/i)
        }
      } else if (AWAITING_A_RECORD.has(s.id))
        expect(s.recordId, `${s.id}: now has a record`).toBeFalsy()
      else if (ROW_LANDING_SEPARATELY.has(s.id))
        expect(s.recordId, s.id).toBe(ROW_LANDING_SEPARATELY.get(s.id))
      else if (s.kind === 'ai') expect(library.has(s.recordId ?? ''), s.id).toBe(true)
      else expect(threats.has(s.recordId ?? '') || library.has(s.recordId ?? ''), s.id).toBe(true)
      if (s.kind !== 'ai' && s.useCaseId)
        expect(mechanisms.get(s.useCaseId)?.length, s.id).toBeGreaterThan(0)
    }
    // A story waiting for its record or its pictures is held: still in the data, but no building, use
    // case or story list reaches it.
    expect([...HELD_STORIES].sort()).toEqual([...AWAITING_A_RECORD, ...AWAITING_PICTURES].sort())
    for (const id of HELD_STORIES) {
      const raw = RAW_STORIES.find((s) => s.id === id)
      expect(raw, id).toBeDefined()
      if (AWAITING_A_RECORD.has(id)) expect(raw?.recordId, `${id}: now has a record`).toBeFalsy()
      else expect(threats.has(raw?.recordId ?? '') || !!raw?.citedSource, id).toBe(true)
      expect(
        CITY_STORIES.some((s) => s.id === id),
        id
      ).toBe(false)
      if (raw?.useCaseId)
        expect(
          storiesForUseCase(raw.useCaseId).some((s) => s.id === id),
          id
        ).toBe(false)
      for (const b of CITY_BUILDINGS)
        expect(
          storiesForBuilding(b.id).some((s) => s.id === id),
          `${id} in ${b.id}`
        ).toBe(false)
    }
  })

  it('leave a building or use case with no story without one, not with a stand-in', () => {
    const told = new Set(CITY_STORIES.map((s) => s.buildingId))
    const empty = CITY_BUILDINGS.filter((b) => !told.has(b.id))
    expect(empty.length).toBeGreaterThan(0)
    for (const b of empty) expect(storiesForBuilding(b.id), b.id).toEqual([])
    const shown = new Set(CITY_STORIES.map((s) => s.useCaseId))
    for (const id of useCases) if (!shown.has(id)) expect(storiesForUseCase(id), id).toEqual([])
  })

  it('head no step with a figure: numbers belong to the text that quotes its record', () => {
    // The held story keeps its old wording until its source is saved.
    for (const s of CITY_STORIES.filter((x) => x.id !== 'charging'))
      for (const x of s.steps) expect(x.title.replace(/\b5G\b/, ''), s.id).not.toMatch(/\d|\$/)
  })

  it('ship every picture they name', () => {
    for (const s of CITY_STORIES)
      for (const step of s.steps) {
        // The attacker's step and the new fix step may wait for their pictures.
        if (!step.image && !AWAITING_PICTURES.has(s.id))
          expect(['attacker', 'fix'], s.id).toContain(step.phase)
        else if (!step.image) continue
        else
          expect(
            existsSync(join(process.cwd(), 'public/images/world/stories', step.image)),
            step.image
          ).toBe(true)
      }
  })

  it('say how each protection fails and who gains, with the attacker\u2019s step before the consequence', () => {
    for (const s of CITY_STORIES) {
      expect(s.cause, s.id).toBeTruthy()
      expect(s.gain?.actor, s.id).toBeTruthy()
      expect(s.gain?.gain, s.id).toBeTruthy()
      const at = s.steps.findIndex((x) => x.phase === 'attacker')
      expect(at, s.id).toBe(s.steps.findIndex((x) => x.phase === 'impact') - 1)
      // Every active story ends with a fix step naming who works on it and a valid Hub lesson.
      const fixStep = s.steps.find((x) => x.phase === 'fix')
      expect(fixStep, `${s.id} missing fix step`).toBeDefined()
      expect(s.steps.indexOf(fixStep!), s.id).toBe(s.steps.length - 1)
      expect(isPersonaId(fixStep?.role), `${s.id}: ${fixStep?.role}`).toBe(true)
      expect(fixStep?.lesson, `${s.id} missing lesson on fix step`).toBeTruthy()
      expect(learnLink(fixStep!.lesson!), `${s.id} ${fixStep!.lesson}`).toBeTruthy()
    }
  })

  it('name the right cause for each kind of story', () => {
    const breaksMaths =
      /\b(breaks?|cracks?|factors?) (the )?(RSA|ECDSA|ECDH|EdDSA|X25519|mathematics|algorithm)/i
    for (const s of CITY_STORIES) {
      const cause = s.cause ?? ''
      const text = [cause, ...s.steps.map((x) => x.text)].join(' ')
      expect(text, s.id).not.toMatch(/RSA-sig|RSA-kex/)
      if (s.kind === 'quantum') expect(cause, s.id).toMatch(/quantum computer/)
      if (s.kind === 'ai') expect(text, s.id).not.toMatch(breaksMaths)
      if (s.kind === 'ai') {
        expect(cause, s.id).toMatch(/\bAI\b/)
        // An AI-assisted attack is named in the story itself, not only in its label.
        expect(
          s.steps
            .filter((x) => x.phase === 'breach' || x.phase === 'attacker')
            .some((x) => /\bAI\b/.test(x.text)),
          s.id
        ).toBe(true)
      }
      if (s.kind === 'other') expect(cause, s.id).toMatch(/cryptography holds|No cryptography is /)
    }
  })

  it('say when a story comes from research or a forecast, not from a reported attack', () => {
    const withBasis = (basis: string) =>
      CITY_STORIES.filter((s) => s.basis === basis)
        .map((s) => s.id)
        .sort()
    expect(withBasis('research')).toEqual([
      'cab_fleet_control_ai',
      'drone_link_ai',
      'robot_fleet_ai',
      'v2x_ai',
    ])
    expect(withBasis('forecast')).toEqual(['vehicle_update_ai'])
    const says = /\bnot (on )?a reported attack\b/
    for (const s of CITY_STORIES)
      expect(
        s.steps.some((x) => says.test(x.text)),
        s.id
      ).toBe(s.basis !== undefined)
    const plain = CITY_STORIES.find((x) => x.id === RESEARCH_WITHOUT_AI)!
    expect(plain.kind).toBe('other')
    expect([plain.title, plain.cause, ...plain.steps.map((x) => x.text)].join(' ')).not.toMatch(
      /\bAI\b/
    )
  })

  it('show each PQC Today role by its duties, with no break and no attacker', () => {
    const roles = PQC_TODAY_TOWER.rooms.filter((r) => r.startsWith('persona-'))
    expect(roles.length).toBe(8)
    for (const id of roles) {
      const room = CITY_ROOMS[id]
      expect(room.duties?.length, id).toBeGreaterThan(3)
      expect(Object.keys(room).sort(), id).toEqual(['duties', 'title'])
      for (const mode of ['quantum', 'ai'] as const)
        expect(roomPicture(id, mode), `${id} ${mode}`).toBeUndefined()
    }
    expect(storiesForBuilding(PQC_TODAY_TOWER.id)).toEqual([])
  })

  it('give every room outcome a cause an AI can really use, and someone who gains', () => {
    for (const [id, room] of Object.entries(CITY_ROOMS)) {
      if (!room.normal) continue
      expect(room.quantum?.gain?.gain, id).toBeTruthy()
      expect(room.ai?.gain?.gain, id).toBeTruthy()
      expect(room.ai?.impact, id).toMatch(/\bAI (finds|helps|imitates)\b/)
    }
  })

  it('label every story by its real cause, and say which quantum attack it shows', () => {
    for (const s of CITY_STORIES) {
      const cause = s.cause ?? ''
      if (/quantum computer/.test(cause)) expect(s.kind, s.id).toBe('quantum')
      if (s.kind !== 'quantum') {
        expect(s.quantumAttack, s.id).toBeUndefined()
        continue
      }
      // Decryption and forgery are told apart by the cause, never both at once.
      const reads = /\b(decrypt|unwrap)/i.test(cause)
      const forges = /\b(forg|sign|pose as|counterfeit)/i.test(cause)
      expect(reads !== forges, `${s.id}: ${cause}`).toBe(true)
      expect(s.quantumAttack, s.id).toBe(reads ? 'decryptLater' : 'forgeLater')
      // A recovered key-exchange key reads recorded traffic; it does not alter or forge.
      if (reads) expect(cause, s.id).not.toMatch(/\b(forg|alter)/i)
    }
  })

  it('tag every room\u2019s quantum outcome with the attack its wording describes', () => {
    for (const [id, room] of Object.entries(CITY_ROOMS)) {
      const q = room.quantum
      if (!q) continue
      const text = `${q.indicator}. ${q.impact}`
      expect(q.attack, id).toMatch(/^(decryptLater|forgeLater)$/)
      if (q.attack === 'forgeLater') expect(text, id).toMatch(/\b(forg|signed)/i)
      else {
        expect(text, id).toMatch(/\b(readable|read|decrypted|disclosed|reveal|exposed)/i)
        expect(text, id).not.toMatch(/\bforg/i)
      }
    }
  })

  it('open at their first step in every mode, so a link never skips how things work', () => {
    for (const s of CITY_STORIES)
      for (const mode of ['normal', 'quantum', 'ai'] as const) {
        expect(openingStep(s, mode), `${s.id} ${mode}`).toBe(0)
        expect(s.steps[0].phase, s.id).toBe('normal')
      }
  })

  it('tell six threats from the Threats page, each rated Critical or High, in five pictures', () => {
    const told: Record<string, string> = {
      roaming_link: 'TELCO-005',
      online_banking: 'FIN-003',
      interbank_payment: 'AUS-FIN-002',
      ethereum_account: 'CRYPTO-002',
      online_checkout: 'RETAIL-001',
      backdated_timestamp: 'LEG-003',
    }
    const phases = ['normal', 'breach', 'attacker', 'impact', 'fix']
    for (const [id, threatId] of Object.entries(told)) {
      const s = CITY_STORIES.find((x) => x.id === id)
      expect(s?.recordId, id).toBe(threatId)
      const threat = threatsData.find((t) => t.threatId === threatId)
      expect(['Critical', 'High'], threatId).toContain(threat?.criticality)
      expect(
        s?.steps.map((x) => x.phase),
        id
      ).toEqual(phases)
    }
    // Their pictures, and the redrawn airport ones, keep to the size every new picture has.
    for (const id of [...Object.keys(told), 'airport-q'])
      for (const phase of phases) {
        const name = `${id}-${phase}.webp`
        const b = readFileSync(join(process.cwd(), 'public/images/world/stories', name))
        expect(b.length, name).toBeLessThanOrEqual(150_000)
        expect(b.readUInt16LE(26) & 0x3fff, name).toBe(960)
        expect(b.readUInt16LE(28) & 0x3fff, name).toBe(640)
      }
  })

  it('tell the broadcast story from the CI Plus record, with five pictures of the right size', () => {
    const s = CITY_STORIES.find((x) => x.id === 'broadcast_ca')
    expect(s?.useCaseId).toBe('media-broadcast')
    expect(s?.steps.map((x) => x.phase)).toEqual(['normal', 'breach', 'attacker', 'impact', 'fix'])
    // The record holds the RSA signature detail; the text claims nothing the record does not state.
    expect(s?.recordId).toBe('CI-Plus-Spec-v1.3.2')
    expect(libraryData.some((r) => r.referenceId === s?.recordId)).toBe(true)
    expect(JSON.stringify(s)).not.toMatch(/entitlement|forged|EMM|clon/i)
    for (const step of s?.steps ?? []) {
      const file = join(process.cwd(), 'public/images/world/stories', step.image ?? 'missing')
      expect(statSync(file).size, step.image).toBeLessThanOrEqual(150_000)
      const b = readFileSync(file)
      // WebP header: width and height of a lossy picture, 960 by 640.
      expect(b.subarray(0, 4).toString(), step.image).toBe('RIFF')
      expect(b.readUInt16LE(26) & 0x3fff, step.image).toBe(960)
      expect(b.readUInt16LE(28) & 0x3fff, step.image).toBe(640)
    }
  })
})

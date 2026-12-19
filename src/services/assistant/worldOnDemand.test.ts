// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { CITY_ROOMS } from '@/components/World/cityRooms'
import { CITY_STORIES } from '@/components/World/cityStories'
import { worldSites } from '@/data/worldSourcesData'
import { answer, forgetAssistant } from './adapter'
import { EXACT_NAMES, mayNeedWorldData } from './engine/worldGate'
import { handleWorkerRequest, type WorkerReply, type WorkerRequest } from './engineWorkerProtocol'
import { stubKnowledgeFetch } from './testSupport'

/** Whether the World records can load: a test turns it off to see a failed load. */
const control = vi.hoisted(() => ({ failImport: false }))
vi.mock('./worldCityData', async (importOriginal) => {
  const real = await importOriginal<typeof import('./worldCityData')>()
  return {
    buildWorldCityData: () => {
      if (control.failImport) throw new Error('records did not load')
      return real.buildWorldCityData()
    },
  }
})

/** A worker stand-in that copies each message the way a real worker does, and runs the worker's own handler. */
class CloningWorker {
  static made: CloningWorker[] = []
  onmessage: ((e: { data: WorkerReply }) => void) | null = null
  onerror: (() => void) | null = null
  onmessageerror: (() => void) | null = null
  requests: WorkerRequest[] = []
  constructor() {
    CloningWorker.made.push(this)
  }
  postMessage(msg: WorkerRequest) {
    const copy = structuredClone(msg)
    this.requests.push(copy)
    void handleWorkerRequest(copy).then((data) => this.onmessage?.({ data }))
  }
  terminate() {}
}

const kinds = () => CloningWorker.made.flatMap((w) => w.requests.map((r) => r.kind))

describe('the City and Globe records load only for a question that can need them', () => {
  beforeAll(() => {
    stubKnowledgeFetch()
  })
  afterEach(() => {
    forgetAssistant()
    CloningWorker.made = []
    control.failImport = false
    vi.unstubAllGlobals()
    stubKnowledgeFetch()
  })

  it('sends no World records for a question that is not about the City or the Globe', async () => {
    vi.stubGlobal('Worker', CloningWorker)
    await answer('When is the CNSA 2.0 deadline?')
    await answer('Which library should I choose?')
    expect(kinds()).not.toContain('world-data')
  }, 120_000)

  it('sends them once, before the first World question, and answers it as on this thread', async () => {
    const q = `What is World Globe site ${worldSites[0].siteId}?`
    const here = await answer(q)
    forgetAssistant()
    vi.stubGlobal('Worker', CloningWorker)
    const cold = await answer(q)
    expect(kinds().slice(0, 2)).toEqual(['world-data', 'ask'])
    await answer(`What is World Globe site ${worldSites[1].siteId}?`)
    expect(kinds().filter((k) => k === 'world-data')).toHaveLength(1)
    expect(cold).toEqual(here)
    expect(JSON.stringify(cold)).toContain(worldSites[0].siteId)
  }, 120_000)

  it('answers a City story asked by its title alone, cold, in the worker', async () => {
    const story = CITY_STORIES[0]
    vi.stubGlobal('Worker', CloningWorker)
    const a = await answer(`Tell me about ${story.title}`)
    expect(kinds()).toContain('world-data')
    expect(JSON.stringify(a)).toContain(story.title)
  }, 120_000)

  it('answers as an ordinary question when the records do not load, and loads them on the next try', async () => {
    vi.stubGlobal('Worker', CloningWorker)
    control.failImport = true
    const q = 'Show the PQC City control room for space missions'
    const failed = await answer(q)
    expect(failed.state).not.toBe('data-not-loaded')
    expect(kinds()).not.toContain('world-data')
    control.failImport = false
    await answer(q)
    expect(kinds()).toContain('world-data')
  }, 120_000)
})

describe('the gate in front of the City and Globe records', () => {
  it('lets through every name the reader matches without a cue word', () => {
    for (const s of CITY_STORIES) {
      if (s.title.length >= 12) expect(mayNeedWorldData(s.title), s.id).toBe(true)
    }
    for (const [id, r] of Object.entries(CITY_ROOMS)) {
      expect(mayNeedWorldData(`open ${id}`), id).toBe(true)
      if (r.title.length >= 14) expect(mayNeedWorldData(r.title), id).toBe(true)
    }
    for (const s of worldSites) {
      if (s.legacyId && s.legacyId.length >= 10)
        expect(mayNeedWorldData(s.legacyId), s.siteId).toBe(true)
    }
    expect(EXACT_NAMES.length).toBeGreaterThan(40)
  })

  it('lets through the cue words and ids, and nothing about ordinary questions', () => {
    for (const q of [
      'Show the PQC City story about treasury',
      'What is on the world globe?',
      'Tell me about WS-0001',
      'Which submarine cables use PQC?',
    ]) {
      expect(mayNeedWorldData(q), q).toBe(true)
    }
    for (const q of [
      'When is the CNSA 2.0 deadline?',
      'Which cryptographic libraries support ML-KEM?',
      'What is ML-DSA-65?',
      'How do I pick a library?',
      '',
    ]) {
      expect(mayNeedWorldData(q), q).toBe(false)
    }
  })
})

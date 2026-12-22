// SPDX-License-Identifier: AGPL-3.0-only
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import ts from 'typescript'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { CITY_ROOMS } from '@/components/World/cityRooms'
import { CITY_STORIES } from '@/components/World/cityStories'
import { worldLayers, worldRoutes, worldSites } from '@/data/worldSourcesData'
import { validateDeepLink } from '@/services/search/deepLinkGrammar'
import { answer, forgetAssistant, warmAssistant } from './adapter'
import { setWorldCityData } from './engineHost'
import { EXACT_NAMES, mayNeedWorldData } from './engine/worldGate'
import { handleWorkerRequest, type WorkerReply, type WorkerRequest } from './engineWorkerProtocol'
import { stubKnowledgeFetch } from './testSupport'

/** Controls and counts on-demand loads of the World & City chunk. */
const control = vi.hoisted(() => ({ failImport: false, loads: 0 }))
vi.mock('./worldCityData', async (importOriginal) => {
  const real = await importOriginal<typeof import('./worldCityData')>()
  return {
    buildWorldCityData: () => {
      control.loads += 1
      if (control.failImport) throw new Error('records did not load')
      return real.buildWorldCityData()
    },
  }
})

/** A worker stand-in that copies each message the way a real worker does, and runs the worker's own handler. */
class CloningWorker {
  static made: CloningWorker[] = []
  static breakNext = false
  static failNextWorldData = false
  static holdWorldData = false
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
    if (CloningWorker.breakNext) {
      CloningWorker.breakNext = false
      queueMicrotask(() => this.onerror?.())
      return
    }
    if (copy.kind === 'world-data' && CloningWorker.holdWorldData) {
      CloningWorker.holdWorldData = false
      return
    }
    if (copy.kind === 'world-data' && CloningWorker.failNextWorldData) {
      CloningWorker.failNextWorldData = false
      queueMicrotask(() => this.onmessage?.({ data: { id: copy.id, ok: false } }))
      return
    }
    void handleWorkerRequest(copy).then((data) => this.onmessage?.({ data }))
  }
  terminate() {}
}

const kinds = () => CloningWorker.made.flatMap((w) => w.requests.map((r) => r.kind))
const ROOT = process.cwd()

/** Walks all runtime (non-type-only, non-dynamic `import()`) static module imports from `entry`. */
function collectStaticRuntimeModules(entry: string): Set<string> {
  const seen = new Set<string>()
  const resolveModule = (fromFile: string, spec: string): string | null => {
    const base = spec.startsWith('@/')
      ? join(ROOT, 'src', spec.slice(2))
      : spec.startsWith('.')
        ? join(dirname(join(ROOT, fromFile)), spec)
        : null
    if (!base) return null
    for (const ext of ['', '.ts', '.tsx', '/index.ts', '/index.tsx', '.json']) {
      const candidate = base + ext
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- bounded to repo `src/` paths during unit test
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        return candidate.slice(ROOT.length + 1).replace(/\\/g, '/')
      }
    }
    return null
  }
  const isRuntimeImport = (stmt: ts.ImportDeclaration): boolean => {
    const clause = stmt.importClause
    if (!clause) return true // side-effect import `import './x'`
    if (clause.isTypeOnly) return false
    if (clause.name) return true
    const bindings = clause.namedBindings
    if (!bindings) return false
    if (ts.isNamespaceImport(bindings)) return true
    return bindings.elements.some((el) => !el.isTypeOnly)
  }
  const walk = (relPath: string) => {
    if (seen.has(relPath)) return
    seen.add(relPath)
    if (relPath.endsWith('.json')) return
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- bounded to repo `src/` paths during unit test
    const src = readFileSync(join(ROOT, relPath), 'utf8')
    const sf = ts.createSourceFile(relPath, src, ts.ScriptTarget.Latest, false)
    for (const stmt of sf.statements) {
      if (
        ts.isImportDeclaration(stmt) &&
        ts.isStringLiteral(stmt.moduleSpecifier) &&
        isRuntimeImport(stmt)
      ) {
        const next = resolveModule(relPath, stmt.moduleSpecifier.text)
        if (next) walk(next)
      }
    }
  }
  walk(entry)
  return seen
}

describe('the City and Globe records load only on demand when a question needs them', () => {
  beforeAll(() => {
    stubKnowledgeFetch()
  })
  afterEach(() => {
    forgetAssistant()
    setWorldCityData(null)
    CloningWorker.made = []
    CloningWorker.breakNext = false
    CloningWorker.failNextWorldData = false
    CloningWorker.holdWorldData = false
    control.failImport = false
    control.loads = 0
    vi.unstubAllGlobals()
    stubKnowledgeFetch()
  })

  it('defers World data at startup (warmAssistant) and across non-World questions', async () => {
    vi.stubGlobal('Worker', CloningWorker)
    expect(await warmAssistant()).toBe(true)
    expect(control.loads).toBe(0)
    expect(kinds()).toEqual(['warm'])

    await answer('When is the CNSA 2.0 deadline?')
    await answer('Which library should I choose?')
    expect(control.loads).toBe(0)
    expect(kinds()).not.toContain('world-data')
  }, 120_000)

  it('loads World data on demand once, sends it once even under concurrent World queries, and preserves full accuracy', async () => {
    const siteQ = `What is World Globe site ${worldSites[0].siteId}?`
    const routeQ = `Tell me about World route ${worldRoutes[0].routeId}`
    const layerQ = `Which world layers cover ${worldLayers[0].label}?`
    const buildingQ = `Which city buildings include ${CITY_BUILDINGS[0].name}?`

    const expectedSite = await answer(siteQ)
    forgetAssistant()
    control.loads = 0

    vi.stubGlobal('Worker', CloningWorker)
    const [coldSite, coldRoute] = await Promise.all([answer(siteQ), answer(routeQ)])
    expect(control.loads).toBe(1)
    expect(kinds().filter((k) => k === 'world-data')).toHaveLength(1)
    expect(kinds()[0]).toBe('world-data')
    expect(coldSite).toEqual(expectedSite)
    expect(JSON.stringify(coldSite)).toContain(worldSites[0].siteId)
    expect(JSON.stringify(coldRoute)).toContain(worldRoutes[0].routeId)

    const layerAns = await answer(layerQ)
    const buildingAns = await answer(buildingQ)
    expect(control.loads).toBe(1)
    expect(kinds().filter((k) => k === 'world-data')).toHaveLength(1)
    if (layerAns.state === 'direct') {
      expect(layerAns.direct.value).toContain(worldLayers[0].label)
      const link = layerAns.groups.flatMap((g) => g.rows)[0]?.link ?? ''
      expect(validateDeepLink(link)).toBeNull()
    }
    if (buildingAns.state === 'direct') {
      expect(buildingAns.direct.value).toContain(CITY_BUILDINGS[0].name)
    }
  }, 120_000)

  it('answers a City story asked by its title alone, cold, in the worker', async () => {
    const story = CITY_STORIES[0]
    vi.stubGlobal('Worker', CloningWorker)
    const a = await answer(`Tell me about ${story.title}`)
    expect(control.loads).toBe(1)
    expect(kinds()).toContain('world-data')
    expect(JSON.stringify(a)).toContain(story.title)
  }, 120_000)

  it('defers at startup and loads on demand on the main-thread fallback and after worker failure', async () => {
    vi.stubGlobal('Worker', undefined)
    expect(await warmAssistant()).toBe(true)
    await answer('When is the CNSA 2.0 deadline?')
    expect(control.loads).toBe(0)

    const roomEntry = Object.entries(CITY_ROOMS)[0]
    const roomAns = await answer(`Show control rooms including ${roomEntry[1].title}`)
    expect(control.loads).toBe(1)
    expect(JSON.stringify(roomAns)).toContain(roomEntry[1].title)

    forgetAssistant()
    control.loads = 0
    vi.stubGlobal('Worker', CloningWorker)
    CloningWorker.breakNext = true
    const recovered = await answer(`What is World Globe site ${worldSites[0].siteId}?`)
    expect(control.loads).toBe(1)
    expect(JSON.stringify(recovered)).toContain(worldSites[0].siteId)
  }, 120_000)

  it('answers as an ordinary question when the records do not load, and loads them on the next try', async () => {
    vi.stubGlobal('Worker', CloningWorker)
    control.failImport = true
    const q = 'Show the PQC City control room for space missions'
    const failed = await answer(q)
    expect(failed.state).not.toBe('data-not-loaded')
    expect(control.loads).toBe(1)
    expect(kinds()).not.toContain('world-data')
    control.failImport = false
    await answer(q)
    expect(control.loads).toBe(2)
    expect(kinds()).toContain('world-data')
  }, 120_000)

  it('re-sends world-data after ok: false or a replacement worker without stale-rejection races', async () => {
    vi.stubGlobal('Worker', CloningWorker)
    const q1 = `What is World Globe site ${worldSites[0].siteId}?`
    const q2 = `Tell me about World route ${worldRoutes[0].routeId}`

    // 1. Worker replies ok: false to world-data -> next World query re-sends world-data and recovers
    CloningWorker.failNextWorldData = true
    const firstTry = await answer(q1)
    expect(CloningWorker.made[0].requests.filter((r) => r.kind === 'world-data')).toHaveLength(1)
    expect(firstTry.state).not.toBe('direct')

    const retried = await answer(q1)
    expect(CloningWorker.made[0].requests.filter((r) => r.kind === 'world-data')).toHaveLength(2)
    expect(retried.state).toBe('direct')
    expect(JSON.stringify(retried)).toContain(worldSites[0].place)

    // 2. Replacement worker after forgetAssistant() while an earlier world-data transfer was held in flight:
    // the old transfer's rejection must not null the replacement worker's new in-flight transfer
    forgetAssistant()
    setWorldCityData(null)
    CloningWorker.made = []
    CloningWorker.holdWorldData = true
    const staleAsk = answer(q1)
    await vi.waitFor(() => expect(CloningWorker.made).toHaveLength(1))

    forgetAssistant()
    const [fresh1, fresh2] = await Promise.all([answer(q1), answer(q2), staleAsk])
    expect(CloningWorker.made).toHaveLength(2)
    expect(CloningWorker.made[1].requests.filter((r) => r.kind === 'world-data')).toHaveLength(1)
    expect(JSON.stringify(fresh1)).toContain(worldSites[0].siteId)
    expect(JSON.stringify(fresh2)).toContain(worldRoutes[0].routeId)
  }, 120_000)
})

describe('the gate in front of the City and Globe records', () => {
  it('lets through every name and identifier the reader matches without a cue word', () => {
    const exactSet = new Set(EXACT_NAMES)
    for (const s of CITY_STORIES) {
      if (s.title.length >= 12) {
        expect(exactSet.has(s.title.toLowerCase()), s.id).toBe(true)
        expect(mayNeedWorldData(s.title), s.id).toBe(true)
      }
    }
    for (const [id, r] of Object.entries(CITY_ROOMS)) {
      expect(exactSet.has(id.toLowerCase()), id).toBe(true)
      expect(mayNeedWorldData(`open ${id}`), id).toBe(true)
      if (r.title.length >= 14) {
        expect(exactSet.has(r.title.toLowerCase()), id).toBe(true)
        expect(mayNeedWorldData(r.title), id).toBe(true)
      }
    }
    for (const s of worldSites) {
      expect(mayNeedWorldData(s.siteId), s.siteId).toBe(true)
      if (s.legacyId && s.legacyId.length >= 10)
        expect(mayNeedWorldData(s.legacyId), s.siteId).toBe(true)
    }
    for (const r of worldRoutes) {
      expect(mayNeedWorldData(r.routeId), r.routeId).toBe(true)
    }
    expect(EXACT_NAMES.length).toBeGreaterThan(40)
  })

  it('lets through singular and plural cue words and ids, and nothing about ordinary questions', () => {
    for (const q of [
      'Show the PQC City story about treasury',
      'Which city buildings cover banking?',
      'Show control rooms for space missions',
      'What is on the world globe?',
      'Which world layers track submarine networks?',
      'Show world sites in Japan',
      'Show world routes across the Atlantic',
      'Tell me about WS-0001',
      'Tell me about WR-001',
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

describe('Assistant worker and adapter static bundle boundaries', () => {
  const WORLD_AND_THREATS_MODULES = [
    'src/services/assistant/worldCityData.ts',
    'src/data/worldSourcesData.ts',
    'src/components/World/cityBuildings.ts',
    'src/components/World/cityRooms.ts',
    'src/components/World/cityStories.ts',
    'src/components/World/cityStories.data.ts',
    'src/components/World/cityTour.ts',
    'src/components/World/CityView.tsx',
    'src/data/threatsData.ts',
    'src/data/vendorData.ts',
  ]

  it('keeps engine.worker.ts and adapter.ts free of static World data and threats data imports', () => {
    const workerModules = collectStaticRuntimeModules('src/services/assistant/engine.worker.ts')
    const adapterModules = collectStaticRuntimeModules('src/services/assistant/adapter.ts')
    expect(workerModules.size).toBeGreaterThan(10)
    for (const forbidden of WORLD_AND_THREATS_MODULES) {
      expect(workerModules.has(forbidden), `worker static import: ${forbidden}`).toBe(false)
      expect(adapterModules.has(forbidden), `adapter static import: ${forbidden}`).toBe(false)
    }
  })

  it('keeps the on-demand worldCityData chunk free of threats data and 3D City view modules', () => {
    const worldChunkModules = collectStaticRuntimeModules('src/services/assistant/worldCityData.ts')
    expect(worldChunkModules.has('src/data/worldSourcesData.ts')).toBe(true)
    for (const forbidden of [
      'src/data/threatsData.ts',
      'src/components/World/cityTour.ts',
      'src/components/World/CityView.tsx',
    ]) {
      expect(worldChunkModules.has(forbidden), `worldCityData import: ${forbidden}`).toBe(false)
    }
  })
})

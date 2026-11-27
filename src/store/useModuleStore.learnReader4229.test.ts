// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Release 4.229.0, store version 19 to 20 (owner decision 10, 27 Nov 2026): a lesson completed
 * before 4.229 shows every section as read; sections new in 4.229 count only for new reads. Nothing
 * is wiped, and a learner with no progress gets none made up.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useModuleStore } from './useModuleStore'
import { LEARN_SECTIONS } from '@/components/PKILearning/moduleData'
import { markCompletedLessonsRead } from '@/components/PKILearning/manifest/contentVersion'
import retroTracked from '@/data/retroTrackedSections.json'

vi.mock('../utils/analytics', () => ({
  logModuleStart: vi.fn(),
  logModuleComplete: vi.fn(),
  logStepComplete: vi.fn(),
  logArtifactGenerated: vi.fn(),
}))

type Migrate = (state: unknown, version: number) => Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const migrate = (): Migrate => useModuleStore.persist.getOptions().migrate as unknown as Migrate

const LESSON = 'tls-basics'
const ids = (lesson: string) => (LEARN_SECTIONS[lesson] ?? []).map((s) => s.id)
/** The ids a lesson had before 4.229: its sections without the ones the release gave an address. */
const newIn4229 = new Set(retroTracked.lessons[LESSON as keyof typeof retroTracked.lessons])
const oldIds = ids(LESSON).filter((id) => !newIn4229.has(id))

/** A store as 4.228 left it. */
const stored4228 = (modules: Record<string, unknown>) => ({
  version: '19.0.0',
  timestamp: 1,
  modules,
  artifacts: { keys: [], certificates: [], csrs: [], executiveDocuments: [] },
  quizMastery: { correctQuestionIds: ['q1'] },
})

const entry = (status: string, checks: Record<string, boolean>) => ({
  status,
  lastVisited: 5,
  timeSpent: 42,
  completedSteps: ['s1'],
  quizScores: { quiz: 90 },
  learnSectionChecks: checks,
})

describe('store version 20: reading progress under the 4.229.0 sections', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
  })

  it('the lesson has sections that 4.229.0 added, so the check below means something', () => {
    expect(newIn4229.size).toBeGreaterThan(0)
    expect(oldIds.length).toBeGreaterThan(0)
    for (const id of newIn4229) expect(ids(LESSON)).toContain(id)
  })

  it('persists at version 20 and reports the new data version', () => {
    expect(useModuleStore.persist.getOptions().version).toBe(20)
    expect(migrate()(stored4228({}), 19).version).toBe('20.0.0')
  })

  it('a lesson completed before 4.229 shows every section as read, and nothing else changes', () => {
    const before = stored4228({
      [LESSON]: entry('completed', Object.fromEntries(oldIds.map((id) => [id, true]))),
    })
    const after = migrate()(JSON.parse(JSON.stringify(before)), 19)
    const checks = after.modules[LESSON].learnSectionChecks as Record<string, boolean>
    for (const id of ids(LESSON)) expect(checks[id], id).toBe(true)
    expect(after.modules[LESSON].status).toBe('completed')
    // the rest of the entry and the rest of the store are untouched
    expect(after.modules[LESSON]).toMatchObject({
      lastVisited: 5,
      timeSpent: 42,
      completedSteps: ['s1'],
      quizScores: { quiz: 90 },
    })
    expect(after.quizMastery).toEqual({ correctQuestionIds: ['q1'] })
  })

  it('a completed lesson with no section ticks at all (older stores) is also all read', () => {
    const after = migrate()(stored4228({ [LESSON]: entry('completed', {}) }), 19)
    for (const id of ids(LESSON))
      expect(after.modules[LESSON].learnSectionChecks[id], id).toBe(true)
  })

  it('a lesson read only in part keeps exactly the sections it had; the new ones wait for new reads', () => {
    const read = oldIds.slice(0, 2)
    const after = migrate()(
      stored4228({
        [LESSON]: entry('in-progress', Object.fromEntries(read.map((id) => [id, true]))),
      }),
      19
    )
    expect(after.modules[LESSON].status).toBe('in-progress')
    expect(after.modules[LESSON].learnSectionChecks).toEqual(
      Object.fromEntries(read.map((id) => [id, true]))
    )
    for (const id of newIn4229) expect(after.modules[LESSON].learnSectionChecks[id]).toBeUndefined()
  })

  it('a not-started lesson stays not started', () => {
    const after = migrate()(stored4228({ [LESSON]: entry('not-started', {}) }), 19)
    expect(after.modules[LESSON].status).toBe('not-started')
    expect(after.modules[LESSON].learnSectionChecks).toEqual({})
  })

  it('a new learner has no progress made up for them', () => {
    expect(migrate()(stored4228({}), 19).modules).toEqual({})
    const fresh = migrate()({ version: '1.0.0', timestamp: 1 }, 0)
    expect(fresh.version).toBe('20.0.0')
    expect(Object.keys(fresh.modules ?? {})).toEqual([])
  })

  it('a partly read lesson then counts new reads: reading the missing sections completes it', () => {
    const read = oldIds.slice(0, 2)
    const after = migrate()(
      stored4228({
        [LESSON]: entry('in-progress', Object.fromEntries(read.map((id) => [id, true]))),
      }),
      19
    )
    useModuleStore
      .getState()
      .loadProgress(
        after as unknown as Parameters<
          ReturnType<typeof useModuleStore.getState>['loadProgress']
        >[0]
      )
    for (const id of ids(LESSON)) useModuleStore.getState().markLearnSectionRead(LESSON, id)
    expect(useModuleStore.getState().modules[LESSON].status).toBe('completed')
  })

  it('an import of a 4.228 backup goes through the same step', () => {
    useModuleStore
      .getState()
      .loadProgress(
        stored4228({ [LESSON]: entry('completed', {}) }) as unknown as Parameters<
          ReturnType<typeof useModuleStore.getState>['loadProgress']
        >[0]
      )
    const checks = useModuleStore.getState().modules[LESSON].learnSectionChecks ?? {}
    for (const id of ids(LESSON)) expect(checks[id], id).toBe(true)
  })

  it('a store already at version 20 is not changed again', () => {
    const twenty = { ...stored4228({ [LESSON]: entry('completed', {}) }), version: '20.0.0' }
    const after = migrate()(JSON.parse(JSON.stringify(twenty)), 20)
    expect(after.modules[LESSON].learnSectionChecks).toEqual({})
  })
})

describe('markCompletedLessonsRead', () => {
  const sectionsOf = (id: string) =>
    id === 'a' ? [{ id: 'one' }, { id: 'two' }, { id: 'three' }] : undefined

  it('ticks every section of a completed lesson, keeps other ticks, and returns a new map', () => {
    const input = {
      a: {
        status: 'completed' as const,
        lastVisited: 1,
        timeSpent: 1,
        completedSteps: [],
        quizScores: {},
        learnSectionChecks: { one: true, extra: true },
      },
    }
    const out = markCompletedLessonsRead(input, sectionsOf)
    expect(out.a.learnSectionChecks).toEqual({ one: true, two: true, three: true, extra: true })
    expect(input.a.learnSectionChecks).toEqual({ one: true, extra: true })
    expect(markCompletedLessonsRead(out, sectionsOf)).toEqual(out)
  })

  it('leaves in-progress lessons and lessons with no sections alone', () => {
    const base = { lastVisited: 1, timeSpent: 1, completedSteps: [], quizScores: {} }
    const input = {
      a: { ...base, status: 'in-progress' as const, learnSectionChecks: { one: true } },
      b: { ...base, status: 'completed' as const },
    }
    expect(markCompletedLessonsRead(input, sectionsOf)).toEqual(input)
  })
})

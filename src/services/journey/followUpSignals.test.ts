// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { computeObjectiveFollowUp, STALL_THRESHOLD_MS } from './followUpSignals'
import { makeObjective } from './fixtures'
import { lessonByTag } from './lessons'
import { completeCheck, nowStep } from './stepRules'
import { describeStep } from './stepView'
import { buildPreview } from './objectiveBuilder'
import { useJourneyStore } from '@/store/useJourneyStore'
import type { Completion, Step } from './types'

const doneOf =
  (...tags: string[]) =>
  (tag: string) =>
    tags.includes(tag)

const completionOf = (tag: string, at: number): Completion => ({
  tag,
  kind: 'completed',
  source: 'self',
  at,
})

describe('computeObjectiveFollowUp', () => {
  const BASE_NOW = 1_700_000_000_000

  it('returns null when objective is null, paused, or completed', () => {
    expect(computeObjectiveFollowUp(null, () => false, {}, BASE_NOW)).toBeNull()
    expect(
      computeObjectiveFollowUp(makeObjective({ state: 'paused' }), () => false, {}, BASE_NOW)
    ).toBeNull()
    expect(
      computeObjectiveFollowUp(makeObjective({ state: 'completed' }), () => false, {}, BASE_NOW)
    ).toBeNull()
  })

  it('returns ready-to-close when all required steps except self-assessed are done', () => {
    const o = makeObjective({ updatedAt: BASE_NOW - 1000 })
    const signal = computeObjectiveFollowUp(
      o,
      doneOf('LM-001', 'LM-008', 'LM-012'),
      {
        'LM-001': completionOf('LM-001', BASE_NOW - 3000),
        'LM-008': completionOf('LM-008', BASE_NOW - 2000),
        'LM-012': completionOf('LM-012', BASE_NOW - 1000),
      },
      BASE_NOW
    )
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('ready-to-close')
    expect(signal!.message).toBe(
      'All required steps are done — confirm your takeaway to complete this objective.'
    )
    expect(signal!.stepId).toBe('s4')
    expect(signal!.to).toBe('/learn?mode=journey&objective=obj-t&step=s4')
  })

  it('returns practice-after-reading pointing to an unfinished optional workshop step', () => {
    const lesson = lessonByTag('LM-001')!
    const workshopStep: Step = {
      id: 's-workshop',
      position: 4,
      kind: 'workshop',
      resourceTag: 'LM-001/w:first-six-actions',
      required: false,
      origin: { type: 'assistant' },
    }
    const base = makeObjective({ updatedAt: BASE_NOW - 1000 })
    const o = makeObjective({
      updatedAt: BASE_NOW - 1000,
      steps: [...base.steps, workshopStep],
    })
    const signal = computeObjectiveFollowUp(
      o,
      doneOf('LM-001'),
      { 'LM-001': completionOf('LM-001', BASE_NOW - 500) },
      BASE_NOW
    )
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('practice-after-reading')
    expect(signal!.message).toBe(
      `You finished reading ${lesson.title} — ready for the hands-on workshop or quiz?`
    )
    expect(signal!.to).toBe(`/learn/${lesson.id}?tab=workshop`)
    expect(signal!.stepId).toBe('s-workshop')
  })

  it('returns practice-after-reading pointing to an unfinished quiz step when added', () => {
    const lesson = lessonByTag('LM-008')!
    const quizStep: Step = {
      id: 's-quiz',
      position: 6,
      kind: 'quiz',
      resourceTag: 'QC:tls-basics',
      required: false,
      origin: { type: 'assistant' },
    }
    const base = makeObjective({ updatedAt: BASE_NOW - 1000 })
    const o = makeObjective({
      updatedAt: BASE_NOW - 1000,
      steps: [...base.steps, quizStep],
    })
    const signal = computeObjectiveFollowUp(
      o,
      doneOf('LM-001', 'LM-008'),
      {
        'LM-001': completionOf('LM-001', BASE_NOW - 2000),
        'LM-008': completionOf('LM-008', BASE_NOW - 500),
      },
      BASE_NOW
    )
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('practice-after-reading')
    expect(signal!.message).toContain(lesson.title)
    expect(signal!.to).toBe('/learn/quiz?category=tls-basics')
    expect(signal!.stepId).toBe('s-quiz')
  })

  it('returns practice-after-reading with module workshop deep-link when completed module has interactive practice', () => {
    const lesson = lessonByTag('LM-008')!
    const o = makeObjective({ updatedAt: BASE_NOW - 1000 })
    const signal = computeObjectiveFollowUp(
      o,
      doneOf('LM-008'),
      { 'LM-008': completionOf('LM-008', BASE_NOW - 500) },
      BASE_NOW
    )
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('practice-after-reading')
    expect(signal!.message).toBe(
      `You finished reading ${lesson.title} — ready for the hands-on workshop or quiz?`
    )
    expect(signal!.to).toBe(`/learn/${lesson.id}?tab=workshop`)
  })

  it('returns resume-stalled when objective has been inactive for 3 or more days', () => {
    const first = lessonByTag('LM-001')!
    const o = makeObjective({ updatedAt: BASE_NOW - STALL_THRESHOLD_MS })
    const signal = computeObjectiveFollowUp(o, () => false, {}, BASE_NOW)
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('resume-stalled')
    expect(signal!.message).toBe(`Pick up where you left off: ${first.title}`)
    expect(signal!.to).toBe(`/learn/${first.id}`)
    expect(signal!.stepId).toBe('s1')
  })

  it('returns next-step when active objective has an incomplete nowStep and is not stalled', () => {
    const first = lessonByTag('LM-001')!
    const o = makeObjective({ updatedAt: BASE_NOW - STALL_THRESHOLD_MS + 1 })
    const signal = computeObjectiveFollowUp(o, () => false, {}, BASE_NOW)
    expect(signal).not.toBeNull()
    expect(signal!.kind).toBe('next-step')
    expect(signal!.message).toBe(`Next step: ${first.title}`)
    expect(signal!.to).toBe(`/learn/${first.id}`)
    expect(signal!.stepId).toBe('s1')
  })
})

describe('extended step kinds and optional assistant steps', () => {
  beforeEach(() => {
    localStorage.clear()
    useJourneyStore.setState({
      objectives: {},
      order: [],
      focus: {},
      completions: {},
      roleSwitch: null,
    })
  })

  it('describes workshop, tool (TOOL:/PT-/BT:), quiz (QC:) and unknown fallback tags cleanly', () => {
    const o = makeObjective()
    const lesson = lessonByTag('LM-008')!

    const workshop = describeStep(
      {
        id: 'w1',
        position: 1,
        kind: 'workshop',
        resourceTag: 'LM-008/w:handshake',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(workshop.title).toBe(`${lesson.title} — Workshop`)
    expect(workshop.to).toBe(`/learn/${lesson.id}?tab=workshop`)
    expect(workshop.kindLabel).toBe('Workshop')

    const ptTool = describeStep(
      {
        id: 't1',
        position: 2,
        kind: 'tool',
        resourceTag: 'PT-033',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(ptTool.title).toBe('KMIP Control Plane')
    expect(ptTool.to).toBe('/playground/cacp-kmip')

    const btTool = describeStep(
      {
        id: 't2',
        position: 3,
        kind: 'tool',
        resourceTag: 'BT:board-pitch',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(btTool.title).toBe('Board Pitch Builder')
    expect(btTool.to).toBe('/business/tools/board-pitch')

    const toolPrefix = describeStep(
      {
        id: 't3',
        position: 4,
        kind: 'tool',
        resourceTag: 'TOOL:cacp-kmip',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(toolPrefix.title).toBe('KMIP Control Plane')
    expect(toolPrefix.to).toBe('/playground/cacp-kmip')

    const quiz = describeStep(
      {
        id: 'q1',
        position: 5,
        kind: 'quiz',
        resourceTag: 'QC:tls-basics',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(quiz.kindLabel).toBe('Quiz')
    expect(quiz.to).toBe('/learn/quiz?category=tls-basics')

    const unknownTool = describeStep(
      {
        id: 'u1',
        position: 6,
        kind: 'tool',
        resourceTag: 'TOOL:does-not-exist',
        required: false,
        origin: { type: 'assistant' },
      },
      o
    )
    expect(unknownTool.groupLabel).toBe('Not in the catalogue')
    expect(unknownTool.to).toBe('/learn?mode=journey&objective=obj-t&step=u1')
  })

  it('adds an optional assistant step idempotently before self-assessed and never blocks completion (D3)', () => {
    const store = useJourneyStore.getState()
    const preview = buildPreview({
      goal: 'Review our TLS migration design',
      persona: 'architect',
      existing: [],
      isDone: () => false,
    })
    const { id } = store.createObjective(preview, { now: 100 })

    expect(
      store.addOptionalStep('missing-id', { kind: 'quiz', resourceTag: 'QC:tls-basics' }, 200)
    ).toEqual({ added: false, reason: 'missing-objective' })

    const first = store.addOptionalStep(id, { kind: 'quiz', resourceTag: 'QC:tls-basics' }, 200)
    expect(first.added).toBe(true)
    expect(first.stepId).toBeDefined()

    const duplicate = store.addOptionalStep(id, { kind: 'quiz', resourceTag: 'QC:tls-basics' }, 300)
    expect(duplicate).toEqual({ added: false, reason: 'exists' })

    const obj = useJourneyStore.getState().objectives[id]
    const addedIdx = obj.steps.findIndex((s) => s.id === first.stepId)
    const selfIdx = obj.steps.findIndex((s) => s.kind === 'self-assessed')
    expect(addedIdx).toBe(selfIdx - 1)
    expect(obj.steps[addedIdx].required).toBe(false)
    expect(obj.steps[addedIdx].origin).toEqual({ type: 'assistant' })
    expect(obj.steps.map((s) => s.position)).toEqual(obj.steps.map((_, i) => i + 1))

    // Optional step never becomes nowStep and never blocks completion
    const requiredTags = obj.steps
      .filter((s) => s.required && s.kind !== 'self-assessed')
      .map((s) => s.resourceTag)
    const allRequiredDone = doneOf(...requiredTags)
    expect(nowStep(obj, allRequiredDone)?.kind).toBe('self-assessed')
    expect(completeCheck(obj, allRequiredDone).state).toBe('allowed')
  })
})

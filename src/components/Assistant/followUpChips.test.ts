// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { AssistantAnswer } from '@/services/assistant/contract'
import {
  cnsaRow,
  conceptMlKem,
  directAnswerCnsa,
  fips203Row,
  makeRow,
  nameCardMlKem,
  nameChoices,
  notHeld,
  tlsModuleRow,
  tlsSimulatorRow,
} from '@/test/fixtures/assistantAnswers'
import type { RenderableAnswer } from './answerRules'
import { buildFollowUpChips } from './followUpChips'

const RAW_ID_PATTERN =
  /\b(?:LM-\d+|LIB:|GL:|ALG:|CMP:|PRD:|VND-\d+|TL:|THR:|TOOL:|PT-\d+|QZ:|QC:|PAGE:)/i

const productRow = makeRow({
  kind: 'Product',
  tag: 'PRD:openssl-3-5',
  title: 'OpenSSL 3.5',
  action: 'Go to page',
  link: '/migrate',
  group: 'Data pages',
})

const timelineRow = makeRow({
  kind: 'Timeline event',
  tag: 'TL:eu-2030',
  title: 'EU PQC 2030 Milestone',
  action: 'Go to page',
  link: '/timeline',
  group: 'Data pages',
})

const quizRow = makeRow({
  kind: 'Quiz category',
  tag: 'QC:ml-kem',
  title: 'ML-KEM Quiz',
  action: 'Go to page',
  link: '/learn/quiz',
  group: 'Learn',
})

const threatRow = makeRow({
  kind: 'Threat',
  tag: 'THR:hndl',
  title: 'Harvest Now Decrypt Later',
  action: 'Go to page',
  link: '/threats',
  group: 'Data pages',
})

function makeRichAnswer(
  overrides: Partial<Extract<RenderableAnswer, { state: 'resources' }>> = {}
): RenderableAnswer {
  return {
    question: 'What is ML-KEM?',
    state: 'resources',
    intent: 'concept',
    intentLabel: 'a concept',
    persona: null,
    answerText: 'Here is what the Hub holds on this.',
    note: 'No direct answer: resources only.',
    notHeld: false,
    source: {
      label: 'Closest source',
      kind: 'Glossary term',
      title: 'ML-KEM',
      tag: 'GL:ml-kem',
      goLink: '/go/GL:ml-kem',
    },
    groups: [
      { name: 'Tools', rows: [tlsSimulatorRow], more: [] },
      { name: 'Learn', rows: [tlsModuleRow, quizRow], more: [] },
      { name: 'Data pages', rows: [productRow, timelineRow, cnsaRow, threatRow], more: [] },
      { name: 'References', rows: [fips203Row], more: [] },
    ],
    ...overrides,
  }
}

describe('buildFollowUpChips', () => {
  it('builds grounded chips from conceptMlKem fixture (Tools, Learn, References)', () => {
    const chips = buildFollowUpChips(conceptMlKem as RenderableAnswer)
    expect(chips.length).toBeGreaterThanOrEqual(2)
    expect(chips.length).toBeLessThanOrEqual(4)
    expect(chips.map((c) => c.label)).toEqual([
      'Try ML-KEM hands-on',
      'Read lesson on ML-KEM',
      'ML-KEM standards',
    ])
  })

  it('builds grounded chips from directAnswerCnsa fixture', () => {
    const chips = buildFollowUpChips(directAnswerCnsa)
    expect(chips.map((c) => c.label)).toEqual([
      'Read lesson on CNSA 2.0',
      'CNSA 2.0 compliance rules',
      'CNSA 2.0 standards',
    ])
  })

  it('caps output at 4 chips even when 6+ grounded categories are present', () => {
    const chips = buildFollowUpChips(makeRichAnswer())
    expect(chips).toHaveLength(4)
    expect(chips.map((c) => c.label)).toEqual([
      'Try ML-KEM hands-on',
      'Read lesson on ML-KEM',
      'Quiz on ML-KEM',
      'Products supporting ML-KEM',
    ])
  })

  it('omits workshop chip when intent is already technical_tool', () => {
    const chips = buildFollowUpChips(makeRichAnswer({ intent: 'technical_tool' }))
    expect(chips.some((c) => /hands-on/i.test(c.label))).toBe(false)
    expect(chips.map((c) => c.label)).toEqual([
      'Read lesson on ML-KEM',
      'Quiz on ML-KEM',
      'Products supporting ML-KEM',
      'ML-KEM deadlines',
    ])
  })

  it('omits learn chip when intent is already learning', () => {
    const chips = buildFollowUpChips(makeRichAnswer({ intent: 'learning' }))
    expect(chips.some((c) => /read lesson/i.test(c.label))).toBe(false)
    expect(chips.some((c) => /hands-on/i.test(c.label))).toBe(true)
  })

  it('omits products chip when intent is already products and emits timeline deadlines', () => {
    const chips = buildFollowUpChips(
      makeRichAnswer({
        intent: 'products',
        groups: [{ name: 'Data pages', rows: [productRow, timelineRow], more: [] }],
      })
    )
    expect(chips.map((c) => c.label)).toEqual(['ML-KEM deadlines'])
  })

  it('omits deadlines chip when intent is already dates', () => {
    const chips = buildFollowUpChips(
      makeRichAnswer({
        intent: 'dates',
        groups: [{ name: 'Data pages', rows: [timelineRow, productRow], more: [] }],
      })
    )
    expect(chips.map((c) => c.label)).toEqual(['Products supporting ML-KEM'])
  })

  it('uses nameCard tryIn and taughtIn links as grounded signals', () => {
    const chips = buildFollowUpChips(nameCardMlKem as RenderableAnswer)
    expect(chips.some((c) => c.label === 'Try ML-KEM (FIPS 203) hands-on')).toBe(true)
    expect(chips.some((c) => c.label === 'Read lesson on ML-KEM (FIPS 203)')).toBe(true)
  })

  it('uses explicit entityLabel when provided and valid', () => {
    const chips = buildFollowUpChips(conceptMlKem as RenderableAnswer, 'FIPS 203')
    expect(chips[0].label).toBe('Try FIPS 203 hands-on')
    expect(chips[1].label).toBe('Read lesson on FIPS 203')
  })

  it('never emits raw IDs when entityLabel or source title contains one', () => {
    const rawInputs = [
      'LM-001',
      'LIB:FIPS 203',
      'GL:ml-kem',
      'PT-033',
      'CMP:CNSA-2',
      'LM-008/s:hybrid',
    ]
    for (const raw of rawInputs) {
      const chips = buildFollowUpChips(
        makeRichAnswer({
          source: {
            label: 'Closest source',
            kind: 'Module',
            title: raw,
            tag: raw,
            goLink: `/go/${raw}`,
          },
        }),
        raw
      )
      expect(chips.length).toBeGreaterThanOrEqual(2)
      for (const chip of chips) {
        expect(chip.label).not.toMatch(RAW_ID_PATTERN)
        expect(chip.question).not.toMatch(RAW_ID_PATTERN)
      }
    }
  })

  it('shortens long colon-prefixed standard titles cleanly', () => {
    const chips = buildFollowUpChips(
      conceptMlKem as RenderableAnswer,
      'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM)'
    )
    expect(chips[0].label).toBe('Try FIPS 203 hands-on')
  })

  it('returns empty array for not-held, choices, or empty-group answers (no dead-end chips)', () => {
    expect(buildFollowUpChips(notHeld as RenderableAnswer)).toEqual([])
    expect(buildFollowUpChips(nameChoices as RenderableAnswer)).toEqual([])
    const emptyResources: AssistantAnswer = {
      ...makeRichAnswer({ groups: [], source: null }),
    }
    expect(buildFollowUpChips(emptyResources as RenderableAnswer)).toEqual([])
  })

  it('never emits a chip whose question duplicates the current answer question', () => {
    const chips = buildFollowUpChips(
      makeRichAnswer({
        question: 'ML-KEM quiz?',
        groups: [{ name: 'Learn', rows: [quizRow, tlsModuleRow], more: [] }],
      })
    )
    expect(chips.some((c) => c.question.toLowerCase() === 'ml-kem quiz')).toBe(false)
    expect(chips.some((c) => c.label === 'Read lesson on ML-KEM')).toBe(true)
  })
})

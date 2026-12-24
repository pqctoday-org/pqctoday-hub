// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { Folder } from './engine/hubText'
import { LessonAnswers } from './engine/lessonAnswerReader'

const text = (over: object = {}): KnowledgeTextFile => ({
  schema: 'test',
  entries: {
    'LM-900/s:pumps': {
      full: '',
      answers: [
        {
          id: 'LM-900#1',
          question: 'How often must a blue pump be serviced?',
          quote: ['A blue pump is serviced every 14 months.'],
          status: 'Estimate',
          ...over,
        },
        {
          id: 'LM-900#2',
          question: 'Why does a red valve leak?',
          quote: ['The seal dries out.', 'Heat makes it worse.'],
        },
      ],
    },
    'LM-901/s:gone': {
      full: '',
      answers: [{ id: 'LM-901#1', question: 'What is a gasket?', quote: ['A ring.'] }],
    },
  },
})
/** Every pair of texts is close in meaning here, so the words decide. */
const reader = (t = text()) =>
  new LessonAnswers(
    t,
    (id) => (id.startsWith('LM-900') ? 'Pumps and valves' : null),
    new Folder(),
    () => 1,
    () => new Float32Array([1])
  )

describe('lesson answers', () => {
  it('gives the sentences as the lesson has them, with the label and the question they answer', () => {
    const { answer } = reader().read('how often is a blue pump serviced', [])
    expect(answer).toMatchObject({
      id: 'LM-900/s:pumps',
      asked: 'How often must a blue pump be serviced?',
      value: 'Estimate: A blue pump is serviced every 14 months.',
    })
  })

  it('follows the lesson: other sentences give another answer, and none give none', () => {
    const q = 'how often is a blue pump serviced'
    const changed = reader(text({ quote: ['Every 3 years.'], status: undefined }))
    expect(changed.read(q, []).answer?.value).toBe('Every 3 years.')
    expect(reader({ schema: 'test', entries: {} }).read(q, []).answer).toBeNull()
  })

  it('gives nothing when a name or a figure of the question is missing', () => {
    const out = reader().read('how often is a blue pump from Acme serviced', ['acme'])
    expect(out).toEqual({ answer: null, near: [] })
  })

  it('does not answer a question about something else, or one that asks for another kind of answer', () => {
    expect(reader().read('which paint covers a wall best', []).near).toEqual([])
    expect(reader().read('why is a blue pump serviced so often', []).answer).toBeNull()
  })

  it('leaves out a part of a lesson that is no longer shown', () => {
    expect(reader().read('What is a gasket?', []).answer).toBeNull()
  })

  describe('the fuller answer of a section', () => {
    const wide = text()
    wide.entries!['LM-900/s:pumps'].answers!.push({
      id: 'LM-900#w0',
      question: 'How do I look after a blue pump?',
      asks: ['blue pump maintenance schedule', 'How often is a blue pump serviced and by whom?'],
      quote: ['A blue pump is serviced every 14 months.', 'A fitter does it.', 'Keep it dry.'],
    })

    it('is found by any of its wordings, and shown under its own question', () => {
      const { answer } = reader(wide).read('maintenance schedule of a blue pump', [])
      expect(answer).toMatchObject({ asked: 'How do I look after a blue pump?', full: true })
    })

    it('leaves a question about one point to that point, and is listed once', () => {
      const r = reader(wide)
      expect(r.read('how often is a blue pump serviced', []).answer?.full).toBe(false)
      expect(r.ranked('blue pump serviced').filter((x) => x.full)).toHaveLength(1)
    })
  })
})

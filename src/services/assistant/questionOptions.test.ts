// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { Folder } from './engine/hubText'
import { asQuestion, asShown, QuestionOptions } from './engine/questionOptions'

const stored = [
  { id: 'A:1', question: 'How often must a blue pump be serviced?', answer: 'Every 14 months.' },
  { id: 'A:2', question: 'Why does a red valve leak?', answer: 'The seal dries out.' },
  { id: 'A:3', question: 'How often must a blue pump be serviced', answer: 'Another source.' },
  { id: 'A:4', question: 'Which gasket fits a red valve?', answer: '' },
]
const read = (list = stored) =>
  new QuestionOptions(
    list,
    () => '',
    new Folder(),
    () => 1,
    () => new Float32Array([1])
  )
const asked = (q: string) =>
  read()
    .closest(q)
    .map((o) => o.question)

describe('question options', () => {
  it('offers the closest questions, and each has its answer', () => {
    const o = read()
    const got = o.closest('blue pump service interval, how often serviced')
    expect(got[0].question).toBe('How often must a blue pump be serviced?')
    for (const x of got) expect(o.answerTo(x.question)?.answer).toBe(x.answer)
  })

  it('reads a question in two parts part by part', () => {
    expect(asked('how often is a blue pump serviced and why does a red valve leak?')).toEqual(
      expect.arrayContaining([
        'How often must a blue pump be serviced?',
        'Why does a red valve leak?',
      ])
    )
  })

  it('offers nothing when nothing is close, and never a question without an answer', () => {
    expect(asked('best paint for a garden wall')).toEqual([])
    expect(asked('which gasket fits a red valve')).not.toContain('Which gasket fits a red valve?')
  })

  it('gives one question one answer, and does not offer the question just asked', () => {
    expect(read().answerTo('how often must a blue pump be serviced ?')?.id).toBe('A:1')
    expect(asked('How often must a blue pump be serviced?')).not.toContain(
      'How often must a blue pump be serviced?'
    )
  })

  it('answers another wording of a stored question', () => {
    const list = [{ ...stored[0], asks: ['Pump service interval?'] }]
    expect(read(list).answerTo('pump service interval')?.id).toBe('A:1')
  })

  it('offers a topic in the words people ask it with', () => {
    expect(asQuestion('Pump care', ['pump care tips', 'how do I care for a pump'])).toBe(
      'How do I care for a pump?'
    )
    expect(asQuestion('Pump care', ['pump care tips'])).toBe('Pump care')
  })

  it('shows a topic as a title, and a press on it still finds its answer', () => {
    const shown = (t: string) => asShown(t, asQuestion(t, []))
    expect(shown('How a blue pump works')).toBe('How a blue pump works')
    expect(shown('What a blue pump is and what it is for')).toBe(
      'What a blue pump is and what it is for'
    )
    expect(shown('How to service a pump')).toBe('How to service a pump?')
    expect(shown('What is a blue pump')).toBe('What is a blue pump?')
    expect(shown('How many pumps are blue')).toBe('How many pumps are blue?')
    expect(shown('Which pumps are blue')).toBe('Which pumps are blue?')
    const list = [{ ...stored[0], question: 'How a blue pump works' }]
    expect(read(list).answerTo('How a blue pump works?')?.id).toBe('A:1')
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import data from './data/questionMatcher.generated.json'
import { fitsKind } from './engine/questionFrame'
import { decide, offers, QuestionMatcher, readingsOf } from './engine/questionMatcher'

/** Two stored questions, about pumps and about valves, and a table that knows one word of each. */
const b64 = (n: number[]) => btoa(String.fromCharCode(...n.map((x) => x & 255)))
const matcher = () =>
  new QuestionMatcher(
    {
      classes: ['pump', 'valve'],
      features: ['pump', 'valve'],
      bigram: 1.5,
      scale: 0.1,
      bias: [0, 0, 1],
      weightsB64: b64([100, 0, 0, 0, 100, 0]),
    },
    (t) => {
      const tokens = t.toLowerCase().match(/[a-z]+/g) ?? []
      return { tokens, asked: [], weightOf: (w) => (w.length > 3 ? 1 : 0), meaning: null }
    }
  )

describe('question matcher', () => {
  it('finds the stored question by the words people use for it, and says when none fits', () => {
    expect(matcher().read('pump noise').ranked[0].id).toBe('pump')
    const none = matcher().read('garden wall paint')
    expect(none.none).toBeGreaterThan(none.ranked[0].score)
    expect(offers(none).length).toBeLessThanOrEqual(2)
  })

  it('reads a story by the sentence that asks', () => {
    const q =
      'We moved house last week and painted every wall green and blue. Does the pump need care?'
    expect(readingsOf(q)).toEqual([q, 'Does the pump need care?'])
    expect(matcher().read(q).ranked[0].id).toBe('pump')
    expect(readingsOf('pump care')).toEqual(['pump care'])
  })

  it('answers when sure, names the closest question when less sure, and else does neither', () => {
    const q = 'Does a blue pump leak?'
    expect(decide(q, 'Can a pump leak?', 0.9, 0.02)).toBe('answer')
    expect(decide(q, 'Can a pump leak?', 0.4, 0.02)).toBe('closest')
    expect(decide(q, 'Can a pump leak?', 0.4, 0.3)).toBeNull()
    expect(decide(q, 'Can a pump leak?', 0.1, 0.01)).toBeNull()
    expect(decide('How do I fix a pump?', 'Can a pump leak?', 0.9, 0.02)).toBe('closest')
    expect(decide('Should we use a pump or a valve?', 'Can a pump leak?', 0.9, 0.02)).toBeNull()
  })

  it('does not take a how-to for a yes or a no', () => {
    expect(fitsKind('Is a pump safe?', 'How do I make a pump safe?')).toBe('near')
    expect(
      fitsKind(
        'What is the deadline, and what happens if we miss it?',
        'What happens when only one valve works?'
      )
    ).not.toBe('same')
  })

  it('knows only questions that the lessons still hold', async () => {
    const { readFileSync } = await import('node:fs')
    const text = JSON.parse(
      readFileSync('public/data/knowledge-text.json', 'utf8')
    ) as KnowledgeTextFile
    const held = new Set(
      Object.values(text.entries ?? {}).flatMap((e) => (e.answers ?? []).map((a) => a.id))
    )
    expect(data.classes.filter((id) => !held.has(id))).toEqual([])
    expect(atob(data.weightsB64).length).toBe(
      (data.features.length + 128) * (data.classes.length + 1)
    )
    expect(data.bias.length).toBe(data.classes.length + 1)
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { CITY_BUILDINGS } from './cityBuildings'
import { storiesInBuilding } from './cityProgress'
import { CITY_STORIES, WRITTEN_STORIES, type CityStory } from './cityStories'
import {
  questionForStory,
  STORY_QUESTIONS,
  storyTextHash,
  type StoryQuestion,
} from './cityStoryQuestions'

const byId = new Map(WRITTEN_STORIES.map((s) => [s.id, s]))
const entries = Object.entries(STORY_QUESTIONS)

/** What the page tells the visitor is true: the question, the right answer and the explanation. */
const claims = (q: StoryQuestion) => {
  const right = q.options.find((o) => o.id === q.correctId)?.label ?? ''
  return [q.prompt, right, q.explanation].join('\n')
}

/** Claims an AI story must never make: AI does not break the mathematics or forge a signature. */
const AI_OVERCLAIM = [
  /\b(break|breaks|broke|breaking|crack\w*|solve\w*|defeat\w*)\b[^.\n]*\b(math\w*|cryptograph\w*|encryption|cipher\w*|algorithm\w*|signatures?|(private|signing) keys?)\b/i,
  /\bforg(e|es|ed|ing)\b[^.\n]*\bsignatures?\b/i,
  /\b(recover\w*|works? out)\b[^.\n]*\bkeys?\b/i,
]

describe('City story questions', () => {
  it('cover every written story: none is told without one', () => {
    expect(Object.keys(STORY_QUESTIONS).sort()).toEqual(WRITTEN_STORIES.map((s) => s.id).sort())
    for (const s of CITY_STORIES) expect(questionForStory(s.id), s.id).toBeDefined()
  })

  it.each(entries)('%s: four different options, exactly one of them right', (id, q) => {
    expect(q.options.map((o) => o.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(new Set(q.options.map((o) => o.label)).size).toBe(4)
    expect(q.options.filter((o) => o.id === q.correctId)).toHaveLength(1)
    expect(q.prompt).toMatch(/\?$/)
    expect(q.explanation).toMatch(/\.$/)
    expect(questionForStory(id)?.id).toBe(id)
  })

  it.each(entries)('%s: says why each wrong option is wrong, without a stock phrase', (_, q) => {
    const wrong = q.options.filter((o) => o.id !== q.correctId)
    for (const o of wrong) expect(o.why, o.label).toMatch(/^[A-Z“].{20,}[.]$/)
    expect(new Set(wrong.map((o) => o.why)).size).toBe(3)
    expect(q.options.find((o) => o.id === q.correctId)?.why).toBeUndefined()
  })

  it.each(entries)('%s: is answered by the current text of its story', (id, q) => {
    const story = byId.get(id) as CityStory
    const parts = [story.cause ?? '', ...story.steps.map((s) => s.text)]
    expect(q.answerFrom.length).toBeGreaterThan(0)
    for (const sentence of q.answerFrom)
      expect(
        parts.some((p) => p.includes(sentence)),
        `${id}: "${sentence}" is no longer in the story`
      ).toBe(true)
    expect(
      storyTextHash(story),
      `${id}: the story changed; read its question against the new text, then update the hash`
    ).toBe(q.storyTextHash)
  })

  it('notice a change to any text of a story', () => {
    const story = CITY_STORIES[0]
    const before = storyTextHash(story)
    expect(storyTextHash({ ...story, title: `${story.title}.` })).not.toBe(before)
    expect(storyTextHash({ ...story, cause: `${story.cause} More.` })).not.toBe(before)
    const steps = story.steps.map((s, i) =>
      i === story.steps.length - 1 ? { ...s, text: `${s.text} More.` } : s
    )
    expect(storyTextHash({ ...story, steps })).not.toBe(before)
    const picture = story.steps.map((s) => ({ ...s, image: 'other.webp' }))
    expect(storyTextHash({ ...story, steps: picture })).toBe(before)
  })

  it('never say that AI breaks the mathematics or forges a signature', () => {
    for (const [id, q] of entries)
      if (byId.get(id)?.kind === 'ai')
        for (const claim of AI_OVERCLAIM) expect(claims(q), id).not.toMatch(claim)
    // The patterns do catch such a claim.
    for (const wrong of [
      'AI breaks the encryption',
      'AI cracks the mathematics',
      'AI forges a signature',
      'AI recovers the private key',
    ])
      expect(
        AI_OVERCLAIM.some((c) => c.test(wrong)),
        wrong
      ).toBe(true)
  })

  it('present a story from research or a forecast as such, never as a reported attack', () => {
    const research = CITY_STORIES.filter((s) => s.basis && questionForStory(s.id))
    expect(research.length).toBeGreaterThan(0)
    for (const s of research)
      expect(questionForStory(s.id)?.prompt, s.id).toMatch(/research-based|illustrative/)
  })

  it('ask different things in one building', () => {
    for (const b of CITY_BUILDINGS) {
      const prompts = storiesInBuilding(b).flatMap((s) => questionForStory(s.id)?.prompt ?? [])
      expect(new Set(prompts).size, b.id).toBe(prompts.length)
    }
  })

  it('spread the right answer over the four positions', () => {
    for (const position of ['a', 'b', 'c', 'd']) {
      const share = entries.filter(([, q]) => q.correctId === position).length / entries.length
      expect(share, position).toBeGreaterThan(0.15)
      expect(share, position).toBeLessThan(0.35)
    }
  })
})

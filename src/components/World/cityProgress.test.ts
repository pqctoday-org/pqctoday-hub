// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { CITY_BUILDINGS } from './cityBuildings'
import { CITY_STORIES } from './cityStories'
import { STORY_QUESTIONS } from './cityStoryQuestions'
import { cityProgress, storiesInBuilding } from './cityProgress'

const none = new Set<string>()

describe('City progress', () => {
  it('counts every story and every question in exactly one building', () => {
    const told = CITY_BUILDINGS.flatMap((b) => storiesInBuilding(b).map((s) => s.id))
    expect([...told].sort()).toEqual(CITY_STORIES.map((s) => s.id).sort())
    const questions = cityProgress(none, none).reduce((n, p) => n + p.questions, 0)
    // A question of a story that still waits for its pictures is not counted.
    expect(questions).toBe(CITY_STORIES.filter((s) => STORY_QUESTIONS[s.id]).length)
    expect(questions).toBe(CITY_STORIES.length)
  })

  it('starts at nothing visited and nothing answered', () => {
    const start = cityProgress(none, none)
    expect(start.map((p) => p.buildingId)).toEqual(CITY_BUILDINGS.map((b) => b.id))
    expect(start.every((p) => !p.visited && p.answered === 0)).toBe(true)
  })

  it('counts an answer in its own building only, apart from the visit', () => {
    const p = cityProgress(new Set(['v2x']), new Set(['bank']))
    expect(p.filter((x) => x.answered > 0)).toMatchObject([
      { buildingId: 'street-car', answered: 1, visited: false },
    ])
    expect(p.filter((x) => x.visited)).toMatchObject([{ buildingId: 'bank', answered: 0 }])
  })

  it('reaches the full count when every question is answered, and ignores unknown ids', () => {
    const all = new Set([...CITY_STORIES.map((s) => s.id), 'no-such-story'])
    const visited = new Set([...CITY_BUILDINGS.map((b) => b.id), 'no-such-building'])
    for (const p of cityProgress(all, visited)) {
      expect(p.answered, p.buildingId).toBe(p.questions)
      expect(p.questions, p.buildingId).toBeLessThanOrEqual(p.stories)
      expect(p.visited, p.buildingId).toBe(true)
    }
  })
})

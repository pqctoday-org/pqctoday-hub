// SPDX-License-Identifier: AGPL-3.0-only
// A story's source link opens the record itself, at the address its page reads.
import { describe, expect, it } from 'vitest'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { CITY_STORIES } from './cityStories'
import { publisherInWords, storyRecord } from './cityRecords'
import { sourcesOfStory } from './cityStorySources'

const AI_IDS = new Set(AI_DOCUMENTS.map((d) => d.referenceId))
const cited = [...new Set(CITY_STORIES.flatMap((s) => s.recordId ?? []))]

describe('the record a story is based on', () => {
  it('opens a document of the AI library, not only the list', () => {
    const docs = cited.filter((id) => AI_IDS.has(id))
    expect(docs.length).toBeGreaterThan(0)
    for (const id of docs)
      expect(storyRecord(id).href).toBe(`/ai?id=${encodeURIComponent(`AI:${id}`)}`)
  })

  it('opens every other record on the Threats page or in the Library', () => {
    for (const id of cited.filter((i) => !AI_IDS.has(i)))
      expect(storyRecord(id).href, id).toMatch(/^\/(threats\?open=|library\?ref=).+/)
  })
})

describe('the names in a source line', () => {
  const records = CITY_STORIES.flatMap((s) => [
    ...(s.recordId ? [s.recordId] : []),
    ...sourcesOfStory(s.id).sources.flatMap((x) => x.recordId ?? []),
  ]).map((id) => storyRecord(id))

  it('give a publisher, not a document number, a short form or half a bracket', () => {
    for (const publisher of records.flatMap((r) => r.publisher ?? [])) {
      const said = publisherInWords(publisher)
      expect(said, publisher).not.toMatch(/[()]|\bSP \d|^[a-z]+$|LLC/)
    }
    expect(publisherInWords('A. Author, B. Author (One University; Another University)')).toBe(
      'A. Author, B. Author'
    )
  })

  it('give a document its title, not a whole citation', () => {
    for (const r of records)
      if (r.document) expect(r.document.title.length, r.document.title).toBeLessThan(120)
    expect(storyRecord('CROSS-010').document?.title).toBe('How can RPKI be made quantum-safe?')
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
// A story's source link opens the record itself, at the address its page reads.
import { describe, expect, it } from 'vitest'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { CITY_STORIES } from './cityStories'
import { storyRecord } from './cityRecords'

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

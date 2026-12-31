// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { storyById } from '@/components/World/cityStories'
import { AI_DOCUMENTS } from './aiReferencesData'
import {
  AI_ATTACK_RECORDS,
  aiAttackProblems,
  aiAttacksForStory,
  loadAiAttackRecords,
  type AiAttackRecord,
} from './aiAttackRecords'
import { libraryData } from './libraryData'

/** A made-up record that exists in this test only. */
const fixture = (over: Partial<AiAttackRecord> = {}): AiAttackRecord => ({
  id: 'TEST-1',
  title: 'Test attack',
  industry: 'Finance & Banking',
  date: '2026-02',
  attackSummary: 'Summary.',
  impact: 'Impact.',
  sourceTitle: 'Source',
  sourceUrl: 'https://example.org/source',
  libraryRecordId: 'LIB-1',
  basis: 'research',
  severity: 'High',
  buildingIds: [],
  storyIds: [],
  ...over,
})

describe('AI attack records', () => {
  it('publishes only complete records that point at things the Hub has', () => {
    expect(aiAttackProblems(AI_ATTACK_RECORDS)).toEqual([])
    const library = new Set([
      ...libraryData.map((d) => d.referenceId),
      ...AI_DOCUMENTS.map((d) => d.referenceId),
    ])
    for (const r of AI_ATTACK_RECORDS) {
      expect(library.has(r.libraryRecordId), `${r.id}: ${r.libraryRecordId}`).toBe(true)
      for (const id of r.buildingIds)
        expect(
          CITY_BUILDINGS.some((b) => b.id === id),
          `${r.id}: ${id}`
        ).toBe(true)
      for (const id of r.storyIds) expect(storyById(id), `${r.id}: ${id}`).toBeDefined()
    }
  })

  it('names what is wrong with an incomplete record', () => {
    expect(aiAttackProblems([fixture()])).toEqual([])
    expect(aiAttackProblems([fixture(), fixture()])).toEqual(['TEST-1: used twice'])
    expect(
      aiAttackProblems([fixture({ impact: ' ', sourceUrl: 'http://x.test', date: '2026-13' })])
    ).toEqual([
      'TEST-1: no impact',
      'TEST-1: the source address is not https',
      'TEST-1: the date is not YYYY, YYYY-MM or YYYY-MM-DD',
    ])
  })

  it('lists the most urgent first, then the newest, and leaves its input alone', () => {
    const input = [
      fixture({ id: 'a', severity: 'Low' }),
      fixture({ id: 'b', severity: 'Critical', date: '2025' }),
      fixture({ id: 'c', severity: 'Critical', date: '2026-01-05' }),
    ]
    expect(loadAiAttackRecords(input).map((r) => r.id)).toEqual(['c', 'b', 'a'])
    expect(input.map((r) => r.id)).toEqual(['a', 'b', 'c'])
    expect(loadAiAttackRecords([])).toEqual([])
  })

  it('joins an AI story to its records by story id or by source, never another kind of story', () => {
    const records = [fixture({ id: 'x', storyIds: ['s1'] }), fixture({ id: 'y' })]
    const ids = (s: Parameters<typeof aiAttacksForStory>[0]) =>
      aiAttacksForStory(s, records).map((r) => r.id)
    expect(ids({ id: 's1', kind: 'ai' })).toEqual(['x'])
    expect(ids({ id: 's2', kind: 'ai', recordId: 'LIB-1' })).toEqual(['x', 'y'])
    expect(ids({ id: 's1', kind: 'quantum' })).toEqual([])
    expect(ids({ id: 's3', kind: 'ai' })).toEqual([])
  })
})

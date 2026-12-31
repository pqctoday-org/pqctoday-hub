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
  reportedCaseForStory,
  type AiAttackRecord,
} from './aiAttackRecords'
import { libraryData } from './libraryData'
import { findStandard } from './standardsRegistry'
import { knownThreatIndustries } from './threatsData'
import { canonicalThreatIndustry } from './threatRowRules'

/**
 * AI library records added on the data branch, not yet in this checkout. Each is checked as soon as
 * the newest data file holds it; remove an id from here once it does.
 */
const ARRIVE_WITH_DATA_BRANCH = new Set([
  'AI-0034',
  'AI-0035',
  'AI-0036',
  'AI-0037',
  'AI-0038',
  'AI-0039',
  'AI-0040',
  'AI-0041',
  'AI-0042',
  'AI-0043',
  'AI-0044',
  'AI-0045',
  'AI-0046',
  'AI-0047',
  'AI-0048',
  'AI-0049',
  'AI-0050',
  'AI-0051',
  'AI-0052',
  'AI-0053',
  'AI-0054',
  'AI-0056',
  'AI-0057',
  'AI-0058',
  'AI-0059',
  'AI-0060',
  'AI-0061',
  'AI-0062',
  'AI-0063',
  'AI-0064',
])
const SOURCE_IDS = new Set([
  ...libraryData.map((d) => d.referenceId),
  ...AI_DOCUMENTS.map((d) => d.referenceId),
])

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
  aiPart: 'method',
  basis: 'research',
  severity: 'High',
  buildingIds: [],
  storyIds: [],
  ...over,
})

describe('AI attack records', () => {
  it('publishes only complete records that point at things the Hub has', () => {
    expect(aiAttackProblems(AI_ATTACK_RECORDS)).toEqual([])
    for (const r of AI_ATTACK_RECORDS) {
      for (const id of r.buildingIds)
        expect(
          CITY_BUILDINGS.some((b) => b.id === id),
          `${r.id}: ${id}`
        ).toBe(true)
      for (const id of r.storyIds) expect(storyById(id), `${r.id}: ${id}`).toBeDefined()
    }
  })

  for (const { id, libraryRecordId: source } of AI_ATTACK_RECORDS)
    it(`${id} has its source ${source} in the Library or the AI library`, (ctx) => {
      if (!SOURCE_IDS.has(source) && ARRIVE_WITH_DATA_BRANCH.has(source))
        ctx.skip(`${source} is not in this checkout yet: it comes with the data branch`)
      expect(SOURCE_IDS.has(source)).toBe(true)
    })

  it('uses the sector names of the quantum side', () => {
    for (const r of AI_ATTACK_RECORDS) {
      expect(canonicalThreatIndustry(r.industry), r.id).toBe(r.industry)
      expect(knownThreatIndustries.has(r.industry), `${r.id}: ${r.industry}`).toBe(true)
    }
    const [old] = loadAiAttackRecords([fixture({ industry: 'Critical Infrastructure / Energy' })])
    expect(old.industry).toBe('Critical Infrastructure / OT')
  })

  it('has a page address for every source, on the list that holds the document', () => {
    const ai = new Set(AI_DOCUMENTS.map((d) => d.referenceId))
    for (const { id, libraryRecordId: source } of AI_ATTACK_RECORDS)
      if (SOURCE_IDS.has(source))
        expect(findStandard(source)?.deepLink, id).toBe(
          ai.has(source)
            ? `/ai?id=${encodeURIComponent(`AI:${source}`)}`
            : `/library?ref=${encodeURIComponent(source)}`
        )
  })

  it('says that AI was the target when the record says it was not the method', () => {
    const part = (id: string) => AI_ATTACK_RECORDS.find((r) => r.id === id)?.aiPart
    expect(part('AI-SEMI-001')).toBe('target')
    expect(part('AI-CLOU-002')).toBe('target')
    for (const r of AI_ATTACK_RECORDS)
      if (/not the method|does not say that the attacker used AI/.test(r.attackSummary))
        expect(r.aiPart, r.id).toBe('target')
    expect(aiAttackProblems([fixture({ aiPart: 'other' as never })])).toEqual([
      'TEST-1: unknown part of AI',
    ])
  })

  it('does not call an organization reporting on itself an official statement', () => {
    for (const id of ['AI-CRYP-001', 'AI-CLOU-002', 'AI-HEAL-001', 'AI-EDUC-002', 'AI-CRYP-002'])
      expect(AI_ATTACK_RECORDS.find((r) => r.id === id)?.sourceKind, id).toBe('own-platform')
  })

  it('claims no break of cryptography and keeps the kind of source out of the titles', () => {
    for (const r of AI_ATTACK_RECORDS) {
      const text = `${r.title} ${r.attackSummary} ${r.impact}`
      expect(text, r.id).not.toMatch(
        /\bAI (breaks|cracks|broke|cracked|forges|recovers)\b.*(crypt|cipher|key|math)/i
      )
      expect(r.title, r.id).not.toMatch(/vendor report/i)
    }
  })

  it('names the reported case a story is based on, and never a research demonstration', () => {
    expect(reportedCaseForStory(storyById('server-ai')!)?.id).toBe('AI-CROS-002')
    for (const id of ['drone_link_ai', 'v2x_ai', 'robot_fleet_ai', 'cab_fleet_control_ai'])
      expect(reportedCaseForStory(storyById(id)!), id).toBeUndefined()
    // A story marked as research or a forecast is never also shown as a reported case.
    for (const r of AI_ATTACK_RECORDS.filter((x) => x.basis === 'incident'))
      for (const id of r.storyIds) expect(storyById(id)?.basis, `${r.id}: ${id}`).toBeUndefined()
  })

  it('needs an incident to say who reports it', () => {
    expect(aiAttackProblems([fixture({ basis: 'incident' })])).toEqual([
      'TEST-1: an incident must say who reports it',
    ])
    expect(aiAttackProblems([fixture({ basis: 'incident', sourceKind: 'vendor' })])).toEqual([])
    expect(aiAttackProblems([fixture({ sourceKind: 'official' })])).toEqual([
      'TEST-1: research has no source kind',
    ])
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

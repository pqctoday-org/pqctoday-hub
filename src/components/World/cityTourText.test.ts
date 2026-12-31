// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { ALL_BUILDINGS } from './cityBuildings'
import { storyBuilding } from './cityStories'
import { isAttack } from './cityThreats'
import { THREAT_STORY, relatedStory, type TourStop } from './cityTour'
import { TOUR_SENTENCES, threatRecordHash, tourSentence } from './cityTourText'

const critical = threatsData.filter((t) => t.criticality === 'Critical' && isAttack(t))

describe('the tour’s sentences', () => {
  it('explain every Critical attack in one plain sentence', () => {
    expect(critical.filter((t) => !Object.hasOwn(TOUR_SENTENCES, t.threatId))).toEqual([])
    for (const t of critical) {
      const text = tourSentence(t)
      expect(text, t.threatId).toMatch(/^[A-Z][^]*\.$/)
      expect(text.length, t.threatId).toBeLessThanOrEqual(200)
      expect(text, t.threatId).not.toMatch(/CRQC|HNDL|PQC\b|eMRTD|ROA|DNSSEC/)
    }
  })

  it('are read again when their record changes: check the sentence, then update its hash', () => {
    for (const t of critical)
      expect(TOUR_SENTENCES[t.threatId].recordHash, t.threatId).toBe(threatRecordHash(t))
  })
})

describe('a stop whose attacks have no story', () => {
  const stop = (buildingId: string, threatId: string): TourStop => ({
    buildingId,
    threats: threatsData.filter((t) => t.threatId === threatId),
    underway: [],
  })

  it('offers another quantum story of the same place, of the same kind of attack if it can', () => {
    for (const [building, threat] of [
      ['cinema-broadcaster', 'MEDIA-002'],
      ['bank', 'FIN-002'],
      ['power-plant-substation', 'CRIT-002'],
    ]) {
      expect(THREAT_STORY[threat], threat).toBeUndefined()
      const story = relatedStory(stop(building, threat), ALL_BUILDINGS)
      expect(story?.kind, building).toBe('quantum')
      expect(storyBuilding(story!, ALL_BUILDINGS)).toBe(building)
    }
    expect(relatedStory(stop('bank', 'FIN-002'), ALL_BUILDINGS)?.quantumAttack).toBe('decryptLater')
  })

  it('offers whatever story the place has when it has no quantum one', () => {
    const story = relatedStory(stop('software-company', 'IT-011'), ALL_BUILDINGS)
    expect(THREAT_STORY['IT-011']).toBeUndefined()
    expect(story?.id).toBe('software_supplychain')
  })

  it('does not take an implementation attack for a “read later” one', () => {
    const at = (threatClass: 'hndl' | 'hnfl', recordType: ThreatData['recordType']): TourStop => ({
      buildingId: 'bank',
      threats: [{ ...threatsData[0], threatId: 'T', recordType, threatClass }],
      underway: [],
    })
    const story = (s: TourStop) => relatedStory(s, ALL_BUILDINGS)
    const first = story({ buildingId: 'bank', threats: [], underway: [] })
    expect(first).toBeDefined()
    // Its class plays no part: the stop offers the place's first quantum story either way.
    for (const c of ['hndl', 'hnfl'] as const)
      expect(story(at(c, 'implementation vulnerability'))?.id).toBe(first!.id)
    expect(story(at('hndl', 'threat scenario'))?.quantumAttack).toBe('decryptLater')
    expect(story(at('hnfl', 'threat scenario'))?.quantumAttack).toBe('forgeLater')
  })
})

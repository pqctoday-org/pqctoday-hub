// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS, type CityBuilding } from './cityBuildings'
import { CITY_STORIES } from './cityStories'
import { buildWorldSearchIndex, filterWorldSearch } from './worldSearch'

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const casesOf = (b: CityBuilding) =>
  b.useCaseIds.map((id) => useCases.get(id)).filter((u): u is NonNullable<typeof u> => !!u)

describe('worldSearch', () => {
  const index = buildWorldSearchIndex(ALL_BUILDINGS, casesOf)

  it('indexes every building, plus services, protocols, and algorithms', () => {
    expect(index.filter((e) => e.kind === 'building')).toHaveLength(ALL_BUILDINGS.length)
    expect(index.some((e) => e.kind === 'service')).toBe(true)
    expect(index.some((e) => e.kind === 'protocol')).toBe(true)
    expect(index.some((e) => e.kind === 'algorithm')).toBe(true)
  })

  it('finds buildings by name, algorithms like ML-KEM, and protocols like TLS', () => {
    const bank = filterWorldSearch(index, 'bank')
    expect(bank.some((e) => e.kind === 'building' && e.targetBuildingId === 'bank')).toBe(true)

    const mlkem = filterWorldSearch(index, 'ML-KEM')
    expect(mlkem.some((e) => e.kind === 'algorithm' && e.buildingIds.length > 0)).toBe(true)

    const tls = filterWorldSearch(index, 'TLS')
    expect(tls.some((e) => e.kind === 'protocol' && e.buildingIds.length > 0)).toBe(true)
  })

  it('supports multi-word non-contiguous queries via matchesAllWords', () => {
    const hits = filterWorldSearch(index, 'bank services')
    expect(hits.some((e) => e.kind === 'building' && e.targetBuildingId === 'bank')).toBe(true)
  })

  it.each([
    ['timestamp', 'backdated_timestamp'],
    ['time stamp', 'backdated_timestamp'],
    ['bitcoin', 'bitcoin'],
    ['ethereum', 'ethereum_account'],
    ['secure boot', 'secure_boot_ot'],
    ['DNS', 'dnssec'],
    ['deepfake', 'passport-ai'],
  ])('finds the story about “%s”, among the first ten results', (query, storyId) => {
    const hits = filterWorldSearch(index, query, 30).map((e) => e.targetStoryId)
    expect(hits.slice(0, 10)).toContain(storyId)
    // The phone lists the first five stories.
    const stories = index.filter((e) => e.kind === 'story')
    expect(filterWorldSearch(stories, query, 5).map((e) => e.targetStoryId)).toContain(storyId)
  })

  it('puts the stories about a word before those that only mention it', () => {
    const stories = filterWorldSearch(index, 'ransom').flatMap((e) => e.targetStoryId ?? [])
    expect(stories.indexOf('hospital-ai')).toBe(0)
    expect(stories).toContain('cab_fleet_control_ai')
  })

  it('finds every shown story by its title, with the building and service it opens in', () => {
    expect(index.filter((e) => e.kind === 'story')).toHaveLength(CITY_STORIES.length)
    const [hit] = filterWorldSearch(index, 'Cloned voices open')
    expect(hit).toMatchObject({
      kind: 'story',
      targetStoryId: 'bank-ai',
      targetBuildingId: 'bank',
      detail: 'Bank',
    })
    const cabs = index.find((e) => e.targetStoryId === 'cab_fleet_control')!
    expect(ALL_BUILDINGS.find((b) => b.id === cabs.targetBuildingId)!.useCaseIds).toContain(
      cabs.targetUseCaseId
    )
  })
})

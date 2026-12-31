// SPDX-License-Identifier: AGPL-3.0-only
// The City in AI mode: which buildings tell an AI-assisted attack story, and what each story rests
// on. Quantum counts say nothing about these attacks, so AI mode shows this instead.
import { CITY_ROOMS } from './cityRooms'
import { AI_ATTACK_RECORDS, aiAttacksForStory, type AiAttackRecord } from '@/data/aiAttackRecords'
import { ALL_BUILDINGS, type CityBuilding } from './cityBuildings'
import { storiesInBuilding } from './cityProgress'
import type { CityStory } from './cityStories'

/** What a story rests on, strongest first. */
export const AI_STORY_BASES = ['reported', 'research', 'forecast'] as const
export type AiStoryBasis = (typeof AI_STORY_BASES)[number]

export const AI_STORY_BASIS_LABEL: Record<AiStoryBasis, string> = {
  reported: 'Reported attacks',
  research: 'Research demonstration',
  forecast: 'Forecast',
}

const IN_WORDS: Record<AiStoryBasis, string> = {
  reported: 'from reported attacks',
  research: 'from research',
  forecast: 'from a forecast',
}

/**
 * A published AI attack record that the story retells decides it. Without one the story's own
 * `basis` does: it is set on every story whose source is research or a forecast, and left out where
 * the source reports attacks that happened.
 */
export function aiStoryBasis(
  story: CityStory,
  records: readonly AiAttackRecord[] = AI_ATTACK_RECORDS
): AiStoryBasis | undefined {
  if (story.kind !== 'ai') return undefined
  const linked = aiAttacksForStory(story, records)
  if (linked.some((r) => r.basis === 'incident')) return 'reported'
  return story.basis ?? (linked.length > 0 ? 'research' : 'reported')
}

export function aiStoriesOf(building: CityBuilding): CityStory[] {
  return storiesInBuilding(building).filter((s) => s.kind === 'ai')
}

function basisCounts(building: CityBuilding): [AiStoryBasis, number][] {
  const found = aiStoriesOf(building).map((s) => aiStoryBasis(s))
  return AI_STORY_BASES.map((basis): [AiStoryBasis, number] => [
    basis,
    found.filter((b) => b === basis).length,
  ]).filter(([, n]) => n > 0)
}

/** The strongest thing a building's AI stories rest on; undefined when it has no AI story. */
export function aiBasisOf(building: CityBuilding): AiStoryBasis | undefined {
  return basisCounts(building)[0]?.[0]
}

/** Every building with an AI story, with the strongest thing its stories rest on. */
export function aiStoryBuildingIds(
  buildings: readonly CityBuilding[] = ALL_BUILDINGS
): ReadonlyMap<string, AiStoryBasis> {
  const out = new Map<string, AiStoryBasis>()
  for (const b of buildings) {
    const basis = aiBasisOf(b)
    if (basis) out.set(b.id, basis)
  }
  return out
}

/** "1 AI story, from reported attacks", or that there is none yet. */
export function aiStoriesInWords(building: CityBuilding): string {
  const counts = basisCounts(building)
  const total = counts.reduce((n, [, c]) => n + c, 0)
  if (total === 0)
    // Its rooms may still picture an AI-assisted attack: one scene, with no source record.
    return building.rooms.some((r) => CITY_ROOMS[r]?.ai)
      ? 'No AI story yet, only an example scene'
      : 'No AI story yet'
  const label = `${total} AI ${total === 1 ? 'story' : 'stories'}`
  if (counts.length === 1) return `${label}, ${IN_WORDS[counts[0][0]]}`
  return `${label}: ${counts.map(([basis, n]) => `${n} ${IN_WORDS[basis]}`).join(', ')}`
}

// SPDX-License-Identifier: AGPL-3.0-only
// The way between a Threats record and the City, in both directions. A story belongs to a record
// when the story names it as its source, or when the City already tells that story for it.
// The Threats page loads this file only when a record is open: it brings the stories with it.
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import type { ThreatData } from '@/data/threatsData'
import { CITY_BUILDINGS } from './cityBuildings'
import { CITY_STORIES, storyBuilding, type CityStory } from './cityStories'
import { THREAT_STORY } from './cityTour'
import { worldStoryHref, worldThreatHref } from './worldHref'
import { buildingForThreat } from './worldLinks'

/** The City stories that retell a Threats record. */
export function storiesForThreat(threatId: string): CityStory[] {
  const told = new Map(Object.entries(THREAT_STORY)).get(threatId)
  return CITY_STORIES.filter((s) => s.recordId === threatId || s.id === told)
}

/** The ids of the Threats records a story retells, its own source record first. */
export function threatIdsForStory(story: CityStory, published: ReadonlySet<string>): string[] {
  const ids = [
    ...(story.recordId ? [story.recordId] : []),
    ...Object.entries(THREAT_STORY)
      .filter(([, storyId]) => storyId === story.id)
      .map(([threatId]) => threatId),
  ]
  return [...new Set(ids)].filter((id) => published.has(id))
}

export interface ThreatWorldTargets {
  stories: { id: string; title: string; href: string }[]
  /** The City building that lists the record, when one does. */
  building?: { name: string; href: string }
}

export function worldTargetsForThreat(threat: ThreatData): ThreatWorldTargets {
  const id = buildingForThreat(threat, loadIndustryLandscape().useCases)
  const building = CITY_BUILDINGS.find((b) => b.id === id)
  return {
    stories: storiesForThreat(threat.threatId).map((s) => ({
      id: s.id,
      title: s.title,
      href: worldStoryHref(s, storyBuilding(s, CITY_BUILDINGS)),
    })),
    building: building && { name: building.name, href: worldThreatHref(threat.threatId) },
  }
}

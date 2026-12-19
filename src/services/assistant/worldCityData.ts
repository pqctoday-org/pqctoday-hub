// SPDX-License-Identifier: AGPL-3.0-only
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { CITY_ROOMS } from '@/components/World/cityRooms'
import { CITY_STORIES, STORY_KIND_LABEL } from '@/components/World/cityStories'
import { vendors } from '@/data/vendorData'
import { evidenceState, worldLayers, worldRoutes, worldSites } from '@/data/worldSourcesData'
import type { WorldCityData } from './engine/worldCityReader'

/**
 * The PQC City and World Globe records the Assistant answers from, as plain data. This file is a chunk of its own: the
 * page loads it (`adapter.ts`) only when a question can be about the City or the Globe, and hands the result to the
 * Assistant, so the Assistant's worker does not carry these records.
 */
export function buildWorldCityData(): WorldCityData {
  const evidence: Record<string, string> = {}
  for (const s of worldSites) evidence[s.siteId] = evidenceState(s.siteId)
  for (const r of worldRoutes) evidence[r.routeId] = evidenceState(r.routeId)
  return {
    buildings: CITY_BUILDINGS,
    rooms: CITY_ROOMS,
    stories: CITY_STORIES,
    storyKindLabel: STORY_KIND_LABEL,
    layers: worldLayers,
    routes: worldRoutes,
    sites: worldSites,
    vendorNames: vendors.map((v): [string, string] => [
      v.vendorId,
      v.vendorDisplayName || v.vendorName,
    ]),
    evidence,
  }
}

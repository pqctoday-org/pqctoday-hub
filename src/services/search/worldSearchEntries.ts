// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Search entries for the World's City: every building and every picture story.
 *
 * Like the page and tool entries, these come from the site's own registries when the index is built
 * in the browser, and are never written to rag-corpus.json: a renamed story cannot drift out of
 * search. The City's data is imported on demand, so it stays out of the page's first download.
 */
import type { RAGChunk } from '@/types/ChatTypes'

export const WORLD_SOURCE = 'world'

export async function worldSearchEntries(): Promise<RAGChunk[]> {
  const [{ ALL_BUILDINGS }, { CITY_STORIES, STORY_KIND_LABEL, storyBuilding }, { worldStoryHref }] =
    await Promise.all([
      import('@/components/World/cityBuildings'),
      import('@/components/World/cityStories'),
      import('@/components/World/worldHref'),
    ])
  const nameOf = new Map(ALL_BUILDINGS.map((b) => [b.id, b.name]))
  const buildings: RAGChunk[] = ALL_BUILDINGS.map((b) => ({
    id: `${WORLD_SOURCE}:building:${b.id}`,
    source: WORLD_SOURCE,
    title: b.name,
    content: `A place in the World's City — ${b.name}`,
    category: 'City place',
    deepLink: `/world?level=city&building=${encodeURIComponent(b.id)}`,
    metadata: { buildingId: b.id },
  }))
  const stories: RAGChunk[] = CITY_STORIES.map((s) => {
    const home = storyBuilding(s, ALL_BUILDINGS)
    return {
      id: `${WORLD_SOURCE}:story:${s.id}`,
      source: WORLD_SOURCE,
      title: s.title,
      content: [
        `Picture story in the World's City${home ? `, ${nameOf.get(home)}` : ''}`,
        STORY_KIND_LABEL[s.kind],
        s.cause,
      ]
        .filter(Boolean)
        .join(' — '),
      category: 'City story',
      deepLink: worldStoryHref(s, home),
      metadata: { storyId: s.id, ...(home ? { buildingId: home } : {}) },
    }
  })
  return [...buildings, ...stories]
}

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

let warnedWorldMissing = false

/**
 * The City's entries for a search index built in the browser, or none when they cannot be loaded
 * (a tab left open while a new version of the site went live): the rest of the site stays
 * searchable. Says so once in the console.
 */
export async function worldSearchEntriesOrNone(): Promise<RAGChunk[]> {
  try {
    return await worldSearchEntries()
  } catch (err) {
    if (!warnedWorldMissing) {
      warnedWorldMissing = true
      console.warn('[Search] World places and stories could not be loaded into search:', err)
    }
    return []
  }
}

/**
 * The same entries with the text a meaning-based search needs: a story's steps, and what a building
 * covers. For whoever builds the search corpus; the site itself uses `worldSearchEntries()`.
 */
export async function worldCorpusEntries(): Promise<RAGChunk[]> {
  const [entries, { ALL_BUILDINGS }, { CITY_STORIES, storyBuilding }, { loadIndustryLandscape }] =
    await Promise.all([
      worldSearchEntries(),
      import('@/components/World/cityBuildings'),
      import('@/components/World/cityStories'),
      import('@/data/industryLandscapeData'),
    ])
  const useCaseName = new Map(
    loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u.useCaseLabel])
  )
  const storyById = new Map(CITY_STORIES.map((s) => [s.id, s]))
  const buildingById = new Map(ALL_BUILDINGS.map((b) => [b.id, b]))
  return entries.map((entry) => {
    const story = storyById.get(entry.metadata.storyId ?? '')
    if (story)
      return {
        ...entry,
        content: [entry.content, ...story.steps.map((s) => `${s.title}: ${s.text}`)].join('\n'),
      }
    const building = buildingById.get(entry.metadata.buildingId ?? '')
    if (!building) return entry
    const uses = building.useCaseIds.flatMap((id) => useCaseName.get(id) ?? [])
    const stories = CITY_STORIES.filter((s) => storyBuilding(s, ALL_BUILDINGS) === building.id)
    return {
      ...entry,
      content: [
        entry.content,
        uses.length > 0 && `Use cases: ${uses.join('; ')}`,
        stories.length > 0 && `Picture stories: ${stories.map((s) => s.title).join('; ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
    }
  })
}

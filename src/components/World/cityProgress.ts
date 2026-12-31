// SPDX-License-Identifier: AGPL-3.0-only
// How far a visitor has got in the City, per building: visited or not, and how many of its check
// questions are answered. Counts only; where the answers are kept is up to the caller.
import { CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { storiesForBuilding, storiesForUseCase, type CityStory } from './cityStories'
import { questionForStory } from './cityStoryQuestions'

export interface BuildingProgress {
  buildingId: string
  visited: boolean
  /** Stories told in the building, with or without a question. */
  stories: number
  /** Stories that have a check question: the most that can be answered. */
  questions: number
  answered: number
}

/** Every story a building tells: its own, then those of its use cases. */
export function storiesInBuilding(building: CityBuilding): CityStory[] {
  return [...storiesForBuilding(building.id), ...building.useCaseIds.flatMap(storiesForUseCase)]
}

/** One entry per building, in the City's order. Ids that match no question or building are ignored. */
export function cityProgress(
  answeredStoryIds: ReadonlySet<string>,
  visitedBuildingIds: ReadonlySet<string>,
  buildings: readonly CityBuilding[] = CITY_BUILDINGS
): BuildingProgress[] {
  return buildings.map((b) => {
    const stories = storiesInBuilding(b)
    const withQuestion = stories.filter((s) => questionForStory(s.id))
    return {
      buildingId: b.id,
      visited: visitedBuildingIds.has(b.id),
      stories: stories.length,
      questions: withQuestion.length,
      answered: withQuestion.filter((s) => answeredStoryIds.has(s.id)).length,
    }
  })
}

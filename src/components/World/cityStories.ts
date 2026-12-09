// SPDX-License-Identifier: AGPL-3.0-only
// Picture stories: a person's view of one service when it works, when its protection breaks, and
// what happens next. They are illustrations, labelled as such; the records behind a building are
// its use cases and the Threats page.
import type { BreakMode } from './CityView'
import { CITY_STORIES } from './cityStories.data'

export type StoryKind = 'quantum' | 'crypto' | 'ai' | 'other'
export type StoryPhase = 'normal' | 'breach' | 'impact'

export interface CityStoryStep {
  phase: StoryPhase
  title: string
  text: string
  /** File in /images/world/stories/. */
  image: string
}

export interface CityStory {
  id: string
  title: string
  kind: StoryKind
  steps: CityStoryStep[]
  /** The use case the story shows, or the building when it shows a whole service. */
  useCaseId?: string
  buildingId?: string
}

export const STORY_IMAGE_DIR = '/images/world/stories/'

export const STORY_KIND_LABEL: Record<StoryKind, string> = {
  quantum: 'Quantum break',
  crypto: 'Cryptography fails',
  ai: 'AI-assisted attack',
  other: 'Not a cryptography break',
}

export const STORY_KIND_HINT: Record<StoryKind, string> = {
  quantum: 'A future quantum computer breaks the public-key protection.',
  crypto: 'A signature or identity check fails.',
  ai: 'An AI-assisted attacker gets past the checks.',
  other: 'The cryptography holds; something around it fails.',
}

export { CITY_STORIES }

const byUseCase = new Map(
  CITY_STORIES.filter((s) => s.useCaseId).map((s) => [s.useCaseId as string, s])
)

export function storyForUseCase(id: string): CityStory | undefined {
  return byUseCase.get(id)
}

export function storiesForBuilding(buildingId: string): CityStory[] {
  return CITY_STORIES.filter((s) => s.buildingId === buildingId)
}

/** The step a story opens on: the first break in quantum mode for a quantum or crypto story,
 *  the first break in AI mode for an AI story, otherwise the beginning. */
export function openingStep(story: CityStory, mode: BreakMode): number {
  const breaks =
    (mode === 'quantum' && (story.kind === 'quantum' || story.kind === 'crypto')) ||
    (mode === 'ai' && story.kind === 'ai')
  if (!breaks) return 0
  const i = story.steps.findIndex((s) => s.phase === 'breach')
  return i < 0 ? 0 : i
}

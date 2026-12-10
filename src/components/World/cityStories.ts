// SPDX-License-Identifier: AGPL-3.0-only
// Picture stories: a person's view of one service when it works, when its protection breaks, and
// what happens next. They are illustrations, labelled as such; the records behind a building are
// its use cases and the Threats page.
import type { BreakMode } from './CityView'
import type { AttackerGain } from './cityRooms'
import { CITY_STORIES as RAW_STORIES } from './cityStories.data'
import { EXTRA_STORIES, STORY_ATTACKER_PICTURES, STORY_NOTES } from './cityStoryNotes'

export type StoryKind = 'quantum' | 'crypto' | 'ai' | 'other'
export type StoryPhase = 'normal' | 'breach' | 'attacker' | 'impact'

export interface CityStoryStep {
  phase: StoryPhase
  title: string
  text: string
  /** File in /images/world/stories/. The attacker's step has none until its picture is drawn. */
  image?: string
}

export interface CityStory {
  id: string
  title: string
  kind: StoryKind
  steps: CityStoryStep[]
  /** The use case the story shows, or the building when it shows a whole service. */
  useCaseId?: string
  buildingId?: string
  /** How the protection fails, in one sentence that names the cause. */
  cause?: string
  /** Who benefits, and what they gain. */
  gain?: AttackerGain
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

/** The drawn stories with their hand-written notes: corrected wording, the cause of the break, who
 *  gains, and a step told from the attacker's side, placed just before the consequence. */
export const CITY_STORIES: CityStory[] = [...RAW_STORIES, ...EXTRA_STORIES].map((raw) => {
  const note = STORY_NOTES[raw.id]
  if (!note) return raw
  const steps = raw.steps
    .map((s, i) => ({ ...s, ...note.steps?.[i] }))
    .filter((_, i) => !note.drop?.includes(i))
  if (note.attackerTitle && note.attackerText) {
    const at = steps.findIndex((s) => s.phase === 'impact')
    steps.splice(at < 0 ? steps.length : at, 0, {
      phase: 'attacker',
      title: note.attackerTitle,
      text: note.attackerText,
      image: STORY_ATTACKER_PICTURES.has(raw.id) ? `${raw.id}-attacker.webp` : undefined,
    })
  }
  return {
    ...raw,
    kind: note.kind ?? raw.kind,
    title: note.title ?? raw.title,
    steps,
    cause: note.cause,
    gain: note.actor && note.gain ? { actor: note.actor, gain: note.gain } : undefined,
  }
})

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

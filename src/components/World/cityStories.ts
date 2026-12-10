// SPDX-License-Identifier: AGPL-3.0-only
// Picture stories: a person's view of one service when it works, when its protection breaks, and
// what happens next. They are illustrations, labelled as such; the records behind a building are
// its use cases and the Threats page.
import type { BreakMode } from './CityView'
import type { AttackerGain } from './cityRooms'
import { CITY_STORIES as RAW_STORIES } from './cityStories.data'
import { EXTRA_STORIES, STORY_ATTACKER_PICTURES, STORY_NOTES } from './cityStoryNotes'
import { BREAK_TEXT, STEP_TEXT_FIXES } from './cityBreakText'

export type StoryKind = 'quantum' | 'ai' | 'other'
/** Which of the two quantum attacks a story shows: read recorded traffic later, or fake a signature later. */
export type QuantumAttack = 'decryptLater' | 'forgeLater'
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
  /** For a quantum story: whether the recovered key decrypts recorded data or signs forgeries. */
  quantumAttack?: QuantumAttack
}

export const STORY_IMAGE_DIR = '/images/world/stories/'

export const STORY_KIND_LABEL: Record<StoryKind, string> = {
  quantum: 'Quantum break',
  ai: 'AI-assisted attack',
  other: 'Not a cryptography break',
}

export const STORY_KIND_HINT: Record<StoryKind, string> = {
  quantum: 'A future quantum computer recovers a private key from its public key.',
  ai: 'An AI-assisted attacker gets past the checks.',
  other: 'The cryptography holds; something around it fails.',
}

/** The drawn stories with their hand-written notes: corrected wording, the cause of the break, who
 *  gains, and a step told from the attacker's side, placed just before the consequence. */
/** The break step told from the story's own cause (cityBreakText.ts), in place of the generated sentence. */
function withBreakText(story: CityStory): CityStory {
  const text = BREAK_TEXT[story.id]
  const fixes = STEP_TEXT_FIXES[story.id] ?? {}
  const first = story.steps.findIndex((s) => s.phase === 'breach')
  return {
    ...story,
    steps: story.steps.map((s, i) =>
      text && i === first ? { ...s, text } : fixes[s.text] ? { ...s, text: fixes[s.text] } : s
    ),
  }
}

export const CITY_STORIES: CityStory[] = [...RAW_STORIES, ...EXTRA_STORIES]
  .map((raw) => {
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
    const kind = note.kind ?? raw.kind
    return {
      ...raw,
      kind,
      quantumAttack: kind === 'quantum' && note.cause ? quantumAttackOf(note.cause) : undefined,
      title: note.title ?? raw.title,
      steps,
      cause: note.cause,
      gain: note.actor && note.gain ? { actor: note.actor, gain: note.gain } : undefined,
    }
  })
  .map(withBreakText)

/** Read from the cause: a recovered key that decrypts or unwraps is "read later"; one that signs is "forge later". */
export function quantumAttackOf(cause: string): QuantumAttack {
  return /\b(decrypt|unwrap)/i.test(cause) ? 'decryptLater' : 'forgeLater'
}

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
    (mode === 'quantum' && story.kind === 'quantum') || (mode === 'ai' && story.kind === 'ai')
  if (!breaks) return 0
  const i = story.steps.findIndex((s) => s.phase === 'breach')
  return i < 0 ? 0 : i
}

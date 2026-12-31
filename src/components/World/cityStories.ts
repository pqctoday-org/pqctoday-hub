// SPDX-License-Identifier: AGPL-3.0-only
// Picture stories: a person's view of one service when it works, when its protection breaks, and
// what happens next. They are illustrations, labelled as such; the records behind a building are
// its use cases and the Threats page.
import type { BreakMode } from './CityView'
import type { CityBuilding } from './cityBuildings'
import type { AttackerGain } from './cityRooms'
import type { PersonaId } from '@/data/learningPersonas'
import { CITY_STORIES as RAW_STORIES } from './cityStories.data'

export type StoryKind = 'quantum' | 'ai' | 'other'
/** Which of the two quantum attacks a story shows: read recorded traffic later, or fake a signature later. */
export type QuantumAttack = 'decryptLater' | 'forgeLater'
export type StoryPhase = 'normal' | 'breach' | 'attacker' | 'impact' | 'fix'

export interface CityStoryStep {
  phase: StoryPhase
  title: string
  text: string
  /** File in /images/world/stories/. Absent until the step's picture is drawn. */
  image?: string
  /** What the picture shows beyond the step's words, for readers who cannot see it. Added after the words. */
  imageAlt?: string
  /** The fix step only: the PQC Today role that works on it, and the lesson that teaches it. */
  role?: PersonaId
  lesson?: string
}

export type StoryBasis = 'research' | 'forecast'

/** A document a story cites itself, named as a reader would look for it, and a second one if there is. */
export interface CitedSource {
  title: string
  publisher: string
  url: string
  alsoTitle?: string
  alsoPublisher?: string
  alsoUrl?: string
  savedOn: string
}

export interface CityStory {
  id: string
  title: string
  kind: StoryKind
  /** Shown in research, or drawn from a forecast: not taken from a reported attack. */
  basis?: StoryBasis
  steps: CityStoryStep[]
  /** The use case the story shows, or the building when it shows a whole service. */
  useCaseId?: string
  buildingId?: string
  /** How the protection fails, in one sentence that names the cause. */
  cause?: string
  /** Who benefits, and what they gain. */
  gain?: AttackerGain
  /** The Threats or Library record the story retells. Missing only while its source waits for a row. */
  recordId?: string
  /** For the few stories whose source gets no record: where it is and when its copy was saved. */
  citedSource?: CitedSource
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
  ai: 'An attacker uses AI to get past the checks, or fools the AI inside a machine.',
  other: 'No cryptography is broken; something around it fails.',
}

/** The label of a story that has a `basis`, beside its kind. */
export const STORY_BASIS_LABEL: Record<StoryBasis, string> = {
  research: 'Research demonstration',
  forecast: 'Forecast',
}

/** Shown under the title in place of the kind's hint. */
export const STORY_BASIS_HINT: Record<StoryBasis, string> = {
  research:
    'An illustrative scenario based on security research, not on a reported malicious attack.',
  forecast:
    'An illustrative scenario based on a threat assessment, not on a reported malicious attack.',
}

/** Held back until the source it retells is saved and checked. */
const AWAITING_A_RECORD: readonly string[] = ['charging']

/**
 * Stories kept in the data but never shown: one still waits for its source, the others for a picture
 * on one of their steps. A story appears everywhere, the tour included, once its last picture is named.
 */
export const HELD_STORIES: ReadonlySet<string> = new Set([
  ...AWAITING_A_RECORD,
  ...RAW_STORIES.filter((s) => s.steps.some((step) => !step.image)).map((s) => s.id),
])

/** Every story that is written and has its source, shown or still waiting for pictures. */
export const WRITTEN_STORIES: readonly CityStory[] = RAW_STORIES.filter(
  (s) => !AWAITING_A_RECORD.includes(s.id)
)

export const CITY_STORIES: CityStory[] = RAW_STORIES.filter((s) => !HELD_STORIES.has(s.id)).map(
  (s) => ({
    ...s,
    quantumAttack: s.kind === 'quantum' && s.cause ? quantumAttackOf(s.cause) : undefined,
  })
)

/** Read from the cause: a recovered key that decrypts or unwraps is "read later"; one that signs is "forge later". */
export function quantumAttackOf(cause: string): QuantumAttack {
  return /\b(decrypt|unwrap)/i.test(cause) ? 'decryptLater' : 'forgeLater'
}

/** A use case's stories: at most one of each kind, in the order told. */
export function storiesForUseCase(id: string): CityStory[] {
  return CITY_STORIES.filter((s) => s.useCaseId === id)
}

export function storiesForBuilding(buildingId: string): CityStory[] {
  return CITY_STORIES.filter((s) => s.buildingId === buildingId)
}

export function storyById(id: string): CityStory | undefined {
  return CITY_STORIES.find((s) => s.id === id)
}

/** The building a story happens in: its own, or the one holding its use case. */
export function storyBuilding(
  s: CityStory,
  buildings: readonly CityBuilding[]
): string | undefined {
  if (s.buildingId) return s.buildingId
  return buildings.find((b) => s.useCaseId && b.useCaseIds.includes(s.useCaseId))?.id
}

/** The step a story opens on: always its beginning, when things still work. A story's own link carries
 *  its mode, so opening on the break in that mode skipped the first step for everyone who followed it. */
export const openingStep: (story: CityStory, mode: BreakMode) => number = () => 0

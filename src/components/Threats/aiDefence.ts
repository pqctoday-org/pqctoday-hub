// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What protects against an AI case, from what the site already holds and nothing else: the record's
 * own defense, then the "What protects it" step of the City story that retells the case. A case with
 * neither says so, and offers the lessons.
 */
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { storyById } from '@/components/World/cityStories'
import {
  aiHadPart,
  type AiAttackDefence,
  type AiAttackRecord,
  type AiDefenceKind,
} from '@/data/aiAttackRecords'
import { findCollectionReference } from '@/data/referenceCollections'
import { sectorLesson } from './threatLandscape'

export interface AiDefence {
  text: string
  storyTitle: string
}

/** The defense the case's own story states, or null. */
export function aiDefence(record: Pick<AiAttackRecord, 'storyIds'>): AiDefence | null {
  for (const id of record.storyIds) {
    const story = storyById(id)
    const fix = story?.steps.find((s) => s.phase === 'fix')
    if (story && fix) return { text: fix.text, storyTitle: story.title }
  }
  return null
}

/** How each kind is announced. Only "Done" and "Caught" speak of the case itself. */
export const AI_DEFENCE_LABEL: Record<AiDefenceKind, { word: string; heading: string }> = {
  advice: { word: 'Advice', heading: 'What the source recommends' },
  done: { word: 'Done', heading: 'What was done in this case' },
  caught: { word: 'Caught', heading: 'How this case was noticed' },
}
export const AI_ADVICE_NOTE = 'This is advice. It does not say that anyone did this in this case.'

/** The source was read and gives no defense. True also of a theft, a fraud or a conviction. */
export const AI_NO_DEFENCE_IN_SOURCE = 'The source does not say how to prevent an attack like this.'
/** The source gives advice against attacks of this kind: saying that it gives none would be wrong. */
export const AI_GENERAL_ADVICE_BELOW =
  'The source gives general advice against attacks of this kind: see below.'
/** Nobody has written the defense down yet: says nothing about the source. */
export const AI_DEFENCE_NOT_WRITTEN = 'This record does not name a defense yet.'

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** All the record can tell, in reading order; the story is left out when it only repeats the record. */
export function aiDefences(record: Pick<AiAttackRecord, 'storyIds' | 'defence'>): {
  own: AiAttackDefence | null
  story: AiDefence | null
  /** What to say when there is neither. */
  none: string | null
} {
  const own = record.defence ?? null
  const story = aiDefence(record)
  const repeats =
    own !== null &&
    story !== null &&
    (plain(own.text).includes(plain(story.text)) || plain(story.text).includes(plain(own.text)))
  const missing = record.defence === null ? AI_NO_DEFENCE_IN_SOURCE : AI_DEFENCE_NOT_WRITTEN
  return { own, story: repeats ? null : story, none: own || story ? null : missing }
}

export interface AiLesson {
  slug: string
  title: string
  href: string
  why: string
}

/** The lessons on how AI is used in attacks, and on how AI systems are protected. */
const METHOD_LESSON = { slug: 'ai-crypto-attacks', section: 'defences' }
const TARGET_LESSON = { slug: 'ai-security-pqc' }

/** The lessons for a case, closest first: the story's, the source's, the general one, the sector's. */
export function aiLessons(
  record: Pick<AiAttackRecord, 'aiPart' | 'industry' | 'libraryRecordId' | 'storyIds'>
): AiLesson[] {
  const out = new Map<string, AiLesson>()
  const add = (slug: string | undefined, why: string, href?: string) => {
    // eslint-disable-next-line security/detect-object-injection -- catalog lookup by id
    const mod = slug ? MODULE_CATALOG[slug] : undefined
    if (slug && mod && !out.has(slug))
      out.set(slug, { slug, title: mod.title, href: href ?? `/learn/${slug}`, why })
  }
  for (const id of record.storyIds)
    add(storyById(id)?.steps.find((s) => s.phase === 'fix')?.lesson, 'teaches this defense')
  for (const id of findCollectionReference(record.libraryRecordId)?.moduleIds ?? [])
    add(id, 'uses this source')
  if (aiHadPart(record, 'method'))
    add(
      METHOD_LESSON.slug,
      'AI used by attackers, and the defenses',
      `/learn/${METHOD_LESSON.slug}?section=${METHOD_LESSON.section}`
    )
  if (aiHadPart(record, 'target')) add(TARGET_LESSON.slug, 'protecting AI systems')
  const sector = sectorLesson(record.industry)
  add(sector?.slug, 'cryptography in this sector', sector?.href)
  return [...out.values()]
}

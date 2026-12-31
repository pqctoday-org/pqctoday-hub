// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What protects against an AI case, from what the site already holds and nothing else: the "What
 * protects it" step of the City story that retells the case. A case with no such story says that no
 * defense is recorded for it, and offers the lessons instead.
 */
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { storyById } from '@/components/World/cityStories'
import { aiHadPart, type AiAttackRecord } from '@/data/aiAttackRecords'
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

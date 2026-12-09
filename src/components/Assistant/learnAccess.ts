// SPDX-License-Identifier: AGPL-3.0-only
import { QUIZ_CATEGORIES } from '@/components/PKILearning/modules/Quiz/types'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'
import type { AssistantRow } from '@/services/assistant/contract'
import { prepareAnswer, type RenderableAnswer } from './answerRules'
import { buildResourceTabs } from './resourceTabs'

export type ResourceMode =
  'static-reading' | 'interactive-workshop' | 'hands-on-tool' | 'quiz' | 'reference' | 'data'

export interface LearnAccessLink {
  slot: 'read' | 'practice' | 'quiz'
  badge: string
  title: string
  link: string
  tag: string
  row: AssistantRow
  /** True when the learner has already completed the underlying Learn module. */
  completed?: boolean
  /** True when the learner has already marked the module's exercises as practiced. */
  practiced?: boolean
}

export interface LearnAccessOptions {
  completedModules?: Record<string, boolean>
  practicedExercises?: Record<string, number>
}

/** Extracts the Learn module slug from a `/learn/<slug>` URL (excluding `/learn/quiz`). */
export function extractLearnModuleSlug(link: string | undefined): string | null {
  if (!link) return null
  const match = /^\/learn\/([^/?#]+)/.exec(link)
  if (!match) return null
  const slug = match[1]
  if (!slug || slug === 'quiz') return null
  return slug
}

/** True when an Assistant row points at a Learn module's Exercises tab. */
export function isExercisesRow(row: Pick<AssistantRow, 'tag' | 'link'>): boolean {
  const tag = row.tag ?? ''
  const link = row.link ?? ''
  return tag.includes('/e:') || link.includes('tab=exercises')
}

/**
 * Classifies an Assistant resource row into a clear visitor-facing interaction mode so learners
 * can immediately tell static reading apart from interactive workshops, hands-on tools, and quizzes.
 */
export function resourceModeOf(
  row: Pick<AssistantRow, 'tag' | 'link' | 'kind' | 'group'>
): ResourceMode {
  const tag = row.tag ?? ''
  const link = row.link ?? ''
  if (tag.startsWith('QC:') || link.startsWith('/learn/quiz')) return 'quiz'
  if (
    tag.includes('/w:') ||
    tag.includes('/e:') ||
    link.includes('tab=workshop') ||
    link.includes('tab=exercises')
  ) {
    return 'interactive-workshop'
  }
  if (
    tag.startsWith('PT-') ||
    tag.startsWith('BT:') ||
    tag.startsWith('TOOL:') ||
    tag.startsWith('PL:') ||
    tag.startsWith('PG:') ||
    tag.startsWith('mission:') ||
    link.startsWith('/playground') ||
    link.startsWith('/openssl') ||
    link.startsWith('/business/tools/') ||
    link.startsWith('/simulation')
  ) {
    return 'hands-on-tool'
  }
  if (
    tag.startsWith('LM-') ||
    tag.includes('/s:') ||
    tag.startsWith('PATH:') ||
    link.startsWith('/learn/')
  ) {
    return 'static-reading'
  }
  if (row.group === 'References' || tag.startsWith('LIB:') || tag.startsWith('GL:')) {
    return 'reference'
  }
  return 'data'
}

export const RESOURCE_MODE_LABEL: Record<ResourceMode, string> = {
  'static-reading': 'Static reading',
  'interactive-workshop': 'Interactive workshop',
  'hands-on-tool': 'Hands-on lab',
  quiz: 'Quiz',
  reference: 'Reference',
  data: 'Data',
}

/**
 * Extracts up to 3 grounded, 1-click learning entry points (Read static · Practice interactive · Quiz)
 * strictly from the records already returned by the deterministic Assistant answer.
 * Prefers deep-linked reading sections (`/s:`) over bare module roots, and interactive workshop steps
 * (`/w:`) or live Playground tools over generic tool entries.
 *
 * When no explicit `QC:` quiz row is returned, synthesizes a grounded 1-click quiz entry point if
 * the matched Learn module resolves to a real category in `QUIZ_CATEGORIES`.
 * When `options.completedModules` marks the matched reading module as completed, marks the Read link
 * `completed: true` and promotes the Practice/Workshop CTA first for returning learners.
 */
export function extractLearnAccess(
  answer: RenderableAnswer,
  options?: LearnAccessOptions
): LearnAccessLink[] {
  const prepared = prepareAnswer(answer)
  if (prepared.state === 'not-held' || prepared.held) return []

  const { tabs } = buildResourceTabs(answer)
  const tabRows = tabs.flatMap((t) => t.rows)
  const preparedRows = prepared.groups.flatMap((g) => g.rows)
  const seen = new Set<string>()
  const allRows: AssistantRow[] = []
  for (const r of [...tabRows, ...preparedRows]) {
    if (seen.has(r.tag)) continue
    seen.add(r.tag)
    allRows.push(r)
  }
  if (allRows.length === 0) return []

  // 1. Best static reading link: prefer section deep-link (/s:) over module root (LM-xxx)
  const readingRows = allRows.filter((r) => resourceModeOf(r) === 'static-reading')
  const bestSection = readingRows.find((r) => r.tag.includes('/s:') || r.link.includes('?section='))
  const bestRead = bestSection ?? readingRows[0] ?? null

  // 2. Best interactive practice link: prefer interactive workshop (/w:), then Playground/OpenSSL tool, then Business tool
  const workshopRow = allRows.find((r) => resourceModeOf(r) === 'interactive-workshop')
  const labRow =
    allRows.find(
      (r) =>
        resourceModeOf(r) === 'hands-on-tool' &&
        (r.link.startsWith('/playground') ||
          r.link.startsWith('/openssl') ||
          r.link.startsWith('/simulation'))
    ) ?? allRows.find((r) => resourceModeOf(r) === 'hands-on-tool')
  const bestPractice = workshopRow ?? labRow ?? null

  // 3. Best quiz link (explicit QC: row, or grounded synthesis when the matched Learn module has a quiz)
  let bestQuiz: AssistantRow | null = allRows.find((r) => resourceModeOf(r) === 'quiz') ?? null
  if (!bestQuiz) {
    const readSlug = bestRead ? extractLearnModuleSlug(bestRead.link) : null
    const practiceSlug = bestPractice ? extractLearnModuleSlug(bestPractice.link) : null
    const quizSlug = readSlug ?? practiceSlug
    const quizSourceRow = readSlug ? bestRead : practiceSlug ? bestPractice : null
    if (quizSlug && quizSourceRow) {
      const category = resolveModuleQuizCategory(quizSlug)
      if ((QUIZ_CATEGORIES as readonly string[]).includes(category)) {
        const moduleRoot = allRows.find(
          (r) =>
            extractLearnModuleSlug(r.link) === quizSlug &&
            !r.tag.includes('/') &&
            !r.link.includes('?')
        )
        const moduleTitle = moduleRoot?.title ?? quizSourceRow.title
        const quizTitle = /\bquiz$/i.test(moduleTitle) ? moduleTitle : `${moduleTitle} quiz`
        const quizTag = `QC:${category}`
        const quizLink = `/learn/quiz?category=${category}`
        bestQuiz = {
          kind: 'Quiz',
          tag: quizTag,
          title: quizTitle,
          source: null,
          status: null,
          dims: null,
          extract: `Check your understanding of ${moduleTitle}.`,
          paidReferenceOnly: false,
          link: quizLink,
          goLink: `/go/${quizTag}`,
          group: 'Learn',
          action: 'Go to page',
        }
      }
    }
  }

  const completedSet = new Set(
    Object.entries(options?.completedModules ?? {})
      .filter(([, done]) => Boolean(done))
      .map(([slug]) => slug)
  )
  const practicedSet = new Set(
    Object.entries(options?.practicedExercises ?? {})
      .filter(([, ts]) => typeof ts === 'number' && Number.isFinite(ts))
      .map(([slug]) => slug)
  )

  const readSlug = bestRead ? extractLearnModuleSlug(bestRead.link) : null
  const readCompleted = Boolean(readSlug && completedSet.has(readSlug))
  const practiceSlug = bestPractice ? extractLearnModuleSlug(bestPractice.link) : null
  const practicePracticed = Boolean(
    practiceSlug && bestPractice && isExercisesRow(bestPractice) && practicedSet.has(practiceSlug)
  )

  const readLink: LearnAccessLink | null = bestRead
    ? {
        slot: 'read',
        badge: 'Read',
        title: bestRead.title,
        link: bestRead.link,
        tag: bestRead.tag,
        row: bestRead,
        ...(readCompleted ? { completed: true } : {}),
      }
    : null

  const practiceLink: LearnAccessLink | null = bestPractice
    ? {
        slot: 'practice',
        badge: resourceModeOf(bestPractice) === 'interactive-workshop' ? 'Workshop' : 'Practice',
        title: bestPractice.title,
        link: bestPractice.link,
        tag: bestPractice.tag,
        row: bestPractice,
        ...(practicePracticed ? { practiced: true } : {}),
      }
    : null

  const quizLink: LearnAccessLink | null = bestQuiz
    ? {
        slot: 'quiz',
        badge: 'Quiz',
        title: bestQuiz.title,
        link: bestQuiz.link,
        tag: bestQuiz.tag,
        row: bestQuiz,
      }
    : null

  const links: LearnAccessLink[] = []
  if (readCompleted && practiceLink) {
    links.push(practiceLink)
    if (readLink) links.push(readLink)
  } else {
    if (readLink) links.push(readLink)
    if (practiceLink) links.push(practiceLink)
  }
  if (quizLink) links.push(quizLink)
  return links
}

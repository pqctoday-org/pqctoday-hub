// SPDX-License-Identifier: AGPL-3.0-only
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
 */
export function extractLearnAccess(answer: RenderableAnswer): LearnAccessLink[] {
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

  // 3. Best quiz link (when present in the answer's grounded rows)
  const bestQuiz = allRows.find((r) => resourceModeOf(r) === 'quiz') ?? null

  const links: LearnAccessLink[] = []
  if (bestRead) {
    links.push({
      slot: 'read',
      badge: 'Read',
      title: bestRead.title,
      link: bestRead.link,
      tag: bestRead.tag,
      row: bestRead,
    })
  }
  if (bestPractice) {
    links.push({
      slot: 'practice',
      badge: resourceModeOf(bestPractice) === 'interactive-workshop' ? 'Workshop' : 'Practice',
      title: bestPractice.title,
      link: bestPractice.link,
      tag: bestPractice.tag,
      row: bestPractice,
    })
  }
  if (bestQuiz) {
    links.push({
      slot: 'quiz',
      badge: 'Quiz',
      title: bestQuiz.title,
      link: bestQuiz.link,
      tag: bestQuiz.tag,
      row: bestQuiz,
    })
  }
  return links
}

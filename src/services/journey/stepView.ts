// SPDX-License-Identifier: AGPL-3.0-only
/**
 * How a step reads and where it leads. The words come from the data the step points at (a lesson's
 * title and stage name); only the self-assessed step has words of its own.
 */
import { TOOL_RECORDS, TOOL_RECORD_BY_ID, type ToolRecord } from '@/data/generated/tools.generated'
import { lessonById, lessonByTag } from './lessons'
import { retiredEntry, retiredName } from './retiredSteps'
import { stepDone } from './stepRules'
import type { Objective, Step } from './types'

export interface StepView {
  title: string
  /** "Stage 2 · Core concepts" for a lesson; "Finish" for the self-assessed step. */
  groupLabel: string
  kindLabel: string
  /** Where a click on the step leads. */
  to: string
}

export const SELF_ASSESSED_TITLE = 'Record your outcome'

export interface JourneyAddress {
  view?: 'objectives' | 'role-map' | 'my-work' | 'updates'
  objective?: string
  step?: string
  /** Open the new-objective form (`new=1`). */
  new?: boolean
}

/** The address of a place in Your journey. `mode=journey` is how the Learn page names the view. */
export function journeyHref(a: JourneyAddress = {}): string {
  const p = new URLSearchParams({ mode: 'journey' })
  if (a.view && a.view !== 'objectives') p.set('jview', a.view)
  if (a.objective) p.set('objective', a.objective)
  if (a.step) p.set('step', a.step)
  if (a.new) p.set('new', '1')
  return `/learn?${p.toString()}`
}

function resolveTool(tag: string): ToolRecord | undefined {
  if (tag.startsWith('PT-')) {
    return TOOL_RECORDS.find(
      (t) => (t.kind === 'playground' || t.kind === 'sandbox') && t.ptId === tag
    )
  }
  const id = tag.replace(/^(?:TOOL|BT):/, '')
  // eslint-disable-next-line security/detect-object-injection -- lookup by canonical tool id
  return TOOL_RECORD_BY_ID[id]
}

function toolRoute(tool: ToolRecord): string {
  return tool.kind === 'business' ? `/business/tools/${tool.toolId}` : `/playground/${tool.toolId}`
}

function formatSlugLabel(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function describeStep(step: Step, objective: Objective): StepView {
  if (step.kind === 'self-assessed') {
    return {
      title: SELF_ASSESSED_TITLE,
      groupLabel: 'Finish',
      kindLabel: 'Self-assessed activity',
      to: journeyHref({ objective: objective.id, step: step.id }),
    }
  }
  if (step.kind === 'workshop') {
    const [lmTag] = step.resourceTag.split('/w:')
    const lesson = lessonByTag(lmTag)
    if (lesson) {
      return {
        title: `${lesson.title} — Workshop`,
        groupLabel: `Stage ${lesson.stage} · ${lesson.stageName}`,
        kindLabel: 'Workshop',
        to: `/learn/${lesson.id}?tab=workshop`,
      }
    }
    return {
      title: step.resourceTag,
      groupLabel: 'Not in the catalogue',
      kindLabel: 'Workshop',
      to: journeyHref({ objective: objective.id, step: step.id }),
    }
  }
  if (step.kind === 'tool' || step.kind === 'business-tool') {
    const tool = resolveTool(step.resourceTag)
    if (tool) {
      return {
        title: tool.name,
        groupLabel:
          tool.kind === 'business'
            ? 'Business Center'
            : tool.kind === 'sandbox'
              ? 'Sandbox'
              : 'Playground',
        kindLabel: tool.kind === 'business' ? 'Business tool' : 'Tool',
        to: toolRoute(tool),
      }
    }
    return {
      title: step.resourceTag,
      groupLabel: 'Not in the catalogue',
      kindLabel: step.kind === 'business-tool' ? 'Business tool' : 'Tool',
      to: journeyHref({ objective: objective.id, step: step.id }),
    }
  }
  if (step.kind === 'quiz') {
    if (step.resourceTag.startsWith('QC:')) {
      const cat = step.resourceTag.slice(3).trim()
      if (cat) {
        const lesson = lessonById(cat)
        const baseLabel = lesson ? (lesson.quizLabel ?? lesson.title) : formatSlugLabel(cat)
        const title = /quiz$/i.test(baseLabel) ? baseLabel : `${baseLabel} Quiz`
        return {
          title,
          groupLabel: 'Practice quiz',
          kindLabel: 'Quiz',
          to: `/learn/quiz?category=${encodeURIComponent(cat)}`,
        }
      }
    }
    return {
      title: step.resourceTag,
      groupLabel: 'Not in the catalogue',
      kindLabel: 'Quiz',
      to: journeyHref({ objective: objective.id, step: step.id }),
    }
  }
  const lesson = step.kind === 'module' ? lessonByTag(step.resourceTag) : undefined
  if (lesson) {
    return {
      title: lesson.title,
      groupLabel: `Stage ${lesson.stage} · ${lesson.stageName}`,
      kindLabel: 'Module',
      to: `/learn/${lesson.id}`,
    }
  }
  // A lesson the Hub retired and lists: name it as it was called, and keep the step reachable.
  const retired = step.kind === 'module' ? retiredEntry(step.resourceTag) : undefined
  if (retired) {
    return {
      title: retiredName(retired),
      groupLabel: 'Retired',
      kindLabel: 'Module',
      to: journeyHref({ objective: objective.id, step: step.id }),
    }
  }
  // A tag the lessons data no longer holds: say so plainly and keep the step reachable.
  return {
    title: step.resourceTag,
    groupLabel: 'Not in the catalogue',
    kindLabel: 'Answer',
    to: journeyHref({ objective: objective.id, step: step.id }),
  }
}

/** "TLS review" reads better than the learner's whole sentence in a card heading; the goal itself is kept whole. */
export function objectiveTitle(o: Objective): string {
  return o.goal.length > 80 ? `${o.goal.slice(0, 77).trimEnd()}…` : o.goal
}

/** "you record completion of “goal”, covering A, B and C." from the objective's own required lessons. */
export function finishCondition(o: Objective): string {
  const titles = o.steps
    .filter((s) => s.required && s.kind === 'module')
    .map((s) => lessonByTag(s.resourceTag)?.title)
    .filter((t): t is string => Boolean(t))
  const covers =
    titles.length === 0
      ? ''
      : titles.length === 1
        ? `, covering ${titles[0]}`
        : `, covering ${titles.slice(0, -1).join(', ')} and ${titles[titles.length - 1]}`
  return `you record completion of “${o.goal}”${covers}`
}

/** The reason a step is next: "You finished X." from the step before it, or the start of the objective. */
export function stepReason(o: Objective, step: Step, isDone: (tag: string) => boolean): string {
  const bar = o.steps.filter((s) => s.required).sort((a, b) => a.position - b.position)
  const at = bar.findIndex((s) => s.id === step.id)
  const before = at > 0 ? bar[at - 1] : undefined
  if (before && stepDone(before, isDone)) return `You finished ${describeStep(before, o).title}.`
  if (step.origin.type === 'take-first') {
    const forLesson = lessonByTag(step.origin.for)
    if (forLesson) return `Take first for ${forLesson.title}.`
  }
  if (step.origin.type === 'assistant') return 'Added from the Assistant.'
  return at === 0 ? 'This is where the objective starts.' : 'The earlier steps are not done yet.'
}

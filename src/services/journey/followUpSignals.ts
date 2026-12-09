// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Calm, deterministic follow-up check-in signals for an active objective. Pure selector: given the
 * objective, completion predicate, completion records and current time, returns the single
 * highest-value next prompt without network calls, analytics or pop-ups.
 */
import { toolsOfLesson } from './curriculum'
import { lessonByTag } from './lessons'
import { completeCheck, nowStep, stepDone, type IsDone } from './stepRules'
import { describeStep, journeyHref } from './stepView'
import type { Completion, Objective, Step, StepKind } from './types'

/** Three days without progress before an active objective surfaces a calm resume prompt. */
export const STALL_THRESHOLD_MS = 3 * 24 * 60 * 60 * 1000

export type FollowUpSignalKind =
  'ready-to-close' | 'practice-after-reading' | 'resume-stalled' | 'next-step'

export interface ObjectiveFollowUp {
  kind: FollowUpSignalKind
  message: string
  actionLabel: string
  /** Exact deep-link route for the primary action. */
  to: string
  /** Step this signal targets, when it maps to a step in the objective. */
  stepId?: string
}

const PRACTICE_KINDS = new Set<StepKind>(['workshop', 'tool', 'business-tool', 'quiz'])

function completionTime(step: Step, completions: Record<string, Completion>): number {
  const tags = [step.resourceTag, ...(step.formerTags ?? [])]
  let latest = 0
  for (const tag of tags) {
    // eslint-disable-next-line security/detect-object-injection -- lookup by canonical step tag
    const at = completions[tag]?.at ?? 0
    if (at > latest) latest = at
  }
  return latest
}

function hasInteractivePractice(lmTag: string): { id: string; title: string } | null {
  const lesson = lessonByTag(lmTag)
  if (!lesson) return null
  const interactive =
    Boolean(lesson.playgroundTool) ||
    lesson.niceStatementsPractised.length > 0 ||
    toolsOfLesson(lesson.id).length > 0
  return interactive ? { id: lesson.id, title: lesson.title } : null
}

/**
 * Returns the single highest-value calm follow-up signal for an active objective, or `null` when
 * there is no active objective or no open action.
 */
export function computeObjectiveFollowUp(
  objective: Objective | null,
  isDone: IsDone,
  completions: Record<string, Completion>,
  now: number = Date.now()
): ObjectiveFollowUp | null {
  if (!objective || objective.state !== 'active') return null

  // 1. Ready to close: all required steps except self-assessed are done.
  const check = completeCheck(objective, isDone)
  if (check.state === 'allowed') {
    const confirmStep = check.confirmStep
    return {
      kind: 'ready-to-close',
      message: 'All required steps are done — confirm your takeaway to complete this objective.',
      actionLabel: 'Confirm takeaway',
      to: confirmStep
        ? describeStep(confirmStep, objective).to
        : journeyHref({ objective: objective.id }),
      ...(confirmStep ? { stepId: confirmStep.id } : {}),
    }
  }

  // 2. Practice after reading: learner finished a module and has an unfinished practice step
  //    or the finished module itself offers interactive practice.
  const completedModules = objective.steps
    .filter((s) => s.kind === 'module' && stepDone(s, isDone))
    .sort(
      (a, b) =>
        completionTime(b, completions) - completionTime(a, completions) || b.position - a.position
    )

  if (completedModules.length > 0) {
    const recentMod = completedModules[0]
    const unfinishedPractice = objective.steps
      .filter((s) => PRACTICE_KINDS.has(s.kind) && !s.deferred && !stepDone(s, isDone))
      .sort((a, b) => a.position - b.position)

    if (unfinishedPractice.length > 0) {
      const preferred =
        unfinishedPractice.find((s) => s.resourceTag.startsWith(`${recentMod.resourceTag}/w:`)) ??
        unfinishedPractice[0]
      const modTitle = describeStep(recentMod, objective).title
      const practiceView = describeStep(preferred, objective)
      return {
        kind: 'practice-after-reading',
        message: `You finished reading ${modTitle} — ready for the hands-on workshop or quiz?`,
        actionLabel: 'Practice now',
        to: practiceView.to,
        stepId: preferred.id,
      }
    }

    const interactive = hasInteractivePractice(recentMod.resourceTag)
    if (interactive) {
      return {
        kind: 'practice-after-reading',
        message: `You finished reading ${interactive.title} — ready for the hands-on workshop or quiz?`,
        actionLabel: 'Open workshop',
        to: `/learn/${interactive.id}?tab=workshop`,
      }
    }
  }

  // 3 & 4. Resume stalled (>= 3 days) or calm next-step prompt.
  const current = nowStep(objective, isDone)
  if (!current) return null

  const currentView = describeStep(current, objective)
  if (now - objective.updatedAt >= STALL_THRESHOLD_MS) {
    return {
      kind: 'resume-stalled',
      message: `Pick up where you left off: ${currentView.title}`,
      actionLabel: 'Resume',
      to: currentView.to,
      stepId: current.id,
    }
  }

  return {
    kind: 'next-step',
    message: `Next step: ${currentView.title}`,
    actionLabel: 'Continue',
    to: currentView.to,
    stepId: current.id,
  }
}

// SPDX-License-Identifier: AGPL-3.0-only
import { CheckCircle2, Circle } from 'lucide-react'
import { CompletionLine } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { describeStep } from '@/services/journey/stepView'
import { useExerciseProgressStore } from '@/store/useExerciseProgressStore'
import { useJourneyStore } from '@/store/useJourneyStore'

interface ExerciseCompletionBarProps {
  moduleId: string
  moduleTitle: string
}

/**
 * Calm, optional local self-check bar rendered at the bottom of every Learn module's Exercises tab.
 * Lets the learner mark exercises practiced without blocking lesson or Objective completion.
 */
export function ExerciseCompletionBar({ moduleId, moduleTitle }: ExerciseCompletionBarProps) {
  const practiced = useExerciseProgressStore((s) =>
    Object.prototype.hasOwnProperty.call(s.practicedAt, moduleId)
  )
  const toggle = useExerciseProgressStore((s) => s.toggleModuleExercisesPracticed)

  const handleToggle = () => {
    const nextPracticed = !practiced
    toggle(moduleId)
    if (!nextPracticed) return
    const targetRoute = `/learn/${moduleId}?tab=exercises`
    const journey = useJourneyStore.getState()
    for (const objective of Object.values(journey.objectives)) {
      if (objective.state !== 'active') continue
      for (const step of objective.steps) {
        if (step.kind === 'self-assessed') continue
        const view = describeStep(step, objective)
        if (view.to === targetRoute) {
          journey.markStepComplete(objective.id, step.id)
        }
      }
    }
  }

  return (
    <div
      data-testid="exercise-completion-bar"
      className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3"
    >
      {practiced ? (
        <CompletionLine text={`Exercises practiced for ${moduleTitle}`} />
      ) : (
        <p className="type-small text-muted-foreground">
          Optional self-check: mark these exercises practiced when you have worked through the
          scenarios.
        </p>
      )}
      <Button
        variant={practiced ? 'outline' : 'secondary'}
        size="sm"
        onClick={handleToggle}
        aria-pressed={practiced}
        className="min-h-touch gap-1.5"
      >
        {practiced ? (
          <>
            <CheckCircle2 size={15} className="text-status-success" aria-hidden="true" />
            Practiced
          </>
        ) : (
          <>
            <Circle size={15} aria-hidden="true" />
            Mark exercises practiced
          </>
        )}
      </Button>
    </div>
  )
}

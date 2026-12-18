// SPDX-License-Identifier: AGPL-3.0-only
import { useContext, useMemo } from 'react'
import { RoleButton, type ButtonRole } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { MANIFEST_BY_ID } from '../manifest/registry'
import { isInLearnPath } from '../manifest/learnPathScope'
import { LearnModuleContext, useActiveLearnPathId } from './useLearnPath'

export interface ExerciseStepButtonProps {
  /** 0-based workshop step index in `manifest.workshopSteps`. */
  stepIndex?: number
  /** Workshop step id in `manifest.workshopSteps` (alternative to `stepIndex`). */
  stepId?: string
  onClick: () => void
  /** Show a quiet note beside the button when clicking also pre-fills workshop settings. */
  prefills?: boolean
  emphasis?: ButtonRole
  dense?: boolean
  className?: string
}

/**
 * Standard button from an exercise card to its matching workshop step.
 * Always says "Open step N", where N matches the step's visible 1-based position on the
 * learner's active learning path (accounting for hidden steps on multi-path modules).
 */
export function ExerciseStepButton({
  stepIndex = 0,
  stepId,
  onClick,
  prefills = false,
  emphasis = 'primary',
  dense = true,
  className,
}: ExerciseStepButtonProps) {
  const ctxModuleId = useContext(LearnModuleContext)
  const moduleId =
    ctxModuleId ||
    (typeof window !== 'undefined'
      ? window.location.pathname.replace(/^\/(?:embed\/)?learn\/?/, '').split('/')[0] || ''
      : '')
  const activePathId = useActiveLearnPathId(moduleId)

  const displayNumber = useMemo(() => {
    const steps = MANIFEST_BY_ID[moduleId]?.workshopSteps
    if (!steps || steps.length === 0) return stepIndex + 1
    const onPath = steps.map((_, i) => i).filter((i) => isInLearnPath(steps[i], activePathId)) // eslint-disable-line security/detect-object-injection
    const visible = onPath.length > 0 ? onPath : steps.map((_, i) => i)
    const rawIdx = stepId !== undefined ? steps.findIndex((s) => s.id === stepId) : stepIndex
    const pos = visible.indexOf(rawIdx)
    return pos >= 0 ? pos + 1 : rawIdx >= 0 ? rawIdx + 1 : stepIndex + 1
  }, [moduleId, activePathId, stepIndex, stepId])

  return (
    <span className={cn('inline-flex flex-col items-end gap-1 shrink-0', className)}>
      <RoleButton emphasis={emphasis} dense={dense} onClick={onClick}>
        {`Open step ${displayNumber}`}
      </RoleButton>
      {prefills && <span className="type-small text-muted-foreground">Pre-fills settings</span>}
    </span>
  )
}

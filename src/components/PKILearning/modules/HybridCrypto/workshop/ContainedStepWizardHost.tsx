// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { RoleButton } from '@/components/grammar'
import {
  LessonStepBarHost,
  useHostedFlowBar,
  useInLessonStepBar,
} from '@/components/PKILearning/common/lessonStepBar'

function InnerSubstepBar() {
  const flow = useHostedFlowBar()
  if (!flow) return null
  const isFirst = flow.step === 0
  const isLast = flow.step >= flow.total - 1
  return (
    <div
      className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-4 py-2.5"
      aria-label="Sub-step navigation"
    >
      <span className="text-xs font-medium text-muted-foreground">
        Sub-step {flow.step + 1} of {flow.total}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {!isFirst && (
          <RoleButton emphasis="secondary" dense onClick={flow.onBack}>
            Previous sub-step
          </RoleButton>
        )}
        {!isLast && (
          <RoleButton emphasis="quiet" dense onClick={flow.onSkip}>
            Skip sub-step
          </RoleButton>
        )}
        {!isLast && !flow.nextDisabled && (
          <RoleButton emphasis="primary" dense onClick={flow.onNext}>
            Next sub-step
          </RoleButton>
        )}
      </div>
    </div>
  )
}

/**
 * Isolates an embedded multi-step `<StepWizard>` inside `ModuleShell` so its 6 sub-steps remain
 * self-contained inside the workshop step card rather than locking the outer module `Next step`
 * footer. When rendered standalone (outside `ModuleShell`), renders `children` unchanged.
 */
export const ContainedStepWizardHost: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const inLesson = useInLessonStepBar()
  if (!inLesson) return <>{children}</>
  return (
    <LessonStepBarHost>
      {children}
      <InnerSubstepBar />
    </LessonStepBarHost>
  )
}

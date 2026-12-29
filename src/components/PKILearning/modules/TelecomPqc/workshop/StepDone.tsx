// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { useModuleStore } from '@/store/useModuleStore'

interface Props {
  stepId: string
  stepIndex: number
  /** False until the learner has done enough of the activity. */
  ready: boolean
  /** What is still to do, shown while not ready. */
  remaining: string
}

/** The completion row at the end of each Telecom activity. */
export const StepDone: FC<Props> = ({ stepId, stepIndex, ready, remaining }) => {
  const markStepComplete = useModuleStore((s) => s.markStepComplete)
  const [saved, setSaved] = useState(false)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
      <p className="type-small text-muted-foreground" role="status">
        {saved
          ? `Step ${stepIndex + 1} is marked complete in your learning progress.`
          : ready
            ? 'You have finished this activity.'
            : remaining}
      </p>
      <RoleButton
        emphasis="primary"
        dense
        disabled={!ready}
        onClick={() => {
          markStepComplete('telecom-pqc', stepId, stepIndex)
          setSaved(true)
        }}
        className="gap-1.5"
      >
        <ClipboardCheck size={15} aria-hidden="true" /> Mark step complete
      </RoleButton>
    </div>
  )
}

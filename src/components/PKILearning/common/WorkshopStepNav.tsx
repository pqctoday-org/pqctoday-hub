// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The workshop's step controls, one copy for every module (UX grammar v2.1, sections 4.2 and 6.2):
 * "Step n of N", Back, Skip step, Next, and Finish on the last step (said once), plus Start over.
 * The shell's stepper and the modules that draw their own workshop (5G, PKI, Digital ID, Merkle
 * tree certificates) all use these, so the wording and the guided-cue targets are the same.
 */
import { RoleButton, WizardFooter, verbLabel } from '@/components/grammar'
import { useHostedFlowBar } from './lessonStepBar'

interface WorkshopStepFooterProps {
  /** The current step, counting from 0, among the steps shown. */
  position: number
  /** How many steps are shown. */
  total: number
  /** Back: the step before. Next completes the step you leave, as it always did. */
  onBack: () => void
  /** Skip step: the step after, without marking this one done. */
  onSkip: () => void
  /** Next: the step after, marking this one done. */
  onNext: () => void
  /** Finish: records completion. Said once, on the last step. */
  onFinish: () => void
  /** Finish is off until the learner has met the workshop's own condition (the caller says why). */
  finishDisabled?: boolean
}

export function WorkshopStepFooter({
  position,
  total,
  onBack,
  onSkip,
  onNext,
  onFinish,
  finishDisabled,
}: WorkshopStepFooterProps) {
  // A guided flow inside this step hands over its own steps: Back, Skip step and Next step walk
  // through them first, then on to the lesson's next step (one bar on the page).
  const flow = useHostedFlowBar()
  const flowOpen = flow !== null && flow.step < flow.total - 1
  const flowStarted = flow !== null && flow.step > 0
  const last = position >= total - 1 && !flowOpen
  return (
    <WizardFooter
      step={position + 1}
      total={total}
      more={flowOpen}
      backOnFirst={flowStarted}
      onBack={flowStarted && flow ? flow.onBack : onBack}
      onSkip={flowOpen && flow ? flow.onSkip : onSkip}
      onNext={
        flowOpen && flow
          ? flow.onNext
          : () => {
              flow?.onLast?.()
              if (last) onFinish()
              else onNext()
            }
      }
      nextDisabled={flowOpen && flow ? flow.nextDisabled : last ? finishDisabled : undefined}
      targets={{
        back: 'learn-stepper-prev',
        skip: 'learn-stepper-skip',
        next: last ? 'learn-stepper-complete' : 'learn-stepper-next',
      }}
    />
  )
}

/** Start over: clears the workshop's progress after the learner confirms (the caller asks). */
export function WorkshopStartOver({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-end">
      <RoleButton emphasis="quiet" onClick={onClick}>
        {verbLabel('startOver')}
      </RoleButton>
    </div>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
//
// The question pane in the UX grammar's wizard block (block 9): "Step n of N", the question, the
// options as a radiogroup (or the step's own control), Back, and Continue (off until the question
// is answered). Above the options sit the domain, the optional mark, the CSWP.39 badge, one line on
// what the answer changes, and the single assist strip; after the buttons, Copy link, Start over and
// Skip step. The step bodies keep their own option grids, escape hatches and import toggles.
import React, { useState } from 'react'
import { Info, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '../../ui/button'
import { Chip, RoleButton, WizardStep, verbLabel } from '@/components/grammar'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { logAssessReset } from '../../../utils/analytics'
import { CSWP39StepBadge } from '../../shared/CSWP39StepBadge'
import { ASSESS_STEP_TO_CSWP39 } from '../../../data/assessStepToCswp39'
import { StepPersonaInfoModal } from '../steps/StepPersonaInfoModal'
import { DOMAIN_META } from './tones'
import { STEP_META } from './assessFlowModel'
import { STEP_COMPONENTS } from './stepRegistry'
import { AssessAssistStrip } from './AssessAssistStrip'
import type { AssessFlow } from './useAssessFlow'
import { useSingleChoiceStep } from './useSingleChoiceStep'

interface AssessQuestionPaneProps {
  flow: AssessFlow
  /** Back from the first step returns to the chooser. */
  onExitToChooser: () => void
  /** Present while editing one answer from Review. */
  onSaveEdit?: () => void
  onCancelEdit?: () => void
}

export const AssessQuestionPane: React.FC<AssessQuestionPaneProps> = ({
  flow,
  onExitToChooser,
  onSaveEdit,
  onCancelEdit,
}) => {
  const { activeKey, stepIdx, total, canProceed } = flow
  const reset = useAssessmentStore((s) => s.reset)
  // The track-relative store index of the question on screen. The `?step=` link is
  // read back through this same index space, so it must not be the render position
  // (which differs from it on the full track).
  const storeStep = useAssessmentStore((s) => s.currentStep)
  const [infoOpen, setInfoOpen] = useState(false)

  const meta = STEP_META[activeKey]
  const domain = DOMAIN_META[meta.domain]
  // Industry and jurisdiction are plain single choices: the block draws their options itself.
  const single = useSingleChoiceStep(activeKey)
  // eslint-disable-next-line security/detect-object-injection
  const cswp = ASSESS_STEP_TO_CSWP39[activeKey]
  const isLast = stepIdx === total - 1

  const saveLink = () => {
    const url = new URL(window.location.href)
    // ?step=<n> is 1-based (the address contract); the store counts from 0.
    url.searchParams.set('step', String(storeStep + 1))
    navigator.clipboard.writeText(url.toString())
    toast.success('Resume link copied — your answers are saved on this device')
  }

  const StepBody = single
    ? null
    : STEP_COMPONENTS[activeKey as Exclude<typeof activeKey, 'industry' | 'country'>]

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3.5">
      <div className="glass-panel p-4 sm:p-6">
        <WizardStep
          title={meta.question}
          hideTitle
          step={stepIdx + 1}
          total={total}
          question={meta.question}
          options={single?.options}
          value={single?.value}
          onChange={single?.onChange}
          columns={2}
          canContinue={canProceed}
          last={isLast || !!onSaveEdit}
          finishLabel={onSaveEdit ? 'Save and return' : 'Review answers'}
          continueLabel={onSaveEdit ? 'Save and return' : undefined}
          continueTarget={isLast ? 'assess-submit' : 'assess-next'}
          backOnFirst
          backLabel={onCancelEdit ? 'Back to review' : undefined}
          onBack={() =>
            onCancelEdit ? onCancelEdit() : stepIdx === 0 ? onExitToChooser() : flow.back()
          }
          onContinue={() => {
            if (onSaveEdit && canProceed) onSaveEdit()
            else flow.next()
          }}
          intro={
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Chip family="category" word={domain.label} />
                {meta.freelyOptional && <Chip family="category" word="Optional" />}
                {cswp && (
                  <CSWP39StepBadge
                    stepId={cswp}
                    hint={`This wizard step feeds the CSWP.39 ${cswp} step on the Command Center.`}
                  />
                )}
                <Button
                  variant="ghost"
                  onClick={() => setInfoOpen(true)}
                  className="ml-auto h-auto rounded-lg p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
                  aria-label="How this step is personalized"
                  title="How this step is personalized"
                >
                  <Info size={14} />
                </Button>
              </div>
              <p className="type-small text-muted-foreground">{meta.subtitle}</p>
              {/* B+ remediation 4.4 (2026-08-10): what THIS answer changes downstream. The review's
                  cheapest educational move: the wizard's real failure mode is people answering
                  "I don't know" to the questions that matter most, because nothing tells them the
                  answer is load-bearing. Kept above the options and not behind the "why we ask"
                  disclosure for exactly that reason. */}
              <p className="flex items-start gap-1.5 type-small text-foreground/80">
                <ArrowRight
                  size={12}
                  aria-hidden="true"
                  className="mt-[3px] shrink-0 text-primary"
                />
                <span>
                  <span className="font-semibold">In your report:</span> {meta.changesInReport}
                </span>
              </p>
              <AssessAssistStrip key={activeKey} why={meta.why} />
            </div>
          }
          body={
            <>
              {StepBody && (
                <div className="mt-2">
                  <StepBody hideHeading hideHints />
                </div>
              )}
              {!canProceed && (
                <p className="mt-2 type-small text-muted-foreground">
                  Select an option to continue, or tap “I’m not sure — help me choose”.
                </p>
              )}
            </>
          }
          stickyActions
          actions={
            meta.freelyOptional ? (
              <RoleButton emphasis="quiet" onClick={() => flow.next()}>
                {verbLabel('skipStep')}
              </RoleButton>
            ) : undefined
          }
          footerActions={
            <>
              <RoleButton
                emphasis="quiet"
                onClick={saveLink}
                title="Copy a link to resume from this step"
              >
                {verbLabel('copyLink')}
              </RoleButton>
              <RoleButton
                emphasis="quiet"
                onClick={() => {
                  logAssessReset()
                  reset()
                }}
                title="Clear all answers and start over"
              >
                {verbLabel('startOver')}
              </RoleButton>
            </>
          }
        />
      </div>

      <StepPersonaInfoModal
        stepKey={activeKey}
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
      />
    </div>
  )
}

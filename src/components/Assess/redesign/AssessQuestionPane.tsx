// SPDX-License-Identifier: AGPL-3.0-only
//
// The question pane in the UX grammar's wizard block (block 9): "Step n of N", the question, the
// options as a radiogroup (or the step's own control), Back, and Continue (off until the question
// is answered). Above the options sit the optional mark, one line on
// what the answer changes, and the single assist strip; after the buttons, Copy link, Start over and
// Skip step. The step bodies keep their own option grids, escape hatches and import toggles.
import React, { useEffect, useState } from 'react'
import { Info, ArrowRight } from 'lucide-react'
import { Chip, RoleButton, WizardStep, verbLabel } from '@/components/grammar'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { logAssessReset } from '../../../utils/analytics'
import { useCopyToClipboard } from '@/utils/clipboard'
import { StepPersonaInfoModal } from '../steps/StepPersonaInfoModal'
import { STEP_META } from './assessFlowModel'
import { DOMAIN_META } from './tones'
import { CSWP39StepBadge } from '@/components/shared/CSWP39StepBadge'
import { ASSESS_STEP_TO_CSWP39 } from '@/data/assessStepToCswp39'
import { STEP_COMPONENTS } from './stepRegistry'
import { AssessAssistStrip } from './AssessAssistStrip'
import type { AssessFlow } from './useAssessFlow'
import { useSingleChoiceStep } from './useSingleChoiceStep'

interface AssessQuestionPaneProps {
  flow: AssessFlow
  /** The progress line and step pills, drawn first inside the question's card. */
  header?: React.ReactNode
  /** Present while editing one answer from Review. */
  onSaveEdit?: () => void
  onCancelEdit?: () => void
}

export const AssessQuestionPane: React.FC<AssessQuestionPaneProps> = ({
  flow,
  header,
  onSaveEdit,
  onCancelEdit,
}) => {
  const { activeKey, stepIdx, total, canProceed } = flow
  const reset = useAssessmentStore((s) => s.reset)
  const additionalCountries = useAssessmentStore((s) => s.additionalCountries)
  const toggleAdditionalCountry = useAssessmentStore((s) => s.toggleAdditionalCountry)
  // The track-relative store index of the question on screen. The `?step=` link is
  // read back through this same index space, so it must not be the render position
  // (which differs from it on the full track).
  const storeStep = useAssessmentStore((s) => s.currentStep)
  const [infoOpen, setInfoOpen] = useState(false)
  const {
    copied: linkCopied,
    fallbackText: fallbackLink,
    errorMessage: copyError,
    copy: copyLink,
    reset: resetCopy,
  } = useCopyToClipboard({ resetMs: 3500 })

  useEffect(() => {
    resetCopy()
  }, [activeKey, storeStep, resetCopy])

  const meta = STEP_META[activeKey]
  const cswp = ASSESS_STEP_TO_CSWP39[activeKey]
  // Industry and jurisdiction are plain single choices: the block draws their options itself.
  const single = useSingleChoiceStep(activeKey)
  const isLast = stepIdx === total - 1

  const saveLink = () => {
    const url = new URL(window.location.href)
    // ?step=<n> is 1-based (the address contract); the store counts from 0.
    url.searchParams.set('step', String(storeStep + 1))
    void copyLink(url.toString())
  }

  const StepBody = single
    ? null
    : STEP_COMPONENTS[activeKey as Exclude<typeof activeKey, 'industry' | 'country'>]

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3.5">
      <div>
        <WizardStep
          title={meta.question}
          hideTitle
          step={stepIdx + 1}
          total={total}
          question={meta.question}
          options={single?.options}
          value={single?.value}
          onChange={single?.onChange}
          columns={3}
          header={header}
          hideStepCount
          quietBack
          canContinue={canProceed}
          last={isLast || !!onSaveEdit}
          finishLabel={onSaveEdit ? 'Save and return' : 'Review answers'}
          continueLabel={onSaveEdit ? 'Save and return' : undefined}
          continueTarget={isLast ? 'assess-submit' : 'assess-next'}
          backLabel={onCancelEdit ? '‹ Back to review' : '‹ Back'}
          backOnFirst={!!onCancelEdit}
          onBack={() => (onCancelEdit ? onCancelEdit() : flow.back())}
          onContinue={() => {
            if (onSaveEdit && canProceed) onSaveEdit()
            else flow.next()
          }}
          intro={
            <div className="flex flex-col gap-2">
              {activeKey === 'country' && single?.value && (
                <div className="rounded-[6px] border border-border bg-muted/30 px-3 py-2 space-y-1.5">
                  <p className="type-eyebrow font-mono text-muted-foreground">
                    Also regulated in (optional multi-jurisdiction)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'European Union',
                      'United States',
                      'United Kingdom',
                      'Canada',
                      'Japan',
                      'Singapore',
                      'Australia',
                      'Switzerland',
                    ].map((jur) => {
                      if (single.value === jur) return null
                      const isAdded = additionalCountries.includes(jur)
                      return (
                        <RoleButton
                          key={jur}
                          emphasis={isAdded ? 'primary' : 'secondary'}
                          dense
                          aria-pressed={isAdded}
                          onClick={() => toggleAdditionalCountry(jur)}
                        >
                          {isAdded ? `✓ ${jur}` : `+ ${jur}`}
                        </RoleButton>
                      )
                    })}
                  </div>
                </div>
              )}
              {/* B+ remediation 4.4 (2026-08-10): what THIS answer changes downstream. The review's
                  cheapest educational move: the wizard's real failure mode is people answering
                  "I don't know" to the questions that matter most, because nothing tells them the
                  answer is load-bearing. Kept above the options and not behind the "why we ask"
                  disclosure for exactly that reason. */}
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 type-small text-foreground/80">
                <Chip family="category" word={DOMAIN_META[meta.domain].label} />
                {cswp && <CSWP39StepBadge stepId={cswp} />}
                {meta.freelyOptional && <Chip family="category" word="Optional" />}
                <span className="inline-flex items-start gap-1.5">
                  <ArrowRight
                    size={12}
                    aria-hidden="true"
                    className="mt-[3px] shrink-0 text-primary"
                  />
                  <span>
                    <span className="font-semibold">In your report:</span> {meta.changesInReport}
                  </span>
                </span>
              </p>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <AssessAssistStrip key={activeKey} why={meta.why} lead={meta.subtitle} />
                </div>
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => setInfoOpen(true)}
                  className="min-h-touch min-w-touch shrink-0"
                  aria-label="How this step is personalized"
                >
                  <Info size={14} aria-hidden="true" />
                </RoleButton>
              </div>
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
                  {single
                    ? 'Select an option to continue.'
                    : 'Select an option to continue, or tap “I’m not sure — help me choose”.'}
                </p>
              )}
            </>
          }
          actions={
            meta.freelyOptional ? (
              <RoleButton emphasis="quiet" onClick={() => flow.next()}>
                {verbLabel('skipStep')}
              </RoleButton>
            ) : undefined
          }
          endActions={
            <span className="inline-flex flex-wrap items-center gap-2">
              <RoleButton emphasis="quiet" onClick={saveLink}>
                {verbLabel('saveLink')}
              </RoleButton>
              {linkCopied && (
                <span role="status" aria-live="polite" className="type-small text-chip-ok-fg">
                  Link copied
                </span>
              )}
              {fallbackLink && (
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span role="alert" className="type-small text-destructive">
                    {copyError}
                  </span>
                  <input
                    type="text"
                    readOnly
                    value={fallbackLink}
                    aria-label="Resume link to copy manually"
                    onFocus={(e) => e.currentTarget.select()}
                    onClick={(e) => e.currentTarget.select()}
                    className="w-56 max-w-full rounded border border-border bg-muted/40 px-2 py-0.5 type-code text-foreground"
                  />
                </span>
              )}
            </span>
          }
          footerActions={
            <>
              <RoleButton
                emphasis="quiet"
                onClick={() => {
                  logAssessReset()
                  reset()
                }}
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

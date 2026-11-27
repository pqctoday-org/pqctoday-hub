// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef, useState } from 'react'
import { CheckCircle, AlertCircle, Info, Sparkles } from 'lucide-react'
import { OutputFormatter } from './OutputFormatter'
import { CopyButton } from '@/components/ui/CopyButton'
import { Button } from '@/components/ui/button'
import {
  CodeSection,
  EmptyState,
  FieldTable,
  RoleButton,
  StepStrip,
  WizardFooter,
  verbLabel,
} from '@/components/grammar'
import { PlainEnglishRail } from './PlainEnglishRail'
import { useLessonFlowBar } from '@/components/PKILearning/common/lessonStepBar'

export interface Step {
  id: string
  title: string
  description: string | React.ReactNode
  code: string
  language: 'bash' | 'javascript'
  actionLabel?: string
  explanationTable?: {
    label: string
    value: string | React.ReactNode
    description: string | React.ReactNode
    /** The field's type, for a protocol field; the table gains a Type column when any row has one. */
    type?: string
  }[]
  diagram?: React.ReactNode
  customControls?: React.ReactNode
  /** Optional UX-layer fields (5G SUCI uses these; other modules leave unset) */
  phase?: string
  plainEnglish?: string[]
  attackerSidecar?: React.ReactNode
  isClimax?: boolean
  climaxBanner?: React.ReactNode
}

interface StepWizardProps {
  steps: Step[]
  currentStepIndex: number
  onNext: () => void
  onBack?: () => void
  /**
   * Skip step: go on without running this one. Always available; the step shows as skipped in the
   * strip until it is run. Left out, Skip step uses `onNext`, which a flow that gates Next on the
   * step having run must not do: it passes `onSkip` too.
   */
  onSkip?: () => void
  onComplete?: () => void
  /** What the last step's button says; default "Finish". */
  completeLabel?: string
  /**
   * Inside a lesson the lesson's bar replaces this footer's Back, Skip step and Next step, and the
   * last step's own button with it. A flow whose last button does something the bar cannot (it opens
   * the next variant of the flow) sets this so that button stays.
   */
  keepCompleteInLesson?: boolean
  onExecute: () => Promise<void>
  isExecuting: boolean
  /** Additional disabled condition for Execute (e.g. HSM not ready). */
  isExecuteDisabled?: boolean
  output: string | Record<string, string> | null
  error: string | null
  isStepComplete: boolean
  renderOutput?: (output: string | Record<string, string>) => React.ReactNode
  /** When true and step has plainEnglish, render the rail beside the terminal. */
  plainEnglishEnabled?: boolean
  /** Optional phase-label overrides passed through to PhaseProgress. */
  phaseLabels?: Partial<Record<string, string>>
  /** Names that should render a "canonical" badge on their tab header. */
  canonicalTabNames?: string[]
  /** Short explainer shown in a popover next to the dual-engine tabs. */
  tabExplainer?: string
}

export const StepWizard: React.FC<StepWizardProps> = ({
  steps,
  currentStepIndex,
  onNext,
  onBack,
  onSkip,
  onComplete,
  completeLabel,
  keepCompleteInLesson = false,
  onExecute,
  isExecuting,
  output,
  error,
  isStepComplete,
  renderOutput,
  plainEnglishEnabled = false,
  phaseLabels,
  canonicalTabNames,
  tabExplainer,
}) => {
  /* eslint-disable-next-line security/detect-object-injection */
  const step = steps[currentStepIndex]
  const outputRef = useRef<HTMLDivElement>(null)
  const [activeTabOverride, setActiveTabOverride] = React.useState<string | null>(null)
  const [explainerOpen, setExplainerOpen] = useState(false)
  // The strip's marks: a step that has run shows a tick, a step the learner skipped shows the skip
  // mark until it has run.
  const [doneIds, setDoneIds] = useState<string[]>([])
  const [skippedIds, setSkippedIds] = useState<string[]>([])

  // Reset override tracking if step changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveTabOverride(null)
  }, [currentStepIndex])

  useEffect(() => {
    if (outputRef.current) {
      // Anchoring to the top ensures newest prepended logs are instantly visible without scroll fatigue
      outputRef.current.scrollTop = 0
    }
  }, [output])

  // Calculate active tab dynamically
  const activeTab =
    activeTabOverride ||
    (output && typeof output === 'object'
      ? Object.keys(output).includes('SoftHSMv3')
        ? 'SoftHSMv3'
        : Object.keys(output)[0]
      : null)

  const last = currentStepIndex === steps.length - 1
  const skipStep = () => {
    if (isExecuting || last || !step) return
    setSkippedIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]))
    setDoneIds((prev) => prev.filter((id) => id !== step.id))
    ;(onSkip ?? onNext)()
  }
  // Inside a lesson the lesson's step bar steps through this flow (Back, Skip step, Next step), so
  // this footer keeps only the run button; on a Playground page the flow keeps its own bar.
  const inLesson = useLessonFlowBar({
    step: currentStepIndex,
    total: steps.length,
    nextDisabled: !isStepComplete || isExecuting,
    onBack: () => {
      if (!isExecuting) onBack?.()
    },
    onSkip: skipStep,
    onNext,
  })

  if (!step) return null

  // A step that has just run: ticked, and no longer skipped. (Derived from what the caller says
  // about the current step; set while rendering, which React allows for this component's own state.)
  if (isStepComplete && !doneIds.includes(step.id)) {
    setDoneIds((prev) => [...prev, step.id])
    setSkippedIds((prev) => prev.filter((id) => id !== step.id))
  }
  const phaseLabel = (phase?: string) =>
    phase ? (phaseLabels?.[phase] ?? phase.charAt(0).toUpperCase() + phase.slice(1)) : undefined

  return (
    <div className="w-full h-full flex flex-col">
      {/* Main Step Content - Full Width */}
      <div className="glass-panel border border-border rounded-xl p-4 sm:p-5 mb-4 flex flex-col">
        <StepStrip
          label="Steps"
          steps={steps.map((st) => ({
            id: st.id,
            label: st.title.replace(/^\d+\.\s*/, ''),
            detail: phaseLabel(st.phase),
          }))}
          currentId={step.id}
          doneIds={doneIds}
          skippedIds={skippedIds}
          className="mb-4"
        />

        {step.isClimax && (
          <div
            className="mb-3 rounded-lg border border-primary/30 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 px-3 py-2 flex items-center gap-2"
            role="note"
          >
            <Sparkles size={14} className="text-primary shrink-0" />
            <span className="text-xs sm:text-sm text-foreground/90">
              {step.climaxBanner ??
                'Decryption point — the network recovers the original identity.'}
            </span>
          </div>
        )}

        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">{step.title}</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-4">{step.description}</p>

        {step.attackerSidecar && <div className="mb-4">{step.attackerSidecar}</div>}

        {/* Optional diagram */}
        {step.diagram && <div className="mb-4">{step.diagram}</div>}

        {step.explanationTable && (
          <FieldTable
            title="Step fields"
            className="mb-4"
            rows={step.explanationTable.map((row) => ({
              field: row.label,
              value: row.value,
              meaning: row.description,
              type: row.type,
            }))}
          />
        )}
        <CodeSection code={step.code} language={step.language} className="mb-4" />

        {/* Custom Controls (if any) */}
        {step.customControls}

        <WizardFooter
          className="mt-auto border-t border-border pt-6"
          step={currentStepIndex + 1}
          total={steps.length}
          backOnFirst
          runOnly={inLesson}
          onBack={isExecuting ? undefined : onBack}
          onSkip={skipStep}
          onRunStep={!isStepComplete ? onExecute : undefined}
          runLabel={step.actionLabel ?? verbLabel('runStep')}
          running={isExecuting}
          hideNext={!isStepComplete}
          onNext={last ? (onComplete ?? onBack ?? onNext) : onNext}
          finishLabel={completeLabel}
        />
        {inLesson && keepCompleteInLesson && last && isStepComplete && (
          <div className="mt-2 flex">
            <RoleButton emphasis="secondary" onClick={onComplete ?? onBack}>
              {completeLabel ?? verbLabel('finish')}
            </RoleButton>
          </div>
        )}
      </div>

      {/* Terminal Output + optional Plain-English Rail (stacks <lg, side-by-side ≥lg) */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="bg-muted/30 border border-border rounded-xl overflow-hidden max-h-[350px] flex flex-col flex-1 min-w-0">
          <div className="bg-muted/20 border-b border-border">
            <div className="p-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Operation log</span>
              <div className="flex items-center gap-2">
                {isStepComplete && <CheckCircle size={14} className="text-success" />}
                {output && (
                  <CopyButton
                    text={
                      typeof output === 'object' ? (activeTab ? output[activeTab] : '') : output
                    }
                    label=""
                  />
                )}
              </div>
            </div>

            {/* Tabs for dual-engine output */}
            {output && typeof output === 'object' && (
              <div className="flex items-center px-2 gap-1 border-t border-border bg-background/50">
                {Object.keys(output).map((tab) => {
                  const isCanonical = canonicalTabNames?.some((n) => n === tab || tab.startsWith(n))
                  return (
                    <Button
                      key={tab}
                      variant="ghost"
                      onClick={() => setActiveTabOverride(tab)}
                      className={`px-3 py-1.5 h-auto text-xs font-medium rounded-t-lg border-b-2 transition-colors ${
                        activeTab === tab
                          ? 'border-primary text-primary bg-muted/40'
                          : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/20'
                      }`}
                    >
                      {tab}
                      {isCanonical && (
                        <span className="ml-1.5 text-[9px] font-mono uppercase tracking-wider text-primary border border-primary/40 rounded px-1 py-[1px]">
                          canonical
                        </span>
                      )}
                    </Button>
                  )
                })}
                {tabExplainer && (
                  <div className="relative ml-auto pr-2">
                    <Button
                      variant="ghost"
                      onClick={() => setExplainerOpen((v) => !v)}
                      onBlur={() => setTimeout(() => setExplainerOpen(false), 150)}
                      aria-expanded={explainerOpen}
                      aria-label="Explain the engine tabs"
                      title={tabExplainer}
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-primary"
                    >
                      <Info size={14} />
                    </Button>
                    {explainerOpen && (
                      <div
                        role="tooltip"
                        className="absolute right-0 top-full mt-1 z-20 w-64 p-2 rounded-md border border-border bg-background shadow-lg text-[11px] leading-relaxed text-foreground/90"
                      >
                        {tabExplainer}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            className="p-4 overflow-x-auto overflow-y-auto flex-1 min-h-[150px] max-h-[250px] font-mono text-sm"
            ref={outputRef}
            aria-live="polite"
            aria-label="Command output"
          >
            {output ? (
              renderOutput ? (
                renderOutput(typeof output === 'object' && activeTab ? output[activeTab] : output)
              ) : (
                <OutputFormatter
                  output={
                    typeof output === 'object' && activeTab ? output[activeTab] : (output as string)
                  }
                />
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-1 text-sm">
                <EmptyState thing="output" reason="not-recorded" />
                <p className="type-small" data-first-verb>
                  <span className="type-eyebrow">{verbLabel('next')}</span>{' '}
                  {step.actionLabel ?? verbLabel('runStep')}
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded text-status-error flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <pre className="whitespace-pre-wrap break-all break-words max-w-full text-xs sm:text-sm">
                  {error}
                </pre>
              </div>
            )}
          </div>
        </div>

        <PlainEnglishRail bullets={step.plainEnglish} enabled={plainEnglishEnabled} />
      </div>
    </div>
  )
}

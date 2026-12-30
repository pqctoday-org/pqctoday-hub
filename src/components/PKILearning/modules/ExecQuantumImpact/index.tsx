// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './sectionQuestions'
import { useState, useEffect, type FC } from 'react'
import { Expander, RoleButton, roleButtonClass } from '@/components/grammar'
import { Link } from 'react-router'
import { AlertTriangle, BookOpen, Rocket, ClipboardCheck } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { EXEC_GUIDE_DATA } from './data'
import { EXEC_QUANTUM_EXERCISES } from './exercises'
import { RoleWhyItMatters, RoleWhatToLearn, RoleHowToAct } from '../../common/roleGuide'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { ExecMandateClocksVisual } from './components/ExecMandateClocksVisual'
import { useModuleStore } from '@/store/useModuleStore'
import manifest from './manifest'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

const PARTS: WorkshopPart[] = [
  {
    id: 'why-it-matters',
    frame: {
      shows:
        'Six threat impacts for an executive, from harvest-now-decrypt-later and the CNSA 2.0 and EO 14412 milestones to board oversight, vendor dependence, buyer expectations and insurer questions, each with a severity, a timeframe and a worked scenario.',
      limits:
        'Severity labels, timeframes and scenarios are fixed authored text for a generic executive, not scored against your organization. Three of the scenarios are marked illustrative, and the board-liability one is not legal advice.',
      withYourTools:
        'Pick the threat that fits your sector, find where it is already named in your risk register or board papers, and write the question you would put to the owner of that risk.',
    },
    title: 'Step 1: Why It Matters',
    description:
      'Assess how the quantum threat impacts executive decision-making, governance, and organizational risk.',
    icon: AlertTriangle,
  },
  {
    id: 'what-to-learn',
    frame: {
      shows:
        'Eight executive skills across four categories that you rate from None to Advanced against fixed target levels, with a readiness percentage against those targets and links to the Learn modules for each skill.',
      limits:
        'The ratings are your own opinion and the percentage is simple arithmetic against author-set targets, not a test of what you know. Targets and module links are one fixed list for every executive.',
      withYourTools:
        'Rate yourself, then ask two colleagues who sit on the same governance forum to rate you on the same skills and compare where you differ.',
    },
    title: 'Step 2: What to Learn',
    description:
      'Identify knowledge gaps and build a personalized executive learning path for PQC readiness.',
    icon: BookOpen,
  },
  {
    id: 'how-to-act',
    frame: {
      shows:
        'A four-phase executive action plan, from this week to six months, with checklists, three quick wins and six success metrics, that you tick off and export as a Markdown file.',
      limits:
        'The actions and metric descriptions are fixed text for a generic executive, and the metric targets are marked as examples or left for your organization to set. Ticking a box records that you read the item, not that anything was done.',
      withYourTools:
        'Download the plan, put each unticked item into your task tracker with a named owner and a date, and replace the example metric targets with figures your organization has agreed.',
    },
    title: 'Step 3: How to Act',
    description:
      'Build a phased action plan with concrete milestones from this week through six months.',
    icon: Rocket,
  },
  {
    id: 'self-assessment',
    frame: {
      shows:
        'Nine Yes, No or Unknown questions about your organization, sorted into the decision drivers that apply and the questions that still need evidence.',
      limits:
        'It lists your own answers back and produces no score; the weights stored in the data file are not used here. An unanswered or Unknown item is shown as an open evidence question and never as low exposure.',
      withYourTools:
        'Take the open questions to the accountable teams and ask each to attach a document, such as an inventory export or a contract clause, before you use any answer in a board paper.',
    },
    title: 'Step 4: Organizational Evidence Scope',
    description:
      'Identify applicable decision drivers and unanswered evidence questions without turning an incomplete checklist into a risk score.',
    icon: ClipboardCheck,
  },
]

export function SelfAssessmentStep() {
  const items = EXEC_GUIDE_DATA.selfAssessment
  type Answer = 'yes' | 'no' | 'unknown'
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const markStepComplete = useModuleStore((s) => s.markStepComplete)
  const answered = Object.keys(answers).length
  const applicable = items.filter((item) => answers[item.id] === 'yes')
  const unknownItems = items.filter((item) => !answers[item.id] || answers[item.id] === 'unknown')
  const unknownCount = unknownItems.length
  const completionPct = Math.round((answered / items.length) * 100)

  useEffect(() => {
    if (answered === items.length && items.length > 0) {
      markStepComplete(manifest.id, 'self-assessment')
    }
  }, [answered, items.length, markStepComplete])

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">Organizational Evidence Scope</h3>
        <p className="text-sm text-muted-foreground">
          Answer every question with Yes, No, or Unknown. This educational checklist identifies
          decision drivers and evidence requests; it is not a risk score or audit. Scope evidence
          requests to operated business services (such as public portals, the records archiving and
          retrieval service, and software signing) rather than treating protected assets (such as
          long-lived retained records) as services, and keep Hub sample runs outside your evidence
          pack.
        </p>
        <div className="space-y-3">
          {items.map((item) => (
            <fieldset
              key={item.id}
              className="rounded-lg border border-border bg-muted/30 p-3 space-y-2"
            >
              <legend className="text-sm text-foreground leading-snug">{item.label}</legend>
              <div className="flex flex-wrap gap-2">
                {(['yes', 'no', 'unknown'] as const).map((answer) => {
                  const selected = answers[item.id] === answer
                  return (
                    <RoleButton
                      key={answer}
                      dense
                      emphasis={selected ? 'primary' : 'secondary'}
                      aria-pressed={selected}
                      onClick={() => setAnswers((current) => ({ ...current, [item.id]: answer }))}
                      className="capitalize"
                    >
                      {answer}
                    </RoleButton>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Evidence scope completed</span>
          <span className="type-stat">
            {answered}/{items.length}
          </span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 bg-primary"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <div className="space-y-1 text-xs text-muted-foreground" aria-live="polite">
          {answered === 0 ? (
            <p>No conclusion is shown until you answer. Unanswered never means low exposure.</p>
          ) : (
            <div className="space-y-3">
              <div>
                <p>
                  <strong className="text-foreground">Applicable drivers:</strong>{' '}
                  {applicable.length}
                </p>
                {applicable.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-foreground/80">
                    {applicable.map((item) => (
                      <li key={item.id}>{item.label}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p>
                  <strong className="text-foreground">Questions requiring evidence:</strong>{' '}
                  {unknownCount}
                </p>
                {unknownItems.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-foreground/80">
                    {unknownItems.map((item) => (
                      <li key={item.id}>
                        {item.label}{' '}
                        <span className="text-muted-foreground">
                          ({answers[item.id] === 'unknown' ? 'Marked Unknown' : 'Unanswered'})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p>
                Ask accountable teams to validate every Yes or Unknown before using it in a board
                decision or KPI.
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link to="/business/tools/kpi-dashboard" className={roleButtonClass('secondary')}>
            Build the executive measurement pack
          </Link>
          <Link to="/business/tools/program-charter" className={roleButtonClass('secondary')}>
            Draft discovery charter
          </Link>
          <Link to="/business/tools/audit-checklist" className={roleButtonClass('secondary')}>
            Review audit checklist
          </Link>
        </div>
      </div>
    </div>
  )
}

function ExercisesTab({ onGoToWorkshop }: { onGoToWorkshop: (step?: number) => void }) {
  return (
    <div className="w-full space-y-6">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Executive Exercises</h2>
        <p className="text-sm text-muted-foreground">
          Apply what you learned in the workshop to these executive-level scenarios. Open the
          executive decision checklist on each scenario to verify your framing against authority,
          scope, and evidence rules.
        </p>
      </div>
      <div className="space-y-4">
        {EXEC_QUANTUM_EXERCISES.map((exercise, idx) => {
          return (
            <div key={idx} className="glass-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="type-block-title">{exercise.title}</h3>
                <ExerciseStepButton
                  stepIndex={exercise.workshopStepIndex}
                  onClick={() => onGoToWorkshop(exercise.workshopStepIndex)}
                />
              </div>
              <p className="text-sm text-foreground/80">{exercise.prompt}</p>
              <div className="border-t border-border pt-3 space-y-2">
                <p className="text-xs text-muted-foreground italic">
                  Use all four workshop steps. Classify claims by authority, record Unknown where
                  evidence is missing, and carry only verified organizational measurements into the
                  KPI Dashboard.
                </p>
                <Expander compact title="Decision checklist">
                  <ul className="list-disc list-inside space-y-1.5 pt-2 border-t border-border text-xs text-foreground/90">
                    {exercise.decisionChecklist.map((point, pointIdx) => (
                      <li key={pointIdx}>{point}</li>
                    ))}
                  </ul>
                </Expander>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const ExecQuantumImpactModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Understand the quantum threat from an executive and governance perspective — why it matters, what to learn, and how to act."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<ExecMandateClocksVisual />} />}
    exercises={(api) => <ExercisesTab onGoToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <RoleWhyItMatters key={`why-${configKey}`} data={EXEC_GUIDE_DATA} />
        case 1:
          return <RoleWhatToLearn key={`what-${configKey}`} data={EXEC_GUIDE_DATA} />
        case 2:
          return (
            <RoleHowToAct moduleId={manifest.id} key={`how-${configKey}`} data={EXEC_GUIDE_DATA} />
          )
        case 3:
          return <SelfAssessmentStep key={`assess-${configKey}`} />
        default:
          return null
      }
    }}
  />
)

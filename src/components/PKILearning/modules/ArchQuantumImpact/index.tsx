// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { SECTION_QUESTIONS } from './sectionQuestions'
import { useState, type FC } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Rocket,
  ClipboardCheck,
  GitMerge,
  ShieldCheck,
} from 'lucide-react'
import { Introduction } from './components/Introduction'
import { StranglerFigArchitect } from './components/StranglerFigArchitect'
import { TrustHardwareSelector } from './components/TrustHardwareSelector'
import { ARCH_GUIDE_DATA } from './data'
import { ARCH_QUANTUM_EXERCISES } from './exercises'
import { RoleWhyItMatters, RoleWhatToLearn, RoleHowToAct } from '../../common/roleGuide'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { rolePracticeResources } from './content'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

const PARTS: WorkshopPart[] = [
  {
    id: 'why-it-matters',
    title: 'Step 1: Why It Matters',
    description:
      'Understand how the quantum threat impacts architecture decisions, key management, and infrastructure design.',
    icon: AlertTriangle,
    frame: {
      shows:
        "Six ways the quantum threat reaches a security architect's designs, from key-management infrastructure to crypto-agility debt, each with a severity, a time frame and a worked scenario.",
      limits:
        'The severity ratings, time frames and scenarios are authored judgments for a typical architect, and most scenarios are fictional. Only the handshake sizes quoted in the performance example are measured figures from a stated test setup.',
      withYourTools:
        'Pick the two threat cards closest to a system you design and write down which components in your own architecture diagram each one would touch.',
    },
  },
  {
    id: 'what-to-learn',
    title: 'Step 2: What to Learn',
    description: 'Identify architecture and design skills needed for quantum-safe systems.',
    icon: BookOpen,
    frame: {
      shows:
        'The skills a security architect needs for quantum-safe design, grouped by area, with a readiness percentage that follows your own self-ratings.',
      limits:
        'The skill list and target levels are authored, and the percentage only reflects how you rated yourself. It is not an assessment of what you can do.',
      withYourTools:
        'Show your self-ratings to a colleague who reviews your designs, and agree which one or two priority gaps to close first.',
    },
  },
  {
    id: 'how-to-act',
    title: 'Step 3: How to Act',
    description:
      'Build an architecture action plan from crypto mapping to reference architecture delivery.',
    icon: Rocket,
    frame: {
      shows:
        'A phased action plan for an architecture team, from mapping cryptographic touchpoints now to delivering a reference architecture in about six months, with quick wins, indicators of progress, and a Markdown export.',
      limits:
        'The phases, timings and indicators are a generic template, not tailored to your estate. Your check marks track only what you tick, and they do not verify that any work was done.',
      withYourTools:
        "Copy the plan into your team's tracker, give each item an owner and a date, and replace the generic indicators with ones you can measure in your own systems.",
    },
  },
  {
    id: 'self-assessment',
    title: 'Step 4: Architecture Readiness',
    description:
      'Score your architecture exposure across nine criteria to identify which systems need crypto-agility work first.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'A weighted nine-statement checklist that turns the traits of your architecture into an exposure score, with low, moderate and high bands at 40 and 70 percent.',
      limits:
        'The weights and band cut-offs are authored and unvalidated, so the score is a conversation starter, not a risk assessment. It cannot see your real systems, dependencies or data lifetimes.',
      withYourTools:
        'Answer the statements for one real system, then check each one you ticked against its configuration files and architecture decision records rather than from memory.',
    },
  },
  {
    id: 'strangler-fig',
    title: 'Step 5: Strangler Fig',
    description:
      'Model the gradual migration of a legacy monolithic service using a PQC API Gateway.',
    icon: GitMerge,
    frame: {
      shows:
        'A three-stage picture of the strangler fig pattern: legacy monolith, then a PQC API gateway intercepting traffic, then a PQC microservice taking over the new calls.',
      limits:
        'It is a diagram you click through, with no real traffic, gateway or cryptography behind it. It leaves out data migration, dual-running periods, rollback and testing, which carry most of the work in a real migration.',
      withYourTools:
        'Choose one legacy service of yours and sketch where a gateway would sit, which calls could move first, and what you would measure before cutting traffic over.',
    },
  },
  {
    id: 'trust-hardware',
    title: 'Step 6: Trust Hardware Selector',
    description:
      'Tell apart eight kinds of trust hardware, compare them side by side, and choose between them.',
    icon: ShieldCheck,
    frame: {
      shows:
        "Eight kinds of trust hardware (TPM 2.0, Caliptra, Tessera, hardware HSM, cloud HSM, confidential computing, a DPU you buy and a cloud operator's DPU) compared from cited sources, with a pick-the-right-one exercise and a view of how they combine.",
      limits:
        'Statements are drawn from the cited documents and mark where products differ. The cells are not like for like, post-quantum status is as of the sources read, and “not published” means the sources do not say, not that a feature is absent.',
      withYourTools:
        'For one trust device in your estate, read its current datasheet and certificate and note which post-quantum algorithms it supports, then compare that with the card here.',
    },
  },
]

function SelfAssessmentStep() {
  const items = ARCH_GUIDE_DATA.selfAssessment
  const maxScore = items.reduce((sum, item) => sum + item.weight, 0)
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const score = items.reduce((sum, item) => sum + (checked[item.id] ? item.weight : 0), 0)
  const pct = Math.round((score / maxScore) * 100)

  const band =
    pct >= 70
      ? { label: 'High Exposure', color: 'text-status-error' }
      : pct >= 40
        ? { label: 'Moderate Exposure', color: 'text-status-warning' }
        : { label: 'Low Exposure', color: 'text-status-success' }

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <h2 className="type-section-title">Architecture Crypto Exposure Checklist</h2>
        <p className="text-sm text-muted-foreground">
          Check every statement that applies to your architecture. Your score reflects how much
          rework PQC migration will require across your systems.
        </p>
        <div className="space-y-3">
          {items.map((item) => (
            <label
              key={item.id}
              className="flex items-start gap-3 cursor-pointer max-md:min-h-touch"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={!!checked[item.id]}
                onChange={() => toggle(item.id)}
              />
              <div
                aria-hidden="true"
                className={`mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors
                  ${checked[item.id] ? 'border-primary bg-primary' : 'border-border bg-background'}`}
              >
                {checked[item.id] && (
                  <svg className="w-3 h-3 text-background" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <span className="text-sm text-foreground leading-snug">{item.label}</span>
              <span className="ml-auto text-xs text-muted-foreground flex-shrink-0">
                +{item.weight}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Your exposure score</span>
          <span className={`type-stat ${band.color}`}>
            {score}/{maxScore} — {band.label}
          </span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${pct >= 70 ? 'bg-status-error' : pct >= 40 ? 'bg-status-warning' : 'bg-status-success'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {pct >= 70
            ? 'High architectural exposure. Prioritize adding a cryptographic abstraction layer and auditing your PKI and KMS designs now.'
            : pct >= 40
              ? 'Moderate exposure. Focus on identifying which system boundaries carry the most cryptographic coupling.'
              : 'Lower direct exposure. Review your dependency graph for cryptography that your dependencies rely on, and document current choices as ADRs.'}
        </p>
      </div>
    </div>
  )
}

function ExercisesTab({ onOpenWorkshopStep }: { onOpenWorkshopStep: (step: number) => void }) {
  return (
    <div className="w-full space-y-6">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Architecture Exercises</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Apply what you learned in the workshop to these architecture-focused scenarios. Each
          exercise links directly to the most relevant workshop step and highlights what to verify
          with your own production tools.
        </p>
        <div className="space-y-4">
          {ARCH_QUANTUM_EXERCISES.map((exercise, idx) => (
            <div key={idx} className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <h3 className="type-block-title">{exercise.title}</h3>
                <ExerciseStepButton
                  stepIndex={exercise.recommendedStep}
                  onClick={() => onOpenWorkshopStep(exercise.recommendedStep)}
                />
              </div>
              <p className="text-sm text-foreground/80">{exercise.prompt}</p>
              <div className="bg-muted/50 rounded-lg p-3 border border-border space-y-1.5 text-xs text-muted-foreground">
                <p>
                  <strong className="text-foreground">Decision focus:</strong>{' '}
                  {exercise.decisionFocus}
                </p>
                <p>
                  <strong className="text-foreground">Production evidence to verify:</strong>{' '}
                  {exercise.evidenceToVerify}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const ArchQuantumImpactModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Understand how the quantum threat impacts system architecture, key management, and infrastructure design decisions."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => <ExercisesTab onOpenWorkshopStep={(step) => api.goToWorkshop(step)} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return (
            <RoleWhyItMatters
              key={`why-${configKey}`}
              data={ARCH_GUIDE_DATA}
              practiceResources={rolePracticeResources}
            />
          )
        case 1:
          return <RoleWhatToLearn key={`what-${configKey}`} data={ARCH_GUIDE_DATA} />
        case 2:
          return (
            <RoleHowToAct moduleId={manifest.id} key={`how-${configKey}`} data={ARCH_GUIDE_DATA} />
          )
        case 3:
          return <SelfAssessmentStep key={`assess-${configKey}`} />
        case 4:
          return <StranglerFigArchitect key={`strangler-${configKey}`} />
        case 5:
          return <TrustHardwareSelector key={`trust-hardware-${configKey}`} />
        default:
          return null
      }
    }}
  />
)

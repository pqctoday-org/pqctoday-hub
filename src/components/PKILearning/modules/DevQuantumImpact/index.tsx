// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { useState, type FC } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, ArrowRight, BookOpen, Rocket, ClipboardCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Introduction } from './components/Introduction'
import { StackMigrationDiffs } from './components/StackMigrationDiffs'
import { DEV_GUIDE_DATA } from './data'
import { DEV_QUANTUM_EXERCISES } from './exercises'
import { RoleWhyItMatters, RoleWhatToLearn, RoleHowToAct } from '../../common/roleGuide'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { rolePracticeResources } from './content'

const PARTS: WorkshopPart[] = [
  {
    id: 'why-it-matters',
    title: 'Step 1: Why It Matters',
    description:
      'Understand how the quantum threat impacts the code you write, the libraries you use, and the protocols you integrate.',
    icon: AlertTriangle,
    frame: {
      shows:
        'Six developer-facing impacts of the quantum threat, from library transitions to TLS handshake size, each with a worked scenario and sizes taken from a measured handshake capture.',
      limits:
        'The scenarios use fictional gateways, proxies and tokens, and the JWT sizes are placeholders for the algorithms named, not signed or verified tokens, while the TLS sizes come from one sample capture. Your own limits and peers decide what actually breaks.',
      withYourTools:
        'Connect to a server you control with openssl s_client -connect host:443 -groups X25519MLKEM768 (OpenSSL 3.5 or later) and read the negotiated group in the output.',
    },
  },
  {
    id: 'what-to-learn',
    title: 'Step 2: What to Learn',
    description: 'Identify the PQC skills and knowledge gaps that developers need to close.',
    icon: BookOpen,
    frame: {
      shows:
        'Where you stand on eight developer skills, from PQC algorithms to testing, scored against fixed target levels, with linked modules for each gap.',
      limits:
        'The score comes only from your own ratings and the target levels written into this module. It tests no knowledge, and the ratings are not saved when you leave the step.',
      withYourTools:
        'Pick your two biggest gaps and write the next concrete step for each in your team tracker, such as reading the ML-KEM API of the crypto library you already use.',
    },
  },
  {
    id: 'how-to-act',
    title: 'Step 3: How to Act',
    description:
      'Build a practical action plan from auditing your crypto usage to deploying hybrid TLS.',
    icon: Rocket,
    frame: {
      shows:
        'A phased action plan for developers, from auditing crypto usage to a hybrid TLS pilot, with before and after code diffs for Go, OpenSSL, Node.js and Java.',
      limits:
        'The diffs are fixed reference code for late-2026 runtimes. They are not compiled or run here, and each states what it does not verify, such as proxy behaviour, FIPS scope and buffer sizes.',
      withYourTools:
        'Search your repository for the key-exchange and signature calls the diff replaces, list them in the exported plan, and assert the negotiated group in one staging test.',
    },
  },
  {
    id: 'self-assessment',
    title: 'Step 4: Skill Self-Assessment',
    description:
      'Check nine statements about the code you write to see how exposed it is to the quantum transition and where to focus first.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'A weighted exposure score from nine yes-or-no statements about the code you write, banded into low, moderate and high exposure.',
      limits:
        'The weights and the band cut-offs at 40 and 70 percent are fixed by this module, not derived from any standard. The score reflects your answers, not a scan of your code.',
      withYourTools:
        'Check each statement against your repository, for example by searching for the TLS and JWT libraries you import, then re-score from what you found.',
    },
  },
]

function SelfAssessmentStep() {
  const items = DEV_GUIDE_DATA.selfAssessment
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
      <div className="glass-panel p-6 space-y-4">
        <h3 className="type-block-title">Developer PQC Exposure Checklist</h3>
        <p className="text-sm text-muted-foreground">
          Check every statement that applies to your current work. Your score reflects how much of
          your codebase is directly at risk from the quantum transition.
        </p>
        <div className="space-y-3">
          {items.map((item) => (
            <label
              key={item.id}
              className="flex items-start gap-3 cursor-pointer group max-md:min-h-touch"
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
                  ${checked[item.id] ? 'border-primary bg-primary' : 'border-border bg-background group-hover:border-primary/60'}`}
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

      <div className="glass-panel p-6 space-y-3">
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
            ? 'Your codebase has significant PQC exposure. Prioritize crypto inventory and abstraction layer work now.'
            : pct >= 40
              ? 'Moderate exposure. Start with a crypto inventory and schedule a hybrid TLS pilot.'
              : 'Low direct exposure. Review your dependencies and monitor library PQC roadmaps.'}
        </p>
      </div>
    </div>
  )
}

function ExercisesTab({ onGoToWorkshop }: { onGoToWorkshop: (step?: number) => void }) {
  return (
    <div className="w-full space-y-6">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Developer Exercises</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Apply what you learned in the workshop to these developer-focused scenarios.
        </p>
        <div className="divide-y divide-border">
          {DEV_QUANTUM_EXERCISES.map((exercise, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-3">
              <h3 className="type-block-title">{exercise.title}</h3>
              <p className="text-sm text-foreground/80">{exercise.prompt}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onGoToWorkshop(exercise.step)}
                  className="gap-1.5 border-primary text-primary hover:bg-primary/10"
                >
                  {exercise.cta} <ArrowRight size={13} />
                </Button>
                {exercise.links?.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    {link.label} <ArrowRight size={13} />
                  </Link>
                ))}
              </div>
              <p className="type-small text-muted-foreground italic">
                Use Why It Matters (Step 1), What to Learn (Step 2), How to Act (Step 3), and Skill
                Self-Assessment (Step 4) in the Workshop tab to model your response.
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const DevQuantumImpactModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    description="Understand how the quantum threat impacts your code, libraries, and protocols — and what to do about it."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => <ExercisesTab onGoToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return (
            <RoleWhyItMatters
              key={`why-${configKey}`}
              data={DEV_GUIDE_DATA}
              practiceResources={rolePracticeResources}
            />
          )
        case 1:
          return <RoleWhatToLearn key={`what-${configKey}`} data={DEV_GUIDE_DATA} />
        case 2:
          return (
            <div key={`how-${configKey}`} className="space-y-6">
              <RoleHowToAct moduleId={manifest.id} data={DEV_GUIDE_DATA} />
              <StackMigrationDiffs />
            </div>
          )
        case 3:
          return <SelfAssessmentStep key={`assess-${configKey}`} />
        default:
          return null
      }
    }}
  />
)

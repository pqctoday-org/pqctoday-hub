// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Building2, ChevronRight, MonitorPlay, Play, type LucideIcon } from 'lucide-react'
import { Expander, RoleButton, roleButtonClass } from '@/components/grammar'
import { PageHeader } from '@/components/grammar/parts'
import { Button } from '@/components/ui/button'
import type { PersonaId } from '@/data/learningPersonas'
import {
  FRAMEWORK_AUTHOR,
  FRAMEWORK_LICENSE,
  FRAMEWORK_NAME,
  FRAMEWORK_URL,
  FRAMEWORK_VERSION,
} from '@/data/frameworkPhases'
import { SAMPLE_ORG_INPUT } from './sampleOrganisation'
import { markSimResume } from './simChrome'

/** What each role does here: the line under the title, and how "More" describes the run. */
const ROLE_COPY: Partial<Record<PersonaId, { summary: string; run: string }>> = {
  ops: {
    summary:
      'Rehearse a phased IT Ops rollout runbook on a sample organization, or use your own organization.',
    run: 'Play the phased IT Ops rollout runbook',
  },
  developer: {
    summary:
      'Walk a hands-on developer migration lab across inventory, builds, and testing, or use your own organization.',
    run: 'Step through the developer migration lab',
  },
  architect: {
    summary:
      'Model end-to-end cryptographic architecture trade-offs on a sample organization, or use your own organization.',
    run: 'Explore the cryptographic architecture transition',
  },
  researcher: {
    summary:
      'Examine a full cryptographic transition scenario and algorithm migration trade-offs, or use your own organization.',
    run: 'Inspect the end-to-end cryptographic transition',
  },
  'cert-engineer': {
    summary:
      'Trace validation, certification, and compliance gates across a PQC transition, or use your own organization.',
    run: 'Step through the validation and certification milestones',
  },
  grc: {
    summary:
      'Map regulatory deadlines, audit evidence, and governance milestones on a sample organization, or use your own organization.',
    run: 'Review regulatory and governance milestones',
  },
}
const DEFAULT_COPY = {
  summary:
    'Lead an organization through its move to post-quantum cryptography, one decision at a time.',
  run: 'Play the whole migration',
}

const choiceClass = (primary: boolean) =>
  `flex h-auto min-h-[76px] w-full items-center justify-start gap-3.5 whitespace-normal rounded-[6px] border px-4 py-3 text-left no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid ${
    primary
      ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
      : 'border-border bg-card text-foreground hover:bg-muted hover:text-foreground'
  }`

function ChoiceBody({
  icon: Icon,
  title,
  line,
  primary = false,
}: {
  icon: LucideIcon
  title: string
  line: string
  primary?: boolean
}) {
  const tone = primary ? '' : 'text-primary'
  return (
    <>
      <Icon size={26} aria-hidden="true" className={`shrink-0 ${tone}`} />
      <span className="min-w-0 flex-1">
        <span className="block type-body font-bold">{title}</span>
        <span
          className={`block type-small font-normal leading-snug ${
            primary ? '' : 'text-muted-foreground'
          }`}
        >
          {line}
        </span>
      </span>
      <ChevronRight size={20} aria-hidden="true" className={`shrink-0 ${tone}`} />
    </>
  )
}

/**
 * The simulation's start screen, shown until there is an organisation to play. Three choices,
 * each saying what it does, with playing first for every role.
 */
export function SimStartScreen({
  persona,
  phaseCount,
  taskCount,
  firstGoalTaskCount,
  introMinutes,
  overviewMinutes,
  hasReport,
  onPlaySample,
  onWatch,
  onImport,
  fileInput,
}: {
  persona: PersonaId | null
  phaseCount: number
  /** Every task in the game, and the tasks up to the first win screen (all phases cleared). */
  taskCount?: number
  firstGoalTaskCount?: number
  introMinutes: number
  overviewMinutes: number
  hasReport: boolean
  onPlaySample: () => void
  onWatch: () => void
  onImport: () => void
  fileInput: ReactNode
}) {
  // eslint-disable-next-line security/detect-object-injection -- persona is the typed PersonaId union
  const copy = (persona && ROLE_COPY[persona]) || DEFAULT_COPY
  return (
    // Centred with auto margins, not items-center: on a screen shorter than the content the
    // margins collapse to zero, so it starts below the header and the page scrolls.
    <main
      className="flex min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:p-6"
      data-testid="sim-start-main"
    >
      <div className="m-auto w-full max-w-[560px]" data-testid="sim-start-card">
        <PageHeader
          title="Run a quantum-safe migration"
          titleClassName="page-title"
          summary={copy.summary}
        />
        <section aria-label="Choose how to start" className="mt-4 space-y-2.5">
          <Button
            type="button"
            variant="ghost"
            onClick={onPlaySample}
            className={choiceClass(true)}
          >
            <ChoiceBody
              primary
              icon={Play}
              title="Play with a sample company"
              line={`${SAMPLE_ORG_INPUT.industry}, ${SAMPLE_ORG_INPUT.country}. You make the decisions.`}
            />
          </Button>
          <Button type="button" variant="ghost" onClick={onWatch} className={choiceClass(false)}>
            <ChoiceBody
              icon={MonitorPlay}
              title="Watch a guided tour"
              line={`${SAMPLE_ORG_INPUT.industry}, ${SAMPLE_ORG_INPUT.country}. ${introMinutes}-minute intro or ${overviewMinutes}-minute overview.`}
            />
          </Button>
          <Link to="/assess" onClick={() => markSimResume()} className={choiceClass(false)}>
            <ChoiceBody
              icon={Building2}
              title="Use my own organization"
              line="Answer the assessment first"
            />
          </Link>
          <div className="flex flex-wrap gap-x-5">
            {/* A saved run carries its own scenario, so it opens without an assessment. */}
            <RoleButton emphasis="quiet" className="min-h-touch px-0" onClick={onImport}>
              Import a saved run
            </RoleButton>
            {hasReport && (
              <Link
                to="/report"
                onClick={() => markSimResume()}
                className={roleButtonClass('quiet', false, 'min-h-touch px-0')}
              >
                View report
              </Link>
            )}
            {fileInput}
          </div>
        </section>
        <footer className="mt-1 border-t border-border pt-3 type-small text-muted-foreground">
          <p>
            A planning exercise with illustrative data. It does not scan or verify your
            organization.
          </p>
          {taskCount !== undefined && firstGoalTaskCount !== undefined && (
            <p className="mt-1" data-testid="sim-start-size">
              A long game: {phaseCount} phases, about {taskCount} tasks. Clearing every phase, the
              first finish line, takes about {firstGoalTaskCount}. Progress is saved on this device.
            </p>
          )}
          <Expander compact title="More">
            <div className="space-y-2" data-testid="sim-landing-length">
              <p>
                Explore migration priorities and delivery choices using a fictional organization, or
                the sector, size and jurisdiction you entered in an assessment. It does not scan
                your business or verify its exposure or costs.
              </p>
              <p>
                {copy.run} across all {phaseCount} phases, or watch the {overviewMinutes}-minute
                guided overview (or the {introMinutes}-minute intro). The overview explores
                decisions and sample documents. The full migration game adds a simulation maturity
                score and run grade. These describe the exercise, not verified organizational
                readiness.
              </p>
            </div>
          </Expander>
          <p className="mt-1">
            Based on the{' '}
            <a
              href={FRAMEWORK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-legible underline underline-offset-2"
            >
              {FRAMEWORK_NAME} {FRAMEWORK_VERSION}
            </a>{' '}
            by {FRAMEWORK_AUTHOR}, {FRAMEWORK_LICENSE}
          </p>
        </footer>
      </div>
    </main>
  )
}

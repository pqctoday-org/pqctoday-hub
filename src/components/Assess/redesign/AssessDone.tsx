// SPDX-License-Identifier: AGPL-3.0-only
//
// Completion screen — hands off to the report; on fast track it foreshadows the
// genuinely-locked sections with the gold fast→full upgrade affordance.
import React from 'react'
import { FileBarChart, RotateCcw } from 'lucide-react'
import {
  CardGrid,
  Chip,
  LearningFrame,
  PageSection,
  RoleButton,
  StepPage,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { PILOT_ASSESS } from '@/data/pilotGrammarCopy'
import { FAST_LOCKED_COUNT } from './reportContract'
import { RENDER_ORDER_QUICK, RENDER_ORDER_FULL, type AssessTrack } from './assessFlowModel'
import { useAssessmentResultStore } from '../../../store/useAssessmentResultStore'
import { useAssessmentFormStore } from '../../../store/useAssessmentFormStore'
import { twoTrackFromAssess } from '../../../simulation/assessBridge'
import { indicativeMaturity, MATURITY_LEVELS } from '../../../data/maturityModel'

const REMAINING_FULL_QUESTIONS = RENDER_ORDER_FULL.length - RENDER_ORDER_QUICK.length

interface AssessDoneProps {
  /** The page header and the notice band (the step shape's first two slots). */
  header?: React.ReactNode
  notice?: React.ReactNode
  mode: AssessTrack
  onViewReport: () => void
  onRetake: () => void
  /** Fast track only — resume into the full track at the first full-only question. */
  onContinueToFull: () => void
  /** WP5.6 — the indicative maturity band's "play the simulation" link. */
  onPlaySimulation: () => void
}

export const AssessDone: React.FC<AssessDoneProps> = ({
  header,
  notice,
  mode,
  onViewReport,
  onRetake,
  onContinueToFull,
  onPlaySimulation,
}) => {
  const isFast = mode === 'quick'
  // WP5.6 — read-only reuse of assessBridge/maturityModel primitives already
  // built for the simulation, surfaced here so /assess stops dead-ending two
  // diagnostics the assessment already computes. Both undefined-safe: a plan
  // with neither actions nor effort yields no two-track section at all.
  const lastResult = useAssessmentResultStore((s) => s.lastResult)
  const sourceInputKey = useAssessmentResultStore((s) => s.sourceInputKey)
  const assessmentStatus = useAssessmentFormStore((s) => s.assessmentStatus)
  // Only show sequencing computed from THESE answers: while this run's result is still
  // being computed, `lastResult` can be the previous run's.
  const currentInput = useAssessmentFormStore.getState().getInput()
  const resultIsCurrent =
    !!lastResult && !!currentInput && sourceInputKey === JSON.stringify(currentInput)
  const twoTrack = resultIsCurrent && lastResult ? twoTrackFromAssess(lastResult) : undefined
  // Reaching this screen means an assessment was completed, which is what Level 1 records.
  const maturity = indicativeMaturity(assessmentStatus === 'complete' || !!lastResult)
  const maturityLevel = MATURITY_LEVELS[maturity.overall]

  const cards: GridCard[] = []
  if (currentInput?.currentCryptoUnknown) {
    cards.push({
      id: 'inventory',
      title: 'Cryptographic inventory needed',
      body: (
        <span className="type-small text-muted-foreground">
          You marked your current algorithms as unknown. The report uses conservative exposure
          assumptions and recommends starting an inventory of your systems, services and
          dependencies.
        </span>
      ),
    })
  }
  if (isFast) {
    cards.push({
      id: 'locked',
      title: `${FAST_LOCKED_COUNT} report sections are still locked`,
      chips: <Chip family="category" word="Fast track" />,
      body: (
        <span className="type-small text-muted-foreground">
          Your per-domain risk breakdown &amp; progress-over-time tracking unlock with{' '}
          {REMAINING_FULL_QUESTIONS} more questions.
        </span>
      ),
      action: { label: 'Continue →', onClick: onContinueToFull },
    })
  }

  const twoTrackCards: GridCard[] = twoTrack
    ? [twoTrack.trackA, twoTrack.trackB].map((t) => ({
        id: t.id,
        title: t.label,
        chips: t.id === twoTrack.leadTrack ? <Chip family="category" word="Lead" /> : undefined,
        body: (
          <span className="type-small text-muted-foreground">
            {t.focus} {t.actions.length} action{t.actions.length === 1 ? '' : 's'} ·{' '}
            {t.effort.length} effort item{t.effort.length === 1 ? '' : 's'}
          </span>
        ),
      }))
    : []

  // WP5.6 — modest, closed-by-default diagnostic preview, after the completion content.
  const sections: ShapeSection[] = [
    {
      id: 'diagnostics',
      level: 'evidence',
      title: 'Diagnostic preview — sequencing & maturity',
      summary: 'What the assessment already computes, before you open the report',
      content: (
        <div className="flex flex-col gap-3">
          <div>
            <p className="type-eyebrow">Indicative program maturity (Hub simulation)</p>
            <p className="type-body font-semibold">
              Level {maturity.overall} — {maturityLevel.name}
            </p>
            <p className="type-small text-muted-foreground">
              {maturityLevel.description}. Indicative Hub milestone only — completing this
              self-assessment records Level 1 awareness; Levels 2–5 in the Hub track practice inside
              the{' '}
              <RoleButton emphasis="quiet" dense onClick={onPlaySimulation}>
                PQC migration simulation
              </RoleButton>{' '}
              and do not certify real-world organizational maturity.
            </p>
          </div>
          {twoTrack && (
            <div className="flex flex-col gap-2">
              <CardGrid
                title="Two-track sequencing"
                description={twoTrack.summary}
                cards={twoTrackCards}
              />
            </div>
          )}
        </div>
      ),
    },
  ]

  return (
    <StepPage
      header={header}
      notice={notice}
      step={
        <PageSection
          title="Assessment complete"
          description={
            isFast
              ? 'Your fast-track report is ready — risk score, key findings, threat landscape, assessment profile, compliance impact and recommended actions.'
              : 'Your full report is ready — every section unlocked, including the per-domain breakdown, algorithm migration map, dated roadmap and progress trending.'
          }
        >
          {cards.length > 0 && (
            <CardGrid title="Before you open the report" hideTitle cards={cards} />
          )}
          <div className="flex flex-wrap gap-3">
            <RoleButton emphasis="secondary" onClick={onRetake}>
              <RotateCcw size={14} aria-hidden="true" />
              Retake
            </RoleButton>
            <RoleButton emphasis="primary" onClick={onViewReport}>
              <FileBarChart size={16} aria-hidden="true" />
              View my risk report
            </RoleButton>
          </div>
          <LearningFrame
            shows={
              isFast
                ? 'A fast-track prioritization model derived from your 6 self-reported inputs and stated defaults, highlighting exposure drivers, compliance milestones, and next Hub steps.'
                : 'A full prioritization model derived from your 13 self-reported inputs and stated defaults, including per-domain scores, HNDL/HNFL risk windows, and an illustrative roadmap.'
            }
            limits="Does not scan your network, audit your cryptographic libraries, verify FIPS 140-3 validation, or establish legal compliance for any deployed system."
            withYourTools={PILOT_ASSESS.nextActionOwnTools}
          />
        </PageSection>
      }
      sections={sections}
    />
  )
}

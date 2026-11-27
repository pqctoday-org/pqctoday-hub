// SPDX-License-Identifier: AGPL-3.0-only
//
// The top of the report, in the page mockup's four blocks: Executive summary (four tiles), Do this
// first (three cards), the CSWP.39 view of the report, and the Prioritised backlog (a box that
// says what the full assessment adds, on a fast-track report). The sections of the full report
// follow below it.
import { useNavigate } from 'react-router'
import { BlockFrame, CardGrid, StatTiles, verbLabel, type GridCard } from '@/components/grammar'
import { logEvent, personaLabel } from '@/utils/analytics'
import { getUrgencyTier } from '@/hooks/assessment/urgencyTiers'
import type { AssessmentResult } from '@/hooks/assessmentTypes'
import { TRACK_INFO } from '@/components/Assess/redesign/assessFlowModel'
import { ReportCswp39Nav } from './ReportCswp39Nav'

/** How many of the assessment's questions the answers cover (a "not sure" is an answer). */
export function answersGiven(profile: NonNullable<AssessmentResult['assessmentProfile']>): number {
  const has = (v?: string | string[]) => (Array.isArray(v) ? v.length > 0 : !!v)
  const steps: boolean[] = [
    has(profile.industry),
    has(profile.country),
    has(profile.algorithmsSelected) || has(profile.algorithmCategories) || profile.algorithmUnknown,
    has(profile.sensitivityLevels) || profile.sensitivityUnknown,
    has(profile.complianceFrameworks) || profile.complianceUnknown,
    has(profile.migrationStatus) || profile.migrationUnknown,
  ]
  if (profile.mode === 'comprehensive')
    steps.push(
      has(profile.useCases) || profile.useCasesUnknown,
      has(profile.retentionPeriods) || profile.retentionUnknown,
      has(profile.credentialLifetimes) || profile.credentialLifetimeUnknown,
      has(profile.systemScale) || profile.scaleUnknown,
      has(profile.cryptoAgility) || profile.agilityUnknown,
      has(profile.infrastructure) || profile.infrastructureUnknown,
      has(profile.timelinePressure) || profile.timelineUnknown
    )
  return steps.filter(Boolean).length
}

const scrollToSection = (id: string) =>
  document.getElementById(`report-section-${id}`)?.scrollIntoView({ behavior: 'smooth' })

interface ReportSummaryProps {
  result: AssessmentResult
  /** The report is a shared snapshot or the sample: the answers shown are the sender's. */
  shared: boolean
}

export function ReportSummary({ result, shared }: ReportSummaryProps) {
  const navigate = useNavigate()
  const profile = result.assessmentProfile
  const comprehensive = profile?.mode === 'comprehensive'
  const tier = getUrgencyTier(result.riskScore)
  // "Tier 2 — Plan & pilot": the number is the tile's value, the name its label.
  const [tierNumber, tierName] = tier.label.split(' — ')
  const total = TRACK_INFO.comprehensive.count

  const tiles = [
    {
      id: 'tier',
      value: tierNumber,
      label: tierName ?? tier.label,
      action: 'See the list ›',
      onSelect: () => scrollToSection('riskScore'),
    },
    ...(profile
      ? [
          {
            id: 'answers',
            value: `${answersGiven(profile)} / ${total}`,
            label: 'answers given',
            action: 'See the list ›',
            onSelect: () => scrollToSection('assessmentProfile'),
          },
          {
            id: 'type',
            value: comprehensive ? 'Full' : 'Fast',
            label: 'report type',
            action: 'See the list ›',
            onSelect: () => scrollToSection('assessmentProfile'),
          },
        ]
      : []),
    {
      id: 'algorithms',
      value: String(result.algorithmMigrations.length),
      label: 'quantum-vulnerable algorithms found',
      action: 'See the list ›',
      onSelect: () => scrollToSection('algorithmMigration'),
    },
  ]

  const actionCards: GridCard[] = result.recommendedActions.slice(0, 3).map((a, i) => ({
    id: `action-${a.priority}`,
    title: a.action,
    body:
      a.category === 'immediate'
        ? 'Immediate · do now'
        : a.category === 'short-term'
          ? 'Short-term · this quarter'
          : 'Long-term · plan it',
    action: {
      label: `${verbLabel('open')} ›`,
      ariaLabel: `${verbLabel('open')} ${a.action}`,
      onClick: () => {
        logEvent(
          'Top Three Actions',
          'Action Clicked',
          personaLabel(`report:${i + 1}:action-${a.priority}`)
        )
        const to = a.relatedModule || '#report-section-recommendedActions'
        if (to.startsWith('#'))
          document.getElementById(to.slice(1))?.scrollIntoView({ behavior: 'smooth' })
        else navigate(to)
      },
    },
  }))

  return (
    <div className="flex flex-col gap-5 print:hidden" data-testid="report-summary">
      <StatTiles
        title="Executive summary"
        hideTitle={false}
        aside="from your answers"
        tiles={tiles}
      />
      {actionCards.length > 0 && (
        <CardGrid
          title="Do this first"
          hideTitle={false}
          aside="from your report"
          cards={actionCards}
        />
      )}
      <ReportCswp39Nav />
      {!comprehensive && (
        <BlockFrame
          title="Prioritised backlog"
          hideTitle={false}
          aside="needs the full assessment"
          status="empty"
          emptyTitle="No backlog yet."
          emptyNote="The backlog (Action · Phase · Owner · Framework · Deadline) is built from the full 13-step assessment."
          emptyAction={shared ? undefined : { label: 'Finish the assessment', href: '/assess' }}
        />
      )}
    </div>
  )
}

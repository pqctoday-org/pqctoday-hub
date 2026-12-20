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

interface ReportSummaryProps {
  result: AssessmentResult
  /** The report is a shared snapshot or the sample: the answers shown are the sender's. */
  shared: boolean
  /** True when the report is the worked-example sample rather than a shared snapshot. */
  sample?: boolean
  /** Opens "The full report" and scrolls to one of its sections (by section id, e.g. `riskScore`). */
  reveal?: (sectionId: string) => void
}

/** Without a closed section around the report: the section is in the page, so scroll to it. */
const revealInPage = (id: string) =>
  document.getElementById(`report-section-${id}`)?.scrollIntoView({ behavior: 'smooth' })

/** The two parts of the summary: `tiles` (At a glance) and `main` (Do this first, the CSWP.39 view, the backlog). */
export function ReportSummary({
  result,
  shared,
  sample = false,
  reveal = revealInPage,
  part = 'all',
}: ReportSummaryProps & { part?: 'tiles' | 'main' | 'all' }) {
  const navigate = useNavigate()
  const profile = result.assessmentProfile
  const comprehensive = profile?.mode === 'comprehensive'
  const tier = getUrgencyTier(result.riskScore)
  // "Tier 2 — Plan & pilot": the number is the tile's value, the name its label.
  const [tierNumber, tierName] = tier.label.split(' — ')
  const total = TRACK_INFO.comprehensive.count

  const vulnerableCount = result.algorithmMigrations.filter(
    (a) => a.quantumVulnerable !== false
  ).length

  const tiles = [
    {
      id: 'tier',
      value: tierNumber,
      label: tierName ?? tier.label,
      action: 'See priority index ›',
      onSelect: () => reveal('riskScore'),
    },
    ...(profile
      ? [
          {
            id: 'answers',
            value: `${answersGiven(profile)} / ${comprehensive ? total : TRACK_INFO.quick.count}`,
            label: comprehensive
              ? 'answers given'
              : `Fast answers given · ${answersGiven(profile)} of ${total} overall`,
            action: 'See answers ›',
            onSelect: () => reveal('assessmentProfile'),
          },
          {
            id: 'type',
            value: comprehensive ? 'Full' : 'Fast',
            label: 'report type',
            action: 'See profile ›',
            onSelect: () => reveal('assessmentProfile'),
          },
        ]
      : []),
    {
      id: 'algorithms',
      value: String(vulnerableCount),
      label: 'quantum-vulnerable algorithms found',
      action: 'See algorithms ›',
      onSelect: () => reveal('algorithmMigration'),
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
        if (to.startsWith('#report-section-')) reveal(to.slice('#report-section-'.length))
        else if (to.startsWith('#'))
          document.getElementById(to.slice(1))?.scrollIntoView({ behavior: 'smooth' })
        else navigate(to)
      },
    },
  }))

  const tilesBlock = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={
        shared
          ? sample
            ? 'from the sample profile'
            : 'from the shared snapshot'
          : 'from your answers'
      }
      info="The executive summary: the urgency tier, how many answers the report rests on, the report type and the quantum-vulnerable algorithms it found."
      tiles={tiles}
    />
  )
  if (part === 'tiles') return tilesBlock

  return (
    <div className="flex flex-col gap-5 print:hidden" data-testid="report-summary">
      {part === 'all' && tilesBlock}
      {actionCards.length > 0 && (
        <CardGrid
          title="Do this first"
          hideTitle={false}
          aside={
            shared
              ? sample
                ? 'from the sample report'
                : 'from the shared report'
              : 'from your report'
          }
          cards={actionCards}
        />
      )}
      <ReportCswp39Nav reveal={reveal} />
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

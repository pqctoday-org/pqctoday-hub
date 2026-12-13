// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'

import { ArrowRight, Info } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'

import { useAssessmentStore } from '../../../store/useAssessmentStore'

import { timelineData, transformToGanttData } from '../../../data/timelineData'
import { COUNTRY_PLANNING_MANDATE } from '../../../hooks/assessmentData'

import { TagChip, WizardOptions, type WizardOption } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'

import { PersonaHint } from './PersonaHint'
import { WhyWeAskHint } from './WhyWeAskHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step13TimelinePressure = ({
  hideHeading = false,
  hideHints = false,
}: EmbeddedStepProps = {}) => {
  const inRouter = useInRouterContext()
  const {
    country,
    timelinePressure,
    timelineMilestone,
    setTimelinePressure,
    timelineUnknown,
    setTimelineUnknown,
  } = useAssessmentStore()

  // Build country-specific deadline options from the timeline
  const countryDeadlines = useMemo(() => {
    if (!country) return []
    const ganttData = transformToGanttData(timelineData)
    const entry = ganttData.find((g) => g.country.countryName === country)
    if (!entry) return []
    return entry.phases.filter((p) => p.phase === 'Deadline')
  }, [country])

  // Is this country's deadline a binding legal mandate (HARD) or soft guidance (SOFT)?
  // Single source: timeline CSV `mandate_type` → COUNTRY_PLANNING_MANDATE. Drives the
  // honest label below so soft guidance isn't presented as a binding regulatory deadline.
  // eslint-disable-next-line security/detect-object-injection
  const mandate = country ? COUNTRY_PLANNING_MANDATE[country] : undefined

  const staticOptions = [
    {
      value: 'within-1y' as const,
      label: 'Regulatory Deadline Within 1 Year',
      description: 'We have a compliance mandate requiring PQC adoption within 12 months.',
    },
    {
      value: 'within-2-3y' as const,
      label: 'Regulatory Deadline Within 2-3 Years',
      description: `Our compliance framework requires PQC adoption by ${CURRENT_YEAR + 2}–${CURRENT_YEAR + 3}.`,
    },
    {
      value: 'internal-deadline' as const,
      label: 'Own Target or Distant Deadline',
      description: 'Our own target date, or a published deadline more than 3 years away.',
    },
    {
      value: 'no-deadline' as const,
      label: 'No Specific Deadline',
      description: 'We have no regulatory or internal deadline for PQC migration.',
    },
  ]

  const hasCountryDeadlines = countryDeadlines.length > 0

  const unknownButton = (
    <NotSureToggle
      pressed={timelineUnknown}
      onToggle={setTimelineUnknown}
      hint={`Recommended for ${country || 'your region'}. You can adjust any selection.`}
    />
  )

  const staticChoice = (opt: (typeof staticOptions)[number]): WizardOption => ({
    value: opt.value,
    label: opt.label,
    description: opt.description,
  })

  // A published milestone is its own option, so a saved choice that names its milestone marks only
  // that one; an answer saved before milestones were kept has none and matches by summary.
  const milestoneValue = (title: string) => `milestone:${title}`
  const chosenMilestone = countryDeadlines.find(
    (phase) =>
      timelinePressure === deriveTimelinePressure(phase.endYear) &&
      (timelineMilestone
        ? timelineMilestone.id === phase.title
        : // With no milestone saved, "internal-deadline" is the own-target answer, not a milestone.
          timelinePressure !== 'internal-deadline')
  )

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">Do you have a migration deadline?</h3>
          <p className="type-body text-muted-foreground">
            Timeline pressure affects how aggressively migration must be prioritized.
          </p>
        </>
      )}

      {!hideHints && (
        <>
          <PersonaHint stepKey="timeline" />
          <WhyWeAskHint stepKey="timeline" />
        </>
      )}

      {hasCountryDeadlines ? (
        <>
          {unknownButton}
          <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-primary mb-2">
            <div className="flex items-start gap-2">
              <Info size={16} className="text-primary shrink-0 mt-0.5" />
              <p className="type-small text-muted-foreground">
                {mandate === 'SOFT' ? (
                  <>
                    Deadlines below come from {country}&apos;s official PQC{' '}
                    <span className="font-medium text-foreground">guidance</span> — published
                    targets, not a binding legal mandate.
                  </>
                ) : mandate === 'HARD' ? (
                  <>
                    Deadlines below are a{' '}
                    <span className="font-medium text-foreground">binding regulatory mandate</span>{' '}
                    from {country}&apos;s official PQC timeline.
                  </>
                ) : (
                  <>Deadlines below are sourced from {country}&apos;s official PQC timeline.</>
                )}
              </p>
            </div>
          </div>

          <WizardOptions
            label="Migration deadline"
            value={chosenMilestone ? milestoneValue(chosenMilestone.title) : null}
            onChange={(v) => {
              const phase = countryDeadlines.find((p) => milestoneValue(p.title) === v)
              if (!phase) return
              setTimelinePressure(deriveTimelinePressure(phase.endYear), {
                id: phase.title,
                authority: phase.events[0]?.orgName ?? '',
                year: phase.endYear,
              })
            }}
            options={countryDeadlines.map((phase) => ({
              value: milestoneValue(phase.title),
              label: phase.title,
              badge: (
                <TagChip>
                  {phase.startYear === phase.endYear
                    ? String(phase.endYear)
                    : `${phase.startYear}–${phase.endYear}`}
                </TagChip>
              ),
              description: phase.description || undefined,
            }))}
          />

          {/* Always show the options that do not depend on a published milestone:
              an organisation can set its own target date whatever its country publishes. */}
          <div className="border-t border-border pt-3 space-y-2">
            <p className="type-small font-semibold text-muted-foreground">Other options</p>
            <WizardOptions
              label="Other deadline options"
              // "Own target" shares its stored value with a distant published milestone;
              // while a milestone is the saved choice, that option is not the chosen one.
              value={
                chosenMilestone || (timelinePressure === 'internal-deadline' && timelineMilestone)
                  ? null
                  : timelinePressure || null
              }
              onChange={(v) => setTimelinePressure(v as Parameters<typeof setTimelinePressure>[0])}
              options={staticOptions
                .filter((o) => o.value === 'internal-deadline' || o.value === 'no-deadline')
                .map(staticChoice)}
            />
          </div>
        </>
      ) : (
        <>
          {unknownButton}
          <WizardOptions
            label="Migration timeline pressure"
            value={timelinePressure || null}
            onChange={(v) => setTimelinePressure(v as Parameters<typeof setTimelinePressure>[0])}
            options={staticOptions.map(staticChoice)}
          />
        </>
      )}
      <div className="flex justify-end">
        {inRouter ? (
          <Link
            to="/timeline"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore regulatory timelines
          </Link>
        ) : (
          <a
            href="/timeline"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore regulatory timelines
          </a>
        )}
      </div>
    </div>
  )
}

export { Step13TimelinePressure }

const CURRENT_YEAR = new Date().getFullYear()

function deriveTimelinePressure(
  endYear?: number
): 'within-1y' | 'within-2-3y' | 'internal-deadline' {
  if (!endYear) return 'internal-deadline'
  if (endYear <= CURRENT_YEAR + 1) return 'within-1y'
  if (endYear <= CURRENT_YEAR + 3) return 'within-2-3y'
  return 'internal-deadline'
}

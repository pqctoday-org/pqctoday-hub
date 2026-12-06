// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useContext, useEffect } from 'react'
import { Map, ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import type { RecommendedAction } from '../../hooks/assessmentTypes'
import {
  findCountryMilestoneGroups,
  findCountryNextMilestone,
  findSelectedMilestone,
} from './countryMilestone'
import { SectionExpandContext } from '@/contexts/sectionExpandContext'
import type { TimelineMilestone } from '../../hooks/assessmentTypes'
import { Button } from '../ui/button'
import { useSectionInfo } from './sections/reportContentShared'

interface MigrationRoadmapProps {
  actions: RecommendedAction[]
  countryName?: string
  /**
   * The published deadline the assessment's timeline answer named, if any. The
   * roadmap is paced to it; without one it uses the country's next milestone.
   */
  selectedMilestone?: TimelineMilestone | null
  defaultOpen?: boolean
}

interface SwimLane {
  label: string
  range: string
  category: RecommendedAction['category']
  items: RecommendedAction[]
}

const EFFORT_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> =
  {
    low: {
      label: 'Low',
      color: 'text-success-legible',
      bg: 'bg-success/15',
      border: 'border-l-success',
    },
    medium: {
      label: 'Med',
      color: 'text-warning',
      bg: 'bg-warning/15',
      border: 'border-l-warning',
    },
    high: {
      label: 'High',
      color: 'text-destructive',
      bg: 'bg-destructive/15',
      border: 'border-l-destructive',
    },
  }

const LANE_CONFIG: Record<string, { accent: string; headerBg: string; badge: string }> = {
  immediate: {
    accent: 'border-destructive/40',
    headerBg: 'bg-destructive/10',
    badge: 'bg-destructive/20 text-destructive',
  },
  'short-term': {
    accent: 'border-warning/40',
    headerBg: 'bg-warning/10',
    badge: 'bg-warning/20 text-foreground',
  },
  'long-term': {
    accent: 'border-border',
    headerBg: 'bg-muted/30',
    badge: 'bg-muted text-muted-foreground',
  },
}

const CATEGORY_MAP: Record<string, number> = {
  immediate: 0,
  'short-term': 1,
  'long-term': 2,
}

/** Compute phase ranges adapted to deadline proximity. */
function computePhaseRanges(
  deadlineYear: number | null
): { label: string; range: string; category: RecommendedAction['category'] }[] {
  if (!deadlineYear) {
    return [
      { label: 'Phase 1: Immediate', range: '0\u20136 months', category: 'immediate' },
      { label: 'Phase 2: Short-term', range: '6\u201318 months', category: 'short-term' },
      { label: 'Phase 3: Long-term', range: '18\u201336 months', category: 'long-term' },
    ]
  }

  const currentYear = new Date().getFullYear()
  const monthsUntil = (deadlineYear - currentYear) * 12

  if (monthsUntil <= 24) {
    // Compressed: urgent deadline
    return [
      { label: 'Phase 1: Immediate', range: '0\u20133 months', category: 'immediate' },
      { label: 'Phase 2: Short-term', range: '3\u201312 months', category: 'short-term' },
      {
        label: 'Phase 3: Long-term',
        range: `12\u2013${Math.max(12, monthsUntil)} months`,
        category: 'long-term',
      },
    ]
  }

  if (monthsUntil >= 60) {
    // Expanded: distant deadline
    return [
      { label: 'Phase 1: Immediate', range: '0\u201312 months', category: 'immediate' },
      { label: 'Phase 2: Short-term', range: '12\u201324 months', category: 'short-term' },
      { label: 'Phase 3: Long-term', range: '24\u201348 months', category: 'long-term' },
    ]
  }

  // Standard
  return [
    { label: 'Phase 1: Immediate', range: '0\u20136 months', category: 'immediate' },
    { label: 'Phase 2: Short-term', range: '6\u201318 months', category: 'short-term' },
    { label: 'Phase 3: Long-term', range: '18\u201336 months', category: 'long-term' },
  ]
}

export const MigrationRoadmap: React.FC<MigrationRoadmapProps> = ({
  actions,
  countryName,
  selectedMilestone,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen)
  // "Expand all" / "Collapse" in the report's table of contents.
  const { expandToken, collapseToken } = useContext(SectionExpandContext)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (expandToken > 0) setOpen(true)
  }, [expandToken])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (collapseToken > 0) setOpen(false)
  }, [collapseToken])
  const { milestone, chosenMilestone } = useMemo(() => {
    if (!countryName) return { milestone: null, chosenMilestone: false }
    // The deadline the visitor picked, when it is still a row in this country's
    // timeline; otherwise the country's next milestone.
    const chosen = selectedMilestone ? findSelectedMilestone(countryName, selectedMilestone) : null
    if (chosen) return { milestone: chosen, chosenMilestone: true }
    return { milestone: findCountryNextMilestone(countryName), chosenMilestone: false }
  }, [countryName, selectedMilestone])
  const deadlineYear = milestone?.year ?? null
  const milestoneGroups = useMemo(
    () => (countryName ? findCountryMilestoneGroups(countryName) : []),
    [countryName]
  )

  // Binding legal mandate (HARD) vs guidance/roadmap — read from the milestone's own
  // timeline row (mandate_type), not a per-country label. Anything not curated HARD is
  // labelled + styled as guidance rather than a red regulatory deadline.
  const isSoft = milestone ? !milestone.binding : false
  const deadlineBadge = milestone ? (
    <span
      title={milestone.title}
      className={clsx(
        'min-w-0 break-words text-xs font-mono px-2 py-1 rounded border',
        isSoft
          ? 'border-border bg-muted text-muted-foreground'
          : 'border-destructive/30 bg-destructive/10 text-destructive'
      )}
    >
      {countryName} {chosenMilestone ? 'selected' : 'next'}{' '}
      {isSoft ? 'guidance target' : 'deadline'}: {deadlineYear} — {milestone.title}
    </span>
  ) : null

  const lanes: SwimLane[] = useMemo(() => {
    const phases = computePhaseRanges(deadlineYear)
    const grouped: SwimLane[] = phases.map((p) => ({
      label: p.label,
      range: p.range,
      category: p.category,
      items: [],
    }))
    for (const action of actions) {
      const idx = CATEGORY_MAP[action.category] ?? 2
      // eslint-disable-next-line security/detect-object-injection
      grouped[idx].items.push(action)
    }
    return grouped
  }, [actions, deadlineYear])

  const currentYear = new Date().getFullYear()
  // Opening the explanation opens the roadmap too: the panel sits in its body.
  const info = useSectionInfo('migrationRoadmap', { open, reveal: () => setOpen(true) })

  return (
    <div className="glass-panel p-6 print:border print:border-border print:break-inside-auto">
      <div className="flex items-center justify-between w-full print:hidden gap-2">
        <Button
          variant="ghost"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 h-auto flex-wrap items-center justify-between gap-2 whitespace-normal p-2 text-left"
          aria-expanded={open}
        >
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Map className="text-primary" size={20} />
            Migration Roadmap
          </div>
          <div className="flex min-w-0 items-center gap-2">
            {deadlineBadge}
            <ChevronDown
              size={18}
              className={clsx(
                'text-muted-foreground transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </div>
        </Button>
        <div className="shrink-0 flex items-center">{info.tip}</div>
      </div>
      {/* Print-only static title */}
      <div className="hidden print:flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <Map className="text-primary" size={20} />
          Migration Roadmap
        </div>
        {deadlineBadge}
      </div>
      <div className={clsx('mt-4', !open && 'hidden print:block')}>
        {info.panel}
        {milestoneGroups.length > 0 && (
          <div
            className="mb-4 rounded-2xl border border-border bg-muted/20 p-3"
            data-testid="scoped-milestones"
          >
            <p className="mb-2 text-xs font-semibold text-foreground">
              Upcoming milestones in {countryName}, by the body that set them
            </p>
            <ul className="space-y-1.5 text-xs">
              {milestoneGroups.map((g) => (
                <li key={g.body}>
                  <span className="font-medium text-foreground">{g.body}:</span>{' '}
                  {g.milestones.map((m, i) => (
                    <span key={`${m.year}-${m.title}`} className="text-muted-foreground">
                      {i > 0 && ' · '}
                      {m.year} {m.title}{' '}
                      <span
                        className={clsx(
                          'rounded px-1 py-px text-[10px] font-medium',
                          m.binding
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {m.binding ? 'binding' : 'guidance'}
                      </span>
                    </span>
                  ))}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Each date applies only to the systems or organisations its issuing body covers.
            </p>
          </div>
        )}
        <div className="space-y-4">
          {lanes.map((lane) => {
            const laneStyle = LANE_CONFIG[lane.category] ?? LANE_CONFIG['long-term']
            return (
              <div
                key={lane.label}
                className={clsx('rounded-lg border overflow-hidden', laneStyle.accent)}
              >
                {/* Lane header */}
                <div
                  className={clsx(
                    'flex items-center justify-between px-4 py-2',
                    laneStyle.headerBg
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{lane.label}</span>
                    <span
                      className={clsx(
                        'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded',
                        laneStyle.badge
                      )}
                    >
                      {lane.range}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {lane.items.length} action{lane.items.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Action items */}
                <div className="divide-y divide-border/30">
                  {lane.items.length === 0 ? (
                    <div className="px-4 py-3">
                      <span className="text-xs text-muted-foreground/50 italic">
                        No actions in this phase
                      </span>
                    </div>
                  ) : (
                    lane.items.map((action) => {
                      const effort = action.effort ?? 'medium'
                      // eslint-disable-next-line security/detect-object-injection
                      const effortStyle = EFFORT_CONFIG[effort] ?? EFFORT_CONFIG.medium
                      return (
                        <div
                          key={action.priority}
                          className={clsx(
                            'flex items-start gap-3 px-4 py-2.5 border-l-2',
                            effortStyle.border
                          )}
                        >
                          <span className="text-xs font-bold text-muted-foreground shrink-0 mt-0.5 w-5 text-right">
                            #{action.priority}
                          </span>
                          <p className="text-xs text-foreground flex-1 leading-relaxed">
                            {action.action}
                          </p>
                          {action.cswp39Step && (
                            <span
                              className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded shrink-0 bg-muted text-muted-foreground"
                              title="CSWP.39 step"
                            >
                              {action.cswp39Step.replace('-', ' ')}
                            </span>
                          )}
                          <span
                            className={clsx(
                              'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0',
                              effortStyle.bg,
                              effortStyle.color
                            )}
                          >
                            {effortStyle.label}
                          </span>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-3 border-t border-border">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">
              Effort:
            </span>
            {(['low', 'medium', 'high'] as const).map((effort) => {
              // eslint-disable-next-line security/detect-object-injection
              const style = EFFORT_CONFIG[effort]
              return (
                <span
                  key={effort}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <span
                    className={clsx(
                      'inline-block w-3 h-3 rounded-sm border-l-2',
                      style.border,
                      style.bg
                    )}
                  />
                  {style.label}
                </span>
              )
            })}
            {deadlineYear && (
              <>
                <span className="text-muted-foreground/30">|</span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="inline-block w-3 h-3 rounded-sm border border-destructive/30 bg-destructive/10" />
                  {isSoft ? 'Guidance target' : 'Regulatory deadline'} (
                  {currentYear + ' \u2192 ' + deadlineYear})
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import {
  BLANK_DOWNLOADS,
  Chip,
  RecordExportBar,
  RoleButton,
  TagChip,
  TimelineLanes,
  type LaneItem,
  type TimelineLane,
} from '@/components/grammar'
import { GANTT_PHASE_TYPES } from '@/data/timelineData'
import React, { useId, useMemo, useState, useCallback } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Globe,
  Plus,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  X,
} from 'lucide-react'
import { AccordionGroup, ClosedSection } from '@/components/grammar'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { Button } from '@/components/ui/button'
import { GanttDetailPopover } from '@/components/Timeline/GanttDetailPopover'
import { BindingForcePill } from '@/components/Timeline/TimelineRecordFacts'
import type { ComplianceFramework } from '@/data/complianceData'
import { deadlineQuestion, frameworkQuestion } from '@/utils/askAssistantQuestions'
import { AskAssistantButton } from '@/components/ui/AskAssistantButton'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { ExportableArtifact } from '../../../common/executive/ExportableArtifact'
import { rowsToSpreadsheetCsv } from '@/services/export/csvExport'
import { ComplianceGantt } from './ComplianceGantt'
import {
  assessPlanAlignment,
  isSampleYear,
  isObligationKeyArray,
  validObligationKeys,
  recordedCompletionLabel,
  restoreMilestoneList,
  restoreStringList,
} from './compliancePlanAlignment'
import type { ComplianceGanttRow, UserMilestone, ComplianceDeadline } from './ComplianceGantt'
import type { TimelinePhase, TimelineEvent, EventType } from '@/types/timeline'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { JURISDICTIONS } from '../data/jurisdictions'
import { JURISDICTIONS_LEGACY } from '@/data/jurisdictionsData'
import { formatDateStamp } from '@/lib/format'

// ---------------------------------------------------------------------------
// Data helpers
// ---------------------------------------------------------------------------

/**
 * The *binding* compliance year for a (possibly phased) deadline string.
 * For phased mandates the obligation is the final full-compliance year, so we
 * take the LATEST year, not the earliest phase-in date. (Previously Math.min,
 * which read "2025-2030 (phased)" as 2025 and "2030 (deprecate), 2035 (disallow)"
 * as 2030 — flagging deadlines years earlier than the real obligation.)
 * A "Ongoing …" deadline has no single binding year.
 */
export function getDeadlineYear(deadline: string): number | null {
  if (/^ongoing/i.test(deadline.trim())) return null
  const matches = deadline.match(/\b(2\d{3})\b/g)
  if (!matches) return null
  return Math.max(...matches.map(Number))
}

/**
 * Deadline text describing a publication/finalization milestone (e.g. FIPS
 * 203/204/205's "Final (published August 2024)"), not a binding compliance
 * obligation. Rows matching this must be excluded from gap-analysis scoring —
 * otherwise a standard's publication date reads as a missed deadline.
 */
const PUBLICATION_STATUS_PATTERN = /^final\s*\(published/i

/** Group a single body's events into TimelinePhase[] (same logic as transformToGanttData in timelineData.ts) */
function groupEventsIntoPhases(events: TimelineEvent[]): TimelinePhase[] {
  const phaseMap = new Map<string, TimelineEvent[]>()

  for (const event of events) {
    // Migration and Deadline get title suffix for unique rows
    let key = event.phase as string
    if (event.phase === 'Migration' || event.phase === 'Deadline') {
      key = `${event.phase}-${event.title}`
    }
    const existing = phaseMap.get(key) ?? []
    existing.push(event)
    phaseMap.set(key, existing)
  }

  const phases: TimelinePhase[] = []
  for (const [, groupEvents] of phaseMap) {
    groupEvents.sort((a, b) => a.startYear - b.startYear)
    const first = groupEvents[0]
    const isMilestoneRow = groupEvents.every((e) => e.type === 'Milestone')
    const rowType: EventType = isMilestoneRow ? 'Milestone' : 'Phase'

    phases.push({
      startYear: Math.min(...groupEvents.map((e) => e.startYear)),
      endYear: Math.max(...groupEvents.map((e) => e.endYear)),
      phase: first.phase,
      type: rowType,
      title: first.title,
      description: first.description,
      events: groupEvents,
      status: groupEvents.some((e) => e.status === 'New')
        ? 'New'
        : groupEvents.some((e) => e.status === 'Updated')
          ? 'Updated'
          : undefined,
    })
  }

  return phases.sort((a, b) => a.startYear - b.startYear)
}

// ---------------------------------------------------------------------------
// Gap analysis
// ---------------------------------------------------------------------------

interface FrameworkDetail {
  type: 'framework'
  description: string
  notes: string
  enforcementBody: string
  deadlineText: string
  bindingStatus?: ComplianceFramework['bindingStatus']
  website?: string
  libraryRefs: string[]
}

interface TimelineDetail {
  type: 'timeline'
  bodyFullName: string
  phaseTitle: string
  phaseDescription: string
  startYear: number
  endYear: number
}

interface ExternalDeadline {
  key: string
  label: string
  year: number
  source: string
  detail?: FrameworkDetail | TimelineDetail
}

interface GapItem {
  key: string
  framework: string
  deadlineYear: number
  status: 'completed' | 'on-track' | 'at-risk' | 'unknown'
  gap: string
  alignmentLabel: string
  detail?: FrameworkDetail | TimelineDetail
}

export function computeGapAnalysis(
  frameworkDeadlines: ExternalDeadline[],
  milestones: UserMilestone[],
  scenarioAsOfYear: number | null = new Date().getFullYear()
): GapItem[] {
  return frameworkDeadlines.map((d) => ({
    key: d.key,
    framework: d.label,
    deadlineYear: d.year,
    ...assessPlanAlignment(d.key, d.year, milestones, scenarioAsOfYear),
    detail: d.detail,
  }))
}

// ---------------------------------------------------------------------------
// Jurisdiction mapping
// ---------------------------------------------------------------------------

const JURISDICTION_COUNTRY_NAMES: Record<string, string[]> = {
  ...Object.fromEntries(JURISDICTIONS_LEGACY.map((j) => [j.id, j.countryNames])),
  ...Object.fromEntries(JURISDICTIONS.map((j) => [j.id, j.countryNames])),
}

const MILESTONE_CATEGORIES = ['Assessment', 'Remediation', 'Certification', 'Reporting', 'Renewal']

// ---------------------------------------------------------------------------
// Gap detail sub-component
// ---------------------------------------------------------------------------

function GapDetailPanel({
  detail,
  framework,
}: {
  detail: FrameworkDetail | TimelineDetail
  framework: string
}) {
  if (detail.type === 'framework') {
    return (
      <div className="p-4 rounded-b-lg border border-t-0 border-border bg-muted/10 space-y-3">
        {detail.description && <p className="text-sm text-foreground">{detail.description}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="type-eyebrow block text-muted-foreground mb-0.5">
              Enforcement Body
            </span>
            <span className="text-foreground">{detail.enforcementBody || '—'}</span>
          </div>
          <div>
            <span className="type-eyebrow block text-muted-foreground mb-0.5">Deadline</span>
            <span className="text-foreground font-mono">{detail.deadlineText}</span>
          </div>
          <div>
            <span className="type-eyebrow block text-muted-foreground mb-0.5">Binding status</span>
            {detail.bindingStatus ? (
              <BindingForcePill value={detail.bindingStatus} />
            ) : (
              <span className="text-muted-foreground">Unclassified</span>
            )}
          </div>
          {detail.libraryRefs.length > 0 && (
            <div>
              <span className="type-eyebrow block text-muted-foreground mb-0.5">
                Related Standards
              </span>
              <span className="text-foreground">{detail.libraryRefs.join(', ')}</span>
            </div>
          )}
        </div>
        {detail.notes && (
          <p className="text-xs text-muted-foreground italic border-t border-border pt-2">
            {detail.notes}
          </p>
        )}
        {detail.website && (
          <a
            href={detail.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex text-sm text-primary underline"
          >
            Open framework source
          </a>
        )}
        <AskAssistantButton
          variant="text"
          label="Ask about this framework"
          question={frameworkQuestion(framework)}
        />
      </div>
    )
  }

  return (
    <div className="p-4 rounded-b-lg border border-t-0 border-border bg-muted/10 space-y-3">
      {detail.phaseDescription && (
        <p className="text-sm text-foreground">{detail.phaseDescription}</p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <span className="type-eyebrow block text-muted-foreground mb-0.5">Organization</span>
          <span className="text-foreground">{detail.bodyFullName}</span>
        </div>
        <div>
          <span className="type-eyebrow block text-muted-foreground mb-0.5">Period</span>
          <span className="text-foreground font-mono">
            {detail.startYear}–{detail.endYear}
          </span>
        </div>
        <div>
          <span className="type-eyebrow block text-muted-foreground mb-0.5">Phase</span>
          <span className="text-foreground">{detail.phaseTitle}</span>
        </div>
      </div>
      <AskAssistantButton
        variant="text"
        label="Ask about this deadline"
        question={deadlineQuestion(detail.phaseTitle)}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface ComplianceTimelineBuilderProps {
  selectedJurisdictions: string[]
  dismissedFrameworkIds?: Set<string>
  sampleSeedNonce?: number
}

/** Round-trippable snapshot of this builder's editable state — see
 *  `useSavedArtifactInputs`. `pinnedDeadlines` is a `Set` in component state
 *  but must serialize as an array (the executive-document store persists via
 *  JSON, which drops Sets). `selectedJurisdictions` is included so the
 *  Standalone adapter (which owns that state) can restore it too. */
export interface ComplianceTimelineSavedInputs {
  milestones?: UserMilestone[]
  scenarioAsOfYear?: number | null
  pinnedDeadlines?: string[]
  selectedJurisdictions?: string[]
  sample?: boolean
}

export function buildSampleTimelineMilestones(
  baseYear = new Date().getFullYear()
): UserMilestone[] {
  return [
    {
      id: 'sample-ms-cbom',
      label: 'Complete Tier-1 cryptographic inventory & CycloneDX 1.7 CBOM',
      year: baseYear,
      category: 'Assessment',
      completed: false,
    },
    {
      id: 'sample-ms-hybrid-tls',
      label: 'Deploy hybrid TLS 1.3 (X25519MLKEM768) across external edge gateways',
      year: baseYear + 1,
      category: 'Remediation',
      completed: false,
    },
    {
      id: 'sample-ms-pki-signing',
      label: 'Cut over software signing & issuing CAs to ML-DSA-65 / FIPS 140-3 HSMs',
      year: baseYear + 3,
      category: 'Certification',
      completed: false,
    },
  ]
}

export const ComplianceTimelineBuilder: React.FC<ComplianceTimelineBuilderProps> = ({
  selectedJurisdictions,
  dismissedFrameworkIds,
  sampleSeedNonce = 0,
}) => {
  const { frameworks, countryDeadlines } = useExecutiveModuleData()
  const { addExecutiveDocument } = useModuleStore()
  const savedInputs = useSavedArtifactInputs<ComplianceTimelineSavedInputs>('compliance-timeline')

  // Milestone state
  const [milestones, setMilestones] = useState<UserMilestone[]>(
    restoreMilestoneList(savedInputs?.milestones)
  )
  const currentYear = new Date().getFullYear()
  const [scenarioAsOfYear, setScenarioAsOfYear] = useState<number | null>(
    savedInputs && Object.hasOwn(savedInputs, 'scenarioAsOfYear')
      ? (savedInputs.scenarioAsOfYear ?? null)
      : currentYear
  )
  const [newLabel, setNewLabel] = useState('')
  const [newYear, setNewYear] = useState(currentYear)
  const [newCategory, setNewCategory] = useState(MILESTONE_CATEGORIES[0])
  // Obligations the learner links while creating the milestone. Linking stays
  // explicit (unrelated activities get no credit), but it no longer has to be
  // discovered afterwards on the milestone card.
  const [newObligationKeys, setNewObligationKeys] = useState<string[]>([])

  // Popover state
  const [selectedPhase, setSelectedPhase] = useState<TimelinePhase | null>(null)

  // Gap analysis UI state
  const [gapExpanded, setGapExpanded] = useState(true)
  const gapId = useId()
  const [expandedGapKey, setExpandedGapKey] = useState<string | null>(null)
  const [pinnedDeadlines, setPinnedDeadlines] = useState<Set<string>>(
    new Set(restoreStringList(savedInputs?.pinnedDeadlines) ?? [])
  )

  React.useEffect(() => {
    if (sampleSeedNonce <= 0) return
    setMilestones(buildSampleTimelineMilestones(currentYear))
  }, [sampleSeedNonce, currentYear])

  // Resolve jurisdiction IDs to country names
  const selectedCountryNames = useMemo(() => {
    const names = new Set<string>()
    for (const id of selectedJurisdictions) {
      const countryNames = JURISDICTION_COUNTRY_NAMES[id]
      if (countryNames) {
        for (const cn of countryNames) names.add(cn.toLowerCase())
      }
    }
    return names
  }, [selectedJurisdictions])

  // Build per-body Gantt rows from timeline data
  const ganttRows = useMemo<ComplianceGanttRow[]>(() => {
    if (selectedJurisdictions.length === 0) return []

    const rows: ComplianceGanttRow[] = []
    for (const country of countryDeadlines) {
      if (!selectedCountryNames.has(country.countryName.toLowerCase())) continue
      for (const body of country.bodies) {
        const phases = groupEventsIntoPhases(body.events)
        if (phases.length > 0) {
          rows.push({
            country,
            bodyName: body.name,
            bodyFullName: body.fullName,
            phases,
          })
        }
      }
    }
    return rows
  }, [countryDeadlines, selectedJurisdictions, selectedCountryNames])

  // Extract compliance deadlines for gap analysis (Regulation/Deadline phases + framework CSV)
  const externalDeadlines = useMemo(() => {
    if (selectedJurisdictions.length === 0) return []

    const deadlines: ExternalDeadline[] = []
    const seen = new Set<string>()

    // From timeline data: Regulation and Deadline phases
    for (const row of ganttRows) {
      for (const phase of row.phases) {
        if (phase.phase === 'Regulation' || phase.phase === 'Deadline') {
          const key = `${row.bodyName}-${phase.endYear}`
          if (!seen.has(key)) {
            seen.add(key)
            deadlines.push({
              key,
              label: `${row.country.countryName} - ${row.bodyName}`,
              year: phase.endYear,
              source: row.bodyFullName,
              detail: {
                type: 'timeline',
                bodyFullName: row.bodyFullName,
                phaseTitle: phase.title,
                phaseDescription: phase.description,
                startYear: phase.startYear,
                endYear: phase.endYear,
              },
            })
          }
        }
      }
    }

    const EU_MEMBER_COUNTRIES = new Set([
      'austria',
      'belgium',
      'bulgaria',
      'croatia',
      'cyprus',
      'czech republic',
      'czechia',
      'denmark',
      'estonia',
      'finland',
      'france',
      'germany',
      'greece',
      'hungary',
      'ireland',
      'italy',
      'latvia',
      'lithuania',
      'luxembourg',
      'malta',
      'netherlands',
      'poland',
      'portugal',
      'romania',
      'slovakia',
      'slovenia',
      'spain',
      'sweden',
    ])
    const includesEuMember = Array.from(selectedCountryNames).some((scn) =>
      EU_MEMBER_COUNTRIES.has(scn)
    )

    // From compliance framework CSV — use exact country-name matching (plus EU roll-up
    // for EU Member States) so 'Niger' never substring-matches 'Nigeria' or 'Guinea'
    // Papua New Guinea.
    for (const fw of frameworks) {
      if (dismissedFrameworkIds?.has(fw.id)) continue
      if (PUBLICATION_STATUS_PATTERN.test(fw.deadline.trim())) continue
      const matchesJurisdiction = fw.countries.some((c) => {
        const lower = c.trim().toLowerCase()
        if (selectedCountryNames.has(lower)) return true
        if (includesEuMember && (lower === 'european union' || lower === 'eu')) return true
        return false
      })
      if (!matchesJurisdiction) continue

      const statedDates = (fw.deadlineDates ?? []).filter(({ year }) => isSampleYear(year))
      const legacyYear = statedDates.length === 0 ? getDeadlineYear(fw.deadline) : null
      const dates = legacyYear ? [{ year: legacyYear, label: '' }] : statedDates
      for (const { year, label } of dates) {
        const legacyKey = `fw-${fw.id}-${year}`
        const sameYear = dates.filter((date) => date.year === year && date.label !== label)
        const key = sameYear.length > 0 ? `${legacyKey}:${label}` : legacyKey
        if (!seen.has(key)) {
          seen.add(key)
          deadlines.push({
            key,
            label: label ? `${fw.label} (${label})` : fw.label,
            year,
            source: fw.enforcementBody || 'Compliance Framework',
            detail: {
              type: 'framework',
              description: fw.description,
              notes: fw.notes,
              enforcementBody: fw.enforcementBody,
              deadlineText: fw.deadline,
              bindingStatus: fw.bindingStatus,
              website: fw.website,
              libraryRefs: fw.libraryRefs,
            },
          })
        }
      }
    }

    return deadlines.sort((a, b) => a.year - b.year)
  }, [ganttRows, frameworks, selectedJurisdictions, selectedCountryNames, dismissedFrameworkIds])

  // The same records as lanes, one lane per phase that has records (a phone reads one row per lane).
  // A framework deadline sits in the Deadline lane with the year its data states; the learner's own
  // milestones are the last lane.
  const phaseLanes = useMemo<TimelineLane[]>(() => {
    const byPhase = new Map<string, LaneItem[]>()
    const add = (phase: string, item: LaneItem) =>
      byPhase.set(phase, [...(byPhase.get(phase) ?? []), item])
    for (const row of ganttRows) {
      for (const phase of row.phases) {
        add(phase.phase, {
          id: `${row.bodyName}:${phase.phase}:${phase.title}:${phase.startYear}`,
          label: `${row.bodyName}: ${phase.title}`,
          date: String(phase.startYear),
        })
      }
    }
    for (const d of externalDeadlines) {
      if (d.detail?.type === 'framework') {
        add('Deadline', { id: d.key, label: d.label, date: String(d.year) })
      }
    }
    const lanes: TimelineLane[] = GANTT_PHASE_TYPES.filter((p) => byPhase.has(p)).map((p) => ({
      id: p,
      label: p,
      items: byPhase.get(p)!,
    }))
    if (milestones.length > 0) {
      lanes.push({
        id: 'milestones',
        label: 'Your milestones',
        items: milestones.map((m) => ({ id: m.id, label: m.label, date: String(m.year) })),
      })
    }
    return lanes
  }, [ganttRows, externalDeadlines, milestones])

  // Dynamic year range (includes Gantt phases, user milestones, and pinned framework deadlines)
  const yearRange = useMemo((): [number, number] => {
    let min = 2024
    let max = 2036
    for (const row of ganttRows) {
      for (const p of row.phases) {
        if (p.startYear < min) min = p.startYear
        if (p.endYear > max) max = p.endYear
      }
    }
    for (const m of milestones) {
      if (m.year < min) min = m.year
      if (m.year > max) max = m.year
    }
    for (const d of externalDeadlines) {
      if (!pinnedDeadlines.has(d.key)) continue
      if (d.year < min) min = d.year
      if (d.year > max) max = d.year
    }
    return [Math.max(2020, min), Math.min(2042, max)]
  }, [ganttRows, milestones, externalDeadlines, pinnedDeadlines])

  // Gap analysis
  const gapAnalysis = useMemo(
    () => computeGapAnalysis(externalDeadlines, milestones, scenarioAsOfYear),
    [externalDeadlines, milestones, scenarioAsOfYear]
  )

  const unknownCount = gapAnalysis.filter(
    (g) => g.status === 'unknown' || g.status === 'at-risk'
  ).length

  // Pinned compliance deadlines for the Gantt chart
  const togglePinned = useCallback((key: string) => {
    setPinnedDeadlines((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  const pinnedComplianceDeadlines = useMemo<ComplianceDeadline[]>(
    () =>
      gapAnalysis
        .filter((g) => pinnedDeadlines.has(g.key))
        .map((g) => ({
          key: g.key,
          label: g.framework,
          year: g.deadlineYear,
          status: g.status,
          alignmentLabel: g.alignmentLabel,
        })),
    [gapAnalysis, pinnedDeadlines]
  )

  // Milestone management
  const addMilestone = useCallback(() => {
    if (!newLabel.trim()) return
    const ms: UserMilestone = {
      id: `ms-${crypto.randomUUID()}`,
      label: newLabel.trim(),
      year: newYear,
      category: newCategory,
      completed: false,
      ...(newObligationKeys.length > 0 ? { obligationKeys: [...newObligationKeys] } : {}),
    }
    setMilestones((prev) => [...prev, ms].sort((a, b) => a.year - b.year))
    setNewLabel('')
    setNewObligationKeys([])
  }, [newLabel, newYear, newCategory, newObligationKeys])

  const removeMilestone = useCallback((id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const toggleMilestoneDone = useCallback((id: string) => {
    setMilestones((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        // Marking an activity not done also drops its recorded completion year, so a
        // saved or exported record never shows "No" beside a completion year.
        if (m.completed === true) {
          const notDone = { ...m, completed: false }
          delete notDone.completedYear
          return notDone
        }
        return { ...m, completed: true }
      })
    )
  }, [])

  // Export markdown
  const exportMarkdown = useMemo(() => {
    let md = '# Compliance Timeline\n\n'
    md += `Generated: ${formatDateStamp(new Date())}\n\n`
    md += `Sample scenario as-of year: ${scenarioAsOfYear ?? 'Unknown'}\n\n`
    md +=
      'Explicitly linked fictional activities only. Year comparisons do not establish applicability, technical results or compliance with an exact dated deadline.\n\n'

    const esc = (v: string | number) =>
      String(v).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')

    if (ganttRows.length > 0) {
      md += '## Regulatory Timeline\n\n'
      md += '| Country | Organization | Phase | Type | Years | Title |\n'
      md += '|---------|-------------|-------|------|-------|-------|\n'
      for (const row of ganttRows) {
        for (const p of row.phases) {
          md += `| ${esc(row.country.countryName)} | ${esc(row.bodyName)} | ${esc(p.phase)} | ${esc(p.type)} | ${p.startYear}–${p.endYear} | ${esc(p.title)} |\n`
        }
      }
    }

    if (milestones.length > 0) {
      md += '\n## Migration Milestones\n\n'
      md += '| Year | Milestone | Category | Done | ID | Completion year | Obligation keys |\n'
      md += '|------|-----------|----------|------|----|-----------------|-----------------|\n'
      for (const m of milestones) {
        md += `| ${m.year} | ${esc(m.label)} | ${esc(m.category || '')} | ${recordedCompletionLabel(m.completed)} | ${esc(m.id)} | ${m.completedYear ?? ''} | ${esc(JSON.stringify(m.obligationKeys === undefined ? [] : m.obligationKeys))} |\n`
      }
    }

    if (gapAnalysis.length > 0) {
      md += '\n## Linked Sample Plan Alignment\n\n'
      md += '| Framework | Reference year | Alignment | Notes | Binding classification | Source |\n'
      md += '|-----------|----------------|-----------|-------|------------------------|--------|\n'
      for (const g of gapAnalysis) {
        const framework = g.detail?.type === 'framework' ? g.detail : undefined
        md += `| ${esc(g.framework)} | ${g.deadlineYear} | ${esc(g.alignmentLabel)} | ${esc(g.gap)} | ${esc(framework?.bindingStatus?.replaceAll('_', ' ') ?? 'Unclassified')} | ${esc(framework?.website ?? '')} |\n`
      }
    }

    md += '\n---\n\n'
    md +=
      '*Aligned to NIST CSWP 39 §5.1 — Cryptographic Standards, Regulations, and Mandates. https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'

    return md
  }, [ganttRows, milestones, gapAnalysis, scenarioAsOfYear])

  // Structured CSV (all three tables, section-labeled) built from the live data
  // so `.csv` opens as real spreadsheet rows, not pipe text. Audit C5.
  const exportCsv = useMemo(() => {
    const sections: (string | number)[][] = [
      ['Sample scenario as-of year', scenarioAsOfYear ?? 'Unknown'],
      [
        'Scope',
        'Explicit fictional activities; year comparisons are not exact-deadline or compliance assessments.',
      ],
    ]
    if (ganttRows.length > 0) {
      sections.push(['Regulatory Timeline'])
      sections.push(['Country', 'Organization', 'Phase', 'Type', 'Start Year', 'End Year', 'Title'])
      for (const row of ganttRows)
        for (const p of row.phases)
          sections.push([
            row.country.countryName,
            row.bodyName,
            p.phase,
            p.type,
            p.startYear,
            p.endYear,
            p.title,
          ])
    }
    if (milestones.length > 0) {
      if (sections.length) sections.push([])
      sections.push(['Migration Milestones'])
      sections.push([
        'Year',
        'Milestone',
        'Category',
        'Done',
        'ID',
        'Completion Year',
        'Obligation Keys',
      ])
      for (const m of milestones)
        sections.push([
          m.year,
          m.label,
          m.category || '',
          recordedCompletionLabel(m.completed),
          m.id,
          m.completedYear ?? '',
          JSON.stringify(m.obligationKeys === undefined ? [] : m.obligationKeys),
        ])
    }
    if (gapAnalysis.length > 0) {
      if (sections.length) sections.push([])
      sections.push(['Linked Sample Plan Alignment'])
      sections.push([
        'Framework',
        'Reference Year',
        'Alignment',
        'Notes',
        'Binding Classification',
        'Source',
      ])
      for (const g of gapAnalysis) {
        const framework = g.detail?.type === 'framework' ? g.detail : undefined
        sections.push([
          g.framework,
          g.deadlineYear,
          g.alignmentLabel,
          g.gap,
          framework?.bindingStatus?.replaceAll('_', ' ') ?? 'Unclassified',
          framework?.website ?? '',
        ])
      }
    }
    return rowsToSpreadsheetCsv(sections)
  }, [ganttRows, milestones, gapAnalysis, scenarioAsOfYear])

  const handleSaveToDocuments = () => {
    const inputs: ComplianceTimelineSavedInputs = {
      milestones,
      scenarioAsOfYear,
      pinnedDeadlines: Array.from(pinnedDeadlines),
      selectedJurisdictions,
    }
    addExecutiveDocument({
      id: `compliance-timeline-${Date.now()}`,
      type: 'compliance-timeline',
      title: 'Compliance Timeline',
      data: exportMarkdown,
      inputs,
      createdAt: Date.now(),
      moduleId: 'compliance-strategy',
    })
  }

  // Year options for the add form
  const yearOptions = useMemo(() => {
    const arr: number[] = []
    for (let y = yearRange[0]; y <= yearRange[1]; y++) arr.push(y)
    return arr
  }, [yearRange])

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  if (selectedJurisdictions.length === 0) {
    return (
      <div className="glass-panel p-8 text-center">
        <Globe size={36} className="mx-auto text-muted-foreground mb-3" />
        <h3 className="type-block-title mb-2">No Jurisdictions Selected</h3>
        <p className="text-sm text-muted-foreground">
          Select your operating jurisdictions above (or in Step 1 of the workshop) to see the
          regulatory timeline and build your sample migration plan.
        </p>
        {/* Blank: the record bar is there, and waits for something to keep. */}
        <RecordExportBar disabled className="mt-4 justify-center" downloads={BLANK_DOWNLOADS} />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {(savedInputs?.milestones?.length ?? 0) > 0 ||
      (savedInputs?.pinnedDeadlines?.length ?? 0) > 0 ? (
        <PreFilledBanner
          sources={['your last saved timeline']}
          summary="Restored your milestones and pinned deadlines from your last saved timeline."
        />
      ) : null}

      {/* Gantt Chart */}
      {ganttRows.length > 0 || milestones.length > 0 || pinnedComplianceDeadlines.length > 0 ? (
        <ComplianceGantt
          rows={ganttRows}
          milestones={milestones}
          complianceDeadlines={pinnedComplianceDeadlines}
          yearRange={yearRange}
          onPhaseClick={setSelectedPhase}
        />
      ) : (
        <div className="glass-panel p-6 text-center">
          <Globe size={28} className="mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            No regulatory timeline data available for the selected jurisdictions. Framework
            deadlines are shown in the obligation review below.
          </p>
        </div>
      )}

      {phaseLanes.length > 0 && <TimelineLanes title="Timeline" lanes={phaseLanes} pageSize={10} />}

      {/* Add Milestone Form */}
      <div className="glass-panel p-4">
        <h4 className="type-block-title mb-3">Add Migration Milestone</h4>
        <label className="block text-sm mb-3">
          Sample scenario as-of year
          <input
            type="number"
            value={scenarioAsOfYear ?? ''}
            onChange={(e) =>
              setScenarioAsOfYear(e.target.value === '' ? null : Number(e.target.value))
            }
            className="ml-2 w-24 rounded border border-input bg-background p-2 max-md:min-h-touch"
          />
        </label>
        <p className="text-xs text-muted-foreground mb-3">
          Link fictional activities explicitly. Planned dates are not delivery dates; year
          comparisons do not verify exact legal deadlines, applicability or compliance.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1">
            <label
              htmlFor="compliance-milestone"
              className="block text-xs font-medium text-muted-foreground mb-1"
            >
              Milestone
            </label>
            <input
              id="compliance-milestone"
              type="text"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm max-md:min-h-touch"
              placeholder="e.g., Complete crypto inventory"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
            />
          </div>
          <div className="w-24">
            <span className="block text-xs font-medium text-muted-foreground mb-1">Year</span>
            <FilterDropdown
              noContainer
              ariaLabel={`Milestone year, currently ${newYear}`}
              hideDefaultOption
              selectedId={String(newYear)}
              onSelect={(id) => setNewYear(parseInt(id))}
              items={yearOptions.map((y) => ({ id: String(y), label: String(y) }))}
            />
          </div>
          <div className="w-36">
            <span className="block text-xs font-medium text-muted-foreground mb-1">Category</span>
            <FilterDropdown
              noContainer
              ariaLabel={`Milestone category, currently ${newCategory}`}
              selectedId={newCategory}
              onSelect={(id) => setNewCategory(id)}
              items={MILESTONE_CATEGORIES.map((c) => ({ id: c, label: c }))}
            />
          </div>
          <RoleButton emphasis="primary" dense onClick={addMilestone} disabled={!newLabel.trim()}>
            <Plus size={14} />
            <span className="ml-1">Add</span>
          </RoleButton>
        </div>
        {externalDeadlines.length > 0 ? (
          <fieldset className="mt-3 min-w-0 space-y-1.5">
            <legend className="text-xs font-medium text-foreground mb-1">
              Link this milestone to obligations ({newObligationKeys.length} selected)
            </legend>
            <p className="text-xs text-muted-foreground">
              Tick the deadlines this activity works toward. Only linked obligations are compared in
              the Obligation Review; you can change links later on the milestone card.
            </p>
            <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
              {externalDeadlines.map((d) => (
                <label
                  key={d.key}
                  className="flex items-start gap-2 text-xs break-words max-md:min-h-touch"
                >
                  <input
                    type="checkbox"
                    checked={newObligationKeys.includes(d.key)}
                    onChange={(e) =>
                      setNewObligationKeys((prev) =>
                        e.target.checked
                          ? [...new Set([...prev, d.key])]
                          : prev.filter((key) => key !== d.key)
                      )
                    }
                  />
                  <span className="min-w-0">
                    {d.label} — reference year {d.year}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            Select a jurisdiction to list obligations you can link this milestone to.
          </p>
        )}
      </div>

      {/* Milestone List */}
      {milestones.length > 0 && (
        <div className="space-y-2">
          {milestones.map((m) => (
            <div key={m.id} className="flex flex-col gap-3 px-4 py-2 glass-panel">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  {m.completed === true && (
                    <CheckCircle2 size={14} className="text-status-success shrink-0" />
                  )}
                  <span className="text-sm font-mono text-primary">{m.year}</span>
                  <span
                    className={`text-sm ${m.completed === true ? 'text-status-success' : 'text-foreground'}`}
                  >
                    {m.label}
                  </span>
                  {m.category && <TagChip>{m.category}</TagChip>}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleMilestoneDone(m.id)}
                    aria-pressed={m.completed === true}
                    className={
                      m.completed === true
                        ? 'max-md:min-h-touch text-status-success'
                        : 'max-md:min-h-touch text-muted-foreground hover:text-status-success'
                    }
                  >
                    <CheckCircle2 size={14} />
                    <span className="ml-1 text-xs">
                      {m.completed === true ? 'Done' : 'Mark done'}
                    </span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMilestone(m.id)}
                    aria-label={`Remove ${m.label}`}
                    className="text-muted-foreground hover:text-status-error max-md:min-h-touch max-md:min-w-touch"
                  >
                    <X size={14} />
                  </Button>
                </div>
              </div>
              <p className="type-small text-muted-foreground">
                {m.completed === true
                  ? 'Learner-marked done — obligation satisfaction remains unassessed'
                  : 'Mark this planning milestone done; obligation satisfaction remains unassessed'}
              </p>
              {m.completed === true && (
                <label className="text-sm">
                  Recorded completion year for {m.label}
                  <input
                    type="number"
                    value={m.completedYear ?? ''}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((item) =>
                          item.id === m.id
                            ? {
                                ...item,
                                completedYear:
                                  e.target.value === '' ? undefined : Number(e.target.value),
                              }
                            : item
                        )
                      )
                    }
                    className="ml-2 w-24 rounded border border-input bg-background p-2 max-md:min-h-touch"
                  />
                </label>
              )}
              {m.completed !== undefined && typeof m.completed !== 'boolean' && (
                <p className="text-xs text-muted-foreground break-all">
                  Completion not assessed; preserved raw value:{' '}
                  {JSON.stringify(m.completed) ?? 'not recorded'}
                </p>
              )}
              <fieldset
                className="min-w-0 space-y-2"
                disabled={m.obligationKeys !== undefined && !isObligationKeyArray(m.obligationKeys)}
              >
                <legend className="text-xs font-medium">
                  Explicit reference associations for {m.label}
                </legend>
                {externalDeadlines.map((d) => (
                  <label
                    key={d.key}
                    className="flex items-start gap-2 text-xs break-words max-md:min-h-touch"
                  >
                    <input
                      type="checkbox"
                      checked={validObligationKeys(m.obligationKeys).includes(d.key)}
                      onChange={(e) =>
                        setMilestones((prev) =>
                          prev.map((item) =>
                            item.id === m.id &&
                            (item.obligationKeys === undefined ||
                              isObligationKeyArray(item.obligationKeys))
                              ? {
                                  ...item,
                                  obligationKeys: e.target.checked
                                    ? [
                                        ...new Set([
                                          ...validObligationKeys(item.obligationKeys),
                                          d.key,
                                        ]),
                                      ]
                                    : validObligationKeys(item.obligationKeys).filter(
                                        (key) => key !== d.key
                                      ),
                                }
                              : item
                          )
                        )
                      }
                    />
                    <span className="min-w-0">
                      {d.label} — reference year {d.year}
                    </span>
                  </label>
                ))}
                {m.obligationKeys !== undefined && !isObligationKeyArray(m.obligationKeys) && (
                  <p className="text-xs text-muted-foreground break-all">
                    Associations not assessed; preserved malformed raw value:{' '}
                    {JSON.stringify(m.obligationKeys)}. An array of string keys is required.
                  </p>
                )}
                {validObligationKeys(m.obligationKeys)
                  .filter((key) => !externalDeadlines.some((d) => d.key === key))
                  .map((key) => (
                    <p key={key} className="text-xs text-muted-foreground break-all">
                      Preserved reference key (not currently displayed; no credit): {key}
                    </p>
                  ))}
              </fieldset>
            </div>
          ))}
        </div>
      )}

      {/* Obligation Review */}
      {externalDeadlines.length > 0 && (
        <ClosedSection
          id={`${gapId}-obligation-review`}
          title="Obligation Review"
          count={`${gapAnalysis.length} deadline${gapAnalysis.length !== 1 ? 's' : ''}`}
          summary={`${unknownCount} without an on-time plan result`}
          open={gapExpanded}
          onOpenChange={setGapExpanded}
        >
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Obligation satisfaction is not assessed. Explicit links compare fictional activity
              dates only; Done flags do not record technical results or supporting checks. Review
              the applicable obligation, planned work and evidence with your production tools; the
              calendar remains a planning view. Publication/status entries are excluded from this
              deadline list.
            </p>

            <>
              <AccordionGroup
                hideTitle
                title="Obligation review"
                className="[&_[data-obligation-status=at-risk]]:bg-destructive/5 [&_[data-obligation-status=completed]]:bg-success/5"
                mountClosed={false}
                openId={expandedGapKey}
                onOpenChange={setExpandedGapKey}
                items={gapAnalysis.map((item) => ({
                  id: item.key,
                  dataAttrs: { 'data-obligation-status': item.status },
                  title: (
                    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-3">
                        {item.status === 'unknown' && (
                          <Info size={16} className="text-muted-foreground shrink-0" />
                        )}
                        {item.status === 'completed' && (
                          <CheckCircle2 size={16} className="text-status-success shrink-0" />
                        )}
                        {item.status === 'on-track' && (
                          <TrendingUp size={16} className="text-status-success shrink-0" />
                        )}
                        {item.status === 'at-risk' && (
                          <AlertTriangle size={16} className="text-status-error shrink-0" />
                        )}
                        <span>
                          <span className="block text-sm font-medium text-foreground">
                            {item.framework}
                          </span>
                          <span className="block text-xs font-normal text-muted-foreground">
                            {item.gap}
                          </span>
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-mono text-primary">{item.deadlineYear}</span>
                        <Chip
                          family="category"
                          word={item.alignmentLabel}
                          tone={
                            item.status === 'unknown'
                              ? 'mute'
                              : item.status === 'at-risk'
                                ? 'critical'
                                : 'ok'
                          }
                        />
                      </span>
                    </span>
                  ),
                  actions: (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-touch w-touch p-0"
                      onClick={() => togglePinned(item.key)}
                      aria-pressed={pinnedDeadlines.has(item.key)}
                      aria-label={
                        pinnedDeadlines.has(item.key)
                          ? `Remove ${item.framework} from timeline`
                          : `Add ${item.framework} to timeline`
                      }
                    >
                      {pinnedDeadlines.has(item.key) ? (
                        <ToggleRight size={16} className="text-primary" />
                      ) : (
                        <ToggleLeft size={16} className="text-muted-foreground" />
                      )}
                    </Button>
                  ),
                  content: item.detail ? (
                    <GapDetailPanel detail={item.detail} framework={item.framework} />
                  ) : null,
                }))}
              />

              {milestones.length === 0 && (
                <div className="glass-panel p-4 text-center">
                  <Clock size={24} className="mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Add migration milestones above to see how they align with compliance deadlines.
                  </p>
                </div>
              )}
            </>
          </div>
        </ClosedSection>
      )}

      {/* Export */}
      <ExportableArtifact
        title="Timeline Export"
        exportData={exportMarkdown}
        filename="compliance-timeline"
        formats={['markdown', 'csv', 'pdf']}
        csvData={exportCsv}
        wideTable
        onExport={handleSaveToDocuments}
      >
        <p className="text-sm text-muted-foreground">
          Export your planning timeline, explicit activity links, recorded sample dates, and
          obligation review.
        </p>
      </ExportableArtifact>

      {/* Detail Popover */}
      <GanttDetailPopover
        isOpen={!!selectedPhase}
        onClose={() => setSelectedPhase(null)}
        phase={selectedPhase}
      />
    </div>
  )
}

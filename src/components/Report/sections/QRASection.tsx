// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Quantum Readiness Assessment (QRA) — Report render surface (gap-closer #1,
 * spec §6.1; PER-PAGE-CHANGES Report #1; framework §3.4 p.76). Phase 3.
 *
 * The Report page is the framework's *communicate* surface. This component
 * consumes the structured `QuantumReadinessAssessment` that the Assess engine
 * exports (`buildQRA` from `@/hooks/assessment`) and lays it out as the
 * framework's five sections:
 *   1. Executive summary
 *   2. Estate heatmap (by readiness domain)
 *   3. Prioritised backlog (owner-assignable)
 *   4. Gap analysis vs. regulatory
 *   5. Compliance mapping
 *
 * Purely additive: it renders nothing new unless an assessment exists (the
 * parent `ReportContent` is only mounted with a `result`, so the empty / CTA
 * state in `ReportView` is unchanged). No existing behaviour is touched.
 */
import { useMemo, useState } from 'react'
import {
  FileCheck2,
  Grid3x3,
  ListChecks,
  Scale,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Users,
} from 'lucide-react'
import { CollapsibleSection } from './reportContentShared'
import { Chip, DataTable, RecordViewer, StatTiles, goPath } from '@/components/grammar'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { buildQRA } from '@/hooks/assessment'
import { ROLE_CROSSWALK, type FrameworkRoleId } from '@/data/roleCrosswalk'
import { useReportOwnershipStore } from '@/store/useReportOwnershipStore'

/** Display order for owner-assignment options, derived from the crosswalk. */
const ROLE_OPTION_ORDER = Object.keys(ROLE_CROSSWALK) as FrameworkRoleId[]
import { FRAMEWORK_PHASES } from '@/data/frameworkPhases'
import { CRQC_ESTIMATES } from '@/data/regulatoryTimelines'
import { QC_FIRST_YEAR } from '@/data/quantumTimeline'
import type { AssessmentInput, AssessmentResult } from '@/hooks/assessmentTypes'
import type { QRAHeatmapCell, QRABacklogItem } from '@/hooks/assessment/qra'
import clsx from 'clsx'
import { UnresolvedEstimatesNotice } from '@/components/common/UnresolvedEstimatesNotice'

/** Heatmap band → colour tokens (higher severity = warmer). */
const BAND_STYLES: Record<QRAHeatmapCell['band'], { bar: string; text: string; chip: string }> = {
  low: {
    bar: 'bg-success',
    text: 'text-success-legible',
    chip: 'bg-success/10 text-success-legible',
  },
  medium: { bar: 'bg-warning', text: 'text-warning', chip: 'bg-warning/10 text-warning' },
  high: {
    bar: 'bg-destructive',
    text: 'text-destructive',
    chip: 'bg-destructive/10 text-destructive',
  },
  critical: {
    bar: 'bg-critical',
    text: 'text-destructive-legible',
    chip: 'bg-critical/10 text-destructive-legible',
  },
}

const BAND_LABEL: Record<QRAHeatmapCell['band'], string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

function ExecSummary({ qra }: { qra: ReturnType<typeof buildQRA> }) {
  const { execSummary } = qra
  return (
    <div className="space-y-4">
      <StatTiles
        title="Summary figures"
        tiles={[
          {
            id: 'priority-index',
            label: 'Priority Index',
            value: `${execSummary.riskScore} / 100`,
            hint: `${execSummary.riskLevel} model band`,
          },
          {
            id: 'urgency-tier',
            label: 'Urgency Tier',
            value: execSummary.tier.label,
            hint: `Start: ${execSummary.tier.startWindow}`,
          },
          {
            id: 'backlog',
            label: 'Prioritised actions',
            value: String(qra.backlog.length),
          },
          {
            id: 'gaps',
            label: 'To verify',
            value: String(qra.regulatoryGaps.length),
          },
        ]}
      />
      <p className="text-sm text-muted-foreground leading-relaxed">{execSummary.text}</p>
      <p className="text-xs text-muted-foreground">{execSummary.tier.description}</p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        This worksheet organizes self-reported inputs. It does not verify deployed controls,
        determine compliance, or establish a certification-ready evidence record.
      </p>
    </div>
  )
}

function Heatmap({ cells }: { cells: QRAHeatmapCell[] }) {
  if (cells.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Estate heatmap needs the comprehensive assessment (per-domain scores). Complete the full
        assessment to populate it.
      </p>
    )
  }
  return (
    <div className="space-y-4">
      {cells.map((cell) => {
        const style = BAND_STYLES[cell.band]
        return (
          <div key={cell.domain}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-muted-foreground">{cell.label}</span>
              <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full', style.chip)}>
                {BAND_LABEL[cell.band]}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-border overflow-hidden">
              <div
                className={clsx('h-full rounded-full transition-all duration-500', style.bar)}
                style={{ width: `${cell.severity}%` }}
                role="progressbar"
                aria-valuenow={Math.round(cell.severity)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${cell.label}: ${BAND_LABEL[cell.band]} attention need (${Math.round(cell.severity)} of 100)`}
              />
            </div>
          </div>
        )
      })}
      <p className="text-[11px] text-muted-foreground">
        Bars show attention needed (higher = more urgent). Organizational readiness is inverted —
        low readiness reads as high attention.
      </p>
    </div>
  )
}

/** Program-level accountability, distinct from the per-item "Owner" column
 *  below: who runs the migration day-to-day, who controls the budget, and
 *  who's accountable to the board — not who's responsible for one backlog
 *  item. Genuinely persisted (useReportOwnershipStore), unlike the per-item
 *  owner overrides. */
function ProgramOwnership() {
  const programOwner = useReportOwnershipStore((s) => s.programOwner)
  const budgetOwner = useReportOwnershipStore((s) => s.budgetOwner)
  const accountableExecutive = useReportOwnershipStore((s) => s.accountableExecutive)
  const setProgramOwner = useReportOwnershipStore((s) => s.setProgramOwner)
  const setBudgetOwner = useReportOwnershipStore((s) => s.setBudgetOwner)
  const setAccountableExecutive = useReportOwnershipStore((s) => s.setAccountableExecutive)

  const fields = [
    {
      id: 'qra-program-owner',
      label: 'Program Owner',
      value: programOwner,
      onChange: setProgramOwner,
      placeholder: 'Runs the migration day-to-day',
    },
    {
      id: 'qra-budget-owner',
      label: 'Budget Owner',
      value: budgetOwner,
      onChange: setBudgetOwner,
      placeholder: 'Controls the migration budget',
    },
    {
      id: 'qra-accountable-exec',
      label: 'Accountable Executive',
      value: accountableExecutive,
      onChange: setAccountableExecutive,
      placeholder: 'Signs off / accountable to the board',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3">
      {fields.map((f) => (
        <div key={f.id}>
          <label
            htmlFor={f.id}
            className="block text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1"
          >
            {f.label}
          </label>
          <input
            id={f.id}
            type="text"
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
            placeholder={f.placeholder}
            className="w-full rounded-md border border-border bg-background px-2 py-2.5 md:py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary print:border-none print:p-0 print:bg-transparent"
          />
        </div>
      ))}
    </div>
  )
}

function Backlog({ items }: { items: QRABacklogItem[] }) {
  // Owner assignment: each item defaults to its computed owning role, but the
  // user can re-assign it. Kept in local state so the QRA stays a pure read of
  // the engine — re-assignment is a presentational override, not a model edit.
  const [owners, setOwners] = useState<Record<number, FrameworkRoleId | ''>>(
    () =>
      Object.fromEntries(items.map((i) => [i.priority, i.ownerRoleId ?? ''])) as Record<
        number,
        FrameworkRoleId | ''
      >
  )
  const [openTag, setOpenTag] = useState<string | null>(null)
  const askAssistant = useAskAssistant()
  const tagOf = (item: QRABacklogItem) => `ACT-${item.priority}`
  const phaseLabel = (item: QRABacklogItem) => {
    const phaseDef = FRAMEWORK_PHASES[item.phase]
    return phaseDef ? `${phaseDef.number ?? 'F'} · ${phaseDef.name}` : item.phase
  }
  const ownerLabel = (item: QRABacklogItem) => {
    const id = owners[item.priority] ?? ''
    // eslint-disable-next-line security/detect-object-injection
    return id ? ROLE_CROSSWALK[id].label : 'Unassigned'
  }
  const open = items.find((i) => tagOf(i) === openTag) ?? null

  return (
    <>
      <DataTable
        title="Backlog"
        hideTitle
        rows={items}
        printAll
        getTag={tagOf}
        onOpen={setOpenTag}
        openTag={openTag}
        emptyThing="prioritised actions"
        columns={[
          { key: 'priority', header: '#', phone: 'meta' },
          { key: 'action', header: 'Action', phone: 'title' },
          {
            key: 'phase',
            header: 'Phase',
            phone: 'status',
            render: (item) => <Chip family="category" word={phaseLabel(item)} />,
          },
          {
            key: 'owner',
            header: 'Owner',
            render: (item) => (
              // The owner picker is its own control: it must not also open the row.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- stops the row's open from firing; the dropdown inside is the control
              <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                <FilterDropdown
                  items={ROLE_OPTION_ORDER.map((roleId) => ({
                    id: roleId,
                    // eslint-disable-next-line security/detect-object-injection
                    label: ROLE_CROSSWALK[roleId].label,
                  }))}
                  selectedId={owners[item.priority] ?? ''}
                  onSelect={(id) =>
                    setOwners((prev) => ({
                      ...prev,
                      [item.priority]: id === 'All' ? '' : (id as FrameworkRoleId),
                    }))
                  }
                  defaultLabel="Unassigned"
                  defaultIcon={null}
                  ariaLabel={`Owner for action ${item.priority}`}
                  noContainer
                  className="w-full"
                />
              </span>
            ),
          },
        ]}
      />
      <RecordViewer
        record={
          open
            ? {
                tag: tagOf(open),
                typeLabel: 'Action',
                title: open.action,
                provenance: { reviewed: false },
                facts: [
                  { key: 'phase', value: phaseLabel(open) },
                  { key: 'owner', value: ownerLabel(open) },
                ],
              }
            : null
        }
        onClose={() => setOpenTag(null)}
        onAskAssistant={() => open && askAssistant(open.action)}
        onCopyLink={(tag) => {
          void navigator.clipboard?.writeText(`${window.location.origin}${goPath(tag)}`)
        }}
        onOpenRelated={() => {}}
        className="z-panel md:z-panel"
      />
    </>
  )
}

/** Hub scenario anchors and a separate planning choice; related survey context is not a quantile forecast. */
function CrqcWindow() {
  return (
    <>
      <div className="rounded-lg border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">
          Hub illustrative CRQC scenario anchors
        </span>{' '}
        — earlier ~{CRQC_ESTIMATES.lowerBound} · central ~{CRQC_ESTIMATES.moderate} · later ~
        {CRQC_ESTIMATES.upperBound}. These selected years are not survey forecast quantiles or a
        published most-likely arrival year. This assessment plans against {QC_FIRST_YEAR}, this
        site&apos;s own conservative planning figure for sensitive, long-lived data. Related
        context: GRI Quantum Threat Timeline 2025 reports expert likelihood estimates at specified
        horizons; those responses do not establish these scenario anchors.
      </div>
      <UnresolvedEstimatesNotice detail="aRange" />
    </>
  )
}

function RegulatoryGaps({ gaps }: { gaps: ReturnType<typeof buildQRA>['regulatoryGaps'] }) {
  if (gaps.length === 0) {
    return (
      <div className="space-y-3">
        <CrqcWindow />
        <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
          <CheckCircle2 size={16} className="text-success-legible" aria-hidden="true" />
          Among the selected frameworks retained by the profile filter, none is recorded as
          explicitly requiring PQC yet. Verify scope and current source text before relying on this
          result.
        </p>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      <CrqcWindow />
      <p className="text-sm text-muted-foreground">
        {gaps.length} selected framework{gaps.length !== 1 ? 's' : ''} retained by the profile
        filter state{gaps.length === 1 ? 's' : ''} a PQC requirement. The assessment did not collect
        implementation evidence, so these are review prompts—not proven compliance gaps.
      </p>
      <ul className="space-y-2">
        {gaps.map((g) => (
          <li
            key={g.framework}
            className="rounded-lg border border-l-4 border-l-warning border-border bg-muted/20 px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-semibold text-foreground inline-flex items-center gap-2">
                <AlertTriangle size={14} className="text-warning" aria-hidden="true" />
                {g.framework}
              </span>
              <span className="text-xs text-muted-foreground">{g.deadline}</span>
            </div>
            {g.notes && <p className="text-xs text-muted-foreground mt-1">{g.notes}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ComplianceMapping({ rows }: { rows: ReturnType<typeof buildQRA>['complianceMapping'] }) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No compliance frameworks selected. Add frameworks in Assess to map PQC obligations.
      </p>
    )
  }
  const badge = (requiresPQC: boolean | null) => {
    if (requiresPQC === true)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-xs font-semibold">
          Source states PQC required
        </span>
      )
    if (requiresPQC === false)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
          No PQC mandate yet
        </span>
      )
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
        Unknown
      </span>
    )
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="py-2 pr-3 font-medium text-muted-foreground">Framework</th>
            <th className="py-2 pr-3 font-medium text-muted-foreground w-40">PQC Obligation</th>
            <th className="py-2 pr-3 font-medium text-muted-foreground w-48">Deadline</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.framework} className="border-b border-border/60 align-top">
              <td className="py-2 pr-3 text-foreground font-medium">{r.framework}</td>
              <td className="py-2 pr-3">{badge(r.requiresPQC)}</td>
              <td className="py-2 pr-3 text-muted-foreground text-xs">{r.deadline}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function QRASection({
  input,
  result,
  defaultOpen = true,
}: {
  input: AssessmentInput
  result: AssessmentResult
  defaultOpen?: boolean
}) {
  const qra = useMemo(() => buildQRA(input, result), [input, result])

  return (
    <div className="space-y-3" data-testid="qra-section">
      <CollapsibleSection
        id="report-section-qra"
        title="Quantum Readiness Learning Worksheet"
        icon={<FileCheck2 className="text-primary" size={20} />}
        defaultOpen={defaultOpen}
        className="border-l-4 border-l-primary"
      >
        <div className="space-y-6">
          <section aria-labelledby="qra-exec">
            <h3
              id="qra-exec"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <ClipboardList size={16} className="text-primary" aria-hidden="true" />
              Executive Summary
            </h3>
            <ExecSummary qra={qra} />
          </section>

          <section aria-labelledby="qra-heatmap">
            <h3
              id="qra-heatmap"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <Grid3x3 size={16} className="text-primary" aria-hidden="true" />
              Answer-derived attention map
            </h3>
            <Heatmap cells={qra.heatmap} />
          </section>

          <section aria-labelledby="qra-ownership">
            <h3
              id="qra-ownership"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <Users size={16} className="text-primary" aria-hidden="true" />
              Program Ownership
            </h3>
            <ProgramOwnership />
          </section>

          <section aria-labelledby="qra-backlog">
            <h3
              id="qra-backlog"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <ListChecks size={16} className="text-primary" aria-hidden="true" />
              Prioritised Backlog
            </h3>
            <p className="text-xs text-muted-foreground mb-2">
              Per-item owners below are the <strong>Responsible</strong> role for each action —
              program-level accountability is set above.
            </p>
            <Backlog items={qra.backlog} />
          </section>

          <section aria-labelledby="qra-reggaps">
            <h3
              id="qra-reggaps"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <Scale size={16} className="text-primary" aria-hidden="true" />
              Requirements to verify
            </h3>
            <RegulatoryGaps gaps={qra.regulatoryGaps} />
          </section>

          <section aria-labelledby="qra-compliance">
            <h3
              id="qra-compliance"
              className="text-sm font-semibold mb-2 inline-flex items-center gap-2 font-display text-heading"
            >
              <FileCheck2 size={16} className="text-primary" aria-hidden="true" />
              Selected source mapping
            </h3>
            <ComplianceMapping rows={qra.complianceMapping} />
          </section>
        </div>
      </CollapsibleSection>
    </div>
  )
}

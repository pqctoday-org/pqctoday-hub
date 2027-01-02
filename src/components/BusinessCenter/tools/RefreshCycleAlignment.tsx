// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Refresh-Cycle Alignment — Phase 4 (Roadmap & Governance) Activity 4.3 tool.
 *
 * Maps PQC migration tasks onto the organization's ALREADY-FUNDED infrastructure
 * refresh programs (data-center hardware, SD-WAN, cloud, PKI, HSM, vendor/license
 * renewals, application modernization) to explore timing opportunities. Dates
 * alone do not establish funding or avoid net-new spend. This is a planning
 * exercise associated with Applied Quantum Phase 4 Activity 4.3.
 *
 * The check compares an entered year with the current calendar year and horizon
 * end. A past date calls for schedule review; task completion is not recorded.
 * Timing alone does not establish task scope or sufficient funded capacity.
 */
import React, { useMemo, useState } from 'react'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { DataTable, RoleButton, StatTiles, verbLabel } from '@/components/grammar'
import { useRegisterOpen } from '@/components/BusinessCenter/lib/useRegisterOpen'
import { CalendarClock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ExportableArtifact } from '@/components/PKILearning/common/executive/ExportableArtifact'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { getCswp39RefForArtifactType } from '@/components/BusinessCenter/businessToolsRegistry'
import { Cswp39SectionBadge } from '@/components/BusinessCenter/widgets/Cswp39SectionBadge'
import { formatDateStamp } from '@/lib/format'

/** Default already-funded refresh programs the user can edit, add to, or remove. */
export const SEED_PROGRAM_NAMES = [
  'Data center hardware',
  'SD-WAN / network',
  'Cloud platform',
  'PKI / certificate platform',
  'HSM replacement',
  'Vendor / license renewal',
  'Application modernization',
] as const

export interface RefreshRow {
  id: string
  programName: string
  nextRefreshYear: string
  pqcTaskToEmbed: string
  taskTargetYear?: string
  interimAction?: string
}

export interface RefreshState {
  planningHorizonYears: string
  rows: RefreshRow[]
  sample?: boolean
}

type SavedRefreshInputs = Partial<RefreshState>

function isValidRows(rows: unknown): rows is RefreshRow[] {
  return (
    Array.isArray(rows) &&
    rows.every(
      (r) =>
        r &&
        typeof r === 'object' &&
        typeof (r as RefreshRow).id === 'string' &&
        typeof (r as RefreshRow).programName === 'string'
    )
  )
}

const newId = (): string => `rc-${Math.random().toString(36).slice(2, 9)}`

export type RefreshAlignment = 'past' | 'aligned' | 'misaligned' | 'after-task-target' | 'unknown'
const needsInterim = (alignment: RefreshAlignment) =>
  alignment === 'misaligned' || alignment === 'after-task-target'

/** Compare a complete calendar year with the existing current-year planning window. */
export function refreshAlignment(
  nextRefreshYear: string,
  horizonEndYear: number,
  taskTargetYear?: string
): RefreshAlignment {
  if (typeof nextRefreshYear !== 'string') return 'unknown'
  const text = nextRefreshYear.trim()
  if (!/^\d{4}$/.test(text)) return 'unknown'
  const y = Number(text)
  if (y === 0) return 'unknown'
  const currentYear = new Date().getFullYear()
  if (y < currentYear) return 'past'
  const target = taskTargetYear?.trim()
  if (target) {
    if (!/^\d{4}$/.test(target) || Number(target) === 0) return 'unknown'
    if (
      y > Number(target) &&
      (!Number.isFinite(horizonEndYear) || Number(target) <= horizonEndYear)
    ) {
      return 'after-task-target'
    }
  }
  if (!Number.isFinite(horizonEndYear) || horizonEndYear < currentYear) return 'unknown'
  return y <= horizonEndYear ? 'aligned' : 'misaligned'
}

const ALIGN_MD_LABEL: Record<RefreshAlignment, string> = {
  past: 'Past date — review schedule',
  aligned: 'Within planning window',
  misaligned: 'After horizon ⚠',
  'after-task-target': 'After task target ⚠',
  unknown: 'Timing unknown',
}

export function buildMarkdown(s: RefreshState, horizonEndYear: number): string {
  const lines: string[] = []
  lines.push('# Refresh-Cycle Alignment')
  lines.push('')
  lines.push(
    'Sample timing comparison for PQC tasks and infrastructure refresh ' +
      `programs (planning horizon: ${s.planningHorizonYears.trim() || '_(TBD)_'} years, ` +
      `through ${Number.isFinite(horizonEndYear) ? horizonEndYear : '_(TBD)_'}) ` +
      'for planning only. Dates do not establish funded capacity, cost avoidance or readiness to execute.'
  )
  lines.push('')
  lines.push(
    '| Refresh program | Next refresh | Alignment | PQC task to embed | Task target year |'
  )
  lines.push('|---|---|---|---|---|')
  const lateRows: RefreshRow[] = []
  let misaligned = 0
  for (const row of s.rows) {
    const program = row.programName.trim() || '_(unnamed)_'
    const year = String(row.nextRefreshYear ?? '').trim() || '_(TBD)_'
    const task = row.pqcTaskToEmbed.trim() || '_(not yet defined)_'
    const align = refreshAlignment(row.nextRefreshYear, horizonEndYear, row.taskTargetYear)
    const numericYear = /^\d{4}$/.test(year) ? Number(year) : Number.NaN
    if (
      align === 'misaligned' ||
      (Number.isFinite(horizonEndYear) &&
        Number.isFinite(numericYear) &&
        numericYear > horizonEndYear)
    )
      misaligned++
    if (needsInterim(align)) lateRows.push(row)
    lines.push(
      `| ${program} | ${year} | ${ALIGN_MD_LABEL[align]} | ${task} | ${row.taskTargetYear?.trim() || '_(not specified)_'} |`
    )
  }
  lines.push('')
  if (!Number.isFinite(horizonEndYear)) {
    lines.push(
      '> Planning horizon is not assessed. Enter a valid horizon before comparing current or future refresh dates.'
    )
  } else if (misaligned > 0) {
    lines.push(
      `> **${misaligned} of ${s.rows.length} program${s.rows.length === 1 ? '' : 's'} refresh after the planning horizon** — review timing options, task scope and funding separately.`
    )
  } else {
    lines.push(
      '> No entered refresh year is after the horizon end. This does not establish future timing alignment or funding.'
    )
  }
  lines.push('')
  if (lateRows.length > 0) {
    lines.push('## Interim actions for refreshes after the horizon or task target')
    lines.push('')
    for (const row of lateRows) {
      const name = row.programName.trim() || 'Unnamed program'
      lines.push(`- ${name}: ${row.interimAction?.trim() || 'Interim action needed.'}`)
    }
    lines.push('')
  }
  lines.push(
    'Blank dates remain unknown; invalid years are also unknown. Past dates require schedule review. Completion is not recorded; dates alone do not establish task status.'
  )
  lines.push('')
  lines.push('---')
  lines.push('')
  lines.push('*Aligned to the Applied Quantum Phase 4 (Roadmap & Governance) Activity 4.3.*')
  return lines.join('\n')
}

const ALIGN_BADGE: Record<RefreshAlignment, { label: string; cls: string }> = {
  past: {
    label: 'Past date — review schedule',
    cls: 'border-status-warning/40 bg-status-warning/10 text-status-warning',
  },
  aligned: {
    label: 'Within planning window',
    cls: 'border-status-success/40 bg-status-success/10 text-status-success',
  },
  misaligned: {
    label: 'After horizon',
    cls: 'border-status-warning/40 bg-status-warning/10 text-status-warning',
  },
  'after-task-target': {
    label: 'After task target',
    cls: 'border-status-warning/40 bg-status-warning/10 text-status-warning',
  },
  unknown: { label: 'Timing unknown', cls: 'border-border bg-muted text-muted-foreground' },
}

export const RefreshCycleAlignment: React.FC<{ hideHeader?: boolean }> = ({
  hideHeader = false,
}) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)
  const savedInputs = useSavedArtifactInputs<SavedRefreshInputs>('refresh-cycle-alignment')
  const cswp39Ref = getCswp39RefForArtifactType('refresh-cycle-alignment')
  // Restore the user's last-saved alignment so it round-trips across visits.
  const [state, setState] = useState<RefreshState>(() => {
    if (isValidRows(savedInputs?.rows)) {
      return {
        planningHorizonYears: savedInputs?.planningHorizonYears ?? '3',
        rows: savedInputs.rows,
        ...(savedInputs?.sample ? { sample: true } : {}),
      }
    }
    return {
      planningHorizonYears: '3',
      rows: SEED_PROGRAM_NAMES.map((programName) => ({
        id: newId(),
        programName,
        nextRefreshYear: '',
        pqcTaskToEmbed: '',
      })),
    }
  })

  const loadSample = () => {
    const baseYear = new Date().getFullYear()
    const sampleData: Array<{
      nextRefreshYear: string
      pqcTaskToEmbed: string
      taskTargetYear?: string
      interimAction?: string
    }> = [
      {
        nextRefreshYear: String(baseYear + 1),
        pqcTaskToEmbed: 'Enable TLS 1.3 X25519MLKEM768 hybrid key exchange on public edge',
        taskTargetYear: String(baseYear + 2),
      },
      {
        nextRefreshYear: String(baseYear + 2),
        pqcTaskToEmbed: 'Upgrade HSM firmware to FIPS 140-3 PQC-capable release',
        taskTargetYear: String(baseYear + 3),
      },
      {
        nextRefreshYear: String(baseYear + 5),
        pqcTaskToEmbed: 'Migrate legacy VPN concentrators to ML-KEM hybrid IKEv2 (RFC 9370)',
        taskTargetYear: String(baseYear + 3),
        interimAction:
          'Deploy crypto-agile gateway in front of legacy concentrators until hardware refresh',
      },
    ]
    setState({
      planningHorizonYears: '3',
      sample: true,
      rows: SEED_PROGRAM_NAMES.map((programName, idx) => ({
        id: newId(),
        programName,
        nextRefreshYear: sampleData[idx]?.nextRefreshYear ?? String(baseYear + 2),
        pqcTaskToEmbed:
          sampleData[idx]?.pqcTaskToEmbed ?? 'Include PQC algorithm & CBOM requirement in RFP',
        ...(sampleData[idx]?.taskTargetYear
          ? { taskTargetYear: sampleData[idx].taskTargetYear }
          : {}),
        ...(sampleData[idx]?.interimAction ? { interimAction: sampleData[idx].interimAction } : {}),
      })),
    })
  }

  const set = <K extends keyof RefreshState>(key: K, value: RefreshState[K]) =>
    setState((prev) => ({ ...prev, sample: false, [key]: value }))

  const setRow = (id: string, field: keyof RefreshRow, value: string) =>
    setState((prev) => ({
      ...prev,
      sample: false,
      rows: prev.rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    }))

  // The open row is ?open=<program id>: the table lists the programs, and opening one moves to its editor.
  const { open, setOpen } = useRegisterOpen(state.rows.map((row) => row.id))

  const addRow = () => {
    const id = newId()
    setState((prev) => ({
      ...prev,
      rows: [...prev.rows, { id, programName: '', nextRefreshYear: '', pqcTaskToEmbed: '' }],
    }))
    setOpen(id)
  }

  const removeRow = (id: string) =>
    setState((prev) => ({ ...prev, rows: prev.rows.filter((row) => row.id !== id) }))

  const currentYear = new Date().getFullYear()
  const horizonEndYear = useMemo(() => {
    const text = state.planningHorizonYears.trim()
    const h = /^\d+$/.test(text) ? Number(text) : Number.NaN
    return Number.isSafeInteger(h) ? currentYear + h : Number.NaN
  }, [state.planningHorizonYears, currentYear])

  // Recompute the small derived worksheet on render, including a changed calendar year.
  const exportMarkdown = buildMarkdown(state, horizonEndYear)
  const alignedRows = state.rows.map((row) => ({
    row,
    align: refreshAlignment(row.nextRefreshYear, horizonEndYear, row.taskTargetYear),
  }))
  const misalignedCount = alignedRows.filter(({ row, align }) => {
    if (align === 'misaligned') return true
    const y = /^\d{4}$/.test(row.nextRefreshYear.trim())
      ? Number(row.nextRefreshYear.trim())
      : Number.NaN
    return Number.isFinite(horizonEndYear) && Number.isFinite(y) && y > horizonEndYear
  }).length
  const taskLateCount = alignedRows.filter(({ align }) => align === 'after-task-target').length
  const missingInterimActions = alignedRows.filter(
    ({ row, align }) => needsInterim(align) && !row.interimAction?.trim()
  ).length
  const rowCount = state.rows.length

  return (
    <div className="space-y-4">
      <ToolStartBar loadSample={loadSample} />
      <StatTiles
        title="Refresh programs"
        tiles={[
          {
            id: 'programs',
            label: 'Programs',
            value: String(state.rows.length),
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'dated',
            label: 'With a next refresh year',
            value: String(state.rows.filter((r) => r.nextRefreshYear.trim()).length),
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'tasks',
            label: 'With a PQC task',
            value: String(state.rows.filter((r) => r.pqcTaskToEmbed.trim()).length),
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
          {
            id: 'horizon',
            label: 'Planning horizon',
            value: state.planningHorizonYears.trim()
              ? `${state.planningHorizonYears.trim()} yr`
              : 'Not recorded',
            origin: { word: state.sample ? 'Sample' : 'Yours' },
          },
        ]}
      />

      <header className="flex items-start gap-3">
        <CalendarClock
          size={24}
          className={hideHeader ? 'hidden' : 'text-primary shrink-0 mt-0.5'}
        />
        <div>
          <h2 className={hideHeader ? 'sr-only' : 'type-section-title'}>Refresh-Cycle Alignment</h2>
          <p className="text-sm text-muted-foreground">
            Phase 4 — Roadmap &amp; Governance (Activity 4.3)
            {cswp39Ref && (
              <>
                {' '}
                <Cswp39SectionBadge
                  sectionRef={cswp39Ref.sectionRef}
                  subSection={cswp39Ref.subSection}
                />
              </>
            )}
            . Map PQC migration tasks onto your already-funded infrastructure refresh programs so
            you can explore timing opportunities. Confirm task scope, capacity and funding
            separately.
          </p>
          {/* The strategy had no citation at all, though the standard states it
                directly. Cycle LENGTHS are deliberately not asserted anywhere in
                this tool — every refresh year below is user-entered, because we
                have no citable source for typical cycle lengths and inventing
                plausible ones would be worse than asking. (Audit 2026-08-10, W5.) */}
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            NIST CSWP 39-upd1 §5 names this directly, listing among a crypto-agility strategic
            plan&apos;s key activities the &ldquo;time, cost, and ease to migrate and mitigate in
            accordance with technology refresh cycles.&rdquo;{' '}
            <a
              href="https://doi.org/10.6028/NIST.CSWP.39-upd1"
              target="_blank"
              rel="noopener noreferrer"
              // `underline`, not `hover:underline`: this link sits inside a
              // paragraph, so colour alone is not a sufficient affordance
              // (axe link-in-text-block / WCAG 1.4.1).
              className="text-primary underline"
            >
              Read §5
            </a>
            . Refresh intervals themselves are yours to enter — they vary too much by asset class
            and vendor for this tool to assert a norm.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title">Planning horizon</h3>
        <div className="block">
          <label htmlFor="refresh-horizon" className="text-xs font-medium text-muted-foreground">
            Planning horizon (years) — end:{' '}
            <span className="font-semibold text-foreground">
              {Number.isFinite(horizonEndYear) ? horizonEndYear : 'Not assessed'}
            </span>{' '}
            (timing comparison only)
          </label>
          <Input
            id="refresh-horizon"
            className="mt-1 max-w-[12rem]"
            inputMode="numeric"
            value={state.planningHorizonYears}
            onChange={(e) => set('planningHorizonYears', e.target.value)}
            placeholder="e.g. 3"
          />
        </div>
        {misalignedCount > 0 && (
          <p className="text-xs text-status-warning">
            ⚠ {misalignedCount} of {rowCount} program{rowCount === 1 ? '' : 's'} refresh after{' '}
            {horizonEndYear} — review timing options, task scope and funding separately.
          </p>
        )}
        {taskLateCount > 0 && (
          <p className="text-xs text-status-warning">
            {taskLateCount} refresh{taskLateCount === 1 ? '' : 'es'} after an earlier task target.
          </p>
        )}
        {missingInterimActions > 0 && (
          <p className="text-xs text-status-warning">
            {missingInterimActions} late refresh{missingInterimActions === 1 ? ' needs' : 'es need'}{' '}
            an interim action.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <h3 className="type-block-title">
          Refresh programs · {rowCount} program{rowCount === 1 ? '' : 's'}
        </h3>
        <p className="text-xs text-muted-foreground">
          For each already-funded refresh program, record the next scheduled refresh and the sample
          PQC task to explore. Enter a task target year when the work has an earlier deadline than
          the program horizon. The planning window starts in {currentYear}. Check funding and task
          completion in their source records.
        </p>
        {alignedRows.length > 0 && (
          <DataTable
            title="Refresh program list"
            hideTitle
            caption="Refresh program list"
            rows={alignedRows}
            getTag={({ row }) => row.id}
            onOpen={(id) => setOpen(id)}
            openTag={open}
            columns={[
              {
                key: 'programName',
                header: 'Refresh program',
                phone: 'title',
                render: ({ row }) => row.programName || 'Unnamed refresh program',
              },
              {
                key: 'nextRefreshYear',
                header: 'Next refresh',
                phone: 'status',
                render: ({ row }) => row.nextRefreshYear,
              },
              {
                key: 'pqcTaskToEmbed',
                header: 'PQC task to embed',
                phone: 'meta',
                render: ({ row }) => row.pqcTaskToEmbed,
              },
            ]}
          />
        )}
        <div className="space-y-3">
          {alignedRows.map(({ row, align }) => {
            const badge = ALIGN_BADGE[align]
            return (
              <div
                key={row.id}
                role="group"
                aria-label={row.programName || 'Unnamed refresh program'}
                data-register-row={row.id}
                aria-current={open === row.id ? 'true' : undefined}
                className={`grid grid-cols-1 sm:grid-cols-[1.4fr_1fr_1.6fr_auto] gap-3 items-end border-b border-border pb-3 last:border-b-0 last:pb-0 ${open === row.id ? 'ring-2 ring-highlight-border rounded-2xl p-2' : ''}`}
              >
                <div className="block">
                  <label
                    htmlFor={`refresh-${row.id}-program`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Refresh program
                  </label>
                  <Input
                    id={`refresh-${row.id}-program`}
                    className="mt-1"
                    value={row.programName}
                    onChange={(e) => setRow(row.id, 'programName', e.target.value)}
                    placeholder="e.g. Data center hardware"
                  />
                </div>
                <div className="block">
                  <label
                    htmlFor={`refresh-${row.id}-year`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Next refresh year
                  </label>
                  <Input
                    id={`refresh-${row.id}-year`}
                    className="mt-1"
                    inputMode="numeric"
                    value={row.nextRefreshYear}
                    onChange={(e) => setRow(row.id, 'nextRefreshYear', e.target.value)}
                    placeholder="e.g. 2027"
                  />
                  <span
                    className={`type-small mt-1 inline-block rounded-[4px] border px-1.5 py-0.5 font-semibold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>
                <div className="block">
                  <label
                    htmlFor={`refresh-${row.id}-task`}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    PQC task to embed
                  </label>
                  <Input
                    id={`refresh-${row.id}-task`}
                    className="mt-1"
                    value={row.pqcTaskToEmbed}
                    onChange={(e) => setRow(row.id, 'pqcTaskToEmbed', e.target.value)}
                    placeholder="e.g. Swap to PQC-capable load balancers"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeRow(row.id)}
                  aria-label="Remove program"
                  className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive"
                >
                  ×
                </Button>
                <label
                  htmlFor={`refresh-${row.id}-target-year`}
                  className="block text-xs font-medium sm:col-span-4"
                >
                  Task target year (optional)
                  <Input
                    id={`refresh-${row.id}-target-year`}
                    className="mt-1 max-w-[12rem]"
                    inputMode="numeric"
                    value={row.taskTargetYear ?? ''}
                    onChange={(event) => setRow(row.id, 'taskTargetYear', event.target.value)}
                    placeholder="e.g. 2028"
                  />
                </label>
                {needsInterim(align) && (
                  <label
                    htmlFor={`refresh-${row.id}-interim-action`}
                    className="block space-y-1 rounded border border-status-warning/30 p-2 text-xs sm:col-span-4"
                  >
                    <span className="font-medium">Interim action before the planned refresh</span>
                    <Input
                      id={`refresh-${row.id}-interim-action`}
                      value={row.interimAction ?? ''}
                      onChange={(event) => setRow(row.id, 'interimAction', event.target.value)}
                      placeholder="e.g. Pilot a replacement gateway ahead of the platform refresh"
                    />
                  </label>
                )}
              </div>
            )
          })}
        </div>
        <RoleButton onClick={addRow}>{verbLabel('add', 'refresh program')}</RoleButton>
      </section>

      <ExportableArtifact
        title="Refresh-Cycle Alignment — Export"
        exportData={exportMarkdown}
        filename="refresh-cycle-alignment"
        formats={['markdown', 'pdf', 'docx', 'csv']}
        csvData={decisionModelToCsv({
          inputs: state,
          result: { horizonEndYear, misalignedCount, taskLateCount, missingInterimActions },
          decisionBrief: exportMarkdown,
        })}
        wideTable
        onExport={() => {
          addExecutiveDocument({
            id: `refresh-cycle-alignment-${Date.now()}`,
            moduleId: 'migration-program',
            type: 'refresh-cycle-alignment',
            title: `Refresh-Cycle Alignment — ${formatDateStamp(new Date())}`,
            data: exportMarkdown,
            inputs: {
              ...state,
              rowCount,
              misalignedCount,
              taskLateCount,
            },
            createdAt: Date.now(),
          })
        }}
      >
        <p className="text-sm text-muted-foreground">
          Save this alignment to your Command Center, or export as Markdown, PDF, Word or CSV. This
          is a Phase-4 Activity 4.3 timing worksheet, not evidence of cost avoidance.
        </p>
      </ExportableArtifact>
    </div>
  )
}

export default RefreshCycleAlignment

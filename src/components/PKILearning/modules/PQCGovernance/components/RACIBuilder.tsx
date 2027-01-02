// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { ExportableArtifact } from '../../../common/executive'
import { Button } from '@/components/ui/button'
import { Chip, PickerField, StatTiles, slugify, useToolUrlParamOrLocal } from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { ToolStartBar } from '@/components/BusinessCenter/widgets/ToolStartBar'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { rowsToCsv } from '@/services/export/csvExport'
import type { RACIOutput } from '../types'
import { formatDateStamp } from '@/lib/format'

type RACIValue = 'R' | 'A' | 'C' | 'I' | ''

const ACTIVITIES = [
  'Crypto Inventory',
  'Risk Assessment',
  'Vendor Assessment',
  'Algorithm Selection',
  'Testing & Validation',
  'Deployment',
  'Monitoring & Compliance',
  'Training & Awareness',
  'Compliance Auditing',
  'Stakeholder Communications',
] as const

const ROLES = [
  'CISO',
  'CTO',
  'Enterprise Architect',
  'Dev Lead',
  'Compliance Officer',
  'Procurement',
] as const

/** The address of one cell: ?cell=<activity>.<role>. */
const cellKey = (activity: string, role: string) => `${slugify(activity)}.${slugify(role)}`

const RACI_CYCLE: RACIValue[] = ['', 'R', 'A', 'C', 'I']

function cycleRACIValue(current: RACIValue): RACIValue {
  const idx = RACI_CYCLE.indexOf(current)
  return RACI_CYCLE[(idx + 1) % RACI_CYCLE.length]
}

function getRACIColor(value: RACIValue): string {
  switch (value) {
    case 'R':
      return 'bg-primary/20 text-primary border-primary/40'
    case 'A':
      return 'bg-accent/20 text-accent border-accent/40'
    case 'C':
      return 'bg-status-warning/20 text-status-warning border-status-warning/40'
    case 'I':
      return 'bg-muted text-muted-foreground border-border'
    default:
      return 'bg-background text-muted-foreground border-border'
  }
}

export type MatrixState = Record<string, Record<string, RACIValue>>

function accountableRoles(row?: Record<string, RACIValue>) {
  return ROLES.filter((role) => row?.[role] === 'A')
}

function accountabilityText(roles: readonly string[]): string {
  if (roles.length === 0) return 'Missing accountable role'
  if (roles.length > 1) return `Conflicting accountable roles (${roles.join(', ')})`
  return `One accountable role (${roles[0]})`
}

function buildInitialMatrix(): MatrixState {
  const matrix: MatrixState = {}
  for (const activity of ACTIVITIES) {
    matrix[activity] = {}
    for (const role of ROLES) {
      matrix[activity][role] = ''
    }
  }
  return matrix
}

/** Extracted (07192026, Batch 3) so the simulation's real-tool doc generator
 *  renders THIS logic — the component's export memo delegates here. */
export function buildRaciMarkdown(matrix: MatrixState): string {
  let md = '# PQC Migration RACI Matrix\n\n'
  md += `Generated: ${formatDateStamp(new Date())}\n\n`

  // Header row
  md += '| Activity |'
  for (const role of ROLES) {
    md += ` ${role} |`
  }
  md += ' Accountability check |\n'

  // Separator
  md += '|----------|'
  md += '------|'.repeat(ROLES.length + 1)
  md += '\n'

  // Data rows
  for (const activity of ACTIVITIES) {
    md += `| ${activity} |`
    for (const role of ROLES) {
      const val = matrix[activity]?.[role] || '-'
      md += ` ${val} |`
    }
    md += ` ${accountabilityText(accountableRoles(matrix[activity]))} |\n`
  }

  md += '\n**Legend:** R = Responsible, A = Accountable, C = Consulted, I = Informed\n'
  md +=
    '\n_Educational planning template: completing or exporting this matrix does not assign live organizational authority or sign-off. Formalize role accountability in your governance charter and ITSM/GRC controls._\n'
  md +=
    '\n*Aligned to NIST CSWP 39 §5 — Strategic Plan (governance roles and responsibilities). https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'
  return md
}

/** Sensible default Accountable + key Responsible assignments for a §5-governance
 *  PQC program. These are illustrative starting points (CSWP.39 does not prescribe
 *  a specific RACI grid) that the user is expected to refine — surfaced so the
 *  builder opens with owners rather than an empty grid. */
const DEFAULT_ASSIGNMENTS: Record<string, Partial<Record<(typeof ROLES)[number], RACIValue>>> = {
  'Crypto Inventory': { CISO: 'A', 'Enterprise Architect': 'R', 'Dev Lead': 'C' },
  'Risk Assessment': { CISO: 'A', 'Compliance Officer': 'C', 'Enterprise Architect': 'R' },
  'Vendor Assessment': { Procurement: 'A', CISO: 'C', 'Compliance Officer': 'C' },
  'Algorithm Selection': { CTO: 'A', 'Enterprise Architect': 'R', 'Dev Lead': 'C' },
  'Testing & Validation': { 'Dev Lead': 'A', 'Enterprise Architect': 'C', CTO: 'I' },
  Deployment: { CTO: 'A', 'Dev Lead': 'R', CISO: 'I' },
  'Monitoring & Compliance': { 'Compliance Officer': 'A', CISO: 'C', CTO: 'I' },
  'Training & Awareness': { CISO: 'A', 'Compliance Officer': 'R' },
  'Compliance Auditing': { 'Compliance Officer': 'A', CISO: 'C' },
  'Stakeholder Communications': { CISO: 'A', CTO: 'C', 'Compliance Officer': 'I' },
}

// Exported (07192026, Batch 3): the sim's sample RACI IS the tool's own seeded default.
export function buildSeededMatrix(): MatrixState {
  const matrix = buildInitialMatrix()
  for (const activity of ACTIVITIES) {
    const defaults = DEFAULT_ASSIGNMENTS[activity] ?? {}
    for (const role of ROLES) {
      matrix[activity][role] = defaults[role] ?? ''
    }
  }
  return matrix
}

/** Shape guard for a persisted matrix (restored from a saved RACI's `inputs`). */
function isValidMatrixState(m: unknown): m is MatrixState {
  if (!m || typeof m !== 'object') return false
  return Object.values(m as Record<string, unknown>).every(
    (row) =>
      !!row &&
      typeof row === 'object' &&
      Object.values(row as Record<string, unknown>).every((v) =>
        (RACI_CYCLE as readonly unknown[]).includes(v)
      )
  )
}

interface SavedRaciInputs {
  matrix?: unknown
}

interface RACIBuilderProps {
  initialMatrix?: MatrixState | null
  onOutput?: (output: RACIOutput, matrix: MatrixState) => void
}

export const RACIBuilder: React.FC<RACIBuilderProps> = ({ initialMatrix, onOutput }) => {
  const savedInputs = useSavedArtifactInputs<SavedRaciInputs>('raci-matrix')
  const restoredMatrix = useMemo(
    () => (isValidMatrixState(savedInputs?.matrix) ? savedInputs.matrix : null),
    [savedInputs]
  )
  const [matrix, setMatrix] = useState<MatrixState>(
    () => initialMatrix ?? restoredMatrix ?? buildSeededMatrix()
  )
  const [seedCleared, setSeedCleared] = useState(false)
  const [resumedDraft] = useState(() => Boolean(initialMatrix))
  const { addExecutiveDocument } = useModuleStore()
  const { industry } = useExecutiveModuleData()
  // The chosen cell is ?cell=<activity>.<role> inside the Business tool frame.
  const routed = useToolStartFrame()
  const [cellParam, setCellParam] = useToolUrlParamOrLocal('cell', undefined, routed)
  const phone = useIsBelowMdViewport()

  useEffect(() => {
    if (!onOutput) return
    const accountable = accountableRoles(matrix[ACTIVITIES[0]])
    onOutput({ accountableRole: accountable.length === 1 ? accountable[0] : '' }, matrix)
  }, [matrix, onOutput])

  const activitiesMissingAccountable = ACTIVITIES.filter(
    (activity) => accountableRoles(matrix[activity]).length === 0
  )
  const activitiesMultipleAccountable = ACTIVITIES.filter(
    (activity) => accountableRoles(matrix[activity]).length > 1
  )

  const handleCellChange = useCallback((activity: string, role: string, value: RACIValue) => {
    setMatrix((prev) => ({
      ...prev,
      [activity]: {
        ...prev[activity],
        [role]: value,
      },
    }))
  }, [])

  const selectedCell =
    ACTIVITIES.flatMap((activity) => ROLES.map((role) => ({ activity, role }))).find(
      (c) => cellKey(c.activity, c.role) === cellParam
    ) ?? null
  const assignments = ACTIVITIES.reduce(
    (n, activity) => n + ROLES.filter((role) => matrix[activity]?.[role]).length,
    0
  )
  const exactlyOne =
    ACTIVITIES.length - activitiesMissingAccountable.length - activitiesMultipleAccountable.length
  // Default assignments are the Hub's sample until the reader changes them.
  const matrixOrigin = seedCleared || restoredMatrix || resumedDraft ? 'Yours' : 'Sample'

  const cellButton = (activity: string, role: string) => {
    const value = matrix[activity]?.[role] || ''
    return (
      <Button
        variant="ghost"
        type="button"
        onClick={() => {
          handleCellChange(activity, role, cycleRACIValue(value))
          setCellParam(cellKey(activity, role))
        }}
        aria-label={`${activity} \u2014 ${role}: ${value || 'empty'}. Click to cycle.`}
        className={`max-md:min-h-touch w-full text-center text-xs font-bold rounded border px-1 py-1.5 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[32px] ${getRACIColor(value)}`}
      >
        {value || '\u2014'}
      </Button>
    )
  }

  const exportMarkdown = useMemo(() => buildRaciMarkdown(matrix), [matrix])

  // Structured CSV so `.csv` opens as real spreadsheet rows, not pipe text.
  const exportCsv = useMemo(() => {
    const rows: (string | number)[][] = [['Activity', ...ROLES, 'Accountability check']]
    for (const activity of ACTIVITIES) {
      const row = matrix[activity]
      rows.push([
        activity,
        ...ROLES.map((role) => row?.[role] || ''),
        accountabilityText(accountableRoles(row)),
      ])
    }
    return rowsToCsv(rows)
  }, [matrix])

  const handleExport = useCallback(() => {
    addExecutiveDocument({
      id: `raci-${Date.now()}`,
      moduleId: 'pqc-governance',
      type: 'raci-matrix',
      title: 'PQC Migration RACI Matrix',
      data: exportMarkdown,
      inputs: { matrix },
      createdAt: Date.now(),
    })
  }, [addExecutiveDocument, exportMarkdown, matrix])

  return (
    <div className="space-y-6">
      <ToolStartBar
        loadSample={() => {
          setMatrix(buildSeededMatrix())
          setSeedCleared(false)
        }}
      />
      {!seedCleared && (
        <PreFilledBanner
          sources={[
            resumedDraft
              ? 'your workshop draft'
              : restoredMatrix
                ? 'your last saved RACI matrix'
                : 'a default assignment set',
          ]}
          summary={
            resumedDraft
              ? 'Continue editing the matrix from your workshop draft.'
              : restoredMatrix
                ? 'Restored your last saved RACI matrix — edit and re-export to update it.'
                : `Illustrative default Accountable / Responsible assignments for a PQC governance program${industry ? ` (${industry} context)` : ''}. Refine per your org chart.`
          }
          onClear={() => {
            setMatrix(buildInitialMatrix())
            setSeedCleared(true)
          }}
        />
      )}
      <p className="text-sm text-muted-foreground">
        RACI defines how a role relates to an activity: <strong>Responsible</strong> does the work,{' '}
        <strong>Accountable</strong> owns the outcome and signs off (answerable if it fails),{' '}
        <strong>Consulted</strong> gives two-way input before the work happens, and{' '}
        <strong>Informed</strong> gets a one-way status update after. Exactly one role must be
        Accountable per activity — accountability split across two people is accountability held by
        no one. Keep execution (<strong>R</strong> on Deployment / Testing) separate from
        independent audit sign-off (<strong>Compliance Officer</strong>) to preserve segregation of
        duties. Click a cell to cycle through R, A, C, I, or empty.
      </p>

      <StatTiles
        title="Assignments"
        tiles={[
          {
            id: 'assignments',
            label: 'Assignments',
            value: String(assignments),
            origin: { word: matrixOrigin },
          },
          {
            id: 'one-accountable',
            label: 'Activities with one Accountable',
            value: `${exactlyOne} of ${ACTIVITIES.length}`,
            origin: { word: matrixOrigin },
          },
          {
            id: 'missing',
            label: 'Missing Accountable',
            value: String(activitiesMissingAccountable.length),
            origin: { word: matrixOrigin },
          },
          {
            id: 'multiple',
            label: 'Multiple Accountable',
            value: String(activitiesMultipleAccountable.length),
            origin: { word: matrixOrigin },
          },
        ]}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          {phone ? (
            <ul className="flex flex-col gap-3" aria-label="RACI by activity">
              {ACTIVITIES.map((activity) => (
                <li key={activity} className="rounded-2xl border border-border bg-card p-3">
                  <h3 className="type-block-title">{activity}</h3>
                  <ul className="mt-2 flex flex-col gap-2">
                    {ROLES.map((role) => (
                      <li key={role} className="grid grid-cols-[1fr_5rem] items-center gap-2">
                        <span className="type-small">{role}</span>
                        {cellButton(activity, role)}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[160px]"
                    >
                      Activity
                    </th>
                    {ROLES.map((role) => (
                      <th
                        key={role}
                        scope="col"
                        className="text-center p-2 border-b border-border text-foreground font-semibold min-w-[90px]"
                      >
                        <span className="text-xs">{role}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ACTIVITIES.map((activity) => (
                    <tr key={activity} className="hover:bg-muted/30 transition-colors">
                      <th
                        scope="row"
                        className="p-2 border-b border-border text-left text-foreground font-medium text-xs"
                      >
                        {activity}
                      </th>
                      {ROLES.map((role) => {
                        return (
                          <td key={role} className="p-1 border-b border-border text-center">
                            {cellButton(activity, role)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {selectedCell && (
            <div data-cell-detail className="mt-3 rounded-2xl border border-border bg-card p-3">
              <PickerField
                id="raci-cell-picker"
                label={`${selectedCell.activity} \u2014 ${selectedCell.role}`}
                options={[
                  { value: '', label: 'Empty' },
                  { value: 'R', label: 'R · Responsible' },
                  { value: 'A', label: 'A · Accountable' },
                  { value: 'C', label: 'C · Consulted' },
                  { value: 'I', label: 'I · Informed' },
                ]}
                value={matrix[selectedCell.activity]?.[selectedCell.role] || ''}
                onChange={(v) =>
                  handleCellChange(selectedCell.activity, selectedCell.role, v as RACIValue)
                }
              />
            </div>
          )}
        </div>
        <div
          className="flex flex-wrap gap-2 lg:w-48 lg:flex-col"
          role="group"
          aria-label="RACI legend"
        >
          <Chip family="category" word="R · Responsible" />
          <Chip family="category" word="A · Accountable" />
          <Chip family="category" word="C · Consulted" />
          <Chip family="category" word="I · Informed" />
        </div>
      </div>

      {/* Validation Warnings */}
      {activitiesMissingAccountable.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-2 p-3 rounded-lg bg-status-warning/10 border border-status-warning/30 text-sm"
        >
          <AlertTriangle size={16} className="text-status-warning shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Missing Accountable assignment</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Each activity should have exactly one &quot;A&quot; (Accountable). Missing:{' '}
              {activitiesMissingAccountable.join(', ')}.
            </p>
          </div>
        </div>
      )}
      {activitiesMultipleAccountable.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-2 p-3 rounded-lg bg-status-error/10 border border-status-error/30 text-sm"
        >
          <AlertTriangle size={16} className="text-status-error shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Multiple Accountable assignments</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              RACI convention: exactly one &quot;A&quot; per activity. Multiple found:{' '}
              {activitiesMultipleAccountable.join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Export */}
      <ExportableArtifact
        title="RACI Matrix Export"
        exportData={exportMarkdown}
        filename="pqc-raci-matrix"
        formats={['markdown', 'pdf', 'csv']}
        csvData={exportCsv}
        onExport={handleExport}
        wideTable
      >
        <p className="text-sm text-muted-foreground">
          Export your RACI matrix as Markdown, PDF, or CSV.
        </p>
      </ExportableArtifact>
    </div>
  )
}

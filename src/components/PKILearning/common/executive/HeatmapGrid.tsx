// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'

export interface HeatmapCell {
  value: number
  label?: string
  tooltip?: string
  /** Multiple small labeled entries landing in the same cell (e.g. several
   *  infrastructure layers at the same likelihood×impact bucket) — rendered
   *  as individual badges instead of the single `label` line. Takes priority
   *  over `label` when non-empty. */
  labels?: string[]
}

interface HeatmapGridProps {
  title?: string
  rows: string[]
  columns: string[]
  cells: HeatmapCell[][]
  colorScale?: 'risk' | 'priority' | 'readiness'
  onCellClick?: (row: number, col: number) => void
  /** The cell the reader picked (the address's `?cell=`): drawn as chosen, with `aria-pressed`. */
  selectedCell?: { row: number; col: number } | null
}

function getCellColor(value: number, scale: 'risk' | 'priority' | 'readiness'): string {
  // value should be 0-100
  const clamped = Math.max(0, Math.min(100, value))

  if (scale === 'risk') {
    if (clamped >= 75) return 'bg-destructive/30 text-foreground'
    if (clamped >= 50) return 'bg-warning/40 text-foreground'
    if (clamped >= 25) return 'bg-warning/20 text-foreground'
    return 'bg-success/30 text-foreground'
  }

  if (scale === 'readiness') {
    if (clamped >= 75) return 'bg-success/40 text-foreground'
    if (clamped >= 50) return 'bg-success/20 text-foreground'
    if (clamped >= 25) return 'bg-warning/30 text-foreground'
    return 'bg-destructive/30 text-foreground'
  }

  // priority
  if (clamped >= 75) return 'bg-primary/80 text-primary-foreground'
  if (clamped >= 50) return 'bg-primary/50 text-foreground'
  if (clamped >= 25) return 'bg-primary/25 text-foreground'
  return 'bg-muted text-muted-foreground'
}

export const HeatmapGrid: React.FC<HeatmapGridProps> = ({
  title,
  rows,
  columns,
  cells,
  colorScale = 'risk',
  onCellClick,
  selectedCell,
}) => {
  return (
    <div className="space-y-4">
      {title && <h2 className="text-lg font-semibold text-foreground">{title}</h2>}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-2 text-left text-sm font-medium text-muted-foreground border-b border-border" />
              {columns.map((col) => (
                <th
                  key={col}
                  className="p-2 text-center text-sm font-medium text-muted-foreground border-b border-border min-w-[80px]"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={row}>
                <td className="p-2 text-sm font-medium text-foreground border-b border-border whitespace-nowrap">
                  {row}
                </td>
                {columns.map((col, colIdx) => {
                  const cell = cells[rowIdx]?.[colIdx] ?? { value: 0 }
                  const picked = selectedCell?.row === rowIdx && selectedCell?.col === colIdx
                  const content =
                    cell.labels && cell.labels.length > 0 ? (
                      <div className="flex flex-col gap-1 items-stretch">
                        {cell.labels.map((l) => (
                          <div
                            key={l}
                            className="bg-background/80 rounded px-1 py-0.5 text-[11px] font-medium text-foreground truncate leading-tight"
                          >
                            {l}
                          </div>
                        ))}
                      </div>
                    ) : (
                      (cell.label ?? cell.value)
                    )
                  return (
                    <td
                      key={col}
                      className={`p-1 text-center text-sm font-medium border-b border-border transition-colors align-top ${getCellColor(cell.value, colorScale)} ${picked ? 'outline-3 -outline-offset-3 outline-solid outline-ring' : ''}`}
                      title={cell.tooltip ?? `${row} / ${col}: ${cell.value}`}
                    >
                      {onCellClick ? (
                        // eslint-disable-next-line no-restricted-syntax -- the whole cell is the control
                        <button
                          type="button"
                          aria-pressed={picked}
                          aria-label={`${row} / ${col}: ${
                            cell.labels && cell.labels.length > 0
                              ? cell.labels.join(', ')
                              : (cell.label ?? cell.value)
                          }`}
                          onClick={() => onCellClick(rowIdx, colIdx)}
                          className="min-h-[44px] w-full cursor-pointer rounded p-1 hover:opacity-80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                        >
                          {content}
                        </button>
                      ) : (
                        <div className="p-1">{content}</div>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>Scale:</span>
        {colorScale === 'risk' && (
          <>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-success/30" /> Low
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-warning/20" /> Medium
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-warning/40" /> High
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-destructive/30" /> Critical
            </span>
          </>
        )}
        {colorScale === 'readiness' && (
          <>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-destructive/30" /> Not Ready
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-warning/30" /> Partial
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-success/20" /> Good
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-success/40" /> Ready
            </span>
          </>
        )}
      </div>
    </div>
  )
}

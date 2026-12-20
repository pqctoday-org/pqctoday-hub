// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { SegmentedControl } from './SegmentedControl'
import { cn } from '@/lib/utils'

export type WorkshopViewMode = 'plain' | 'schematic'

export interface SchematicOperationStep {
  id: string
  label: string
  standard: string
  state: 'done' | 'current' | 'next'
  detail: string
}

export interface SchematicTermRow {
  plain: string
  engineering: string
  note?: string
}

export interface WorkshopSchematicViewProps {
  /** Accessible name for the view switcher. */
  label?: string
  /** Ordered operation steps shown in Engineering schematic mode. */
  steps: SchematicOperationStep[]
  /** Plain-language ↔ engineering/standard terminology mapping. */
  terms: SchematicTermRow[]
  /** Optional default mode (defaults to 'plain'). */
  defaultMode?: WorkshopViewMode
  /** Optional test ID prefix. */
  testId?: string
  className?: string
}

const STATE_SYMBOL: Record<SchematicOperationStep['state'], { mark: string; label: string }> = {
  done: { mark: '✓', label: 'Done' },
  current: { mark: '●', label: 'Current' },
  next: { mark: '○', label: 'Next' },
}

/**
 * Shared Plain-Language ↔ Engineering schematic toggle for Learn workshops.
 * Preserves all workshop controls, progress, and results across view switches.
 */
export function WorkshopSchematicView({
  label = 'Workshop view',
  steps,
  terms,
  defaultMode = 'plain',
  testId = 'workshop-schematic-view',
  className,
}: WorkshopSchematicViewProps) {
  const [mode, setMode] = React.useState<WorkshopViewMode>(defaultMode)

  return (
    <div data-testid={testId} className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-1.5">
        <span className="type-eyebrow">View mode</span>
        <SegmentedControl
          ariaLabel={label}
          value={mode}
          onChange={(v) => setMode(v as WorkshopViewMode)}
          options={[
            { value: 'plain', label: 'Plain-Language' },
            { value: 'schematic', label: 'Engineering schematic' },
          ]}
        />
      </div>

      {mode === 'schematic' && (
        <div
          data-testid={`${testId}-panel`}
          className="flex flex-col gap-4 rounded-[6px] border border-border bg-card p-3.5"
        >
          <div>
            <p className="type-eyebrow mb-2">Operation flow</p>
            <ol className="flex flex-col divide-y divide-border border-y border-border">
              {steps.map((step, i) => {
                const st = STATE_SYMBOL[step.state]
                return (
                  <li
                    key={step.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 type-small"
                  >
                    <span className="flex items-baseline gap-2">
                      <span
                        className={cn(
                          'font-mono font-semibold',
                          step.state === 'done'
                            ? 'text-chip-ok-fg'
                            : step.state === 'current'
                              ? 'text-primary-legible'
                              : 'text-muted-foreground'
                        )}
                      >
                        {st.mark} {st.label}
                      </span>
                      <span className="font-semibold text-foreground">
                        {i + 1}. {step.label}
                      </span>
                      <span className="text-muted-foreground">{step.detail}</span>
                    </span>
                    <code className="type-code text-muted-foreground">{step.standard}</code>
                  </li>
                )
              })}
            </ol>
          </div>

          {terms.length > 0 && (
            <div className="overflow-x-auto">
              <p className="type-eyebrow mb-1.5">Terminology map</p>
              <table className="w-full type-small">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th scope="col" className="type-eyebrow py-1.5 pr-3">
                      Plain-Language
                    </th>
                    <th scope="col" className="type-eyebrow py-1.5 pr-3">
                      Engineering / Standard
                    </th>
                    <th scope="col" className="type-eyebrow py-1.5">
                      Role in step
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {terms.map((row) => (
                    <tr key={row.plain}>
                      <td className="py-1.5 pr-3 font-medium text-foreground">{row.plain}</td>
                      <td className="py-1.5 pr-3">
                        <code className="type-code text-foreground">{row.engineering}</code>
                      </td>
                      <td className="py-1.5 text-muted-foreground">{row.note ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

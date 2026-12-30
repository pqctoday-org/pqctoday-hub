// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared claim-scope assurance ladder primitive (e.g. CAVP Algorithm Tested vs MIP Queue vs
 * FIPS 140-3 Validated Module; CCRA EAL2 Cap vs EUCC High AVA_VAN.5).
 * Clearly separates what each rung proves from what it does NOT prove, with "Show as table".
 */
import * as React from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS } from '../Chip'
import type { ChipTone } from '../chipRegistry'

export interface ClaimLadderRung {
  id: string
  rungNumber: number
  label: string
  badge?: string
  tone: ChipTone
  proves: string
  doesNotProve: string
  /** Optional concrete check the learner should perform on real evidence. */
  checkHow?: string
}

export interface ClaimScopeLadderProps extends BlockBase {
  rungs: readonly ClaimLadderRung[]
  defaultSelectedId?: string
  source?: string
  note?: React.ReactNode
}

export function ClaimScopeLadder({
  rungs,
  defaultSelectedId,
  source,
  note,
  ...frame
}: ClaimScopeLadderProps) {
  const [asTable, setAsTable] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState(
    defaultSelectedId ?? rungs[rungs.length - 1]?.id ?? ''
  )

  const selectedRung = rungs.find((r) => r.id === selectedId) ?? rungs[0] ?? null

  const tableRows = rungs.map((r) => [
    String(r.rungNumber),
    r.badge ? `${r.label} (${r.badge})` : r.label,
    r.proves,
    r.doesNotProve,
    r.checkHow ?? '—',
  ])

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (rungs.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'assurance rungs'}
    >
      <div className="flex flex-col gap-3" data-infographic="claim-scope-ladder">
        {asTable ? (
          <PlainTable
            columns={[
              'Rung',
              'Claim / Status',
              'What It Proves',
              'What It Does Not Prove',
              'How to Check',
            ]}
            rows={tableRows}
          />
        ) : (
          <div className="space-y-3 rounded-[6px] border border-border bg-muted/20 p-4">
            <ol className="flex flex-col gap-2" aria-label={frame.title}>
              {rungs.map((rung) => {
                const isSelected = selectedRung?.id === rung.id
                return (
                  <li key={rung.id}>
                    {/* eslint-disable-next-line no-restricted-syntax -- interactive ladder rung */}
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(rung.id)}
                      className={cn(
                        'w-full min-h-[44px] max-md:min-h-touch rounded-[6px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        isSelected
                          ? 'border-highlight-border bg-highlight/40'
                          : 'border-border bg-card hover:bg-muted/50'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold',
                              TONE_CLASS[rung.tone]
                            )}
                          >
                            {rung.rungNumber}
                          </span>
                          <span className="text-xs font-bold text-foreground">{rung.label}</span>
                        </div>
                        {rung.badge && (
                          <span
                            className={cn(
                              'rounded border px-2 py-0.5 text-[10px] font-bold',
                              TONE_CLASS[rung.tone]
                            )}
                          >
                            {rung.badge}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ol>

            {selectedRung && (
              <div
                role="status"
                className="grid grid-cols-1 gap-3 border-t border-border pt-3 md:grid-cols-2 type-small"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-chip-ok-fg">
                    <Check size={14} aria-hidden="true" />
                    <span>What this rung proves</span>
                  </div>
                  <p className="text-muted-foreground">{selectedRung.proves}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-chip-critical-fg">
                    <X size={14} aria-hidden="true" />
                    <span>What this rung does NOT prove</span>
                  </div>
                  <p className="text-muted-foreground">{selectedRung.doesNotProve}</p>
                </div>
                {selectedRung.checkHow && (
                  <div className="md:col-span-2 border-l-2 border-primary pl-3 text-muted-foreground">
                    <span className="font-semibold text-foreground">How to check: </span>
                    {selectedRung.checkHow}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="text-[11px] text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}

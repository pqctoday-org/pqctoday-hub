// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared claim-scope assurance ladder primitive (e.g. CAVP Algorithm Tested vs MIP Queue vs
 * FIPS 140-3 Validated Module; CCRA EAL2 Cap vs EUCC High AVA_VAN.5).
 * Clearly separates what each rung proves from what it does NOT prove, with "Show as table".
 */
import * as React from 'react'
import { Check, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS } from '../Chip'
import type { ChipTone } from '../chipRegistry'

export interface ClaimLadderRung {
  id: string
  rungNumber?: number
  rank?: string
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

function getRungTag(rung: ClaimLadderRung, idx: number): string {
  return rung.rank ?? String(rung.rungNumber ?? idx + 1)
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

  const selectedIdx = rungs.findIndex((r) => r.id === selectedId)
  const resolvedIdx = selectedIdx >= 0 ? selectedIdx : 0
  const selectedRung = rungs.at(resolvedIdx) ?? null
  const selectedRungTag = selectedRung ? getRungTag(selectedRung, resolvedIdx) : ''

  const tableRows = rungs.map((r, idx) => [
    getRungTag(r, idx),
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
            <div className="relative">
              {rungs.length > 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-5 bottom-5 left-[24px] w-[2px] bg-border"
                />
              )}
              <ol className="relative z-10 flex flex-col gap-2.5" aria-label={frame.title}>
                {rungs.map((rung, idx) => {
                  const isSelected = selectedRung?.id === rung.id
                  const rungTag = getRungTag(rung, idx)
                  const isCompactTag = rungTag.length <= 2
                  return (
                    <li key={rung.id}>
                      {/* eslint-disable-next-line no-restricted-syntax -- interactive ladder rung */}
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(rung.id)}
                        className={cn(
                          'w-full min-h-touch max-md:min-h-touch cursor-pointer rounded-[6px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                          isSelected
                            ? 'border-highlight-border bg-highlight/40 shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
                            : 'border-border bg-card hover:bg-muted/50'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={cn(
                                  'inline-flex h-6 shrink-0 items-center justify-center rounded-full border font-bold',
                                  isCompactTag ? 'w-6 type-code' : 'px-2.5 type-chip',
                                  TONE_CLASS[rung.tone]
                                )}
                              >
                                {rungTag}
                              </span>
                              <span className="type-small font-bold text-foreground">
                                {rung.label}
                              </span>
                            </div>
                            {rung.badge && (
                              <span
                                className={cn(
                                  'rounded-[4px] border px-2 py-0.5 type-chip',
                                  TONE_CLASS[rung.tone]
                                )}
                              >
                                {rung.badge}
                              </span>
                            )}
                          </div>
                          <ChevronRight
                            size={14}
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 transition-transform',
                              isSelected ? 'rotate-90 text-primary' : 'text-muted-foreground'
                            )}
                          />
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>

            {selectedRung && (
              <div
                role="status"
                className="space-y-3 rounded-[6px] border border-border border-l-[3px] border-l-primary bg-muted/30 px-3.5 py-2.5 type-small"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                  <p className="type-block-title text-foreground">
                    {selectedRungTag} · {selectedRung.label}
                  </p>
                  {selectedRung.badge && (
                    <span
                      className={cn(
                        'rounded-[4px] border px-2 py-0.5 type-chip',
                        TONE_CLASS[selectedRung.tone]
                      )}
                    >
                      {selectedRung.badge}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="space-y-1 rounded-r-[4px] border-l-2 border-chip-ok-border bg-chip-ok-bg/20 py-2 pr-2 pl-3">
                    <div className="flex items-center gap-1.5 font-semibold text-chip-ok-fg">
                      <Check size={14} aria-hidden="true" />
                      <span>What this rung proves</span>
                    </div>
                    <p className="text-muted-foreground">{selectedRung.proves}</p>
                  </div>
                  <div className="space-y-1 rounded-r-[4px] border-l-2 border-chip-critical-border bg-chip-critical-bg/20 py-2 pr-2 pl-3">
                    <div className="flex items-center gap-1.5 font-semibold text-chip-critical-fg">
                      <X size={14} aria-hidden="true" />
                      <span>What this rung does NOT prove</span>
                    </div>
                    <p className="text-muted-foreground">{selectedRung.doesNotProve}</p>
                  </div>
                </div>

                {selectedRung.checkHow && (
                  <div className="border-l-2 border-primary py-0.5 pl-3 text-muted-foreground">
                    <span className="font-semibold text-foreground">How to check: </span>
                    {selectedRung.checkHow}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}

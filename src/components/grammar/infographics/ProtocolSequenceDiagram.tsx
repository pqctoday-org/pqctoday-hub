// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared protocol sequence diagram primitive for Learn sections and Visual tabs.
 * Supports 2–3 actor lifelines, plaintext/encrypted boundary markers, byte-size and MTU/warning
 * badges, optional variant switching (e.g. Classical / Hybrid / Pure PQC), click-to-inspect
 * message details, and a "Show as table" accessibility fallback.
 */
import * as React from 'react'
import { AlertTriangle, ChevronRight, Lock, Unlock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS } from '../Chip'
import { ChoiceChips } from '../ChoiceChips'
import type { ChipTone } from '../chipRegistry'

export interface ProtocolSequenceActor {
  id: string
  label: string
  sublabel?: string
  tone?: ChipTone
}

export interface ProtocolSequenceMessage {
  id: string
  from: string
  to: string
  label: string
  sublabel?: string
  /** Optional byte count or size label (e.g. "1,216 B"). */
  bytes?: string
  /** Whether the message travels inside an encrypted transport/handshake boundary. */
  encrypted?: boolean
  /** Optional warning badge (e.g. "IP fragmentation risk > 1,500 B MTU"). */
  warning?: string
  /** Optional semantic status badge for the message header. */
  badge?: string
  /** Tone for the optional message badge. */
  tone?: ChipTone
  /** Optional RFC or standard section tag. */
  rfcRef?: string
  /** Optional horizontal phase divider rendered above this message. */
  phaseDivider?: string
  /** Optional expanded detail shown when the learner clicks this message. */
  detail?: string
}

export interface ProtocolSequenceVariant {
  id: string
  label: string
  summary?: string
  badge?: string
  badgeTone?: ChipTone
  messages: ProtocolSequenceMessage[]
}

export interface ProtocolSequenceDiagramProps extends BlockBase {
  actors: readonly ProtocolSequenceActor[]
  /** Single sequence when no variants are needed. */
  messages?: readonly ProtocolSequenceMessage[]
  /** Optional selectable variants (e.g. Classical vs Hybrid vs Pure PQC). */
  variants?: readonly ProtocolSequenceVariant[]
  defaultVariantId?: string
  defaultSelectedMsgId?: string | null
  /** Label for the variant selector radiogroup. */
  variantLabel?: string
  /** Source attribution line rendered below the diagram. */
  source?: string
  /** Optional clarifying note rendered above the source line. */
  note?: React.ReactNode
}

export function ProtocolSequenceDiagram({
  actors,
  messages,
  variants,
  defaultVariantId,
  defaultSelectedMsgId = null,
  variantLabel = 'Protocol mode',
  source,
  note,
  ...frame
}: ProtocolSequenceDiagramProps) {
  const variantLabelId = React.useId()
  const [asTable, setAsTable] = React.useState(false)
  const [variantId, setVariantId] = React.useState(defaultVariantId ?? variants?.[0]?.id ?? '')
  const [selectedMsgId, setSelectedMsgId] = React.useState<string | null>(defaultSelectedMsgId)

  const activeVariant = variants?.find((v) => v.id === variantId) ?? variants?.[0]
  const activeMessages = activeVariant?.messages ?? messages ?? []
  const hasEncryptionInfo = activeMessages.some((m) => m.encrypted !== undefined)
  const actorMap = React.useMemo(() => new Map(actors.map((a) => [a.id, a])), [actors])
  const actorIndex = React.useMemo(() => new Map(actors.map((a, i) => [a.id, i])), [actors])

  const selectedMsg = activeMessages.find((m) => m.id === selectedMsgId) ?? null

  const tableRows = activeMessages.map((m, idx) => {
    const fromName = actorMap.get(m.from)?.label ?? m.from
    const toName = actorMap.get(m.to)?.label ?? m.to
    return [
      String(idx + 1),
      m.from === m.to ? `${fromName} ↻ ${toName}` : `${fromName} → ${toName}`,
      m.label,
      m.bytes ?? '—',
      m.encrypted === undefined ? '—' : m.encrypted ? 'Encrypted' : 'Plaintext',
      [m.badge, m.sublabel, m.warning, m.rfcRef].filter(Boolean).join(' · ') || '—',
    ]
  })

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (activeMessages.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'sequence messages'}
    >
      <div className="flex flex-col gap-3" data-infographic="protocol-sequence">
        {variants && variants.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <span id={variantLabelId} className="type-eyebrow text-muted-foreground">
              {variantLabel}
            </span>
            <ChoiceChips
              labelledBy={variantLabelId}
              value={activeVariant?.id ?? ''}
              onChange={(next) => {
                setVariantId(next)
                setSelectedMsgId(null)
              }}
              options={variants.map((v) => ({
                value: v.id,
                label: v.label,
                marker: v.badge ? (
                  <span
                    className={cn(
                      'ml-1.5 inline-flex items-center rounded-[4px] border px-1.5 py-0.5 type-chip',
                      v.badgeTone
                        ? TONE_CLASS[v.badgeTone]
                        : 'border-border bg-muted/50 text-muted-foreground'
                    )}
                  >
                    {v.badge}
                  </span>
                ) : undefined,
              }))}
            />
            {activeVariant?.summary && (
              <p className="type-small text-muted-foreground">{activeVariant.summary}</p>
            )}
          </div>
        )}

        {asTable ? (
          <PlainTable
            columns={['#', 'Direction', 'Message', 'Size', 'Protection', 'Notes']}
            rows={tableRows}
          />
        ) : (
          <div className="rounded-[6px] border border-border bg-muted/20 p-3 sm:p-4">
            <div
              className="w-full"
              role="group"
              aria-label={`${frame.title}${activeVariant ? ` — ${activeVariant.label}` : ''}`}
            >
              {/* Actor headers */}
              <div
                className="grid gap-2 border-b border-border pb-3"
                style={{ gridTemplateColumns: `repeat(${actors.length}, minmax(0, 1fr))` }}
              >
                {actors.map((actor) => (
                  <div key={actor.id} className="flex flex-col items-center text-center">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-[6px] border px-3 py-1 type-small font-bold',
                        actor.tone
                          ? TONE_CLASS[actor.tone]
                          : 'border-border bg-card text-foreground'
                      )}
                    >
                      {actor.label}
                    </span>
                    {actor.sublabel && (
                      <span className="mt-0.5 type-small text-muted-foreground">
                        {actor.sublabel}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Message rows with vertical dashed actor lifelines on sm+ */}
              <div className="relative mt-3">
                {actors.length >= 2 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden sm:block"
                  >
                    {actors.map((actor, idx) => (
                      <div
                        key={actor.id}
                        style={{ left: `${((idx + 0.5) / actors.length) * 100}%` }}
                        className="absolute top-0 bottom-0 -translate-x-1/2 border-l border-dashed border-border"
                      />
                    ))}
                  </div>
                )}

                <ol className="relative z-10 space-y-2">
                  {activeMessages.map((msg, i) => {
                    const prev = i > 0 ? activeMessages[i - 1] : null
                    const showEncryptionBoundary = Boolean(msg.encrypted && prev && !prev.encrypted)
                    const fromIdx = actorIndex.get(msg.from) ?? 0
                    const toIdx = actorIndex.get(msg.to) ?? Math.max(0, actors.length - 1)
                    const direction =
                      fromIdx === toIdx ? 'self' : fromIdx < toIdx ? 'right' : 'left'
                    const fromLabel = actorMap.get(msg.from)?.label ?? msg.from
                    const toLabel = actorMap.get(msg.to)?.label ?? msg.to
                    const isSelected = selectedMsgId === msg.id
                    const interactive = Boolean(msg.detail)

                    const actorCount = Math.max(1, actors.length)
                    const startColPct = ((Math.min(fromIdx, toIdx) + 0.5) / actorCount) * 100
                    const endColPct = ((Math.max(fromIdx, toIdx) + 0.5) / actorCount) * 100
                    const spanPct = Math.max(8, endColPct - startColPct)

                    const barFill = msg.warning
                      ? 'bg-warning'
                      : msg.encrypted
                        ? 'bg-success'
                        : 'bg-primary'
                    const rightArrowBorder = msg.warning
                      ? 'border-l-warning'
                      : msg.encrypted
                        ? 'border-l-success'
                        : 'border-l-primary'
                    const leftArrowBorder = msg.warning
                      ? 'border-r-warning'
                      : msg.encrypted
                        ? 'border-r-success'
                        : 'border-r-primary'

                    const rowContent = (
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex flex-wrap items-center gap-1.5 type-code font-bold text-foreground">
                              {hasEncryptionInfo &&
                                (msg.encrypted ? (
                                  <Lock
                                    size={12}
                                    className="shrink-0 text-status-success"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Unlock
                                    size={12}
                                    className="shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                ))}
                              <span>{msg.label}</span>
                              {msg.badge && (
                                <span
                                  className={cn(
                                    'rounded-[4px] border px-1.5 py-0.5 type-chip',
                                    msg.tone
                                      ? TONE_CLASS[msg.tone]
                                      : 'border-border bg-muted/50 text-muted-foreground'
                                  )}
                                >
                                  {msg.badge}
                                </span>
                              )}
                            </span>
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="type-small text-muted-foreground">
                                {fromLabel}{' '}
                                <span aria-hidden="true">{direction === 'self' ? '↻' : '→'}</span>{' '}
                                {toLabel}
                              </span>
                              {msg.bytes && (
                                <span className="rounded-[4px] border border-border bg-background px-1.5 py-0.5 type-code font-semibold tabular-nums text-foreground">
                                  {msg.bytes}
                                </span>
                              )}
                              {msg.rfcRef && (
                                <span className="type-code text-muted-foreground">
                                  {msg.rfcRef}
                                </span>
                              )}
                            </span>
                          </div>
                          {interactive && (
                            <ChevronRight
                              size={14}
                              aria-hidden="true"
                              className={cn(
                                'mt-0.5 shrink-0 transition-transform',
                                isSelected ? 'rotate-90 text-primary' : 'text-muted-foreground'
                              )}
                            />
                          )}
                        </div>

                        {/* Mobile full-width directional arrow bar (no fixed minimum width) */}
                        <div
                          className="relative my-0.5 flex items-center sm:hidden"
                          aria-hidden="true"
                        >
                          {direction === 'left' ? (
                            <>
                              <span
                                className={cn(
                                  'h-0 w-0 shrink-0 border-y-[4px] border-r-[7px] border-y-transparent',
                                  leftArrowBorder
                                )}
                              />
                              <div className={cn('h-[2px] flex-1', barFill)} />
                              <span className={cn('h-2 w-2 shrink-0 rounded-full', barFill)} />
                            </>
                          ) : (
                            <>
                              <span className={cn('h-2 w-2 shrink-0 rounded-full', barFill)} />
                              <div className={cn('h-[2px] flex-1', barFill)} />
                              <span
                                className={cn(
                                  'h-0 w-0 shrink-0 border-y-[4px] border-l-[7px] border-y-transparent',
                                  rightArrowBorder
                                )}
                              />
                            </>
                          )}
                        </div>

                        {/* Desktop lifeline-aligned directional arrow bar */}
                        <div
                          className="relative -mx-3 my-0.5 hidden h-3 sm:block"
                          aria-hidden="true"
                        >
                          {direction === 'self' ? (
                            <div
                              style={{ left: `${startColPct}%` }}
                              className="absolute top-1/2 flex w-14 -translate-x-1/2 -translate-y-1/2 items-center"
                            >
                              <span className={cn('h-2 w-2 shrink-0 rounded-full', barFill)} />
                              <div
                                className={cn(
                                  'h-[2px] flex-1 border-t-2 border-dashed bg-transparent',
                                  msg.warning
                                    ? 'border-warning'
                                    : msg.encrypted
                                      ? 'border-success'
                                      : 'border-primary'
                                )}
                              />
                              <span
                                className={cn(
                                  'h-0 w-0 shrink-0 border-y-[4px] border-l-[7px] border-y-transparent',
                                  rightArrowBorder
                                )}
                              />
                            </div>
                          ) : (
                            <div
                              style={{ left: `${startColPct}%`, width: `${spanPct}%` }}
                              className="absolute top-1/2 flex -translate-y-1/2 items-center"
                            >
                              {direction === 'left' ? (
                                <>
                                  <span
                                    className={cn(
                                      'h-0 w-0 shrink-0 border-y-[4px] border-r-[7px] border-y-transparent',
                                      leftArrowBorder
                                    )}
                                  />
                                  <div className={cn('h-[2px] flex-1', barFill)} />
                                  <span className={cn('h-2 w-2 shrink-0 rounded-full', barFill)} />
                                </>
                              ) : (
                                <>
                                  <span className={cn('h-2 w-2 shrink-0 rounded-full', barFill)} />
                                  <div className={cn('h-[2px] flex-1', barFill)} />
                                  <span
                                    className={cn(
                                      'h-0 w-0 shrink-0 border-y-[4px] border-l-[7px] border-y-transparent',
                                      rightArrowBorder
                                    )}
                                  />
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        {msg.sublabel && (
                          <p className="type-small text-muted-foreground">{msg.sublabel}</p>
                        )}
                        {msg.warning && (
                          <p className="inline-flex items-center gap-1 type-small font-medium text-status-warning">
                            <AlertTriangle size={12} className="shrink-0" aria-hidden="true" />
                            <span>{msg.warning}</span>
                          </p>
                        )}
                      </div>
                    )

                    return (
                      <li key={msg.id} className="space-y-1.5">
                        {(msg.phaseDivider || showEncryptionBoundary) && (
                          <div className="flex items-center gap-2 py-1">
                            <div className="flex-1 border-t border-dashed border-border" />
                            <span className="type-eyebrow inline-flex items-center gap-1 rounded-[4px] bg-muted/80 px-2 py-0.5 text-status-success">
                              {showEncryptionBoundary && <Lock size={10} aria-hidden="true" />}
                              {msg.phaseDivider ?? 'Encrypted handshake / traffic boundary'}
                            </span>
                            <div className="flex-1 border-t border-dashed border-border" />
                          </div>
                        )}

                        {interactive ? (
                          // eslint-disable-next-line no-restricted-syntax -- selectable diagram message row
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedMsgId(isSelected ? null : msg.id)}
                            className={cn(
                              'w-full min-h-[40px] max-md:min-h-touch cursor-pointer rounded-[6px] border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                              isSelected
                                ? 'border-highlight-border bg-highlight/40 shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
                                : 'border-border bg-card hover:bg-muted/50'
                            )}
                          >
                            {rowContent}
                          </button>
                        ) : (
                          <div className="rounded-[6px] border border-border bg-card px-3 py-2">
                            {rowContent}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
            </div>
          </div>
        )}

        {!asTable && selectedMsg?.detail && (
          <div
            role="status"
            className="rounded-[6px] border border-border border-l-[3px] border-l-primary bg-muted/30 px-3.5 py-2.5 type-small text-muted-foreground"
          >
            <span className="font-semibold text-foreground">{selectedMsg.label}: </span>
            {selectedMsg.detail}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}

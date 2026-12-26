// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a Playground tool draws in its setup, run and output slots (UX grammar v2.1, T5 to T7 and
 * the phone rules of 7.1):
 *
 *   ToolOutput     T7 in the one order: operation log, value cards, verdict rows, test grid,
 *                  tables; and the four states Ready, Running, Done and Error (7.2).
 *   DeltaTable     a table with a separate delta column ("×7.6"), never the ratio inside a cell.
 *   OperationBar   T6: the operations in order, numbered when ordered, the next one primary,
 *                  Start over at the right. On a phone the next operation is pinned full width.
 *   SetupSheet     T5 on a phone: one row, "Setup · n settings · current value", opening a sheet.
 *
 * Every word on screen comes from the verb dictionary, the chip registry or the caller's own
 * data; nothing here writes prose.
 */
import * as React from 'react'
import { cn } from '@/lib/utils'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { BlockSkeleton } from '../BlockFrame'
import { EmptyState } from '../FixedLines'
import { CompletionLine } from '../LearningFrame'
import { RoleButton } from '../RoleButton'
import { verbLabel } from '../verbs'
import {
  OperationLog,
  PINNED_NEXT_ON_PHONE,
  ValueCard,
  Verdict,
  type OperationEntry,
  type ValueCardProps,
  type VerdictWord,
} from './components'

/* ------------------------------------------------------------------ ToolOutput (T7) */

/** The four states of a tool's output (7.2). */
export type ToolOutputState = 'ready' | 'running' | 'done' | 'error'

export interface VerdictRowData {
  id: string
  /** What was checked, in the tool's own words. */
  label: string
  word: VerdictWord
  detail?: string
}

export interface ToolOutputProps {
  state: ToolOutputState
  /** Names the output for assistive technology. */
  label?: string
  /** Ready: the first operation, in the dictionary's words ("Generate key pair"). */
  firstVerb?: string
  /** Ready: one line saying what this output will show, in place of the standard empty line. */
  readyLine?: string
  /** Error: the cause, as the engine reported it. The settings stay as they were. */
  error?: string
  /** Error: runs the same operation again. */
  onRetry?: () => void
  /** Done: what the quiet inline line says ("Key pair generated"). Default "Done: <label>"; `false` leaves the line out. */
  completion?: string | false
  /** The operation log, one line per call. */
  operations?: OperationEntry[]
  onCopyLog?: () => void
  /** Value cards: label, size chip, value, Copy, one line on what it is. */
  values?: (ValueCardProps & { id: string })[]
  /** Cards a tool draws itself (a source card that holds a value card and more), in the values place. */
  valuesSlot?: React.ReactNode
  verdicts?: VerdictRowData[]
  /** The test grid (a table of cases). */
  grid?: React.ReactNode
  /** Tables, each with its delta column where it compares runs. */
  tables?: React.ReactNode
  /** Anything after the tables (a run comparison). */
  children?: React.ReactNode
  className?: string
}

export function ToolOutput({
  state,
  label = 'Output',
  firstVerb,
  readyLine,
  error,
  onRetry,
  completion,
  operations,
  onCopyLog,
  values,
  valuesSlot,
  verdicts,
  grid,
  tables,
  children,
  className,
}: ToolOutputProps) {
  const has = (n?: unknown[]) => (n?.length ?? 0) > 0
  const shown = state === 'done' || state === 'error' || state === 'running'
  return (
    <section
      aria-label={label}
      aria-busy={state === 'running' ? true : undefined}
      data-tool-output={state}
      className={cn('flex flex-col gap-3', className)}
    >
      {state === 'ready' && (
        <div className="flex flex-col gap-1">
          {readyLine ? (
            <p data-fixed-line="empty" className="type-small text-muted-foreground py-4">
              {readyLine}
            </p>
          ) : (
            <EmptyState thing="output" reason="not-recorded" />
          )}
          {firstVerb && (
            <p className="type-small" data-first-verb>
              <span className="type-eyebrow">{verbLabel('next')}</span> {firstVerb}
            </p>
          )}
        </div>
      )}
      {state === 'running' && (
        <div role="status" aria-label={`Running ${label}`}>
          <BlockSkeleton rows={2} />
        </div>
      )}
      {state === 'error' && (
        <div
          role="alert"
          className="flex min-w-0 flex-col items-start gap-2 rounded-[6px] border-2 border-chip-critical-border bg-card px-3 py-2.5"
        >
          <p className="type-body">
            <strong>The operation did not finish.</strong>{' '}
            <span className="text-muted-foreground">Your settings are kept.</span>
          </p>
          {error && (
            <p className="type-small max-w-full break-words" data-tool-error>
              {error}
            </p>
          )}
          {onRetry && (
            <RoleButton emphasis="primary" onClick={onRetry}>
              {verbLabel('tryAgain')}
            </RoleButton>
          )}
        </div>
      )}
      {/* R-Restraint: a quiet inline line where the operation completes, not a pop-up. */}
      {state === 'done' && completion !== false && (
        <CompletionLine text={completion ?? `Done: ${label}`} />
      )}
      {shown && has(operations) && <OperationLog entries={operations ?? []} onCopy={onCopyLog} />}
      {state !== 'ready' && has(values) && (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2" data-output-part="values">
          {values?.map(({ id, ...card }) => (
            <ValueCard key={id} {...card} />
          ))}
        </div>
      )}
      {state !== 'ready' && valuesSlot}
      {state !== 'ready' && has(verdicts) && (
        <ul className="flex flex-col gap-1" data-output-part="verdicts">
          {verdicts?.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-2 type-small">
              <span className="font-semibold">{v.label}</span>
              <Verdict word={v.word} detail={v.detail} />
            </li>
          ))}
        </ul>
      )}
      {state !== 'ready' && grid}
      {state !== 'ready' && tables}
      {state !== 'ready' && children}
    </section>
  )
}

/* ------------------------------------------------------------------ DeltaTable */

export interface DeltaRow {
  id: string
  label: string
  /** One cell per column, already formatted (a verdict chip is a node). */
  cells: React.ReactNode[]
  /** The delta against the baseline row, from `formatRatio` or `formatDelta`; empty on the baseline. */
  delta?: string
}

export function DeltaTable({
  caption,
  rowHeader,
  columns,
  rows,
  deltaHeader = 'Δ',
  className,
}: {
  caption: string
  rowHeader: string
  columns: string[]
  rows: DeltaRow[]
  deltaHeader?: string
  className?: string
}) {
  // From 768 px up this is a table. On a phone each row becomes a record card: the row name as the
  // card's title, then each value under its column name. The table's own roles stay on the
  // elements so assistive technology still reads rows and cells.
  return (
    <div className={cn('md:overflow-x-auto', className)}>
      <table role="table" className="w-full type-small max-md:block" data-output-part="table">
        <caption className="sr-only">{caption}</caption>
        <thead className="max-md:sr-only">
          <tr role="row">
            {[rowHeader, ...columns, deltaHeader].map((h, i) => (
              <th
                key={h}
                scope="col"
                className={cn('type-eyebrow px-2 py-1', i === 0 ? 'text-left' : 'text-right')}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:flex max-md:flex-col max-md:gap-2">
          {rows.map((r) => (
            <tr
              key={r.id}
              role="row"
              className="border-t border-border max-md:rounded-[6px] max-md:border max-md:bg-card max-md:p-3"
            >
              <th
                scope="row"
                className="px-2 py-1 text-left font-semibold max-md:block max-md:px-0"
              >
                {r.label}
              </th>
              {r.cells.map((c, i) => (
                <td
                  key={i}
                  data-label={columns[i]}
                  className={cn('px-2 py-1 text-right type-code', CARD_FIELD)}
                >
                  {c}
                </td>
              ))}
              {r.delta !== undefined && (
                <td
                  data-label={deltaHeader}
                  data-delta
                  className={cn('px-2 py-1 text-right type-code', CARD_FIELD)}
                >
                  {r.delta}
                </td>
              )}
              {r.delta === undefined && (
                <td aria-hidden="true" data-delta className="max-md:hidden" />
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A value in a record card on a phone: its column name on the left, the value on the right. */
const CARD_FIELD =
  'max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-3 max-md:px-0 max-md:before:type-small max-md:before:font-semibold max-md:before:text-left max-md:before:content-[attr(data-label)]'

/* ------------------------------------------------------------------ OperationBar (T6) */

export interface ToolOperationSpec {
  id: string
  /** The dictionary's label for the operation ("Generate key pair", "Sign", "Verify"). */
  label: string
  onRun: () => void
  /** The operation has run and its result stands. */
  done?: boolean
  /** The operation cannot run yet (an earlier one has to come first). */
  disabled?: boolean
}

export interface OperationBarProps {
  operations: ToolOperationSpec[]
  /** The operation that is running now, if any: its button reads "Running…" and is busy. */
  runningId?: string | null
  /** Numbers the operations ("1  Generate key pair") when they have to run in order. */
  ordered?: boolean
  /** Start over (or Reset inputs on a calculator). */
  onStartOver?: () => void
  startOverLabel?: string
  /** Extra attributes on each button, for tests and guided cues. */
  testIdPrefix?: string
  /** Actions that are not steps of the order (a comparison run), drawn after the operations. */
  extras?: React.ReactNode
  className?: string
}

/** The operation that comes next: the first that has not run and can. */
export function nextOperation(operations: ToolOperationSpec[]): ToolOperationSpec | undefined {
  return operations.find((o) => !o.done && !o.disabled) ?? operations.find((o) => !o.done)
}

export function OperationBar({
  operations,
  runningId = null,
  ordered = false,
  onStartOver,
  startOverLabel,
  testIdPrefix = 'op',
  extras,
  className,
}: OperationBarProps) {
  const next = nextOperation(operations)
  const busy = runningId !== null
  return (
    <div
      data-slot-part="operation-bar"
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {operations.map((o, i) => {
        const isNext = next?.id === o.id
        const running = runningId === o.id
        return (
          <RoleButton
            key={o.id}
            emphasis={isNext ? 'primary' : 'secondary'}
            disabled={o.disabled || busy}
            aria-busy={running || undefined}
            data-testid={`${testIdPrefix}-${o.id}`}
            data-next-operation={isNext || undefined}
            onClick={o.onRun}
            className={cn(
              // On a phone, in a tool page, the next operation is pinned above the bottom bar, full
              // width, 48 px. The same tool inside a Learn workshop is not pinned: the workshop
              // has a bar of its own there.
              isNext && PINNED_NEXT_ON_PHONE
            )}
          >
            {running ? 'Running…' : ordered ? `${i + 1}. ${o.label}` : o.label}
          </RoleButton>
        )
      })}
      {extras}
      {onStartOver && (
        <RoleButton emphasis="quiet" className="ml-auto" disabled={busy} onClick={onStartOver}>
          {startOverLabel ?? verbLabel('startOver')}
        </RoleButton>
      )}
      {/* Room under the content for the pinned button on a phone. */}
      <div aria-hidden="true" className="hidden h-14 w-full max-md:[[data-tool-frame]_&]:block" />
    </div>
  )
}

/* ------------------------------------------------------------------ SetupSheet (T5) */

export interface SetupSheetProps {
  /** How many settings the setup holds. */
  count: number
  /** The current value of the one that matters most ("SHA2-128s", "Average org · 5 yr"). */
  current?: string
  /** The setup fields. They stay mounted whether the sheet is open or not. */
  children: React.ReactNode
  className?: string
}

/**
 * From 768 px up the setup is drawn in place. On a phone it is one row, "Setup · n settings ·
 * current value", and the fields open as a bottom sheet (Esc and Close shut it, focus returns to
 * the row). The fields are the same elements in both, so what the learner chose is kept.
 */
export function SetupSheet({ count, current, children, className }: SetupSheetProps) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const rowRef = React.useRef<HTMLButtonElement>(null)
  const sheetRef = React.useRef<HTMLDivElement>(null)
  const close = React.useCallback(() => {
    setOpen(false)
    rowRef.current?.focus()
  }, [])
  useOverlayEscape(open, close, { rootRef: sheetRef })
  React.useEffect(() => {
    if (open) sheetRef.current?.focus()
  }, [open])
  return (
    <div className={className} data-slot-part="setup" data-setup-open={open || undefined}>
      <RoleButton
        ref={rowRef}
        className="w-full justify-between md:hidden"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(true)}
      >
        <span>
          Setup · {count} {count === 1 ? 'setting' : 'settings'}
          {current ? ` · ${current}` : ''}
        </span>
      </RoleButton>
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-overlay bg-scrim/60 md:hidden"
          onClick={close}
        />
      )}
      <div
        id={id}
        ref={sheetRef}
        tabIndex={-1}
        role={open ? 'dialog' : undefined}
        aria-modal={open ? true : undefined}
        aria-label={open ? 'Setup' : undefined}
        className={cn(
          'flex flex-col gap-3',
          !open && 'max-md:hidden',
          open &&
            'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-dialog max-md:max-h-[85dvh] max-md:overflow-y-auto max-md:rounded-t-2xl max-md:border max-md:border-border max-md:bg-background max-md:p-4'
        )}
      >
        {open && (
          <div className="flex justify-end md:hidden">
            <RoleButton emphasis="quiet" dense onClick={close}>
              {verbLabel('close')}
            </RoleButton>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

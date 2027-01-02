// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The shared tool components of UX grammar v2.1, section 7.4 (the frame is in ToolFrame.tsx and
 * the step strip is block 12 in ../blocks.tsx): EngineBar, Pkcs11Panel, WizardFooter,
 * KnownAnswerTable, TamperTest, Verdict, ValueCard, OperationLog, CheckYourself, RecordExportBar,
 * SeededFromLine, and the four family chips.
 */
import * as React from 'react'
import { CheckCircle2, Loader2, MinusCircle, XCircle } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'
import { cn } from '@/lib/utils'
import { formatBytes, formatDuration, formatHex, formatSessionTime } from '@/lib/format'
import { failedStorageWrites } from '@/store/guardedStorage'
import { Chip, type ChipProps } from '../Chip'
import { Heading } from '../headingLevel'
import type { ChipFamily, ChipWord } from '../chipRegistry'
import { RoleButton } from '../RoleButton'
import { FacetPill } from '../FacetPill'
import { Expander } from '../FixedLines'
import { verbLabel } from '../verbs'

/* ------------------------------------------------------------------ the four family chips */

type FamilyChipProps<F extends ChipFamily> = Omit<Extract<ChipProps, { family: F }>, 'family'>

function familyChip<F extends ChipFamily>(family: F, name: string) {
  const C = (props: FamilyChipProps<F>) => (
    <Chip {...({ ...props, family } as unknown as ChipProps)} />
  )
  C.displayName = name
  return C
}

/** Family 7: where a value came from. */
export const OriginChip = familyChip('origin', 'OriginChip')
/** Family 8: proof of a user's claim. */
export const EvidenceChip = familyChip('evidence', 'EvidenceChip')
/** Family 6a: how a Playground tool runs. One per tool page. */
export const HowItRunsChip = familyChip('howItRuns', 'HowItRunsChip')
/** Family 6b: what a Business tool produces. One per tool page. */
export const OutputKindChip = familyChip('outputKind', 'OutputKindChip')

/* ------------------------------------------------------------------ the brief card (T2) */

export interface ToolBriefCardProps {
  /**
   * The one sentence that says what the reader will do. Leave it out when the page header's
   * decision line already says it, so the first screen does not repeat the sentence.
   */
  whatYouWillDo?: React.ReactNode
  /** The rest of the description, behind "More". */
  more?: React.ReactNode
  /** The reader's own note: a `ForYouLine`, or a "For your role" disclosure. */
  forYou?: React.ReactNode
  /** One worked example, always visible. */
  workedExample?: React.ReactNode
  /** Where the tool runs and what it keeps: opened from its own disclosure. */
  runtimeAndPrivacy?: React.ReactNode
  /** The lesson the tool practises. */
  practises?: { to: string; title: string }
  /** Where the tool runs, in one line (a tool that runs in the browser and has nothing to warn about). */
  runsLine?: React.ReactNode
  className?: string
}

/**
 * T2 as one card (handoff 7.1): "What you will do", the reader's own line, then one row of the
 * worked example, the runtime-and-privacy disclosure and the lesson the tool practises.
 */
export function ToolBriefCard({
  whatYouWillDo,
  more,
  forYou,
  workedExample,
  runtimeAndPrivacy,
  practises,
  runsLine,
  className,
}: ToolBriefCardProps) {
  const inRouter = useInRouterContext()
  const [openDrawer, setOpenDrawer] = React.useState<'more' | 'example' | 'runtime' | null>(null)
  const toggle = (key: 'more' | 'example' | 'runtime') =>
    setOpenDrawer((cur) => (cur === key ? null : key))

  return (
    <section
      aria-label="What you will do"
      data-tool-brief
      className={cn('flex flex-col gap-1 border-b border-border bg-transparent py-1.5', className)}
    >
      {whatYouWillDo && (
        <p className="type-small max-w-[70ch] text-foreground">
          <b>What you will do:</b> {whatYouWillDo}
        </p>
      )}
      <div className="type-small flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
        {runsLine}
        {more && (
          /* eslint-disable-next-line no-restricted-syntax -- compact inline disclosure toggle */
          <button
            type="button"
            data-brief-more
            aria-expanded={openDrawer === 'more'}
            onClick={() => toggle('more')}
            className="min-h-[24px] cursor-pointer font-semibold text-primary-legible max-md:min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            More <span aria-hidden="true">{openDrawer === 'more' ? '▾' : '▸'}</span>
          </button>
        )}
        {workedExample && (
          /* eslint-disable-next-line no-restricted-syntax -- compact inline disclosure toggle */
          <button
            type="button"
            data-brief-worked-example
            aria-expanded={openDrawer === 'example'}
            onClick={() => toggle('example')}
            className="min-h-[24px] cursor-pointer font-semibold text-primary-legible max-md:min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            Worked example <span aria-hidden="true">{openDrawer === 'example' ? '▾' : '▸'}</span>
          </button>
        )}
        {runtimeAndPrivacy && (
          /* eslint-disable-next-line no-restricted-syntax -- compact inline disclosure toggle */
          <button
            type="button"
            data-brief-runtime
            aria-expanded={openDrawer === 'runtime'}
            onClick={() => toggle('runtime')}
            className="min-h-[24px] cursor-pointer max-md:min-h-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            Runtime and privacy{' '}
            <span aria-hidden="true">{openDrawer === 'runtime' ? '▴' : '▾'}</span>
          </button>
        )}
        {practises && (
          <span>
            Practises{' '}
            {inRouter ? (
              <Link
                to={practises.to}
                className="font-semibold text-primary-legible underline underline-offset-2"
              >
                {practises.title}
              </Link>
            ) : (
              <a
                href={practises.to}
                className="font-semibold text-primary-legible underline underline-offset-2"
              >
                {practises.title}
              </a>
            )}
          </span>
        )}
      </div>
      {forYou}
      {more && (
        <div
          hidden={openDrawer !== 'more'}
          className="flex max-w-[70ch] flex-col gap-2 pt-1 type-small"
        >
          {more}
        </div>
      )}
      {workedExample && (
        <p
          hidden={openDrawer !== 'example'}
          className="max-w-[70ch] pt-1 type-small text-muted-foreground"
        >
          {workedExample}
        </p>
      )}
      {runtimeAndPrivacy && (
        <div
          hidden={openDrawer !== 'runtime'}
          className="max-w-[70ch] pt-1 type-small text-muted-foreground"
        >
          {runtimeAndPrivacy}
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ next cards (T11) */

export interface NextCard {
  id: string
  /** The small caps line: "Practise in Learn", "Next in HSM / PKCS#11". */
  eyebrow: string
  title: string
  to: string
  /** One line on why this comes next ("Board Pitch Builder is the next Risk & Strategy tool"), Small muted. */
  note?: string
}

/** T11 as a row of up to three cards: the lesson the tool practises and the next tools in its category. */
export function NextCards({ cards, className }: { cards: NextCard[]; className?: string }) {
  const inRouter = useInRouterContext()
  if (cards.length === 0) return null
  const cardClass =
    'flex h-full min-h-touch flex-col gap-0.5 rounded-[6px] border border-border bg-card px-3 py-2 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid'
  return (
    <ul
      data-slot-part="next-cards"
      className={cn('grid grid-cols-1 gap-3 md:grid-cols-3', className)}
    >
      {cards.map((c) => (
        <li key={c.id} className="min-w-0">
          {inRouter ? (
            <Link to={c.to} className={cardClass}>
              <span className="type-eyebrow">{c.eyebrow}</span>
              <span className="type-block-title">{c.title}</span>
              {c.note && <span className="type-small text-muted-foreground">{c.note}</span>}
            </Link>
          ) : (
            <a href={c.to} className={cardClass}>
              <span className="type-eyebrow">{c.eyebrow}</span>
              <span className="type-block-title">{c.title}</span>
              {c.note && <span className="type-small text-muted-foreground">{c.note}</span>}
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ------------------------------------------------------------------ Verdict */

export type VerdictWord = ChipWord<'verdict'>

/** The one verdict: it accepts only the words of family 9. */
export function Verdict({
  word,
  detail,
  className,
}: {
  word: VerdictWord
  detail?: string
  className?: string
}) {
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-2', className)} data-verdict={word}>
      <Chip family="verdict" word={word} />
      {detail && <span className="type-small">{detail}</span>}
    </span>
  )
}

/* ------------------------------------------------------------------ EngineBar (T3) */

export interface EngineBarProps {
  /** Engine and session status in words: "Browser engine · session ready". */
  status: string
  /** The switch "Use the browser HSM". */
  usingBrowserHsm: boolean
  onUseBrowserHsm: (on: boolean) => void
  /** Anything that belongs on the bar beside the status: the engine choice, "Try again". */
  extra?: React.ReactNode
  className?: string
}

export function EngineBar({
  status,
  usingBrowserHsm,
  onUseBrowserHsm,
  extra,
  className,
}: EngineBarProps) {
  return (
    <div
      data-slot-part="engine-bar"
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-border bg-card px-4 py-2',
        className
      )}
    >
      <p className="type-small" role="status">
        {status}
      </p>
      {extra}
      <label className="flex min-h-touch items-center gap-2 type-small font-semibold">
        <input
          type="checkbox"
          role="switch"
          checked={usingBrowserHsm}
          onChange={(e) => onUseBrowserHsm(e.target.checked)}
        />
        Use the browser HSM
      </label>
    </div>
  )
}

/* ------------------------------------------------------------------ Pkcs11Panel (T9) */

/** Where a call came from: the Operate and Build surfaces, a Learn lesson, or the session set-up. */
export type Pkcs11Origin = 'operate' | 'build' | 'learn' | 'setup'
export type Pkcs11OriginFilter = 'all' | Pkcs11Origin

/** The origin filter's choices, in the order the old HSM log had them. */
export const PKCS11_ORIGIN_FILTERS: readonly { id: Pkcs11OriginFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'operate', label: 'Operate' },
  { id: 'build', label: 'Build' },
  { id: 'learn', label: 'Learn' },
  { id: 'setup', label: 'Setup' },
]

/** One decoded parameter of a call: its name, its value as decoded, and what the standard says it is. */
export interface Pkcs11Param {
  /** The group it belongs to (Mechanism, Template, Output); rows with the same section sit together. */
  section?: string
  name: string
  value: string
  /** What the standard says this parameter is, or what the engine added. */
  note?: string
}

/** One run of a call, with its decoded parameters. */
export interface Pkcs11CallDetail {
  id: string
  returned: string
  /** The time of day the call ran, as the log stamped it. */
  time?: string
  ms?: number
  params: Pkcs11Param[]
}

export interface Pkcs11Call {
  fn: string
  /** The return value, e.g. "CKR_OK". */
  returned: string
  count: number
  cryptographic?: boolean
  /** Each run of this function with its decoded parameters; the row then opens to show them. */
  details?: Pkcs11CallDetail[]
}

export interface Pkcs11Key {
  handle: string
  label: string
  role: string
  /** Key size in bytes or bits as the tool states; shown as given. */
  size: string
}

export interface Pkcs11PanelProps {
  calls: Pkcs11Call[]
  keys: Pkcs11Key[]
  /** `?panel=calls` restores it. */
  tab: 'calls' | 'keys'
  onTabChange: (tab: 'calls' | 'keys') => void
  /** The origin filter's value (default All). The filter shows when `onOriginChange` is given. */
  origin?: Pkcs11OriginFilter
  onOriginChange?: (origin: Pkcs11OriginFilter) => void
  className?: string
}

const LONG_VALUE = 120
/** A function that ran many times lists its first runs, then Show 25 more. */
const RUNS_PER_PAGE = 25

function Pkcs11Params({ detail }: { detail: Pkcs11CallDetail }) {
  const sections: { name: string; rows: Pkcs11Param[] }[] = []
  for (const p of detail.params) {
    const name = p.section ?? ''
    const last = sections[sections.length - 1]
    if (last && last.name === name) last.rows.push(p)
    else sections.push({ name, rows: [p] })
  }
  return (
    <div data-pkcs11-decoded className="flex flex-col gap-2">
      <p className="type-small text-muted-foreground">
        <span className="type-code">{detail.returned}</span>
        {detail.time ? ` · ${detail.time}` : ''}
        {detail.ms !== undefined ? ` · ${formatDuration(detail.ms, 'ms')}` : ''}
      </p>
      {sections.map((sec, i) => (
        <div key={`${sec.name}-${i}`} className="flex flex-col gap-1">
          {sec.name && <p className="type-eyebrow">{sec.name}</p>}
          <dl className="grid grid-cols-1 gap-x-3 gap-y-1 type-small sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
            {sec.rows.map((r, j) => (
              <React.Fragment key={`${r.name}-${j}`}>
                <dt className="type-code text-muted-foreground break-all">{r.name}</dt>
                <dd
                  className="m-0 min-w-0"
                  data-pkcs11-param={r.name}
                  {...(r.value.length > LONG_VALUE
                    ? {
                        tabIndex: 0,
                        role: 'group',
                        'aria-label': r.name,
                      }
                    : {})}
                >
                  <span
                    className={cn(
                      'type-code break-all',
                      r.value.length > LONG_VALUE && 'block max-h-20 overflow-y-auto'
                    )}
                  >
                    {r.value}
                  </span>
                  {r.note && <span className="block text-muted-foreground">{r.note}</span>}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}

function Pkcs11CallRow({ call }: { call: Pkcs11Call }) {
  const [open, setOpen] = React.useState(false)
  const [shown, setShown] = React.useState(RUNS_PER_PAGE)
  const id = React.useId()
  const details = call.details ?? []
  const decoded = details.some((d) => d.params.length > 0)
  return (
    <>
      <tr className="border-t border-border">
        <td className="type-code">
          {decoded ? (
            <RoleButton
              emphasis="quiet"
              dense
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen((v) => !v)}
              className="type-code"
            >
              {call.fn}
            </RoleButton>
          ) : (
            call.fn
          )}
        </td>
        <td className="type-code">{call.returned}</td>
        <td className="text-right">{call.count}</td>
      </tr>
      {decoded && (
        <tr id={id} hidden={!open} data-pkcs11-details={call.fn}>
          <td colSpan={3} className="pb-2">
            {open && (
              <div className="flex flex-col gap-3">
                {details.slice(0, shown).map((d) => (
                  <Pkcs11Params key={d.id} detail={d} />
                ))}
                {details.length > shown && (
                  <RoleButton
                    emphasis="quiet"
                    dense
                    className="self-start"
                    onClick={() => setShown((n) => n + RUNS_PER_PAGE)}
                  >
                    {verbLabel('showMore')}
                  </RoleButton>
                )}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

/**
 * Two tabs: Calls (function, return, count; each function opens to its decoded parameters, and an
 * origin filter narrows the list) and Keys (handle, label, role, size).
 */
export function Pkcs11Panel({
  calls,
  keys,
  tab,
  onTabChange,
  origin = 'all',
  onOriginChange,
  className,
}: Pkcs11PanelProps) {
  const total = calls.reduce((n, c) => n + c.count, 0)
  const crypto = calls.filter((c) => c.cryptographic).reduce((n, c) => n + c.count, 0)
  return (
    <aside
      aria-label="PKCS#11"
      className={cn('rounded-[6px] border border-border bg-card p-3', className)}
    >
      <div role="tablist" aria-label="PKCS#11 panel" className="mb-2 flex gap-1">
        {(['calls', 'keys'] as const).map((t) => (
          <RoleButton
            key={t}
            role="tab"
            dense
            emphasis={tab === t ? 'primary' : 'quiet'}
            aria-selected={tab === t}
            onClick={() => onTabChange(t)}
          >
            {t === 'calls' ? 'Calls' : 'Keys'}
          </RoleButton>
        ))}
      </div>
      {tab === 'calls' ? (
        <>
          {onOriginChange && (
            <div
              role="group"
              aria-label="Filter calls by origin"
              data-pkcs11-origin-filter
              className="mb-2 flex flex-wrap items-center gap-2"
            >
              {PKCS11_ORIGIN_FILTERS.map((f) => (
                <FacetPill
                  key={f.id}
                  label={f.label}
                  pressed={origin === f.id}
                  onToggle={() => onOriginChange(f.id)}
                />
              ))}
            </div>
          )}
          <p className="type-small text-muted-foreground">
            {total} calls · {crypto} cryptographic
          </p>
          <table className="w-full type-small">
            <thead>
              <tr>
                <th className="type-eyebrow text-left">Function</th>
                <th className="type-eyebrow text-left">Return</th>
                <th className="type-eyebrow text-right">Count</th>
              </tr>
            </thead>
            <tbody>
              {calls.map((c) => (
                <Pkcs11CallRow key={c.fn} call={c} />
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <table className="w-full type-small">
          <thead>
            <tr>
              {['Handle', 'Label', 'Role', 'Size'].map((h) => (
                <th key={h} className="type-eyebrow text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k.handle} className="border-t border-border">
                <td className="type-code">{k.handle}</td>
                <td>{k.label}</td>
                <td>{k.role}</td>
                <td>{k.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </aside>
  )
}

/* ------------------------------------------------------------------ WizardFooter (T6) */

/**
 * On a phone, in a tool page, the next operation is pinned above the bottom bar, full width, 48 px
 * (handoff 7.1). The same part inside a Learn workshop is not pinned: the workshop has a bar of its
 * own there. `OperationBar` and `WizardFooter` both use this one class. The height is in pixels,
 * not the rem-based spacing scale: the site's root font size is 14 px, so `min-h-12` came out at
 * 42 px. The plain `pinned-next-on-phone` class marks the pinned button so the achievement toast
 * can rise above it on a phone instead of covering it (`AchievementToast`).
 */
export const PINNED_NEXT_ON_PHONE =
  'pinned-next-on-phone max-md:[[data-tool-frame]_&]:fixed max-md:[[data-tool-frame]_&]:inset-x-4 max-md:[[data-tool-frame]_&]:bottom-[calc(var(--mobile-nav-height)+8px)] max-md:[[data-tool-frame]_&]:z-40 max-md:[[data-tool-frame]_&]:min-h-[48px] max-md:[[data-tool-frame]_&]:w-full max-md:[[data-tool-frame]_&]:max-w-[calc(100%-2rem)] max-md:[[data-tool-frame]_&]:shadow-lg'

export interface WizardFooterProps {
  step: number
  total: number
  onBack?: () => void
  onSkip?: () => void
  onRunStep?: () => void
  /** Next, or Finish on the last step (said once; completion is recorded by the caller). */
  onNext: () => void
  /** The step's own verb and object for the run button ("Generate keys"); default "Run step". */
  runLabel?: string
  /** The run button reads "Running…" and is busy. */
  running?: boolean
  /** Next (or Finish) is off, for a step the learner has not finished yet (or has not run). The caller says why. */
  nextDisabled?: boolean
  /** Hide Next: the run button is the only way forward until the step has run. */
  hideNext?: boolean
  className?: string
  /** `data-workshop-target` of each button, for the guided cues that point at them. */
  targets?: Partial<Record<'back' | 'skip' | 'run' | 'next', string>>
  /** What Next says when the step is not the last one. Default "Next step". */
  nextLabel?: string
  /** What the last step's button says. Default "Finish". */
  finishLabel?: string
  /** Back also shows on step 1 (it leaves the flow); default only from step 2. */
  backOnFirst?: boolean
  /**
   * The page's own step bar holds Back, Skip step and Next step (a lesson that embeds the flow):
   * this footer keeps only the step's run button, and draws nothing when the step has none.
   */
  runOnly?: boolean
  /** More steps follow beyond this footer's own (the page's bar steps through an embedded flow first): Next step and Skip step show even on the last of its steps. */
  more?: boolean
}

/**
 * Back · Skip step · Run step · Next step / Finish, with "Step n of N". Skip step is always on
 * (the caller marks the step skipped); on a phone the next operation is pinned full width.
 */
export function WizardFooter({
  step,
  total,
  onBack,
  onSkip,
  onRunStep,
  onNext,
  runLabel,
  running = false,
  nextDisabled = false,
  hideNext = false,
  className,
  targets,
  nextLabel,
  finishLabel,
  backOnFirst = false,
  runOnly = false,
  more = false,
}: WizardFooterProps) {
  const last = step >= total && !more
  if (runOnly) {
    if (!onRunStep) return null
    return (
      <div
        className={cn('flex flex-wrap items-center gap-2', className)}
        data-slot-part="wizard-footer"
        data-run-only
      >
        <RoleButton
          emphasis="primary"
          onClick={onRunStep}
          disabled={running}
          aria-busy={running}
          data-workshop-target={targets?.run}
        >
          {running ? 'Running…' : (runLabel ?? verbLabel('runStep'))}
        </RoleButton>
      </div>
    )
  }
  return (
    <div
      className={cn('flex flex-wrap items-center gap-2', className)}
      data-slot-part="wizard-footer"
    >
      <p className="type-small mr-auto" aria-live="polite">
        Step {step} of {total}
      </p>
      {onBack && (step > 1 || backOnFirst) && (
        <RoleButton onClick={onBack} data-workshop-target={targets?.back}>
          {verbLabel('back')}
        </RoleButton>
      )}
      {onSkip && !last && (
        <RoleButton emphasis="quiet" onClick={onSkip} data-workshop-target={targets?.skip}>
          {verbLabel('skipStep')}
        </RoleButton>
      )}
      {onRunStep && (
        <RoleButton
          emphasis={hideNext ? 'primary' : 'secondary'}
          onClick={onRunStep}
          disabled={running}
          aria-busy={running}
          data-workshop-target={targets?.run}
          className={cn(hideNext && PINNED_NEXT_ON_PHONE)}
        >
          {running ? 'Running…' : (runLabel ?? verbLabel('runStep'))}
        </RoleButton>
      )}
      {!hideNext && (
        <RoleButton
          emphasis="primary"
          onClick={onNext}
          disabled={nextDisabled || running}
          data-workshop-target={targets?.next}
          className={PINNED_NEXT_ON_PHONE}
        >
          {last ? (finishLabel ?? verbLabel('finish')) : (nextLabel ?? verbLabel('nextStep'))}
        </RoleButton>
      )}
      {/* Room under the content for the pinned button on a phone. */}
      <div aria-hidden="true" className="hidden h-14 w-full max-md:[[data-tool-frame]_&]:block" />
    </div>
  )
}

/* ------------------------------------------------------------------ KnownAnswerTable (T8) */

export interface KnownAnswerRow {
  id: string
  /** Pass and Fail are the two outcomes; Warning is a check that could not run ("not tested"). */
  status: 'Pass' | 'Fail' | 'Warning'
  check: string
  algorithm: string
  source: string
  detail?: string
  /** Makes the source a link. */
  sourceHref?: string
  /** What the expected value rests on, drawn after the detail. */
  evidence?: React.ReactNode
  /** The caller's own word for the outcome, kept on the status cell as `data-status`. */
  rawStatus?: string
}

/** Status · Check · Algorithm · Source · Detail, and "n of n passed". */
export function KnownAnswerTable({
  rows,
  className,
}: {
  rows: KnownAnswerRow[]
  className?: string
}) {
  const passed = rows.filter((r) => r.status === 'Pass').length
  const notTested = rows.filter((r) => r.status === 'Warning').length
  const failed = rows.filter((r) => r.status === 'Fail').length
  const ran = rows.length - notTested
  return (
    <section aria-label="Known-answer checks" className={cn('flex flex-col gap-2', className)}>
      <p className="type-small font-semibold" aria-live="polite">
        <span data-testid="kat-pass-count">
          {passed} of {ran} passed
        </span>
        {failed > 0 && (
          <>
            {' · '}
            <span data-testid="kat-fail-count">{failed} failed</span>
          </>
        )}
        {notTested > 0 && (
          <>
            {' · '}
            <span data-testid="kat-skip-count">{notTested} not tested</span>
          </>
        )}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full type-small">
          <thead>
            <tr>
              {['Status', 'Check', 'Algorithm', 'Source', 'Detail'].map((h) => (
                <th key={h} scope="col" className="type-eyebrow px-2 py-1 text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td
                  className="px-2 py-1"
                  data-testid="kat-status"
                  data-status={r.rawStatus ?? r.status.toLowerCase()}
                >
                  <Verdict
                    word={r.status}
                    detail={r.status === 'Warning' ? 'not tested' : undefined}
                  />
                </td>
                <td className="px-2 py-1">{r.check}</td>
                <td className="px-2 py-1">{r.algorithm}</td>
                <td className="px-2 py-1">
                  {r.sourceHref ? (
                    <a
                      href={r.sourceHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-primary-legible"
                    >
                      {r.source}
                    </a>
                  ) : (
                    r.source
                  )}
                </td>
                <td className="px-2 py-1">
                  {r.detail ?? ''}
                  {r.evidence}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ TamperTest (T8) */

export interface TamperTestProps {
  /** What changed, named: "byte 12 of the signature". */
  changed: string
  /** Valid before; the changed copy; valid again after the restore. */
  result: { before: boolean; tampered: boolean; restored: boolean } | null
  className?: string
}

/** Always three rows: Valid, Rejected as expected (names the changed byte), Valid. */
export function TamperTest({ changed, result, className }: TamperTestProps) {
  const rows: { label: string; word: VerdictWord | null; detail?: string }[] = [
    { label: 'Original', word: result ? (result.before ? 'Valid' : 'Invalid') : null },
    {
      label: 'Changed copy',
      word: result ? (result.tampered ? 'Valid' : 'Rejected as expected') : null,
      detail: `Changed ${changed}`,
    },
    { label: 'Restored', word: result ? (result.restored ? 'Valid' : 'Invalid') : null },
  ]
  return (
    <ol aria-label="Tamper test" className={cn('flex flex-col gap-1', className)}>
      {rows.map((r) => (
        <li key={r.label} className="flex flex-wrap items-center gap-2 type-small">
          <span className="font-semibold">{r.label}</span>
          {r.word ? (
            <Verdict word={r.word} detail={r.detail} />
          ) : (
            <span className="text-muted-foreground">Not run yet</span>
          )}
        </li>
      ))}
    </ol>
  )
}

/* ------------------------------------------------------------------ ValueCard (T7) */

export interface ValueCardProps {
  label: string
  /** Bytes to show in hex (lowercase, 4-byte words, two lines), or a ready string. */
  value: Uint8Array | number[] | string
  /** What the value is, in one line. */
  note?: string
  onCopy?: (fullValue: string) => void
  className?: string
}

/** The full hex in lines of 16 bytes, four-byte words (what "Show all" shows). */
const fullLines = (hex: string): string[] =>
  (hex.match(/.{1,32}/g) ?? []).map((line) => (line.match(/.{1,8}/g) ?? []).join(' '))

export function ValueCard({ label, value, note, onCopy, className }: ValueCardProps) {
  const hex = formatHex(value)
  const [all, setAll] = React.useState(false)
  const lines = all ? fullLines(hex.copyValue) : hex.lines
  return (
    <article className={cn('rounded-[6px] border border-border bg-card p-3', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Heading className="type-eyebrow">{label}</Heading>
        <Chip family="category" word={formatBytes(hex.totalBytes)} />
      </div>
      <pre className="type-code mt-1 whitespace-pre-wrap break-all" data-value>
        {lines.join('\n')}
      </pre>
      {note && <p className="type-small text-muted-foreground">{note}</p>}
      <div className="flex gap-2">
        {hex.shortened && hex.showAllLabel && (
          <RoleButton emphasis="quiet" dense onClick={() => setAll((v) => !v)} aria-pressed={all}>
            {all ? 'Show less' : hex.showAllLabel}
          </RoleButton>
        )}
        {onCopy && (
          <RoleButton dense onClick={() => onCopy(hex.copyValue)}>
            {verbLabel('copy')}
          </RoleButton>
        )}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ OperationLog (T7) */

export interface OperationEntry {
  id: string
  /** A call that was not run ("skipped") shows a quiet minus icon. */
  status: 'ok' | 'fail' | 'running' | 'skipped'
  label: string
  durationMs?: number
  /** The caller's own word for the status, kept on the line as `data-operation-status`. */
  rawStatus?: string
}

/** One line per call: status icon, duration at the right, Copy, `aria-live="polite"`. */
export function OperationLog({
  entries,
  onCopy,
  className,
}: {
  entries: OperationEntry[]
  onCopy?: () => void
  className?: string
}) {
  const running = entries.some((e) => e.status === 'running')
  const bottom = React.useRef<HTMLLIElement>(null)
  React.useEffect(() => {
    bottom.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }, [entries.length])
  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Operation log"
      aria-busy={running}
      // A scrollable region with no focusable content is unreachable by keyboard.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn('rounded-[6px] border border-border bg-card p-3', className)}
    >
      {running && (
        <div
          role="progressbar"
          aria-label="Operation in progress"
          className="relative mb-2 h-1 overflow-hidden rounded-full bg-primary/20"
        >
          <div className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-primary motion-safe:animate-workshop-progress" />
        </div>
      )}
      <ol className="flex flex-col gap-1">
        {entries.map((e) => (
          <li
            key={e.id}
            data-operation-status={e.rawStatus ?? e.status}
            className="flex items-center gap-2 type-small"
          >
            {e.status === 'ok' && (
              <CheckCircle2 size={14} aria-label="Done" className="shrink-0 text-chip-ok-fg" />
            )}
            {e.status === 'fail' && (
              <XCircle size={14} aria-label="Failed" className="shrink-0 text-chip-critical-fg" />
            )}
            {e.status === 'skipped' && (
              <MinusCircle
                size={14}
                aria-label="Skipped"
                className="shrink-0 text-muted-foreground"
              />
            )}
            {e.status === 'running' && (
              <Loader2
                size={14}
                aria-label="Running"
                className="shrink-0 motion-safe:animate-spin"
              />
            )}
            <span className="min-w-0 flex-1 break-words">{e.label}</span>
            {e.durationMs !== undefined && (
              <span className="type-code">{formatDuration(Math.round(e.durationMs), 'ms')}</span>
            )}
          </li>
        ))}
        <li ref={bottom} aria-hidden="true" className="h-0" />
      </ol>
      {onCopy && (
        <RoleButton dense className="mt-2" onClick={onCopy}>
          {verbLabel('copy')}
        </RoleButton>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ CheckYourself (T10) */

export interface CheckQuestion {
  id: string
  prompt: string
  /** `why`: for a wrong option, what is wrong with it, said when the learner chose it. */
  options: { id: string; label: string; why?: string }[]
  correctId: string
  explanation: string
  /** More than one right answer: the options are check boxes, and the answer is the whole set. Overrides `correctId`. */
  correctIds?: string[]
  /** A line above the prompt: the topic and level. */
  eyebrow?: string
  /** Under the feedback once the answer is checked: a link to learn more, a follow-up check. */
  after?: (correct: boolean) => React.ReactNode
}

/**
 * The learner's side of a controlled Check yourself: the caller keeps the position, the picks and
 * which answers are checked (a quiz keeps its score the same way). The learner chooses, then
 * checks the answer; the options lock once it is checked.
 */
export interface CheckYourselfController {
  /** The question showing, counting from 0. */
  index: number
  onIndexChange: (index: number) => void
  /** What is picked on each question so far, checked or not. */
  picked: Record<string, string[]>
  onPick: (question: CheckQuestion, picked: string[]) => void
  /** The questions whose answer has been checked. */
  checked: Record<string, boolean>
  onCheck: (question: CheckQuestion) => void
  /** Given: after a wrong answer the learner may choose again, and the right one is not shown yet. */
  onRetry?: (question: CheckQuestion) => void
}

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|')

/** One card that pages "Question 1 of 2"; options in a fixed order; feedback after choosing. */
export function CheckYourself({
  questions,
  caption,
  className,
  controller,
  finish,
  showCount = true,
}: {
  questions: CheckQuestion[]
  caption?: string
  /** False where there is only ever one question, so no "Question 1 of 1" stands above it. */
  showCount?: boolean
  className?: string
  /** Controlled: choose, then Check answer; the options lock once checked. Without it the feedback follows the choice. */
  controller?: CheckYourselfController
  /** On the last question, once its answer is checked: the button that ends the run ("See results"). */
  finish?: { label: string; onClick: () => void }
}) {
  const [ownIndex, setOwnIndex] = React.useState(0)
  const [chosen, setChosen] = React.useState<Record<string, string>>({})
  const instanceId = React.useId()
  const questionFocusRef = React.useRef<HTMLDivElement>(null)
  const feedbackFocusRef = React.useRef<HTMLDivElement>(null)
  const pendingFocusRef = React.useRef(false)
  const pendingFeedbackFocusRef = React.useRef(false)
  const index = controller ? controller.index : ownIndex
  const setIndex = (i: number) => (controller ? controller.onIndexChange(i) : setOwnIndex(i))
  const q = questions[index]

  const several = q ? q.correctIds !== undefined : false
  const pickedIds =
    q === undefined
      ? []
      : controller
        ? (controller.picked[q.id] ?? [])
        : chosen[q.id]
          ? [chosen[q.id]]
          : []
  const checked =
    q === undefined ? false : controller ? Boolean(controller.checked[q.id]) : pickedIds.length > 0

  React.useEffect(() => {
    if (!pendingFocusRef.current || !q) return
    pendingFocusRef.current = false
    questionFocusRef.current?.focus()
  }, [index, q])

  React.useEffect(() => {
    if (!pendingFeedbackFocusRef.current || !checked || !q) return
    pendingFeedbackFocusRef.current = false
    feedbackFocusRef.current?.focus()
  }, [checked, q])

  if (!q) return null
  const goQuestion = (nextIndex: number) => {
    pendingFocusRef.current = true
    setIndex(nextIndex)
  }
  const correct = several ? sameSet(pickedIds, q.correctIds ?? []) : pickedIds[0] === q.correctId
  const last = index >= questions.length - 1
  const pickedLabels = q.options.filter((o) => pickedIds.includes(o.id)).map((o) => o.label)
  const rightLabels = q.options
    .filter((o) => (several ? (q.correctIds ?? []).includes(o.id) : o.id === q.correctId))
    .map((o) => o.label)
  // Another try is open: say what is wrong with the choice, and keep the right answer back.
  const retry = checked && !correct ? controller?.onRetry : undefined
  const whyWrong = correct
    ? undefined
    : q.options
        .filter((o) => pickedIds.includes(o.id) && o.why)
        .map((o) => o.why)
        .join(' ')
  const pick = (id: string) => {
    if (controller) {
      if (checked) return
      controller.onPick(
        q,
        several
          ? pickedIds.includes(id)
            ? pickedIds.filter((p) => p !== id)
            : [...pickedIds, id]
          : [id]
      )
    } else setChosen((c) => ({ ...c, [q.id]: id }))
  }
  return (
    <section
      aria-label="Check yourself"
      className={cn('rounded-[6px] border border-border bg-card p-4', className)}
    >
      <div
        ref={questionFocusRef}
        tabIndex={-1}
        data-question-focus
        data-testid="check-question-header"
        className="rounded-[4px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {showCount && (
          <p className="type-eyebrow">
            Question {index + 1} of {questions.length}
          </p>
        )}
        {index === 0 && caption && <p className="type-small text-muted-foreground">{caption}</p>}
        {q.eyebrow && <p className="type-small text-muted-foreground">{q.eyebrow}</p>}
        <p className="type-body font-semibold mt-1">{q.prompt}</p>
      </div>
      {several && <p className="type-small text-muted-foreground">Select all that apply</p>}
      <div
        role={several ? 'group' : 'radiogroup'}
        aria-label={q.prompt}
        className="mt-2 flex flex-col gap-2"
      >
        {q.options.map((o) => {
          const on = pickedIds.includes(o.id)
          const isRight = several ? (q.correctIds ?? []).includes(o.id) : o.id === q.correctId
          const right = isRight && !retry
          const descId = checked && (right || on) ? `${instanceId}-opt-${o.id}-verdict` : undefined
          return (
            <React.Fragment key={o.id}>
              <label
                className={cn(
                  'flex min-h-touch cursor-pointer items-center gap-3 rounded-[6px] border border-border px-3',
                  !checked && 'has-[:checked]:border-highlight-border has-[:checked]:bg-highlight',
                  controller && checked && 'cursor-default',
                  checked && right && 'border-2 border-chip-ok-border bg-chip-ok-bg',
                  checked &&
                    on &&
                    !right &&
                    'border-2 border-dashed border-chip-critical-border bg-chip-critical-bg'
                )}
              >
                <input
                  type={several ? 'checkbox' : 'radio'}
                  name={q.id}
                  checked={on}
                  disabled={controller ? checked : false}
                  aria-describedby={descId}
                  onChange={() => pick(o.id)}
                />
                <span className="type-body flex-1">{o.label}</span>
                {checked && right && (
                  <span
                    aria-hidden="true"
                    data-answer-mark="correct"
                    className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-chip-ok-border bg-card px-2 py-0.5 type-small font-semibold text-chip-ok-fg"
                  >
                    ✓ Correct
                  </span>
                )}
                {checked && on && !right && (
                  <span
                    aria-hidden="true"
                    data-answer-mark="incorrect"
                    className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-chip-critical-border bg-card px-2 py-0.5 type-small font-semibold text-chip-critical-fg"
                  >
                    ✗ Incorrect
                  </span>
                )}
              </label>
              {descId && (
                <span id={descId} className="sr-only">
                  {right && on
                    ? 'Selected, correct answer'
                    : right
                      ? 'Correct answer'
                      : 'Selected, incorrect answer'}
                </span>
              )}
            </React.Fragment>
          )
        })}
      </div>
      {checked && (
        <div
          ref={feedbackFocusRef}
          role="status"
          tabIndex={-1}
          data-feedback-focus
          className="mt-2 rounded-[4px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <p className="type-small">
            {correct ? 'Correct. ' : 'Not quite. '}
            {whyWrong}
            {whyWrong && !retry && ' '}
            {(!retry || !whyWrong) && q.explanation}
            {retry && pickedLabels.length > 0 && (
              <span className="sr-only">{` You selected ${pickedLabels.join(', ')}.`}</span>
            )}
            {!correct && !retry && pickedLabels.length > 0 && rightLabels.length > 0 && (
              <span className="sr-only">
                {` You selected ${pickedLabels.join(', ')}; correct ${rightLabels.length > 1 ? 'answers' : 'answer'}: ${rightLabels.join(', ')}.`}
              </span>
            )}
            {correct && pickedLabels.length > 0 && (
              <span className="sr-only">{` You selected ${pickedLabels.join(', ')}.`}</span>
            )}
          </p>
          {q.after?.(correct)}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {index > 0 && (
          <RoleButton onClick={() => goQuestion(index - 1)}>{verbLabel('back')}</RoleButton>
        )}
        {controller && !checked && (
          <RoleButton
            emphasis="primary"
            disabled={pickedIds.length === 0}
            onClick={() => {
              pendingFeedbackFocusRef.current = true
              controller.onCheck(q)
            }}
          >
            Check answer
          </RoleButton>
        )}
        {retry && (
          <RoleButton
            emphasis="primary"
            onClick={() => {
              retry(q)
              questionFocusRef.current?.focus()
            }}
          >
            Try again
          </RoleButton>
        )}
        {!last && (!controller || checked) && (
          <RoleButton emphasis="primary" disabled={!checked} onClick={() => goQuestion(index + 1)}>
            {verbLabel('nextQuestion')}
          </RoleButton>
        )}
        {last && finish && controller && checked && (
          <RoleButton emphasis="primary" onClick={finish.onClick}>
            {finish.label}
          </RoleButton>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ FormulaLine (T7, scenario models) */

/** The formula behind a scenario model's numbers, as one monospace line under its output. */
export function FormulaLine({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      data-slot-part="formula"
      className={cn('type-code rounded-[6px] bg-muted/50 p-3', className)}
    >
      {children}
    </p>
  )
}

/* ------------------------------------------------------------------ RecordExportBar (T12) */

/** The Download menu's format names, one table so every tool says them the same way. */
export const DOWNLOAD_FORMAT_LABELS = {
  markdown: 'Markdown',
  pdf: 'PDF',
  docx: 'Word',
  pptx: 'PowerPoint',
  csv: 'CSV',
  json: 'JSON',
  cbom: 'CycloneDX 1.7',
  pem: '.pem',
} as const
export type DownloadFormat = keyof typeof DOWNLOAD_FORMAT_LABELS

/** The Download menu of a blank tool: the core formats, with nothing to write yet (the bar is disabled). */
export const BLANK_DOWNLOADS: { id: string; label: string; onSelect: () => void }[] = (
  ['markdown', 'pdf', 'docx'] as const
).map((id) => ({ id, label: DOWNLOAD_FORMAT_LABELS[id], onSelect: () => {} }))

/** A tool frame sets this so every record bar inside it pins Save at the bottom of a phone. */
export const PinSaveOnPhoneContext = React.createContext(false)

export interface RecordExportBarProps {
  onSave?: () => void
  /** On a phone, Save sits full width at the bottom of the screen (above the navigation bar). */
  pinSave?: boolean
  /** After saving: the real store the code wrote to, the time, and what Open does. */
  saved?: { store: string; at?: Date | number; onOpen: () => void }
  /** The saved record changed after the save: the status adds "edited since". */
  editedSinceSave?: boolean
  /** Keeps a tour or coach-mark anchor on the Save button (`data-workshop-target`). */
  saveTarget?: string
  onCopySummary?: () => void
  /** Copies the whole record (the verb "Copy"); a Playground run copies a summary instead. */
  onCopy?: () => void
  /** `Copy` says it worked for a moment: the caller flips this after the copy. */
  copied?: boolean
  /** The formats in the Download menu: "Markdown", "PDF", "Word", "CSV". */
  downloads?: { id: string; label: string; onSelect: () => void }[]
  onPrint?: () => void
  /** Nothing to keep or export yet (a blank tool): every control is drawn and disabled. */
  disabled?: boolean
  className?: string
}

/** Save · Copy · Download ▾ · Print, and "Saved to <store> · HH:MM · Open ›". */
export function RecordExportBar({
  onSave,
  pinSave,
  saved,
  editedSinceSave,
  saveTarget,
  onCopySummary,
  onCopy,
  copied,
  downloads = [],
  onPrint,
  disabled,
  className,
}: RecordExportBarProps) {
  const [menu, setMenu] = React.useState(false)
  const [failedFormat, setFailedFormat] = React.useState<string>()
  const attempt = React.useRef(0)
  const failed = downloads.find((format) => format.id === failedFormat)
  const markdown = downloads.find((format) => format.id === 'markdown')
  const download = async (format: (typeof downloads)[number]) => {
    const current = ++attempt.current
    setFailedFormat(undefined)
    setMenu(false)
    trigger.current?.focus()
    try {
      await format.onSelect()
    } catch {
      if (attempt.current === current) setFailedFormat(format.id)
    }
  }
  const pinFromFrame = React.useContext(PinSaveOnPhoneContext)
  const pinned = pinSave ?? pinFromFrame
  // Save says it worked where it was pressed: the button reads "Saved" for a moment, and a pinned
  // Save carries the saved line with it (the in-flow line can be screens away on a phone).
  const [justSaved, setJustSaved] = React.useState(false)
  const savedTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(savedTimer.current), [])
  // A full browser storage drops the write without an error: never call that "Saved".
  const [notStored, setNotStored] = React.useState(false)
  const save = () => {
    const failuresBefore = failedStorageWrites()
    onSave?.()
    const dropped = failedStorageWrites() > failuresBefore
    setNotStored(dropped)
    if (dropped) {
      setJustSaved(false)
      return
    }
    setJustSaved(true)
    clearTimeout(savedTimer.current)
    savedTimer.current = setTimeout(() => setJustSaved(false), 4000)
  }
  const savedNow = justSaved && !!saved && !editedSinceSave
  const root = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  // Esc closes the menu and returns to its button; a click elsewhere closes it too.
  React.useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        trigger.current?.focus()
      }
    }
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setMenu(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [menu])
  return (
    <div data-slot-part="export-bar" className={cn('flex flex-wrap items-center gap-2', className)}>
      {onSave && (
        <div
          data-pinned-save={pinned || undefined}
          className={cn(
            pinned &&
              'max-md:fixed max-md:inset-x-0 max-md:bottom-[var(--mobile-nav-height,0px)] max-md:z-40 max-md:border-t max-md:border-border max-md:bg-background max-md:p-2'
          )}
        >
          {pinned && disabled && (
            <p
              data-testid="pinned-save-off"
              className="pb-1 text-center type-small text-muted-foreground md:hidden"
            >
              Nothing to save yet. Load the sample or fill in the tool first.
            </p>
          )}
          {pinned && notStored && (
            <p className="pb-1 text-center type-small font-semibold text-status-error md:hidden">
              Not saved: this browser’s storage is full. Download a copy.
            </p>
          )}
          {pinned && saved && !notStored && (
            <p
              data-testid="pinned-saved"
              className="pb-1 text-center type-small font-semibold text-success md:hidden"
            >
              ✓ Saved to {saved.store}
              {saved.at !== undefined && ` · ${formatSessionTime(saved.at).slice(0, 5)}`}
              {editedSinceSave ? ' · edited since' : ''}
            </p>
          )}
          <RoleButton
            emphasis="primary"
            onClick={save}
            disabled={disabled}
            data-workshop-target={saveTarget}
            data-saved={savedNow || undefined}
            className={cn(pinned && 'max-md:h-12 max-md:w-full')}
          >
            {savedNow ? 'Saved ✓' : verbLabel('save')}
          </RoleButton>
        </div>
      )}
      {onCopy && (
        <RoleButton onClick={onCopy} disabled={disabled}>
          {copied ? 'Copied' : verbLabel('copy')}
        </RoleButton>
      )}
      {onCopySummary && (
        <RoleButton onClick={onCopySummary} disabled={disabled}>
          {copied ? 'Copied' : verbLabel('copySummary')}
        </RoleButton>
      )}
      {downloads.length > 0 && (
        <div ref={root} className="relative">
          <RoleButton
            ref={trigger}
            aria-haspopup="menu"
            aria-expanded={menu}
            disabled={disabled}
            onClick={() => setMenu((v) => !v)}
          >
            {verbLabel('download')}
          </RoleButton>
          {menu && (
            <div
              role="menu"
              className="absolute z-10 mt-1 flex min-w-40 flex-col rounded-[6px] border border-border bg-popover p-1"
            >
              {downloads.map((d) => (
                <RoleButton
                  key={d.id}
                  emphasis="quiet"
                  role="menuitem"
                  onClick={() => void download(d)}
                >
                  {d.label}
                </RoleButton>
              ))}
            </div>
          )}
        </div>
      )}
      {failed && (
        <div role="alert" className="flex flex-wrap items-center gap-2 type-small">
          <span>The {failed.label} download could not be created.</span>
          <RoleButton disabled={disabled} onClick={() => void download(failed)}>
            Try again
          </RoleButton>
          {markdown && markdown.id !== failed.id && (
            <RoleButton disabled={disabled} onClick={() => void download(markdown)}>
              Download Markdown
            </RoleButton>
          )}
        </div>
      )}
      {onPrint && (
        <RoleButton emphasis="quiet" onClick={onPrint} disabled={disabled}>
          Print
        </RoleButton>
      )}
      {disabled && onSave && (
        <p
          data-testid="save-off-note"
          className={cn('type-small text-muted-foreground', pinned && 'max-md:hidden')}
        >
          Nothing to save yet. Load the sample or fill in the tool first.
        </p>
      )}
      {notStored && (
        <p
          role="alert"
          data-testid="save-failed"
          className="type-small font-semibold text-status-error"
        >
          Not saved: this browser’s storage is full. Download a copy, then free some space.
        </p>
      )}
      {saved && !notStored && (
        <p role="status" className="type-small">
          Saved to {saved.store}
          {saved.at !== undefined && ` · ${formatSessionTime(saved.at).slice(0, 5)}`}
          {editedSinceSave ? ' · edited since' : ''} ·{' '}
          <RoleButton
            emphasis="quiet"
            dense
            className="min-h-0 px-1 py-0 align-baseline"
            onClick={saved.onOpen}
          >
            Open ›
          </RoleButton>
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ SeededFromLine (S) */

/**
 * One chip per pre-fill source, "Start blank", and the start actions of a tool that has none
 * entered yet: "Load sample" and "Seed from my assessment". Without a completed assessment the
 * seed action is disabled and a "Needs data ›" chip says why (it links to the assessment).
 */
export function SeededFromLine({
  sources,
  onStartBlank,
  details,
  onLoadSample,
  onSeedFromAssessment,
  seedNote,
  assessmentReady = true,
  needsDataHref = '/assess',
  className,
}: {
  sources: string[]
  /** Omitted when there is nothing to reset: the line then only names the sources. */
  onStartBlank?: () => void
  /** What was seeded, in the tool's own words; shown under "Details", closed until asked for. */
  details?: string[]
  /** The tool has a sample to load. */
  onLoadSample?: () => void
  /** The tool can fill itself from the reader's assessment. */
  onSeedFromAssessment?: () => void
  /** One line on what "Seed from my assessment" fills for this tool. */
  seedNote?: string
  /** False: the assessment is not complete, so the seed action is disabled with a "Needs data ›" cue. */
  assessmentReady?: boolean
  /** Where the "Needs data ›" cue leads (a Hub address). */
  needsDataHref?: string
  className?: string
}) {
  const inRouter = useInRouterContext()
  const needsData = <OriginChip word="Needs data ›" />
  return (
    <div data-slot-part="seeded-from" className={cn('flex flex-col gap-1', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {sources.map((s) => (
          <OriginChip key={s} word="Seeded" from={s} />
        ))}
        {onLoadSample && (
          <RoleButton dense onClick={onLoadSample}>
            {verbLabel('loadSample')}
          </RoleButton>
        )}
        {onSeedFromAssessment && (
          <>
            <RoleButton dense onClick={onSeedFromAssessment} disabled={!assessmentReady}>
              {verbLabel('seedFromAssessment')}
            </RoleButton>
            {!assessmentReady &&
              (inRouter ? (
                <Link
                  to={needsDataHref}
                  className="inline-flex items-center rounded-full max-md:min-h-touch"
                  data-seed-needs-data
                >
                  {needsData}
                </Link>
              ) : (
                needsData
              ))}
          </>
        )}
        {onStartBlank && (
          <RoleButton emphasis="quiet" dense onClick={onStartBlank}>
            {verbLabel('startBlank')}
          </RoleButton>
        )}
      </div>
      {onSeedFromAssessment && seedNote && (
        <p className="type-small text-muted-foreground" data-seed-note>
          {seedNote}
        </p>
      )}
      {details && details.length > 0 && (
        <Expander title="Details" className="border-b-0">
          <ul className="flex flex-col gap-1">
            {details.map((d) => (
              <li key={d} className="type-small text-muted-foreground">
                {d}
              </li>
            ))}
          </ul>
        </Expander>
      )}
    </div>
  )
}

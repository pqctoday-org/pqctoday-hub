// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Simulation sub-sections (WS-05 extraction) — the prop-driven, presentational
 * pieces of the console that live outside the SimulationView shell: the resource
 * columns, the "next move" decision card, and the End-Quarter report modal.
 * No store access — everything arrives via props.
 */
import { CRITICAL_INFRASTRUCTURE_SECTOR } from '@/data/threatRowRules'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Workbench, Expander } from '@/components/grammar'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { MATURITY_LEVEL_NAMES } from '@/data/phaseMaturity'
import { mulberry32 } from '@/simulation/rng'
import { hashString as hashKey } from '@/simulation/quizSelection'
import type { DecisionAttempt } from '@/store/useSimulationStore'
import { type PhaseId } from '@/data/frameworkPhases'
import { SIM_MOVES, type MoveCtx } from '@/data/simMoves'
import type { SimEvent } from '@/data/simEvents'
import { relevantToScenario } from '@/data/simRelevance'
import { resourcesForPhase, REFERENCE_PHASES } from '@/data/phaseResourceMap'
import { MODULE_CATALOG } from './resourceContract'
import type { TreeStep, TreeActivity, LevelBand, Pitfall, StepKind } from '@/simulation'
import type { AssessRec } from '@/simulation/assessBridge'
import { canResolveDeepLink } from '@/simulation/deepLinks'
import type { QuarterEffects } from '@/simulation/quarterEngine'
import { logSimTrapPick } from '@/utils/analytics'
import { recordTrapPick } from './simTrapTally'
import { Eyebrow, PlanningBadge } from './atoms'
import {
  SEVERITY_META,
  MOVE_TONE,
  KIND_CHIP,
  REF_LABELS,
  BIZ_NAME,
  PG_NAME,
  markSimResume,
} from './simChrome'

// ---- resources -----------------------------------------------------------
/** Sim sector → the Industry Landscape's own industry label (`general` has no
 *  single industry, so its landscape link stays unfiltered). */
export const LANDSCAPE_INDUSTRY: Record<string, string> = {
  financial: 'Finance & Banking',
  retail: 'Retail & E-Commerce',
  telecom: 'Telecommunications',
  energy: CRITICAL_INFRASTRUCTURE_SECTOR,
  healthcare: 'Healthcare / Pharmaceutical',
  government: 'Government & Defense',
}
export interface ResItem {
  id: string
  label: string
  to: string
  done?: boolean
  onClick?: () => void
  /** when set, the item opens IN the sim (embed) instead of navigating away */
  onOpen?: () => void
}

export function resLinks(
  leg: 'learn' | 'activities' | 'reference',
  phase: PhaseId,
  sector: string,
  seat: string
): ResItem[] {
  // hide industry verticals / persona modules that don't match the scenario
  const relevant = (id: string) => relevantToScenario(id, sector, seat)
  if (leg === 'learn')
    return resourcesForPhase('learn', phase)
      .filter(relevant)
      .map((id) => ({
        id,
        label: MODULE_CATALOG[id]?.title ?? id,
        to: `/learn/${id}`,
      }))
  if (leg === 'reference')
    return resourcesForPhase('reference', phase).map((id) => {
      const base = REFERENCE_PHASES[id]?.deepUrl ?? '/'
      // 09-28 (WP-E / Q3): the Industry Landscape opens on the run's sector.
      const industry = id === 'industry-landscape' ? LANDSCAPE_INDUSTRY[sector] : undefined
      return {
        id,
        label: REF_LABELS[id] ?? id,
        to: industry ? `${base}&industry=${encodeURIComponent(industry)}` : base,
      }
    })
  const biz = resourcesForPhase('business', phase, 'practice')
    .filter(relevant)
    .map((id) => ({
      id,
      label: BIZ_NAME.get(id) ?? id,
      to: `/business/tools/${id}`,
    }))
  const pg = resourcesForPhase('playground', phase, 'practice')
    .filter(relevant)
    .map((id) => ({
      id,
      label: PG_NAME.get(id) ?? id,
      // playground tools route is /playground/:toolId (no "tools" segment)
      to: `/playground/${id}`,
    }))
  return [...biz, ...pg]
}

export function ResCol({ title, items }: { title: string; items: ResItem[] }) {
  const doneCount = items.filter((i) => i.done).length
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <Eyebrow className="mb-2 block">
        {title}{' '}
        <span className="text-muted-foreground">
          · {doneCount > 0 ? `${doneCount}/${items.length}` : items.length}
        </span>
      </Eyebrow>
      <div className="flex flex-col gap-1.5">
        {items.map((r) => {
          // WS-06: a navigation target that no longer resolves degrades to a
          // disabled "resource moved" row instead of dead-ending the player.
          const resolvable = !!r.onOpen || canResolveDeepLink(r.to)
          const inner = (
            <>
              <span
                aria-hidden="true"
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-sim-micro font-bold ${
                  r.done
                    ? 'bg-success text-success-foreground'
                    : 'border border-border text-transparent'
                }`}
              >
                {r.done ? '✓' : ''}
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block type-small font-semibold text-foreground">{r.label}</span>
                <span className="block font-mono text-sim-micro text-muted-foreground">
                  {r.onOpen
                    ? 'opens in simulation'
                    : resolvable
                      ? r.to
                      : 'resource moved — unavailable'}
                </span>
              </span>
            </>
          )
          const cls = `flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
            r.done ? 'border-success/40 bg-success/5' : 'border-border bg-muted hover:bg-muted/70'
          }`
          if (!resolvable)
            return (
              <Fragment key={r.id + r.to}>
                <div
                  aria-disabled="true"
                  className={`${cls} cursor-not-allowed border-warning/40 bg-warning/5 opacity-60`}
                >
                  {inner}
                </div>
                <Expander compact title="Why?">
                  This resource has moved — it'll return when the link is updated.
                </Expander>
              </Fragment>
            )
          // embed in-sim (keeps the sim header) when onOpen is set; else navigate
          return r.onOpen ? (
            <Button
              key={r.id + r.to}
              type="button"
              variant="ghost"
              onClick={r.onOpen}
              className={`h-auto justify-start whitespace-normal ${cls}`}
            >
              {inner}
            </Button>
          ) : (
            <Link
              key={r.id + r.to}
              to={r.to}
              onClick={() => {
                markSimResume()
                r.onClick?.()
              }}
              className={cls}
            >
              {inner}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

// ---- decision section ----------------------------------------------------
interface DecisionCard {
  correct: boolean
  label: string
  /** revealed-on-pick context: activity (correct) or failure rationale (wrong). */
  detail: string
  kind?: StepKind
}

/**
 * What to do after a right call. The phone shows the control below this line and finishes most
 * steps in place, so it names the action; the board shows it above and opens the resource.
 */
export function nextStepText(kind: StepKind, onPhone: boolean): string {
  if (kind === 'measure')
    return `Next: meet the target shown ${onPhone ? 'below' : 'under the options'}. The step completes when the run reaches it.`
  if (!onPhone) {
    switch (kind) {
      case 'learn':
        return 'Next: open the lesson shown under the options, then press “Mark complete” in the bar at the top.'
      case 'activity':
        return 'Next: open the tool shown under the options and press Save. Saving completes the task.'
      case 'architecture':
        return 'Next: open the architecture shown under the options and choose a pattern for the connections.'
      case 'recurrence':
        return 'Next: this check is repeated in a later quarter. Follow the note under the options.'
      default:
        return 'Next: open the task shown under the options, then press “Mark complete” in the bar at the top.'
    }
  }
  switch (kind) {
    case 'learn':
      return 'Next: open the lesson below, then mark it complete.'
    case 'activity':
      return 'Next: read the brief below and file it.'
    case 'workshop':
      return 'Next: see the result below and log it.'
    case 'architecture':
      return 'Next: choose a pattern for the connections below.'
    case 'catalog':
      return 'Next: open the list below, then mark it complete.'
    case 'recurrence':
      return 'Next: repeat this check in another quarter, as shown below.'
    default:
      return 'Next: open the resource below. Opening it completes the step.'
  }
}

/** Where the current task sits: the tasks of this framework step and what is still open. */
export interface DecisionProgress {
  /** Every task of the current framework step, in order. */
  tasks: { label: string; kind: StepKind; done: boolean; current: boolean }[]
  /** Tasks still open in the level being worked on (this step's and the others'). */
  leftInLevel: number
  /** Tasks still open before the phase counts as cleared; 0 once it is. */
  leftToClear: number
}

/** "Task 2 of 7" and what is left, then the tasks themselves: the answer to "what is missing". */
export function TaskProgress({ progress, level }: { progress: DecisionProgress; level: number }) {
  const { tasks, leftInLevel, leftToClear } = progress
  const at = tasks.findIndex((t) => t.current)
  const plural = (n: number) => `${n} task${n === 1 ? '' : 's'}`
  return (
    <div
      data-testid="task-progress"
      className="rounded-md border border-border bg-card px-2.5 py-2"
    >
      <p className="type-small font-bold text-foreground">
        Task {at + 1} of {tasks.length} in this step
      </p>
      <p className="type-small text-muted-foreground">
        {plural(leftInLevel)} left to reach Level {level} ({MATURITY_LEVEL_NAMES[level]})
        {leftToClear > 0
          ? ` · ${plural(leftToClear)} left to clear this phase`
          : ' · phase cleared'}
      </p>
      <ol className="mt-1.5 flex flex-col gap-0.5">
        {tasks.map((t, i) => (
          <li
            key={`${t.label}-${i}`}
            aria-current={t.current ? 'step' : undefined}
            className={`flex items-start gap-1.5 type-small ${
              t.current
                ? 'font-bold text-foreground'
                : t.done
                  ? 'text-muted-foreground'
                  : 'text-foreground'
            }`}
          >
            <span aria-hidden className={`w-4 shrink-0 ${t.done ? 'text-success' : ''}`}>
              {t.done ? '✓' : t.current ? '▸' : '○'}
            </span>
            <span className="min-w-0 flex-1">
              {t.label}
              <span className="sr-only">
                {t.done ? ' (done)' : t.current ? ' (current task)' : ' (to do)'}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function DecisionSection({
  phaseId,
  ctx,
  nextMove,
  level,
  stepsDone,
  stepsTotal,
  gate,
  pitfalls,
  onVisitRef,
  canEmbed,
  onOpenStep,
  renderCompletion,
  renderMeasure,
  assessRec,
  onWrongPick,
  onTrapPicked,
  allowRetry = false,
  wrongPickCostQuarters,
  runSeed = 0,
  attempt,
  onDecide,
  onClearAttempt,
  onShowProgress,
  note,
  activityAlreadyDecided,
  activityDecidedWrong,
  revealOutcome = false,
  progress,
  nextPhase,
  runFinished = false,
}: {
  phaseId: PhaseId
  ctx: MoveCtx
  nextMove: { band: LevelBand; act: TreeActivity; step: TreeStep } | null
  level: number
  stepsDone: number
  stepsTotal: number
  gate?: { id: string; criterion: string }
  pitfalls: Pitfall[]
  onVisitRef: (id: string) => void
  canEmbed: (s: TreeStep) => boolean
  onOpenStep: (s: TreeStep) => void
  /** mobile-ux-layer (WS-A1): an optional in-place completion affordance for the
   *  correct step, rendered alongside the open/deep-link control below. Desktop
   *  never passes this — its own embed pane already exposes step completion
   *  (learn's quiz-gated Mark-complete, CompleteStepAction for review kinds), so
   *  it stays exactly as it was. The mobile Decide view (canEmbed always false,
   *  no embed pane to show a completion control) passes one so a correct pick
   *  can actually finish the step instead of only linking away from it. */
  renderCompletion?: (step: TreeStep) => ReactNode
  /** A `measure` step has nothing to open: it is a condition read from the run.
   *  When given, this renders the live value against the target in place of the
   *  open/deep-link control (whose only target would be /simulation itself). */
  renderMeasure?: (step: TreeStep) => ReactNode
  assessRec?: AssessRec
  /** I1 / WP4.4: called with the wrong move's label when the player picks a trap —
   *  every phase now wires this (uniform stakes), not just p1/p5. */
  onWrongPick?: (label: string) => void
  /** WP4.2: called on every wrong pick in every phase — feeds trapsThisRun (the
   *  run-scoped score input), independent of onWrongPick's time-cost consequence. */
  onTrapPicked?: () => void
  /** WP4.4: the free instant "↺ try again" only appears on the Easy difficulty —
   *  outside it, a wrong pick sticks (you see why it failed, but don't get a
   *  costless do-over) so the setback stays a real consequence, not an
   *  inconvenience. Sourced from `SimBalance.decisions.freeRetryOnWrongPick`;
   *  this rode on the retired GUIDED mode until 2026-08-02. */
  allowRetry?: boolean
  /** 07-29 review E4 — the concrete rework cost (in quarters) a trap pick
   *  carries in THIS phase, stated in the feedback box itself so the player
   *  sees what the misstep cost without hunting for the setback toast. */
  wrongPickCostQuarters?: number
  /** True when the player already answered this activity's decision correctly in this run. */
  activityAlreadyDecided?: boolean
  /** The step's question was answered wrong: show the sound move, not "your call". */
  activityDecidedWrong?: boolean
  /** W3 — the run seed. Option order is shuffled deterministically from this
   *  plus the step's own identity, so the correct answer is neither always in
   *  slot A nor a function of the visible step counter, and the order is stable
   *  across rerender, reload and seeded replay. */
  runSeed?: number
  /** W3 — the attempt already recorded for this step, if any. Persisted by the
   *  store, so a reload does not reopen a decision the player already made. */
  attempt?: DecisionAttempt
  /** W3 — record the single attempt for this step. */
  onDecide?: (key: string, index: number, correct: boolean) => void
  /** W3 — clear it again (Easy's advertised free retry). */
  onClearAttempt?: (key: string) => void
  /** 09-28 nav remediation (WP1.3): desktop-only — switch the board to the
   *  Progress tab, where every step of the active level can be opened in any
   *  order. Omitted on the phone, which has no such tab. */
  onShowProgress?: () => void
  /** 09-28 (content plan P5): a context note for the next move (e.g. the
   *  architecture step needs more decisions than are unlocked yet). */
  note?: ReactNode
  /** Phone only: after a pick, bring the result onto the screen and move focus to it, and put
   *  the step's control under it. The options fill a phone, so the result landed below the
   *  fold. An answer restored from a saved run does not scroll. */
  revealOutcome?: boolean
  /** The tasks of the current step and what is left in the level and the phase. */
  progress?: DecisionProgress
  /** The next phase with open tasks, offered once this phase has nothing left. */
  nextPhase?: { name: string; onGo: () => void } | null
  /** Every phase is complete: say so in place of a next phase. */
  runFinished?: boolean
}) {
  // W3: the persisted attempt is the source of truth, but the component also
  // holds its own submitted-pick so single-attempt semantics survive even
  // without a parent wiring `attempt`/`onDecide`. A component that charges a
  // consequence once per click is wrong on its own terms.
  const [localPick, setLocalPick] = useState<{ key: string; index: number } | null>(null)

  // 09-28 nav remediation: when the persisted attempt is CLEARED (Reset run,
  // a difficulty restart), drop the local pick too. The step's key is the same
  // in the new run, so the stale local pick used to keep the cards locked on a
  // decision the store no longer has.
  const [prevAttempt, setPrevAttempt] = useState(attempt)
  if (prevAttempt !== attempt) {
    setPrevAttempt(attempt)
    if (prevAttempt && !attempt) setLocalPick(null)
  }

  const sectionRef = useRef<HTMLDivElement>(null)
  const outcomeRef = useRef<HTMLDivElement>(null)
  const [pickCount, setPickCount] = useState(0)
  useEffect(() => {
    const el = outcomeRef.current
    if (!revealOutcome || pickCount === 0 || !el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }, [pickCount, revealOutcome])
  // The next question replaces the one just finished: show it from its top.
  const moveKey = nextMove ? `${phaseId}:${nextMove.act.id}:${nextMove.step.to}` : phaseId
  const shownMoveRef = useRef(moveKey)
  useEffect(() => {
    if (shownMoveRef.current === moveKey) return
    shownMoveRef.current = moveKey
    if (revealOutcome) sectionRef.current?.scrollIntoView?.({ block: 'start' })
  }, [moveKey, revealOutcome])

  // wrong-move pool: context-aware traps (SIM_MOVES) + framework Common Failures.
  const ctxTraps = (SIM_MOVES[phaseId] ?? [])
    .map((m) => ({ m, res: m.evaluate(ctx) }))
    .filter((x) => x.res.kind !== 'sound')
    .map((x) => ({ title: x.m.label, why: x.res.outcome }))
  const pool = [...ctxTraps, ...pitfalls]

  // Phase fully cleared — nothing left to do here, so point at what is next.
  if (!nextMove) {
    return (
      <div className="mb-4 rounded-lg border border-success bg-success/10 p-3">
        <div className="font-mono text-sim-micro font-extrabold text-success">✓ PHASE CLEARED</div>
        <div className="mt-0.5 type-small font-bold text-foreground">
          Scenario progress complete{gate ? ` — sample Gate ${gate.id}` : ''}.
        </div>
        {nextPhase ? (
          <Button
            type="button"
            onClick={nextPhase.onGo}
            data-testid="next-phase"
            className="mt-2 h-auto min-h-touch whitespace-normal px-4 py-2 text-left"
          >
            Next phase: {nextPhase.name} →
          </Button>
        ) : runFinished ? (
          <div className="mt-1 type-small text-foreground" data-testid="run-finished-note">
            Every phase is complete. There is nothing left to play in this run.
          </div>
        ) : null}
      </div>
    )
  }

  // W3 — every draw below is keyed to the STEP's own identity plus the run
  // seed, never to the visible `stepsDone` counter. The old scheme put the
  // correct card at `stepsDone % 3`, and the counter is printed directly above
  // the cards, so the right answer's slot could be read off without reading the
  // options at all.
  const attemptKey = `${phaseId}:${nextMove.act.id}:${nextMove.step.to}`
  const stepRng = mulberry32(((runSeed ?? 0) ^ hashKey(attemptKey)) >>> 0)
  const wrong = pickWrong(pool, hashKey(attemptKey), 2)
  const displayActId = nextMove.act.id.replace(/^(\d+\.\d+)-.+$/, '$1')
  const correctCard: DecisionCard = {
    correct: true,
    // WP2.6: a strategy-shaped decision phrasing when the activity has one,
    // so the correct card doesn't read as an obviously-task-labeled menu item
    // next to strategy-shaped traps. Falls back to the step's own label for
    // any activity not yet authored one — never a broken or empty card.
    label: nextMove.act.decision ?? nextMove.step.label,
    detail: `${displayActId} · ${nextMove.act.title}`,
    kind: nextMove.step.kind,
  }
  const wrongCards: DecisionCard[] = wrong.map((w) => ({
    correct: false,
    label: w.title,
    detail: w.why,
  }))
  const insertAt = wrongCards.length ? Math.floor(stepRng() * (wrongCards.length + 1)) : 0
  const cards: DecisionCard[] = [
    ...wrongCards.slice(0, insertAt),
    correctCard,
    ...wrongCards.slice(insertAt),
  ]

  const chosen = attempt
    ? attempt.index
    : localPick?.key === attemptKey
      ? localPick.index
      : activityAlreadyDecided
        ? insertAt
        : null
  const chosenCard = chosen != null ? (cards[chosen] ?? null) : null
  // The decision was made on an earlier task of this step: the question is not asked again.
  const carriedOver = !attempt && localPick?.key !== attemptKey && !!activityAlreadyDecided
  const step = nextMove.step
  // Keep one focused next-resource action in Decide (while activityAlreadyDecided skips
  // re-asking the identical A/B/C decision for subsequent resources in the same activity).
  const stepsToRun = [step]

  // 09-28 nav remediation (WP1): the control that actually DOES the step —
  // open it in the sim, deep-link to it, or say it moved — plus the optional
  // in-place completion. Shared by the correct-pick outcome and the pick-stands
  // wrong outcome, so a wrong pick on Realistic/Hard still leaves a way forward
  // (it used to render only after a correct pick: a hard dead end on phones).
  const renderStepControl = (s: TreeStep, idx: number) => (
    <Fragment key={`${s.to}-${idx}`}>
      {s.kind === 'measure' && renderMeasure ? (
        renderMeasure(s)
      ) : canEmbed(s) ? (
        <Button
          type="button"
          variant="ghost"
          onClick={() => onOpenStep(s)}
          className="flex h-auto w-full items-center gap-2.5 rounded-md border border-success/40 bg-card px-3 py-2 hover:bg-muted/60"
        >
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${KIND_CHIP[s.kind]}`}
          >
            {s.kind}
          </span>
          <span className="min-w-0 flex-1 truncate text-left text-sim-body font-semibold text-foreground">
            {s.label}
          </span>
          <span className="shrink-0 font-mono text-sim-micro text-primary">open here →</span>
        </Button>
      ) : s.kind === 'architecture' && renderCompletion ? null : canResolveDeepLink(s.to) ? (
        <Link
          to={s.to}
          onClick={() => {
            markSimResume()
            if (s.kind === 'reference' && s.refId) onVisitRef(s.refId)
          }}
          data-step-link
          className="flex items-center gap-2.5 rounded-md border border-success/40 bg-card px-3 py-2 hover:bg-muted/60"
        >
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-sim-micro font-bold uppercase ${KIND_CHIP[s.kind]}`}
          >
            {s.kind}
          </span>
          <span className="min-w-0 flex-1 truncate text-sim-body font-semibold text-foreground">
            {s.label}
          </span>
          <span className="shrink-0 font-mono text-sim-micro text-primary">open →</span>
        </Link>
      ) : (
        <>
          <div className="flex items-center gap-2.5 rounded-md border border-warning/40 bg-warning/5 px-3 py-2">
            <span className="min-w-0 flex-1 truncate type-small font-semibold text-foreground">
              {s.label}
            </span>
            <span className="shrink-0 font-mono text-sim-micro text-warning">resource moved</span>
          </div>
          <Expander compact title="Why?">
            This resource has moved — it&apos;ll return when the link is updated.
          </Expander>
        </>
      )}
      {s.kind === 'measure' && renderMeasure ? null : renderCompletion?.(s)}
    </Fragment>
  )
  const stepAction = <>{stepsToRun.map((s, idx) => renderStepControl(s, idx))}</>

  // What a right call opens: the control that does the step. It is the workbench's run slot, so it
  // sits under the options, where the player's eye already is. After a wrong pick that stands, the
  // same control sits with the sound move in the outcome, which says why it is the way forward.
  const showStepAction = chosenCard != null && chosenCard.correct

  const options = carriedOver ? (
    <div
      data-testid="decision-carried"
      className="rounded-lg border border-success/40 bg-success/5 px-3 py-2"
    >
      <div className="font-mono text-sim-micro font-extrabold text-success">
        {activityDecidedWrong ? 'The sound move for this step' : '✓ Your call for this step'}
      </div>
      <div className="type-small font-semibold leading-snug text-foreground">
        {correctCard.label}
      </div>
    </div>
  ) : (
    <div className={chosenCard ? 'grid gap-2' : 'grid gap-2 sm:grid-cols-3'}>
      {cards.map((c, i) => {
        const picked = chosen === i
        const tone = picked ? (c.correct ? MOVE_TONE.sound : MOVE_TONE.trap) : null
        return (
          <Button
            variant="ghost"
            key={`${c.label}-${i}`}
            type="button"
            aria-label={`Option ${String.fromCharCode(65 + i)}: ${c.label}`}
            disabled={chosen != null}
            onClick={() => {
              // W3: one decision, one attempt. The buttons carried no
              // disabled state and no already-answered guard, so clicking the
              // same wrong option three times charged three setbacks and
              // three trap penalties. `recordAttempt` is first-answer-wins,
              // and the guard here stops the consequence callbacks re-firing.
              if (chosen != null) return
              setLocalPick({ key: attemptKey, index: i })
              setPickCount((n) => n + 1)
              onDecide?.(attemptKey, i, c.correct)
              if (!c.correct) {
                // WS-16 / PR-5: record which Common Failure the player fell for —
                // GA4 (aggregate) + a local tally that drives the Trap Insights board.
                // Telemetry always records the misstep; the CONSEQUENCE is
                // difficulty-scoped below.
                logSimTrapPick(phaseId, c.label)
                if (!allowRetry) {
                  recordTrapPick(phaseId, c.label)
                  onTrapPicked?.()
                  onWrongPick?.(c.label)
                }
              }
            }}
            className={`flex h-auto w-full flex-col items-start justify-start whitespace-normal rounded-lg border p-2.5 text-left transition-opacity ${
              tone ? `${tone.border} bg-card` : 'border-border bg-muted'
            } ${chosen != null && !picked ? 'opacity-50' : 'opacity-100'}`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md font-mono text-sim-micro font-extrabold ${
                  picked && tone ? 'bg-foreground text-background' : 'bg-card text-muted-foreground'
                }`}
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span className="text-sim-body font-bold leading-tight text-foreground">
                {c.label}
              </span>
            </div>
          </Button>
        )
      })}
    </div>
  )

  // The outcome of the pick: the workbench's instrument. Nothing until the player picks.
  const outcome =
    chosenCard && chosenCard.correct ? (
      <div className="rounded-lg border border-success bg-success/10 p-3">
        <div className="font-mono text-sim-micro font-extrabold text-success">
          {carriedOver ? '▸ Next task' : '✓ Right call'} — {chosenCard.detail}
        </div>
        <div className="mt-1 type-small leading-snug text-foreground">
          {nextStepText(step.kind, revealOutcome)}
        </div>
        {revealOutcome && <div className="mt-2 flex flex-col gap-2">{stepAction}</div>}
      </div>
    ) : chosenCard ? (
      <div className="rounded-lg border border-destructive bg-destructive/5 p-3">
        <div className="mb-0.5 font-mono text-sim-micro font-extrabold text-destructive">
          ✕ Common failure
        </div>
        <div className="type-small leading-snug text-muted-foreground">{chosenCard.detail}</div>
        {wrongPickCostQuarters != null && (
          <div className="mt-1 type-small font-semibold leading-snug text-destructive">
            {allowRetry ? (
              'Easy mode: retry without a score penalty or clock setback.'
            ) : (
              <>
                This pick cost you {wrongPickCostQuarters} quarter
                {wrongPickCostQuarters > 1 ? 's' : ''} of rework — the pick stands.
              </>
            )}
          </div>
        )}
        {/* W3 #13: ground the consequence in THIS run's live Mosca state when the
            player is already over the line — felt, not a flashcard. */}
        {ctx.over > 0 && (
          <div className="mt-1 type-small font-semibold leading-snug text-destructive">
            In your scenario, there is already less time than the migration needs. A misstep here
            keeps {ctx.sector.label.toLowerCase()} data exposed past Q-Day.
          </div>
        )}
        {/* W3 #14: reveal the sound move + the principle it advances, so a wrong
            pick teaches WHY mine ≠ the right one — not just trial-and-error. */}
        <div className="mt-2 rounded-md border border-success/30 bg-success/5 px-2.5 py-1.5">
          <span className="font-mono text-sim-micro font-bold text-success">SOUND MOVE</span>
          <div className="type-small font-semibold leading-snug text-foreground">
            {correctCard.label}
          </div>
          <div className="text-sim-micro leading-snug text-muted-foreground">
            {correctCard.detail}
          </div>
        </div>
        {allowRetry ? (
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              setLocalPick(null)
              onClearAttempt?.(attemptKey)
            }}
            className="mt-1 h-auto p-0 font-mono text-sim-micro font-bold text-primary hover:bg-transparent"
          >
            ↺ try again
          </Button>
        ) : (
          <div className="mt-2" data-testid="wrong-pick-continue">
            <div className="mb-1 font-mono text-sim-micro font-extrabold text-success">
              Do the sound move to continue
            </div>
            <div className="mb-1.5 text-sim-micro text-muted-foreground">
              The pick stands for your score — complete the sound move to keep going.
            </div>
            {stepAction}
            {onShowProgress && (
              <Button
                variant="ghost"
                type="button"
                onClick={onShowProgress}
                className="mt-1 h-auto p-0 font-mono text-sim-micro font-bold text-primary hover:bg-transparent"
              >
                Or choose any task on Progress →
              </Button>
            )}
          </div>
        )}
      </div>
    ) : null

  return (
    <div ref={sectionRef} className="mb-4 scroll-mt-20">
      {/* Block 10, the workbench: the options are the controls, the step the pick opens is the run
          bar, and what the pick means is the instrument. */}
      <Workbench
        title={carriedOver ? 'Next task — same step' : 'Next move — pick the right play'}
        controls={
          <>
            <span className="font-mono text-sim-micro font-bold text-muted-foreground">
              {stepsDone}/{stepsTotal} · at L{level}
            </span>
            {/* the target: what this move advances (which level + framework activity) */}
            <div className="flex items-center gap-2 rounded-md bg-muted px-2.5 py-1.5">
              <span className="grid h-5 min-w-[26px] place-items-center rounded bg-primary px-1 font-mono text-sim-chip font-extrabold text-primary-foreground">
                L{nextMove.band.level}
              </span>
              <span className="min-w-0 flex-1 truncate type-small text-muted-foreground">
                Toward {MATURITY_LEVEL_NAMES[nextMove.band.level]} · {displayActId}{' '}
                {nextMove.act.title}
              </span>
              {assessRec && (
                <span
                  className="shrink-0 rounded-[4px] bg-secondary/15 px-2 py-0.5 font-mono text-sim-chip font-bold text-secondary"
                  title="Flagged by your assessment"
                >
                  ★ Assess · {assessRec.category}
                </span>
              )}
            </div>
            {/* 07082026 audit remediation: the framework's own "what you do" text for this
                activity, previously shown only once in the auto-run phase-intro modal —
                surfaced here so every player sees it, not just those who trigger the
                scripted walkthrough. */}
            {nextMove.act.do && (
              <p className="type-small leading-snug text-muted-foreground">{nextMove.act.do}</p>
            )}
            {progress && <TaskProgress progress={progress} level={nextMove.band.level} />}
            {note && (
              <div className="rounded-md border border-warning/40 bg-warning/5 px-2.5 py-1.5 type-small leading-snug text-foreground">
                {note}
              </div>
            )}
            {options}
          </>
        }
        run={
          showStepAction && !revealOutcome ? (
            <div className="flex flex-col gap-2">{stepAction}</div>
          ) : null
        }
        instrument={
          outcome && revealOutcome ? (
            <div
              ref={outcomeRef}
              tabIndex={-1}
              data-testid="decision-outcome"
              className="scroll-mt-20 outline-none"
            >
              {outcome}
            </div>
          ) : (
            outcome
          )
        }
      />
    </div>
  )
}

/** deterministic pick of k wrong moves, varied by the step seed. */
function pickWrong(pool: Pitfall[], seed: number, k: number): Pitfall[] {
  if (pool.length <= k) return pool
  return Array.from({ length: k }, (_, j) => pool[(seed + j) % pool.length])
}

// ---- quarter report ------------------------------------------------------
export interface QuarterReportData {
  from: string
  to: string
  clockFrom: number
  clockTo: number
  over: number
  clearedFrom: number
  clearedTo: number
  totalPhases: number
  events: SimEvent[]
  aiProgress: string[]
  recommend: string
  /** WP4.1 — mechanical consequences this quarter (setback/budget cost/credit). */
  effects?: QuarterEffects
}

export function QuarterReport({
  report,
  onClose,
}: {
  report: QuarterReportData
  onClose: () => void
}) {
  const drift = +(report.clockFrom - report.clockTo).toFixed(2)
  const trapRef = useFocusTrap(true)
  // 09-28 nav remediation (WP7b): Escape closes, like the sim's other modals.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm">
      <Button
        type="button"
        variant="ghost"
        aria-label="Close report"
        onClick={onClose}
        className="absolute inset-0 h-full w-full rounded-none bg-transparent p-0 hover:bg-transparent"
      />
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        className="relative z-10 max-h-[88vh] w-[560px] max-w-[92vw] overflow-auto rounded-2xl border border-border bg-card"
      >
        <div className="rounded-t-2xl bg-foreground px-5 py-4 text-background">
          <div className="type-eyebrow font-mono text-sim-micro font-bold text-background">
            Quarter Report
          </div>
          <div className="mt-0.5 type-stat font-extrabold text-background">
            {report.from} → {report.to}
          </div>
        </div>
        <div className="p-5">
          <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card p-3">
              <Eyebrow>Q-Day horizon</Eyebrow>
              <div className="mt-0.5 type-stat text-destructive">
                {report.clockTo < 0
                  ? `${Math.abs(report.clockTo)}y past the horizon`
                  : `${report.clockTo}y left`}
              </div>
              <div className="type-small text-muted-foreground">
                −{drift}y this quarter
                {report.over > 0 &&
                  ` · migrating and keeping data secret need ${report.over}y more than that`}
                {report.clockTo < 0 && ' · the run continues: finish the remaining phases'}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-3">
              <Eyebrow>Phases cleared</Eyebrow>
              <div className="mt-0.5 type-stat text-success">
                {report.clearedTo}/{report.totalPhases}
              </div>
              <div className="type-small text-muted-foreground">
                {report.clearedTo > report.clearedFrom
                  ? `+${report.clearedTo - report.clearedFrom} this quarter`
                  : 'no change'}
              </div>
            </div>
          </div>

          {report.aiProgress.length > 0 && (
            <div className="mb-4">
              <Eyebrow className="mb-1.5 block">AI team progress</Eyebrow>
              {report.aiProgress.map((t, i) => (
                <div
                  key={i}
                  className="mb-1 flex items-center gap-2 type-small text-muted-foreground"
                >
                  <span className="text-primary">▸</span>
                  {t}
                </div>
              ))}
            </div>
          )}

          <div className="mb-4">
            <Eyebrow className="mb-1.5 block">This quarter</Eyebrow>
            {report.events.map((e, i) => {
              const sev = SEVERITY_META[e.sev]
              return (
                <div key={i} className="mb-1.5 flex items-start gap-2.5">
                  {/* icon + sr-only label = non-colour severity signal (AA) */}
                  <span
                    className={`mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full text-sim-micro font-bold text-background ${sev.dot}`}
                    aria-hidden="true"
                  >
                    {sev.icon}
                  </span>
                  <span className="type-small leading-snug text-muted-foreground">
                    <span className="sr-only">{sev.label}: </span>
                    {e.txt}
                  </span>
                </div>
              )
            })}
          </div>

          {report.effects && (
            <div className="mb-4 rounded-xl border border-warning/40 bg-warning/5 p-3">
              <Eyebrow className="mb-1 flex items-center gap-1.5 text-warning">
                Consequences <PlanningBadge />
              </Eyebrow>
              <div className="type-small leading-snug text-foreground">
                {report.effects.setbackQuarters && (
                  <div>
                    ⏱ {report.effects.setbackQuarters} quarter
                    {report.effects.setbackQuarters > 1 ? 's' : ''} of rework lost
                  </div>
                )}
                {report.effects.budgetCostM && (
                  <div>💸 −{report.effects.budgetCostM} game units</div>
                )}
                {report.effects.budgetCreditM && (
                  <div>💰 +{report.effects.budgetCreditM} game units</div>
                )}
              </div>
            </div>
          )}

          <div className="mb-4 rounded-xl border border-primary bg-primary/10 p-3">
            <Eyebrow className="mb-1 block text-primary">Recommended next move</Eyebrow>
            <div className="type-small leading-snug text-foreground">{report.recommend}</div>
          </div>

          <Button
            type="button"
            onClick={onClose}
            className="h-auto w-full rounded-lg bg-primary py-2.5 type-body font-extrabold text-background"
          >
            Continue →
          </Button>
        </div>
      </div>
    </div>
  )
}

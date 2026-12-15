// SPDX-License-Identifier: AGPL-3.0-only
/**
 * SimPlayChoiceModal — the unified PLAY entry point (simulation-unified-play-
 * mechanism-plan-07052026.md, rev. 3). Always shows all 3 scopes with their
 * scope/audience/duration and a Deep Dive checkbox each; which card is visually
 * emphasized as "Recommended for you" is informed by persona/phase-context, but
 * nothing is ever auto-started — the whole point of this modal is that scope,
 * audience, and duration stay visible before anything begins (rev. 2's silent
 * bypass was found to undermine that and was reverted).
 *
 * Accessibility follows SimConfirmDialog/SimRunComplete's established pattern:
 * role=dialog, aria-modal, focus to the first actionable control, Escape closes.
 *
 * Play This Phase drives the same genuine auto-run engine as Executive Overview
 * and Full Migration Journey — narrated, auto-advancing steps, genuinely
 * completed — just scoped to the one phase chosen in its dropdown instead of
 * all 9. Its Deep Dive checkbox is real: it selects `phase`/`phase-deep`,
 * exactly like the other two cards select `climb`/`climb-deep` or
 * `walkthrough`/`walkthrough-deep`.
 */
import { useSimulationStore } from '@/store/useSimulationStore'
import { readOverviewBookmark, overviewResumeIndex } from './autorun/overviewResume'
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Check, Gamepad2, Link2, Play } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { RoleButton, TagChip } from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { PHASE_ORDER, type PhaseId } from '@/data/frameworkPhases'
import { phaseName } from './simTrapTally'
import { SIM_TREES } from '@/simulation'
import type { RunMode } from './autorun/useSimAutoRunPlayer'
import {
  autoRunIntroQueue,
  autoRunQueue,
  autoRunDeepQueue,
  autoRunWalkthroughQueue,
  estimatedMinutes,
  stepsForPhase,
} from './autorun/simAutoRun'

/** Which card should open pre-emphasized — derived by the caller from persona /
 *  phase-context (a low-stakes default, not a decision already made for the
 *  player: every card is always fully visible and clickable regardless). */
export type SimPlayDefaultCard = 'intro' | 'walkthrough' | 'climb' | 'phase'

/** Every scope the modal can start is a real engine `RunMode` now. */
export type SimPlayChoice = RunMode

/** Build a shareable URL that opens the Simulation "Choose how to play" modal directly. */
export function buildSimPlayModalUrl(): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/simulation?play=menu`
}

export interface SimPlayChoiceModalProps {
  onClose: () => void
  /** Start a run — `phase` is only read for `mode: 'phase' | 'phase-deep'`. */
  onStart: (mode: SimPlayChoice, phase?: PhaseId) => void
  defaultCard: SimPlayDefaultCard
  defaultPhase: PhaseId
  /** Sector line for the "this run uses your assessed sector" personalization note. */
  sectorLabel?: string
  inputSource?: 'assessment' | 'sample' | 'current'
  /**
   * "Play it yourself" — close onto the interactive board (07-29 review U-H1:
   * manual play is the actual game and must be a NAMED mode here, not
   * something a first-timer has to discover by dismissing the modal).
   */
  onInteractive?: () => void
}

function fmtMin(min: number): string {
  return `~${Math.round(min)} min`
}

interface CardProps {
  title: string
  scope: string
  /** Omitted for a card with no deeper variant (the intro is one length). */
  deepScope?: string
  audience: string
  standardMin: number
  deepMin?: number
  recommended: boolean
  onPlay: (deep: boolean) => void
  extra?: React.ReactNode
  initialDeep?: boolean
  playLabel?: (deep: boolean) => string
  firstFocusRef?: React.RefObject<HTMLButtonElement | null>
}

function PlayCard({
  title,
  scope,
  deepScope,
  audience,
  standardMin,
  deepMin,
  recommended,
  onPlay,
  extra,
  firstFocusRef,
  initialDeep = false,
  playLabel,
}: CardProps) {
  const [deep, setDeep] = useState(initialDeep)
  // Deep-dive content is authored per phase — today only Phase 6 has any, so
  // most phases' delta rounds to 0. A checkbox that's always clickable but
  // silently adds "+0 min" reads as broken; hide it and say so instead.
  // A card with no deeper variant (the intro) has no delta at all.
  const deepDeltaMin = deepMin === undefined ? 0 : Math.round(deepMin - standardMin)
  const hasDeepContent = deepDeltaMin > 0
  const effectiveDeep = deep && hasDeepContent
  return (
    <div
      className={`flex flex-col gap-2.5 rounded-xl border p-4 ${
        recommended ? 'border-primary/50 bg-primary/5' : 'border-border bg-card'
      }`}
    >
      {recommended && <TagChip>Recommended for you</TagChip>}
      <h3 className="type-block-title">{title}</h3>
      <p className="type-small leading-snug text-muted-foreground">
        {effectiveDeep ? deepScope : scope}
      </p>
      <p className="type-small text-muted-foreground">
        <span className="font-semibold text-foreground/80">Audience: </span>
        {audience}
      </p>
      {extra}
      {hasDeepContent ? (
        <label className="flex items-center gap-2 type-small text-foreground">
          <input
            type="checkbox"
            checked={deep}
            onChange={(e) => setDeep(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-border"
          />
          Include deep-dive content (+{deepDeltaMin} min)
        </label>
      ) : (
        <p className="type-small italic text-muted-foreground">
          No deep-dive content available for this yet
        </p>
      )}
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="font-mono type-code text-muted-foreground">
          {fmtMin(effectiveDeep && deepMin !== undefined ? deepMin : standardMin)}{' '}
          <span className="italic">(approximate)</span>
        </span>
        <RoleButton
          ref={firstFocusRef}
          type="button"
          emphasis="primary"
          dense
          className="gap-1.5"
          onClick={() => onPlay(effectiveDeep)}
        >
          <Play size={13} aria-hidden="true" />
          {playLabel?.(effectiveDeep) ?? 'Play'}
        </RoleButton>
      </div>
    </div>
  )
}

export function SimPlayChoiceModal({
  onClose,
  onStart,
  defaultCard,
  defaultPhase,
  sectorLabel,
  inputSource = 'current',
  onInteractive,
}: SimPlayChoiceModalProps) {
  const bookmark = useSimulationStore((s) => readOverviewBookmark(s.overviewBookmark))
  const reduce = useReducedMotion()
  const primaryRef = useRef<HTMLButtonElement>(null)
  const trapRef = useFocusTrap(true)
  const [phase, setPhase] = useState<PhaseId>(defaultPhase)
  const [copiedMenuLink, setCopiedMenuLink] = useState(false)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    },
    []
  )
  const copyPlayMenuLink = () => {
    const url = buildSimPlayModalUrl()
    const write = navigator.clipboard?.writeText(url)
    if (!write) {
      toast.error('Could not copy the link')
      return
    }
    write
      .then(() => {
        setCopiedMenuLink(true)
        toast.success('Link copied')
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
        copyTimerRef.current = setTimeout(() => setCopiedMenuLink(false), 2000)
      })
      .catch(() => toast.error('Could not copy the link'))
  }
  // WP2.4: every phase with a real tree is playable here, including the spanning
  // Foundations band — previously excluded (LIFECYCLE_PHASES omits it on purpose
  // for the maturity climb, but "Play This Phase" has no such reason to). The
  // phase-run machinery (phaseFocusFor, SimPhaseRunComplete) already supports
  // Foundations fully; only this picker was excluding it.
  const playablePhases = useMemo(() => PHASE_ORDER.filter((p) => Boolean(SIM_TREES[p])), [])

  useEffect(() => {
    primaryRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Computed once per open — trees are static in-memory data, this mirrors what
  // start() already does on every real run.
  const durations = useMemo(
    () => ({
      walkthroughVisits: autoRunWalkthroughQueue(false).length,
      walkthroughStandard: estimatedMinutes(autoRunWalkthroughQueue(false).map((i) => i.step)),
      walkthroughDeep: estimatedMinutes(autoRunWalkthroughQueue(true).map((i) => i.step)),
      climbStandard: estimatedMinutes(autoRunQueue().map((i) => i.step)),
      climbDeep: estimatedMinutes(autoRunDeepQueue().map((i) => i.step)),
      // W7.1/W7.3 — measured from the same estimator as every other mode, not
      // an advertised figure. The queue is bounded BY this number.
      intro: estimatedMinutes(autoRunIntroQueue().map((i) => i.step)),
    }),
    []
  )
  const phaseStandardMin = useMemo(() => estimatedMinutes(stepsForPhase(phase, false)), [phase])
  const phaseDeepMin = useMemo(() => estimatedMinutes(stepsForPhase(phase, true)), [phase])

  return (
    <AnimatePresence>
      <motion.div
        // The layer scrolls and the card centres with auto margins, so a window shorter
        // than the card starts at its top instead of cutting it off.
        className="fixed inset-0 z-[70] flex overflow-y-auto bg-foreground/40 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          ref={trapRef}
          role="dialog"
          aria-modal="true"
          aria-label="Choose how to play the simulation"
          onClick={(e) => e.stopPropagation()}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
          // 2026-08-02: widened from max-w-2xl (672px) — the 3 path cards were
          // cramping their body copy to 3-4 words a line at that width.
          className="glass-panel relative m-auto max-h-[92vh] w-full max-w-[46rem] overflow-y-auto rounded-2xl border-2 border-primary/30 p-5 shadow-xl"
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <div className="type-eyebrow font-mono font-bold text-primary">Choose how to play</div>
            <RoleButton
              type="button"
              emphasis="secondary"
              dense
              className="gap-1.5"
              aria-label="Copy link to play menu"
              onClick={copyPlayMenuLink}
            >
              {copiedMenuLink ? (
                <Check size={13} aria-hidden="true" />
              ) : (
                <Link2 size={13} aria-hidden="true" />
              )}
              {copiedMenuLink ? 'Copied' : 'Copy link'}
            </RoleButton>
          </div>
          <h2 className="type-section-title mb-1">
            Choose how to explore the transformation journey
          </h2>
          {sectorLabel && (
            <p className="mb-4 type-small text-muted-foreground">
              {inputSource === 'assessment'
                ? 'Using your assessment inputs'
                : inputSource === 'sample'
                  ? 'Using a fictional sample organization'
                  : 'Current Simulation configuration'}{' '}
              · <span className="font-semibold">{sectorLabel}</span>
            </p>
          )}

          {/* W7.1 — the shortest way in. The previous minimum was the ~45-minute
              overview, which is a lot to ask before a learner knows whether any
              of this concerns them. It is a short tour of selected learning and
              reference resources from the Executive Mandate and Discovery
              phases (the queue holds only learn and reference steps). It has no
              asset decision or consequence of its own, so the card sends
              learners who want to decide to the interactive board. */}
          <div className="mb-3">
            <PlayCard
              title="Start here — short introduction"
              scope="Explore the quantum threat and early planning through selected learning resources from Executive Mandate and Discovery. For making decisions yourself, choose the interactive board below."
              audience="New learners; no prior background needed."
              standardMin={durations.intro}
              recommended={defaultCard === 'intro'}
              firstFocusRef={defaultCard === 'intro' ? primaryRef : undefined}
              onPlay={() => onStart('intro')}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <PlayCard
              title="Executive Overview"
              initialDeep={bookmark?.mode === 'walkthrough-deep'}
              playLabel={(deep) =>
                overviewResumeIndex(
                  bookmark,
                  autoRunWalkthroughQueue(deep),
                  deep ? 'walkthrough-deep' : 'walkthrough'
                ) !== undefined
                  ? '▶ Resume chapter'
                  : 'Play'
              }
              extra={
                bookmark && (
                  <div className="text-xs text-muted-foreground">
                    <p>
                      {overviewResumeIndex(
                        bookmark,
                        autoRunWalkthroughQueue(bookmark.mode === 'walkthrough-deep'),
                        bookmark.mode
                      ) !== undefined
                        ? 'Saved overview: Resume restarts the current chapter.'
                        : 'The overview route has changed. Start again to follow the updated chapters.'}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        useSimulationStore.getState().setOverviewBookmark(null)
                        onStart(bookmark.mode)
                      }}
                    >
                      Restart overview from beginning
                    </Button>
                  </div>
                )
              }
              scope={`${durations.walkthroughVisits} guided resource visits across the lifecycle, including Foundations — business decisions, governance, risk and sample documents. Calendar frozen.`}
              deepScope="The executive overview plus additional reading and optional practice. Some extras contain technical detail."
              audience="Board / exec / non-technical stakeholders"
              standardMin={durations.walkthroughStandard}
              deepMin={durations.walkthroughDeep}
              recommended={defaultCard === 'walkthrough'}
              firstFocusRef={defaultCard === 'walkthrough' ? primaryRef : undefined}
              onPlay={(deep) => onStart(deep ? 'walkthrough-deep' : 'walkthrough')}
            />
            <PlayCard
              title="Full Migration Journey"
              scope="Every required step across the sample programme — repeated maturity passes, worked-example documents and scenario gates."
              deepScope="Full Migration Journey, plus every optional practice/reading extra along the way."
              audience="Practitioners, technical evaluators, trainers"
              standardMin={durations.climbStandard}
              deepMin={durations.climbDeep}
              recommended={defaultCard === 'climb'}
              firstFocusRef={defaultCard === 'climb' ? primaryRef : undefined}
              onPlay={(deep) => onStart(deep ? 'climb-deep' : 'climb')}
            />
            <PlayCard
              title="Play This Phase"
              scope="One phase's required steps, narrated and auto-advanced — pick it below."
              deepScope="That same phase's required steps, plus its optional extras, narrated and auto-advanced."
              audience="Someone practicing a specific Learn lesson, or previewing one phase"
              standardMin={phaseStandardMin}
              deepMin={phaseDeepMin}
              recommended={defaultCard === 'phase'}
              firstFocusRef={defaultCard === 'phase' ? primaryRef : undefined}
              onPlay={(deep) => onStart(deep ? 'phase-deep' : 'phase', phase)}
              extra={
                <FilterDropdown
                  items={playablePhases.map((p) => ({ id: p, label: phaseName(p) }))}
                  selectedId={phase}
                  onSelect={(id) => setPhase(id as PhaseId)}
                  size="sm"
                  noContainer
                  opaque
                />
              }
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="min-w-0">
              <h3 className="type-block-title flex items-center gap-1.5">
                <Gamepad2 size={14} aria-hidden="true" className="text-primary" />
                Play it yourself — interactive
              </h3>
              <p className="type-small leading-snug text-muted-foreground">
                No narration: you make every call on the board — pick moves, spend quarters, clear
                gates, and live with the traps you hit. The narrated options above show the journey;
                this one is the game.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => (onInteractive ? onInteractive() : onClose())}
            >
              Use the board
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="mt-4 w-full text-muted-foreground"
          >
            Cancel
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

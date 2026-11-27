// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { CheckCircle2, Circle, ChevronDown, Lock, Trophy, CheckSquare } from 'lucide-react'
import { PageTabBar, RoleButton } from '@/components/grammar'
import { StoryRow } from '@/components/storybook'
import {
  PERSONAS,
  capstoneTitle,
  essentialsQuizCategories,
  type PersonaId,
} from '@/data/learningPersonas'
import { useModuleStore } from '@/store/useModuleStore'
import { useLearnStore } from '@/store/useLearnStore'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { usePersonaPathItems } from '@/components/PKILearning/usePersonaPathItems'
import {
  computePathProgress,
  isCheckpointPassed,
  formatHours,
  pathSkipsPqcBasics,
} from '@/components/PKILearning/redesign/learnRedesign.helpers'
import { MobileProgress } from '../primitives/Progress'
import { cn } from '@/lib/utils'

/** One module of the path: a shared row that opens the module (done mark, title, optional extra). */
function PathModuleRow({
  title,
  done,
  index,
  duration,
  onOpen,
}: {
  title: string
  done: boolean
  index?: number
  duration?: string
  onOpen: () => void
}) {
  return (
    <StoryRow
      as="button"
      type="button"
      padding="none"
      onClick={onOpen}
      className="flex h-auto min-h-[44px] w-full items-center gap-2.5 px-3 py-2 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
    >
      {done ? (
        <CheckCircle2 size={16} className="shrink-0 text-success-legible" aria-hidden="true" />
      ) : (
        <Circle size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      {index !== undefined && (
        <span className="type-small w-4 shrink-0 tabular-nums text-muted-foreground">{index}</span>
      )}
      <span className="type-body min-w-0 flex-1 whitespace-normal break-words text-left font-semibold">
        {title}
      </span>
      {duration && <span className="type-small shrink-0 text-muted-foreground">{duration}</span>}
    </StoryRow>
  )
}

export interface MobileMyPathViewProps {
  persona: PersonaId
}

/**
 * "My Path" body (handoff screen 2, Journey view — the plan's own §Phase 5
 * revised scope after 2026-08-23's pre-work: mirrors desktop's real
 * MyPathView 1:1 rather than the handoff's stale 5-track framing). Reads the
 * exact same real primitives desktop's MyPathView/PersonaPathView do —
 * usePersonaPathItems, computePathProgress, isCheckpointPassed,
 * useModuleStore's per-module status, useLearnStore's phaseExpansion — so a
 * checkpoint can never read "passed" here while desktop still shows it
 * locked, or vice versa.
 *
 * Essentials tier matches desktop exactly (confirmed decision, 2026-08-23):
 * a flat, non-phased list of persona.essentials modules — no checkpoints.
 * Only Full track is phased. The target mockup's screenshot shows a
 * checkpoint row under an "Essentials" label, but desktop's real Essentials
 * tier has no phases or checkpoints at all; matching desktop was the
 * confirmed call over matching that one screenshot.
 *
 * Checkpoint locking is new, mobile-only behavior (confirmed decision,
 * 2026-08-23) — desktop's own checkpoint button is never disabled. Derived
 * from real data: a phase's checkpoint stays locked until every one of that
 * phase's modules is read (statusById[id] === 'completed'), the same
 * module-read signal isCheckpointPassed's own fallback branch already uses.
 */
export function MobileMyPathView({ persona }: MobileMyPathViewProps) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const modules = useModuleStore((s) => s.modules)
  const phaseExpansion = useLearnStore((s) => s.phaseExpansion)
  const setPhaseExpanded = useLearnStore((s) => s.setPhaseExpanded)
  const summary = usePersonaPathItems(persona)
  const personaData = PERSONAS[persona]

  const tier: 'essentials' | 'full' = searchParams.get('tier') === 'full' ? 'full' : 'essentials'
  const setTier = (next: 'essentials' | 'full') => {
    const params = new URLSearchParams(searchParams)
    if (next === 'full') params.set('tier', 'full')
    else params.delete('tier')
    setSearchParams(params, { replace: true })
  }

  const statusById = useMemo(() => {
    const map: Record<string, string | undefined> = {}
    for (const k of Object.keys(modules)) map[k] = modules[k]?.status
    return map
  }, [modules])

  const quizScores = modules['quiz']?.quizScores

  const progress = useMemo(
    () =>
      computePathProgress(summary?.phases ?? [], statusById, personaData.essentials, quizScores),
    [summary, statusById, personaData.essentials, quizScores]
  )

  // Same walk desktop's computeNextIncompleteModuleId does (PersonaPathView.tsx) —
  // inlined rather than importing that file, which is a full view component this
  // layer may not reach into for one helper.
  const nextIncompleteId = useMemo(() => {
    if (!summary) return null
    for (const item of summary.pathItems) {
      if (item.type !== 'module') continue
      if (statusById[item.moduleId] !== 'completed') return item.moduleId
    }
    return null
  }, [summary, statusById])

  if (!summary) return null

  const startCapstone = () => {
    const categories = essentialsQuizCategories(persona)
    navigate(categories.length ? `/learn/quiz?category=${categories.join(',')}` : '/learn/quiz')
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="type-eyebrow">My path · {personaData.label}</p>
        <p className="type-small mt-0.5 text-muted-foreground">
          {summary.moduleCount} modules · {formatHours(summary.estimatedMinutes)}
        </p>
      </div>

      {/* Essentials <-> Full track */}
      <PageTabBar
        label="Path depth"
        tabs={(['essentials', 'full'] as const).map((t) => ({
          slug: t,
          label: `${t === 'essentials' ? 'Essentials' : 'Full track'} ${formatHours(
            t === 'essentials' ? personaData.essentialsMinutes : personaData.estimatedMinutes
          )}`,
        }))}
        value={tier}
        onChange={(slug) => setTier(slug as 'essentials' | 'full')}
      />

      {/* A path that starts at the certificate, not at PQC 101: same optional pointer as desktop. */}
      {pathSkipsPqcBasics(persona) && (
        <p data-testid="new-to-pqc-note" className="type-small text-muted-foreground">
          If ML-KEM and ML-DSA are new to you,{' '}
          <Link
            to="/learn/pqc-101"
            className="font-medium text-primary underline underline-offset-2"
          >
            PQC 101
          </Link>{' '}
          and the{' '}
          <Link to="/algorithms" className="font-medium text-primary underline underline-offset-2">
            Algorithms page
          </Link>{' '}
          are optional background.
        </p>
      )}

      {tier === 'essentials' ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="type-block-title">
              Essentials — the core {progress.essentialsTotal} modules
            </span>
            <span className="type-small text-muted-foreground">
              {formatHours(personaData.essentialsMinutes)}
            </span>
          </div>
          <p className="type-small text-muted-foreground">Unlocks the capstone</p>
          <ol className="mt-1 flex flex-col gap-1.5">
            {personaData.essentials.map((id, i) => (
              <li key={id}>
                <PathModuleRow
                  title={MODULE_CATALOG[id]?.title ?? id}
                  done={statusById[id] === 'completed'}
                  index={i + 1}
                  onOpen={() => navigate(`/learn/${id}`)}
                />
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {summary.phases.map((phase) => {
            const completedCount = phase.moduleIds.filter(
              (id) => statusById[id] === 'completed'
            ).length
            const totalCount = phase.moduleIds.length
            const phaseKey = `${persona}:${phase.id}`
            const containsNext =
              nextIncompleteId !== null && phase.moduleIds.includes(nextIncompleteId)
            const expanded = phaseExpansion[phaseKey] ?? containsNext
            const phaseStatusMap: Record<string, string | undefined> = {}
            for (const id of phase.moduleIds) phaseStatusMap[id] = statusById[id]
            const isPassed = isCheckpointPassed(phase, phaseStatusMap, quizScores)
            const allModulesRead = totalCount > 0 && completedCount === totalCount
            const isLocked = !isPassed && !allModulesRead
            return (
              <div key={phaseKey} className="rounded-xl border border-border bg-card">
                {/* eslint-disable-next-line no-restricted-syntax -- the whole phase row is the control, as in the Expander */}
                <button
                  type="button"
                  onClick={() => setPhaseExpanded(phaseKey, !expanded)}
                  aria-expanded={expanded}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ChevronDown
                      size={15}
                      className={cn(
                        'shrink-0 text-muted-foreground transition-transform',
                        expanded && 'rotate-180'
                      )}
                      aria-hidden="true"
                    />
                    <span className="type-body truncate font-semibold">{phase.title}</span>
                  </span>
                  <span className="type-small shrink-0 tabular-nums text-muted-foreground">
                    {completedCount} of {totalCount} complete
                  </span>
                </button>
                {expanded && (
                  <div className="flex flex-col gap-1.5 px-3.5 pb-3.5">
                    {phase.moduleIds.map((id) => (
                      <PathModuleRow
                        key={id}
                        title={MODULE_CATALOG[id]?.title ?? id}
                        done={statusById[id] === 'completed'}
                        duration={MODULE_CATALOG[id]?.duration}
                        onOpen={() => navigate(`/learn/${id}`)}
                      />
                    ))}
                    {phase.categories.length > 0 && (
                      <div
                        className={cn(
                          'mt-1 flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2.5',
                          isPassed
                            ? 'border-success/30 bg-success/5'
                            : isLocked
                              ? 'border-border bg-muted/30'
                              : 'border-accent/30 bg-accent/5'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {isLocked ? (
                            <Lock
                              size={14}
                              className="shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                          ) : (
                            <CheckSquare
                              size={14}
                              className={cn(
                                'shrink-0',
                                isPassed ? 'text-success-legible' : 'text-accent'
                              )}
                              aria-hidden="true"
                            />
                          )}
                          <span className="type-body min-w-0 font-semibold">
                            Checkpoint quiz — {phase.title}
                          </span>
                        </span>
                        <RoleButton
                          emphasis={isPassed ? 'secondary' : 'primary'}
                          disabled={isLocked}
                          onClick={() =>
                            navigate(`/learn/quiz?category=${phase.categories.join(',')}`, {
                              state: { checkpointLabel: `Checkpoint quiz — ${phase.title}` },
                            })
                          }
                          className="shrink-0"
                        >
                          {isPassed ? 'Review quiz' : isLocked ? 'Locked' : 'Take quiz'}
                        </RoleButton>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Capstone — unlocked by the Essentials, same real gate desktop uses */}
      <div
        className={cn(
          'flex items-center justify-between gap-3 rounded-xl border p-3.5',
          progress.capstoneUnlocked ? 'border-accent/40' : 'border-border'
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {progress.capstoneUnlocked ? (
            <Trophy size={18} className="shrink-0 text-accent" aria-hidden="true" />
          ) : (
            <Lock size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="type-body font-semibold">
              {capstoneTitle(personaData.label, progress.capstoneUnlocked)}
            </p>
            <p className="type-small text-muted-foreground">
              {progress.capstoneUnlocked
                ? "You've unlocked it — give it a go."
                : `Finish the ${progress.essentialsTotal} Essentials to unlock (${progress.essentialsDone} done).`}
            </p>
          </div>
        </div>
        <RoleButton
          emphasis={progress.capstoneUnlocked ? 'primary' : 'secondary'}
          disabled={!progress.capstoneUnlocked}
          onClick={startCapstone}
          className="shrink-0"
        >
          {progress.capstoneUnlocked ? 'Take it' : 'Locked'}
        </RoleButton>
      </div>

      <MobileProgress
        value={progress.pct}
        label={`Full path progress — ${progress.doneModules} of ${progress.totalModules} modules`}
      />
    </div>
  )
}

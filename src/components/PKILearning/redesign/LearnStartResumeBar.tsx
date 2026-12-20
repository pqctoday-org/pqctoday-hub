// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { useModuleStore } from '@/store/useModuleStore'
import { MODULE_CATALOG, MODULE_STEP_COUNTS } from '../moduleData'
import { TOTAL_MODULE_COUNT } from './learnRedesign.helpers'

/** Static optical interference wave representing real completion progress (0..1). */
function ProgressWave({ done, total }: { done: number; total: number }) {
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0
  const pct = Math.round(ratio * 100)
  // Smooth static sine-wave path across 120x16 viewBox
  const wavePath = 'M 0 8 Q 10 2, 20 8 T 40 8 T 60 8 T 80 8 T 100 8 T 120 8'
  const clipWidth = Math.round(ratio * 120)

  return (
    <div className="flex items-center gap-2.5">
      <div
        role="progressbar"
        aria-label="Learning progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="relative h-4 w-[120px] shrink-0"
      >
        <svg viewBox="0 0 120 16" className="h-full w-full overflow-visible" aria-hidden="true">
          <path
            d={wavePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-border"
          />
          {clipWidth > 0 && (
            <g style={{ clipPath: `inset(0 ${120 - clipWidth}px 0 0)` }}>
              <path
                d={wavePath}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
              />
            </g>
          )}
        </svg>
      </div>
      <span className="font-mono type-small text-muted-foreground">
        <strong className="font-semibold text-foreground">{done}</strong>/{total} ({pct}%)
      </span>
    </div>
  )
}

export function LearnStartResumeBar({
  personaId,
  hidden = false,
}: {
  personaId: PersonaId | null
  hidden?: boolean
}) {
  const navigate = useNavigate()
  const modules = useModuleStore((s) => s.modules)

  const state = useMemo(() => {
    const entries = Object.entries(modules).filter(([id]) => Boolean(MODULE_CATALOG[id]))
    const completedCount = entries.filter(([, m]) => m?.status === 'completed').length

    // Find most recently active in-progress module (real saved activity only — never invented).
    const inProgress = entries
      .filter(([, m]) => m?.status === 'in-progress')
      .sort((a, b) => (b[1]?.lastVisited ?? 0) - (a[1]?.lastVisited ?? 0))

    if (inProgress.length > 0) {
      const [id, mod] = inProgress[0]
      const meta = MODULE_CATALOG[id]
      const totalSteps = MODULE_STEP_COUNTS[id] ?? 0
      const doneSteps = mod?.completedSteps?.length ?? 0
      const nextStepIdx =
        totalSteps > 0 && doneSteps > 0 && doneSteps < totalSteps ? doneSteps : null
      const href =
        nextStepIdx !== null ? `/learn/${id}?tab=workshop&step=${nextStepIdx}` : `/learn/${id}`
      return {
        kind: 'resume' as const,
        id,
        title: meta?.title ?? id,
        href,
        detail:
          doneSteps > 0 && totalSteps > 0
            ? `${doneSteps} of ${totalSteps} workshop steps completed`
            : 'In progress on this device',
        completedCount,
      }
    }

    // Starter recommendation: next uncompleted essential for the active role, else PQC 101.
    const essentials = personaId ? (PERSONAS[personaId]?.essentials ?? []) : []
    const nextEssential = essentials.find(
      (id) => MODULE_CATALOG[id] && modules[id]?.status !== 'completed'
    )
    const startId =
      nextEssential ?? (modules['pqc-101']?.status !== 'completed' ? 'pqc-101' : 'quantum-threats')
    const meta = MODULE_CATALOG[startId]
    return {
      kind: 'start' as const,
      id: startId,
      title: meta?.title ?? 'PQC 101: Introduction',
      href: `/learn/${startId}`,
      detail:
        completedCount > 0
          ? 'Recommended next lesson on your track'
          : personaId
            ? `Recommended starting point for ${PERSONAS[personaId]?.label ?? 'your role'}`
            : 'Recommended starting point for newcomers',
      completedCount,
    }
  }, [modules, personaId])

  if (hidden) return null

  return (
    <div
      data-testid="learn-start-resume-bar"
      className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-2.5"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="type-eyebrow text-primary-legible">
          {state.kind === 'resume' ? 'Saved activity' : 'Recommended start'}
        </span>
        <span className="type-body font-semibold text-foreground">{state.title}</span>
        <span className="type-small text-muted-foreground">· {state.detail}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ProgressWave done={state.completedCount} total={TOTAL_MODULE_COUNT} />
        <RoleButton emphasis="primary" dense onClick={() => navigate(state.href)}>
          {state.kind === 'resume' ? 'Resume lesson →' : 'Start lesson →'}
        </RoleButton>
      </div>
    </div>
  )
}

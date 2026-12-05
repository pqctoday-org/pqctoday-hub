// SPDX-License-Identifier: AGPL-3.0-only
import { useNavigate } from 'react-router'
import { Check, Circle, FlaskConical } from 'lucide-react'
import clsx from 'clsx'
import { Expander } from '@/components/grammar'
import { MODULE_CATALOG } from './moduleData'
import { ModuleCard } from './ModuleCard'
import { Button } from '../ui/button'
import { getPlaygroundToolForModule } from './moduleEnrichment'
import { logEvent, personaLabel } from '@/utils/analytics'
import type { PersonaId } from '@/data/learningPersonas'

interface PersonaPathPhaseProps {
  /** Phase title (checkpoint label, or "Wrap-up: Take the quiz" for the terminal phase). */
  title: string
  /** Module IDs contained in this phase. */
  moduleIds: string[]
  /** Whether the phase opens expanded on first render. */
  defaultExpanded: boolean
  /** Modules completed in this phase. */
  completedCount: number
  /** Total modules in this phase. */
  totalCount: number
  /** Click handler for module cards. */
  onSelectModule: (moduleId: string) => void
  /** Persona-relevant signal (for ModuleCard dim/highlight). */
  isModuleRelevant: (moduleId: string) => boolean
  /** Persona-relevant signal (for ModuleCard dim/highlight). */
  isModuleAboveLevel: (moduleId: string) => boolean
  /** Set of module IDs that should display a "Common Ground" overlay badge.
   *  Passed by PersonaPathView only when persona is executive/curious. */
  commonGroundModuleIds?: Set<string>
  /** Active persona — drives P2-1 "Try in playground" affordance for ops. */
  personaId?: PersonaId
  /** Callback when the user toggles the phase (writes to useLearnStore). */
  onToggle?: (expanded: boolean) => void
  /** Persisted expansion state. If undefined, defaultExpanded controls the initial state. */
  expandedOverride?: boolean
}

export const PersonaPathPhase = ({
  title,
  moduleIds,
  defaultExpanded,
  completedCount,
  totalCount,
  onSelectModule,
  isModuleRelevant,
  isModuleAboveLevel,
  commonGroundModuleIds,
  personaId,
  onToggle,
  expandedOverride,
}: PersonaPathPhaseProps) => {
  const navigate = useNavigate()
  const isComplete = totalCount > 0 && completedCount === totalCount

  const handleToggle = (next: boolean) => {
    if (onToggle) onToggle(next)
    logEvent('Learning', 'Path Phase Toggle', `${personaLabel(title)} · ${next ? 'open' : 'close'}`)
  }

  return (
    <Expander
      defaultOpen={defaultExpanded}
      open={expandedOverride}
      onOpenChange={handleToggle}
      className="glass-panel border-border/60 rounded-xl overflow-hidden px-4 py-1 border-b-0"
      title={
        <div className="flex items-center gap-3 w-full">
          <span
            className={clsx(
              'shrink-0 rounded-full p-1',
              isComplete
                ? 'bg-status-success/15 text-status-success'
                : 'bg-muted text-muted-foreground'
            )}
          >
            <span className="sr-only">
              {isComplete ? 'Phase complete: ' : 'Phase in progress: '}
            </span>
            {isComplete ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Circle size={14} aria-hidden="true" />
            )}
          </span>
          <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground line-clamp-1" title={title}>
              {title}
            </span>
          </div>
          <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
            {completedCount} / {totalCount}
          </span>
        </div>
      }
    >
      <div className="pb-1 pt-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        {moduleIds.map((id) => {
          const mod = MODULE_CATALOG[id]
          if (!mod) return null
          const isCommonGround = commonGroundModuleIds?.has(id) ?? false
          // P2-1: surface a "Try in playground" affordance for ops persona when the
          // module has a curated Playground tool counterpart.
          const playgroundTool = personaId === 'ops' ? getPlaygroundToolForModule(id) : undefined
          return (
            <div key={id} className="relative">
              {isCommonGround && (
                <span
                  className="absolute top-2 right-2 z-10 text-[9px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 pointer-events-none"
                  aria-label="Common Ground module"
                >
                  Common Ground
                </span>
              )}
              <ModuleCard
                module={mod}
                onSelectModule={onSelectModule}
                isRelevant={isModuleRelevant(id)}
                isAboveLevel={isModuleAboveLevel(id)}
              />
              {playgroundTool && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    logEvent('Learning', 'Path Playground Link Click', `${id} → ${playgroundTool}`)
                    navigate(`/playground/${playgroundTool}`)
                  }}
                  className="absolute bottom-2 right-2 z-10 text-[10px] gap-1 h-7 px-2"
                >
                  <FlaskConical size={11} aria-hidden="true" />
                  Try in playground
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </Expander>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import { useNavigate } from 'react-router'
import { GraduationCap, ExternalLink, Bookmark } from 'lucide-react'
import { Expander, RoleButton } from '@/components/grammar'
import type { ModuleProgressInfo } from './hooks/useBusinessMetrics'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'

interface CompactLearningBarProps {
  modules: ModuleProgressInfo[]
  /** Renders behind a <details> toggle, collapsed by default, so a first-time
   *  visitor at advanced density reaches the zone panels above faster. The
   *  header (icon, title, module count) stays visible in the <summary> either
   *  way — only the progress bar / CTA / bookmarks collapse. */
  defaultCollapsed?: boolean
  /** Name of the path the modules belong to. Defaults to the Executive path. */
  pathTitle?: string
  /** Where the CTA goes once every module is complete. Defaults to the Executive path. */
  fallbackTo?: string
}

export function CompactLearningBar({
  modules,
  defaultCollapsed = false,
  pathTitle,
  fallbackTo = '/learn/exec-quantum-impact',
}: CompactLearningBarProps) {
  const navigate = useNavigate()
  const myLearnModules = useBookmarkStore((s) => s.myLearnModules)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  // The modules below are the Executive path. A reader in another role sees it named as optional
  // context, so it is not taken for their own path; with no role picked it stays the default.
  const title =
    pathTitle ??
    (selectedPersona !== null && selectedPersona !== 'executive'
      ? 'Executive Learning Path (optional context for your role)'
      : 'Executive Learning Path')
  const completedCount = modules.filter((m) => m.status === 'completed').length
  const totalCount = modules.length
  const allNotStarted = modules.every((m) => m.status === 'not-started')
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const nextModule = modules.find((m) => m.status !== 'completed')

  const header = (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <GraduationCap size={20} className="text-primary shrink-0" />
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <span className="text-xs text-muted-foreground">
        {completedCount}/{totalCount} modules
      </span>
    </div>
  )

  const bookmarksRow = myLearnModules.length > 0 && (
    <div className="space-y-1.5 pb-3 border-b border-border">
      <div className="flex items-center gap-2">
        <Bookmark size={14} className="text-muted-foreground" />
        <span className="type-eyebrow font-semibold text-muted-foreground">
          Quick resume · {myLearnModules.length} bookmarked
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {myLearnModules.slice(0, 6).map((id) => {
          // eslint-disable-next-line security/detect-object-injection
          const mod = MODULE_CATALOG[id]
          if (!mod) return null
          return (
            <RoleButton
              key={id}
              emphasis="secondary"
              dense
              onClick={() => navigate(`/learn/${id}`)}
            >
              {mod.title}
            </RoleButton>
          )
        })}
        {myLearnModules.length > 6 && (
          <span className="type-small text-muted-foreground self-center">
            +{myLearnModules.length - 6} more
          </span>
        )}
      </div>
    </div>
  )

  const ctaButton = (
    <RoleButton
      emphasis={allNotStarted ? 'primary' : 'secondary'}
      dense
      className="shrink-0"
      onClick={() => navigate(nextModule ? `/learn/${nextModule.id}` : fallbackTo)}
    >
      {allNotStarted ? 'Start Learning' : completedCount === totalCount ? 'Review' : 'Continue'}
      <ExternalLink size={12} aria-hidden="true" />
    </RoleButton>
  )

  if (defaultCollapsed) {
    // Collapsed by default (advanced density) — header stays visible in the
    // Expander title so the section is legible even closed; only the bookmarks
    // row, progress bar, and CTA are behind the toggle (no duplicated text).
    return (
      <Expander title={header} className="rounded-2xl border border-border bg-card px-4 py-1">
        <div className="pb-1 space-y-3">
          {bookmarksRow}
          <div className="flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            {ctaButton}
          </div>
        </div>
      </Expander>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      {bookmarksRow}
      <div className="flex items-center gap-4">
        <GraduationCap size={20} className="text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-semibold text-foreground">{title}</span>
            <span className="text-xs text-muted-foreground">
              {completedCount}/{totalCount} modules
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        {ctaButton}
      </div>
    </div>
  )
}

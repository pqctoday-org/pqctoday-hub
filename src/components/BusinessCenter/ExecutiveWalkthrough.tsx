// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ExecutiveWalkthrough — "Board pack in 3 steps," shown once to first-time
 * executive visitors on /business, per design_handoff_2026_pages/
 * IMPLEMENTATION-PLAN-COMMAND-CENTER-2026-08-01.md §3.1 (user decision:
 * simple 3 steps, first-time use only). The six-zone strategic-plan map
 * stays the only view for every other visit — this is an additional
 * first-look shortcut, not a replacement.
 */
import { X, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { useCommandCenterOnboardingStore } from '@/store/useCommandCenterOnboardingStore'

// Real registry ids, verified against businessToolsRegistry.tsx — the design
// mockup's prose named these "board-deck / ROI-model / policy-draft," which
// don't exist; see the plan's §3.1 correction.
const WALKTHROUGH_TOOL_IDS = ['board-pitch', 'roi-calculator', 'policy-generator']

export function ExecutiveWalkthrough({
  onJumpToZoneMap,
  hideHeading = false,
}: {
  onJumpToZoneMap: () => void
  hideHeading?: boolean
}) {
  const dismiss = useCommandCenterOnboardingStore((s) => s.dismissExecWalkthrough)
  const steps = WALKTHROUGH_TOOL_IDS.map((id) => BUSINESS_TOOLS.find((t) => t.id === id)).filter(
    (t): t is (typeof BUSINESS_TOOLS)[number] => Boolean(t)
  )

  if (steps.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-card p-5 md:p-6 relative">
      <RoleButton
        emphasis="quiet"
        dense
        onClick={dismiss}
        aria-label="Dismiss walkthrough"
        className="absolute right-3 top-3 size-touch md:h-8 md:w-8 p-0 justify-center"
      >
        <X size={14} aria-hidden="true" />
      </RoleButton>
      {!hideHeading && <h2 className="type-section-title mb-1">Board pack in 3 steps</h2>}
      <p className="text-sm text-muted-foreground mb-4 max-w-lg pr-8">
        The fastest path to a board-ready package — build these in order, or{' '}
        <RoleButton
          emphasis="quiet"
          dense
          onClick={onJumpToZoneMap}
          className="inline-flex h-auto p-0 align-baseline text-sm font-normal underline underline-offset-2"
        >
          jump straight to the full zone map
        </RoleButton>
        .
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {steps.map((tool, i) => {
          const Icon = tool.icon
          return (
            <Link
              key={tool.id}
              to={`/business/tools/${tool.id}`}
              onClick={dismiss}
              className="rounded-lg border border-border bg-card/50 p-4 hover:border-primary/40 transition-colors group flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 type-small font-bold text-primary">
                  {i + 1}
                </span>
                <Icon className="w-4 h-4 text-primary shrink-0" />
              </div>
              <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                {tool.name}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-2">{tool.description}</p>
              <span className="mt-auto flex items-center gap-1 text-xs font-medium text-primary">
                Start <ArrowRight size={12} />
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

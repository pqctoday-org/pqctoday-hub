// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'
import { Link } from 'react-router'
import { CheckCircle2, LayoutDashboard, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LearningFrame, RoleButton, roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import type { PhaseFocus } from './useSimAutoRunPlayer'

/**
 * SimPhaseRunComplete — the end screen for a single-phase "Play This Phase" run.
 * Scoped honestly to the one phase played: no whole-program claim (that's the
 * walkthrough's screen) and no maturity/date "win" (that's the climb's ceremony).
 * Copy is sourced straight from `phaseFocus` — the same framework-anchored text the
 * run's persistent banner and first-encounter modal already show.
 */
export function SimPhaseRunComplete({
  phaseFocus,
  onClose,
}: {
  phaseFocus: PhaseFocus | null
  onClose: () => void
}) {
  // 09-28 nav remediation (WP3.5): same modal contract as the rest of the sim —
  // dialog semantics, focus trapped and returned, Escape closes.
  const trapRef = useFocusTrap(true)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
      data-testid="phase-run-complete"
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sim-phase-run-complete-heading"
        className="relative w-full max-w-lg rounded-xl border border-primary/30 bg-card p-6 shadow-2xl"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
          aria-label="Close"
        >
          <X size={18} />
        </Button>
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <CheckCircle2 className="text-primary" size={24} aria-hidden="true" />
          </div>
          <div>
            <h2 id="sim-phase-run-complete-heading" className="type-section-title">
              {phaseFocus?.name ?? 'Phase'} tour complete
            </h2>
            <p className="text-xs text-muted-foreground">
              You’ve reached the end of this phase’s guided tour.
            </p>
          </div>
        </div>
        {phaseFocus?.summary && (
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{phaseFocus.summary}</p>
        )}
        {phaseFocus?.gate && (
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Phase exit criterion:</span>{' '}
            {phaseFocus.gate}
          </p>
        )}
        <LearningFrame
          className="mb-5"
          shows={`How ${phaseFocus?.name ?? 'this phase'} sequences its sample deliverables, technical checks, and exit gate in a reference programme.`}
          limits="Guided sample tour using fictional inputs — it does not measure your production systems or satisfy an audit gate."
          withYourTools="Use your own inventory, risk register, and testing tools to collect verifiable evidence for this phase's exit criterion."
        />
        <div className="flex flex-wrap gap-2">
          <Link
            to="/business"
            onClick={onClose}
            className={cn(roleButtonClass('primary', true), 'gap-1.5')}
          >
            <LayoutDashboard size={14} aria-hidden="true" />
            Open the Command Center
          </Link>
          <RoleButton type="button" emphasis="secondary" dense onClick={onClose}>
            Close
          </RoleButton>
        </div>
      </div>
    </div>
  )
}

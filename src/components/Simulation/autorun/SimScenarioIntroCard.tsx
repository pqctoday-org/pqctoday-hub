// SPDX-License-Identifier: AGPL-3.0-only AND CC-BY-4.0
/**
 * SimScenarioIntroCard — the one-time scenario-framing card shown at the very start
 * of the auto-run (before the first maturity pass). For the US scenario it frames
 * the US PQC executive order; other countries degrade to a generic national framing. All
 * years / standards are pulled LIVE from getScenario() — nothing is hardcoded here.
 */
import { useEffect, useRef } from 'react'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SimIntroFooter } from './SimIntroFooter'
import type { ScenarioIntro } from './useSimAutoRunPlayer'

export function SimScenarioIntroCard({
  scenario,
  onBegin,
  onDismiss,
  onStop,
}: {
  scenario: ScenarioIntro
  onBegin: () => void
  /** ✕ / Escape / backdrop — close without advancing (the run pauses). */
  onDismiss: () => void
  /** "Stop play" — end the auto-run. */
  onStop: () => void
}) {
  const beginRef = useRef<HTMLButtonElement>(null)
  const trapRef = useFocusTrap(true)

  useEffect(() => {
    beginRef.current?.focus()
    // 09-28 nav remediation (WP3/D4): Escape used to call onBegin — i.e. it
    // CONTINUED the narrated run. Escape now closes without advancing.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop overlay, keyboard close handled by Escape
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm"
      data-testid="sim-scenario-intro-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss()
      }}
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sim-scenario-intro-heading"
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="relative shrink-0 border-b border-border bg-highlight px-6 py-4 pr-12">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            aria-label="Close and pause"
            className="absolute right-2 top-2 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={16} aria-hidden="true" />
          </Button>
          <div className="type-eyebrow font-mono font-bold text-primary">
            The scenario · why this clock
          </div>
          <h2 id="sim-scenario-intro-heading" className="type-section-title mt-1">
            {scenario.title}
          </h2>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          <p className="type-body leading-relaxed text-muted-foreground">{scenario.summary}</p>
        </div>

        <SimIntroFooter
          beginLabel="Begin the run →"
          beginRef={beginRef}
          onBegin={onBegin}
          onStop={onStop}
        />
      </div>
    </div>
  )
}

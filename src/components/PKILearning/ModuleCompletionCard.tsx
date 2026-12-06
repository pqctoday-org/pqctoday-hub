// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ModuleCompletionCard (A4): the "you finished" moment, shown inline where the module ends.
 *
 * R-Restraint: no pop-up and no dimmed backdrop. A quiet CompletionLine says what completed, and
 * the card beneath shows what the learner earns (belt, awareness score, progress to the next belt),
 * journey progress and a "next module" action. It stays in the page flow, so reading and focus are
 * never taken over; the learner can dismiss it.
 *
 * Presentational and props-driven (the watcher feeds it live data) so it is easy to test.
 */
import { X, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CompletionLine } from '@/components/grammar'

export interface ModuleCompletionCardProps {
  /** 'path' renders a larger, more emphatic card for finishing a whole Journey. */
  variant?: 'module' | 'path'
  /** Module title, or the Journey/persona name for the path variant. */
  title: string
  /** The learner's current belt (name + colours from BELT_RANKS). */
  belt: { name: string; color: string; textColor: string }
  /** Current awareness score. */
  score: number
  /** The next belt up, if any. */
  nextBelt?: { name: string } | null
  /** Points still needed to reach nextBelt. */
  pointsToNextBelt: number
  /** Journey progress to show as "done / total modules", if known. */
  progress?: { done: number; total: number } | null
  /** Label for the next module CTA (omitted → CTA hidden). */
  nextLabel?: string | null
  /** Invoked when the learner takes the next-module CTA. */
  onNext?: () => void
  /** Close / dismiss the card. */
  onClose: () => void
}

export function ModuleCompletionCard({
  variant = 'module',
  title,
  belt,
  score,
  nextBelt,
  pointsToNextBelt,
  progress,
  nextLabel,
  onNext,
  onClose,
}: ModuleCompletionCardProps) {
  const isPath = variant === 'path'
  const label = isPath ? 'Journey complete' : 'Module complete'
  const pct =
    progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <section
      aria-label={label}
      data-testid="module-completion"
      className="relative mx-auto my-6 flex w-full max-w-xl flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:p-6"
    >
      <Button
        type="button"
        variant="ghost"
        onClick={onClose}
        aria-label="Dismiss"
        className="absolute right-2 top-2 h-auto p-1.5 text-muted-foreground hover:text-foreground"
      >
        <X size={16} aria-hidden="true" />
      </Button>

      <CompletionLine
        text={label}
        progress={progress ? `${progress.done} of ${progress.total}` : undefined}
      />
      <h2 className="type-section-title pr-8">{title}</h2>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
          style={{ background: belt.color, color: belt.textColor }}
        >
          {belt.name}
        </span>
        <span className="font-semibold text-foreground">{score} pts</span>
        {nextBelt && pointsToNextBelt > 0 && (
          <span className="type-small text-muted-foreground">
            {pointsToNextBelt} pts to {nextBelt.name}
          </span>
        )}
      </div>

      {progress && progress.total > 0 && (
        <div>
          <div className="mb-1 flex items-center justify-between type-small text-muted-foreground">
            <span>Journey progress</span>
            <span className="tabular-nums">
              {progress.done}/{progress.total}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {nextLabel && onNext ? (
        <Button
          type="button"
          variant="gradient"
          onClick={onNext}
          className="flex h-auto min-h-touch w-full min-w-0 items-center justify-center gap-1.5 whitespace-normal"
        >
          <span className="min-w-0 break-words">Next: {nextLabel}</span>
          <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
        </Button>
      ) : (
        <Button type="button" variant="outline" onClick={onClose} className="w-full">
          Keep going
        </Button>
      )}
    </section>
  )
}

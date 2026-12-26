// SPDX-License-Identifier: AGPL-3.0-only
import { FileText, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ExecutiveDocumentType } from '@/services/storage/types'
import { revealText } from './revealText'

/**
 * SimArtifactReveal — a brief "document ready · what it is" card shown during the
 * Executive Overview walkthrough when a board document is generated at a deep stage
 * (charter, budget/ROI, board deck, risk register, roadmap, KPI pack, verification).
 * The line is sourced from the matching business tool; renders nothing when idle.
 */
export function SimArtifactReveal({
  type,
  variant,
  onDismiss,
}: {
  type: ExecutiveDocumentType | null
  /** `inline`: part of the page (the phone's chapter panel). Without it, a card floating over
   *  the board, above the play bar. */
  variant?: 'inline'
  /** 09-28 nav remediation (WP3.4): the card had no way to close it — on a
   *  phone it covers up to 40vh of the board until the run moves on. */
  onDismiss?: () => void
}) {
  if (!type) return null
  const r = revealText(type)
  if (!r) return null
  const inline = variant === 'inline'
  return (
    <div
      className={
        inline
          ? 'rounded-lg border border-secondary/40 bg-card p-3'
          : 'pointer-events-auto fixed right-4 z-[55] max-w-xs rounded-lg border border-secondary/40 bg-card/95 p-3 shadow-lg backdrop-blur'
      }
      style={
        inline
          ? undefined
          : // 09-28 (WP3.7): above the desktop play bar, not under it.
            { bottom: 'max(6rem, calc(var(--sim-transport-h-md, 0px) + 0.75rem))' }
      }
      data-testid="artifact-reveal"
    >
      <div className="mb-1 flex items-center gap-1.5">
        <FileText size={13} className="shrink-0 text-secondary" aria-hidden="true" />
        <span className="type-eyebrow min-w-0 flex-1 font-bold text-secondary">
          Document ready · {r.title}
        </span>
        {onDismiss && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDismiss}
            aria-label="Dismiss document card"
            className="shrink-0 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={14} aria-hidden="true" />
          </Button>
        )}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{r.body}</p>
    </div>
  )
}

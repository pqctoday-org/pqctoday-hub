// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The "Generated <date>" stamp and the Draft chip over a document drafter's preview (handoff 7.3).
 * Both slots are built and stay empty: a slot with no approved wording draws nothing. The wording
 * arrives in `DRAFT_PREVIEW_TEXT` once it is written; nothing else changes.
 */
import { Chip } from '@/components/grammar'
import { formatDateStamp } from '@/lib/format'

export const DRAFT_PREVIEW_TEXT: {
  /** The stamp line for a date already written in the Hub's date form ("26 Nov 2026"). Null: no stamp. */
  generatedLine: ((date: string) => string) | null
  /** True once the Draft chip's wording is approved. */
  showDraftChip: boolean
} = { generatedLine: (date) => `Generated ${date}`, showDraftChip: false }

export function DraftPreviewStamp({
  at = new Date(),
  text = DRAFT_PREVIEW_TEXT,
}: {
  /** When the preview was made. */
  at?: Date
  /** The wording slots; the shared constant by default. */
  text?: typeof DRAFT_PREVIEW_TEXT
}) {
  if (!text.generatedLine && !text.showDraftChip) return null
  return (
    <div data-slot-part="draft-stamp" className="mb-3 flex flex-wrap items-center gap-2">
      {text.generatedLine && (
        <p className="type-small text-muted-foreground">
          {text.generatedLine(formatDateStamp(at))}
        </p>
      )}
      {text.showDraftChip && <Chip family="lifecycle" word="Draft" />}
    </div>
  )
}

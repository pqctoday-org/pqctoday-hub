// SPDX-License-Identifier: AGPL-3.0-only
import { isMissingDataLabel } from '@/components/ui/missingData'
import { NeedsDataCue } from '@/components/ui/NeedsDataCue'

/**
 * Renders a value's text; when it is one of the missing-data words (e.g. "Not measured"),
 * separates the italic label from the "Needs data" cue with a real space and flex gap so
 * neither visual layout nor copied/screen-reader text collapses into "Not measuredNeeds data".
 */
export function SpacedMissingAwareText({ text }: { text: string }) {
  if (!isMissingDataLabel(text)) return <>{text}</>
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5">
      <span className="italic text-muted-foreground">{text}</span>{' '}
      <NeedsDataCue />
    </span>
  )
}

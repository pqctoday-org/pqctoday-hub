// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A chart bar opened: its record in the one record viewer (it used to be its own pop-up). A bar
 * that groups several records lists them first in the viewer, in date order, so each is reachable.
 */
import { useState } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import toast from 'react-hot-toast'
import type { TimelinePhase, TimelineEvent } from '../../types/timeline'
import { eventLinkKey } from '../../data/timelineData'
import { RecordViewer } from '@/components/grammar'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { Button } from '@/components/ui/button'
import { periodLabel } from '@/utils/timelinePeriod'
import { TimelineEventViewer } from './TimelineEventViewer'

interface GanttDetailPopoverProps {
  isOpen: boolean
  onClose: () => void
  phase: TimelinePhase | null
  /**
   * The event a `?event=` deep link named. A phase row groups several events
   * and is titled after its first one; when the link targets a later event,
   * the viewer shows THAT event instead of the row's first. Defaults to the row's first event.
   */
  focusEvent?: TimelineEvent | null
  /**
   * Called when the reader picks another event of the row in the viewer's
   * event list. Without it the viewer switches on its own (local state).
   */
  onFocusEvent?: (event: TimelineEvent) => void
}

export const GanttDetailPopover = ({
  isOpen,
  onClose,
  phase,
  focusEvent,
  onFocusEvent,
}: GanttDetailPopoverProps) => {
  // Event picked in the viewer itself when no parent controls it, reset when
  // the row or the parent's focus changes.
  const [localPick, setLocalPick] = useState<{
    key: string
    phase: TimelinePhase
    focus: TimelineEvent | null | undefined
  } | null>(null)
  // Closing forgets a pick made in the viewer (render-time reset).
  if (!isOpen && localPick) setLocalPick(null)
  const ask = useAskAssistant()

  if (!isOpen || !phase) return null

  const localKey =
    !onFocusEvent && localPick && localPick.phase === phase && localPick.focus === focusEvent
      ? localPick.key
      : null
  const focusKey = localKey ?? (focusEvent ? eventLinkKey(focusEvent) : null)
  // Several records in one row: list them in date order so each is reachable.
  const rowEvents = [...phase.events].sort(
    (a, b) => a.startYear - b.startYear || a.endYear - b.endYear
  )
  const pickEvent = (event: TimelineEvent) => {
    if (onFocusEvent) onFocusEvent(event)
    else setLocalPick({ key: eventLinkKey(event), phase, focus: focusEvent })
  }
  const primaryEvent =
    (focusKey && phase.events.find((e) => eventLinkKey(e) === focusKey)) || phase.events[0]

  // A row with no source events (an aggregate phase) shows its own summary.
  if (!primaryEvent) {
    return createPortal(
      <RecordViewer
        record={{
          tag: `TL:${phase.title}`,
          typeLabel: 'Timeline phase',
          title: phase.title,
          // The row's own change status, as the earlier pop-up's status badge showed it.
          chips:
            phase.status === 'New' || phase.status === 'Updated'
              ? [{ family: 'freshness', word: phase.status }]
              : undefined,
          summary: phase.description,
          facts: [
            { key: 'phase', label: 'Phase', value: phase.phase },
            {
              key: 'period',
              label: 'Period',
              value: periodLabel(phase.startYear, phase.endYear, phase.openEnded),
            },
          ],
          related: [],
        }}
        onClose={onClose}
        onAskAssistant={() =>
          ask(
            `How did the "${phase.title}" ${phase.phase} phase (${periodLabel(phase.startYear, phase.endYear, phase.openEnded)}) advance PQC adoption?${phase.description ? ` Context: ${phase.description}` : ''}`
          )
        }
        onCopyLink={() => {
          navigator.clipboard
            ?.writeText(window.location.href)
            .then(() => toast.success('Link copied'))
            .catch(() => toast.error('Could not copy the link'))
        }}
        onOpenRelated={() => {}}
      />,
      document.body
    )
  }

  const rowList =
    rowEvents.length > 1 ? (
      <nav aria-label="Records in this row" data-testid="gantt-row-events">
        <p className="type-eyebrow mb-1">{rowEvents.length} records in this row</p>
        <ol className="flex flex-col gap-0.5">
          {rowEvents.map((ev) => {
            const current = primaryEvent === ev
            return (
              <li key={eventLinkKey(ev)}>
                <Button
                  type="button"
                  variant="ghost"
                  aria-current={current ? 'true' : undefined}
                  onClick={() => pickEvent(ev)}
                  className={clsx(
                    'h-auto w-full justify-start gap-2 px-2 py-1 text-left text-xs font-normal whitespace-normal',
                    current
                      ? 'bg-primary/10 text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span className="font-mono shrink-0 w-[4.5rem]">
                    {periodLabel(ev.startYear, ev.endYear, ev.openEnded)}
                  </span>
                  <span className="min-w-0">{ev.title}</span>
                </Button>
              </li>
            )
          })}
        </ol>
      </nav>
    ) : undefined

  return <TimelineEventViewer event={primaryEvent} onClose={onClose} leading={rowList} />
}

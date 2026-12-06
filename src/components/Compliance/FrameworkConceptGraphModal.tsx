// SPDX-License-Identifier: AGPL-3.0-only
import type { SyntheticEvent } from 'react'
import { ClosedSection } from '@/components/grammar'
import { useScrollToWhenOpen } from '@/hooks/useScrollToWhenOpen'
import { ItemShareButton, itemShareTitle } from '@/components/common/ItemShareButton'
import { FrameworkConceptGraph } from './FrameworkConceptGraph'

interface FrameworkConceptGraphModalProps {
  isOpen: boolean
  onClose: () => void
  /** Canonical concept_id of the framework, e.g. `guidance:cnsa-2`. */
  centerConceptId: string
  /** Human-readable title for the modal header. */
  title: string
  /** The framework the graph belongs to — Share links to its drawer
   *  (`/compliance?framework=<id>`); the graph itself has no URL. */
  frameworkId: string
}

/**
 * The graph sits inside a framework card (and inside the record viewer), and the card has its own
 * click handler that opens the framework detail. Stopping click and wheel at the section boundary
 * keeps a click on the graph canvas or a zoom control from also opening the detail panel behind it.
 * Pointer-down and key events are left alone: outside-click menus and page shortcuts listen for
 * those on the document.
 */
function keepInsideSection(event: SyntheticEvent) {
  event.stopPropagation()
}

/**
 * The framework's xwalk neighbourhood as a graph, opened in place as a closed section (the reader
 * stays on the page). Mounts the FrameworkConceptGraph component centred on `centerConceptId`.
 */
export function FrameworkConceptGraphModal({
  isOpen,
  onClose,
  centerConceptId,
  title,
  frameworkId,
}: FrameworkConceptGraphModalProps) {
  useScrollToWhenOpen(isOpen, `concept-graph-${frameworkId}`)
  if (!isOpen) return null

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- not an interactive control: `display: contents` boundary that only stops events reaching the card; keyboard access stays on the controls inside.
    <div className="contents" onClick={keepInsideSection} onWheel={keepInsideSection}>
      <ClosedSection
        id={`concept-graph-${frameworkId}`}
        title="Concept Graph (IR 8477 xwalk)"
        summary={title}
        open={isOpen}
        onOpenChange={(o) => {
          if (!o) onClose()
        }}
        className="mt-3"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            One-hop view of recorded relationships; dashed links add generated algorithm context.
            Scroll below the graph for direction, evidence and the derived Hub confidence index.
            These mappings are learning aids, not legal or conformance determinations.
          </p>
          <ItemShareButton
            title={itemShareTitle(title)}
            path={`/compliance?framework=${encodeURIComponent(frameworkId)}`}
          />
        </div>
        <FrameworkConceptGraph
          centerConceptId={centerConceptId}
          height={Math.min(700, window.innerHeight - 200)}
        />
      </ClosedSection>
    </div>
  )
}

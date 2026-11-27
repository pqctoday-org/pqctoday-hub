// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { Network } from 'lucide-react'
import {
  CardGrid,
  Chip,
  Expander,
  RoleButton,
  verbLabel,
  type CardGridProps,
  type GridCard,
} from '@/components/grammar'
import type { ComplianceFramework } from '../../../../data/complianceData'
import { conceptIdForFramework } from '../../../../data/complianceData'
import { hasGraphEdges } from '../../../../utils/conceptXwalkGraph'
import type { TimelineEvent } from '../../../../types/timeline'
import type { ApplicabilityResult } from '../../../../utils/applicabilityEngine'
import { TierBadge } from '../../../applicability/parts/items'
import { FrameworkConceptGraphModal } from '../../FrameworkConceptGraphModal'

interface FrameworkCardsProps extends Pick<CardGridProps, 'title' | 'description' | 'dataAttrs'> {
  results: ApplicabilityResult<ComplianceFramework>[]
  /** Embedded milestone events for each framework (by framework id), as the engine links them. */
  linkedEvents: Map<string, ApplicabilityResult<TimelineEvent>[]>
  /** When provided, a milestone opens an inline timeline detail pane. */
  onSelectTimeline?: (item: TimelineEvent) => void
  /** When provided, a card's action opens an inline framework detail pane. */
  onSelectFramework?: (item: ComplianceFramework) => void
}

/** What a card says under its title: the description and why it applies, then its milestones and graph. */
function FrameworkCardBody({
  result,
  events,
  onSelectTimeline,
}: {
  result: ApplicabilityResult<ComplianceFramework>
  events: ApplicabilityResult<TimelineEvent>[]
  onSelectTimeline?: (item: TimelineEvent) => void
}) {
  const fw = result.item
  const [graphOpen, setGraphOpen] = useState(false)
  const graphConceptId = conceptIdForFramework(fw)
  const showGraph = graphConceptId !== undefined && hasGraphEdges(graphConceptId)
  const sorted = [...events].sort((a, b) => a.item.startYear - b.item.startYear)
  const first = sorted[0]?.item.startYear
  const last = sorted[sorted.length - 1]?.item.startYear
  const yearRange =
    first !== undefined && last !== undefined
      ? first === last
        ? `${first}`
        : `${first}–${last}`
      : ''
  return (
    <div className="flex flex-col gap-2">
      <p className="type-small text-muted-foreground">{fw.description}</p>
      <p className="type-small text-muted-foreground italic">{result.reason}</p>
      {sorted.length > 0 && (
        <Expander
          title={`${sorted.length} milestone${sorted.length === 1 ? '' : 's'}${yearRange ? ` · ${yearRange}` : ''}`}
        >
          <ul className="flex flex-col gap-1">
            {sorted.map((evRes, i) => {
              const ev = evRes.item
              return (
                <li key={i} className="type-small">
                  {onSelectTimeline ? (
                    <RoleButton
                      emphasis="quiet"
                      dense
                      onClick={() => onSelectTimeline(ev)}
                      title={ev.title}
                    >
                      <span className="tabular-nums">{ev.startYear}</span> {ev.title}
                    </RoleButton>
                  ) : (
                    <span>
                      <span className="tabular-nums">{ev.startYear}</span> {ev.title}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </Expander>
      )}
      {showGraph && (
        <div>
          <RoleButton
            emphasis="quiet"
            dense
            aria-label={`Open concept graph for ${fw.label}`}
            title="Concept graph (IR 8477 xwalk)"
            onClick={() => setGraphOpen(true)}
          >
            <Network size={14} aria-hidden="true" />
            Concept graph
          </RoleButton>
          <FrameworkConceptGraphModal
            isOpen={graphOpen}
            onClose={() => setGraphOpen(false)}
            centerConceptId={graphConceptId}
            title={fw.label}
            frameworkId={fw.id}
          />
        </div>
      )}
    </div>
  )
}

/**
 * The Executive view's framework cards (block 6): one card per framework with its tier and
 * deadline year as chips, why it applies, the milestones tied to it and, where the cross-walk has
 * edges, its concept graph. The card's one action opens the framework in the record viewer.
 */
export function FrameworkCards({
  results,
  linkedEvents,
  onSelectTimeline,
  onSelectFramework,
  ...frame
}: FrameworkCardsProps) {
  const cards: GridCard[] = results.map((r) => {
    const fw = r.item
    return {
      id: fw.id,
      tag: `fw:${fw.id}`,
      title: fw.label,
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          <TierBadge tier={r.tier} />
          {fw.deadlineYear && <Chip family="category" word={String(fw.deadlineYear)} />}
        </div>
      ),
      body: (
        <FrameworkCardBody
          result={r}
          events={linkedEvents.get(fw.id) ?? []}
          onSelectTimeline={onSelectTimeline}
        />
      ),
      action: onSelectFramework
        ? {
            label: verbLabel('open'),
            ariaLabel: `${verbLabel('open')} ${fw.label}`,
            onClick: () => onSelectFramework(fw),
          }
        : undefined,
    }
  })
  return <CardGrid {...frame} columns={1} cards={cards} emptyThing="frameworks" />
}

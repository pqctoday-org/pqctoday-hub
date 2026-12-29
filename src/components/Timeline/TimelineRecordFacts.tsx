// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The curated facts every timeline record carries but no popover showed
 * (2026-11-14): how binding the source is (`binding_force`), its editorial
 * status, the Library documents it points to (`library_refs`, or a Library
 * document with the same URL), the compliance frameworks that cite its issuer,
 * and its review history. Shared by GanttDetailPopover and
 * TimelineDocumentDetailPopover so the two say the same thing.
 */
import { useState } from 'react'
import { Chip, Expander, type ChipTone } from '@/components/grammar'
import { Link, useInRouterContext } from 'react-router'
import { COLLECTION_LABEL, collectionLink } from '@/data/referenceCollections'
import { BookOpen, GraduationCap, ShieldCheck } from 'lucide-react'
import type { TimelineEvent } from '@/types/timeline'
import { complianceFrameworks } from '@/data/complianceData'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { timelineData } from '@/data/timelineData'
import { timelineLibraryLinks } from '@/data/timelineEnrichmentData'
import { ReviewedBadge } from '@/components/ui/ReviewedBadge'
import { RevisionDrilldownPanel } from '@/components/ui/RevisionDrilldownPanel'
import { useRevisions, byRecord } from '@/hooks/useRevisions'
import { Button } from '@/components/ui/button'

export type BindingForce = NonNullable<TimelineEvent['bindingForce']>

/** Plain-language label and grammar tone for each reviewed binding_force value. */
export const BINDING_FORCE_SPEC: Record<BindingForce, { label: string; tone: ChipTone }> = {
  binding: { label: 'Binding', tone: 'critical' },
  mandatory_for_scope: { label: 'Mandatory in scope', tone: 'high' },
  official_target: { label: 'Official target', tone: 'info' },
  recommendation: { label: 'Recommendation', tone: 'neutral' },
  draft: { label: 'Draft', tone: 'warn' },
  informational: { label: 'Informational', tone: 'mute' },
}

const COMPLIANCE_LIMIT = 6

const frameworkLabel = new Map(complianceFrameworks.map((fw) => [fw.id, fw.label]))

type FactsEvent = Pick<
  TimelineEvent,
  | 'eventId'
  | 'title'
  | 'bindingForce'
  | 'reviewStatus'
  | 'libraryRefs'
  | 'updatedBy'
  | 'sourceUrl'
  | 'complianceRefs'
  | 'moduleIds'
>

export function BindingForcePill({ value }: { value?: TimelineEvent['bindingForce'] }) {
  // eslint-disable-next-line security/detect-object-injection -- typed union
  const spec = value ? BINDING_FORCE_SPEC[value] : undefined
  if (!spec) return null
  return (
    <span data-testid="binding-force" className="inline-flex">
      <Chip family="category" word={spec.label} tone={spec.tone} />
    </span>
  )
}

export const MANDATE_SPEC: Record<
  NonNullable<TimelineEvent['mandateType']>,
  { label: string; tone: ChipTone }
> = {
  HARD: { label: 'binding mandate', tone: 'critical' },
  SOFT: { label: 'guidance', tone: 'neutral' },
  DRAFT: { label: 'label pending', tone: 'warn' },
}

/** The curated HARD/SOFT/DRAFT mandate label (CSV `mandate_type`). */
export function MandatePill({ value }: { value?: TimelineEvent['mandateType'] }) {
  // eslint-disable-next-line security/detect-object-injection -- typed union
  const spec = value ? MANDATE_SPEC[value] : undefined
  if (!spec) return null
  return (
    <span data-testid="mandate-type" className="inline-flex">
      <Chip family="category" word={spec.label} tone={spec.tone} />
    </span>
  )
}

/** The documents a record points to, one line per place that holds them (the Library, the AI
 *  list, the Quantum list). Nothing when the record names none. Shown by every timeline viewer:
 *  the chart and table pop-ups through TimelineRecordFacts, the /timeline page's own viewer
 *  through its viewer extra. */
export function TimelineDocumentLinks({
  event,
}: {
  event: Pick<TimelineEvent, 'libraryRefs' | 'sourceUrl'>
}) {
  const library = timelineLibraryLinks(event)
  if (library.length === 0) return null
  return (
    <div className="space-y-2 text-xs" data-testid="timeline-document-links">
      {[undefined, 'ai', 'quantum', 'migrate'].map((collection) => {
        const refs = library.filter((ref) => ref.collection === collection)
        if (refs.length === 0) return null
        return (
          <div
            key={collection ?? 'library'}
            className="flex flex-wrap items-center gap-x-3 gap-y-1"
          >
            <span className="type-eyebrow text-muted-foreground font-medium">
              In the {refs[0].collection ? COLLECTION_LABEL[refs[0].collection] : 'Library'}
            </span>
            {refs.map((ref) => (
              <SafeLink
                key={ref.referenceId}
                to={
                  ref.collection
                    ? collectionLink(ref.collection, ref.referenceId)
                    : `/library?ref=${encodeURIComponent(ref.referenceId)}`
                }
                className="inline-flex items-center gap-1 text-accent hover:underline"
              >
                <BookOpen size={12} aria-hidden="true" />
                {ref.referenceId}
              </SafeLink>
            ))}
          </div>
        )
      })}
    </div>
  )
}

/** Every timeline record by event_id, and the older records each one updates. */
const recordById = new Map<string, TimelineEvent>()
const olderById = new Map<string, TimelineEvent[]>()
for (const country of timelineData) {
  for (const body of country.bodies) {
    for (const e of body.events) if (e.eventId) recordById.set(e.eventId, e)
  }
}
for (const e of recordById.values()) {
  for (const id of e.updatedBy ?? []) olderById.set(id, [...(olderById.get(id) ?? []), e])
}

type SuccessionEvent = Pick<TimelineEvent, 'eventId' | 'updatedBy'>

/** The newer records that update this one, and the older records it updates. Only records that
 *  are on the Timeline are returned, so no link can lead nowhere. */
function successionOf(event: SuccessionEvent) {
  return {
    newer: (event.updatedBy ?? []).flatMap((id) => recordById.get(id) ?? []),
    older: event.eventId ? (olderById.get(event.eventId) ?? []) : [],
  }
}

export function hasTimelineSuccession(event: SuccessionEvent): boolean {
  const { newer, older } = successionOf(event)
  return newer.length + older.length > 0
}

/** Links between an older timeline record and the newer record that updates it, both ways. */
export function TimelineSuccessionLinks({ event }: { event: SuccessionEvent }) {
  if (!hasTimelineSuccession(event)) return null
  const { newer, older } = successionOf(event)
  return (
    <div className="space-y-2 type-small" data-testid="timeline-succession-links">
      {[
        { heading: 'Updated by', records: newer },
        { heading: 'Updates', records: older },
      ]
        .filter((g) => g.records.length > 0)
        .map((g) => (
          <div key={g.heading} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="type-eyebrow text-muted-foreground font-medium">{g.heading}</span>
            {g.records.map((r) => (
              <SafeLink
                key={r.eventId}
                to={timelineRecordSharePath(r.eventId ?? '')}
                className="inline-flex items-center text-primary hover:underline"
              >
                {r.title} ({r.sourceDate?.slice(0, 4) || r.startYear})
              </SafeLink>
            ))}
          </div>
        ))}
    </div>
  )
}

/** Renders a React Router Link inside a router, or a plain anchor when mounted standalone in tests/embeds. */
function SafeLink({
  to,
  className,
  children,
}: {
  to: string
  className?: string
  children: React.ReactNode
}) {
  const inRouter = useInRouterContext()
  if (inRouter) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    )
  }
  return (
    <a href={to} className={className}>
      {children}
    </a>
  )
}

/** Clickable links to the Learn modules named by CSV `module_ids` (validated against the registry). */
export function TimelineLearnModuleLinks({ event }: { event: Pick<TimelineEvent, 'moduleIds'> }) {
  const modules = (event.moduleIds ?? [])
    // eslint-disable-next-line security/detect-object-injection -- id lookup against static module map
    .map((id) => LEARN_MODULE_BY_ID[id])
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
  if (modules.length === 0) return null
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1 type-small"
      data-testid="timeline-learn-links"
    >
      <span className="type-eyebrow text-muted-foreground font-medium">Learn modules</span>
      {modules.map((mod) => (
        <SafeLink
          key={mod.id}
          to={`/learn/${encodeURIComponent(mod.id)}`}
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          <GraduationCap size={12} aria-hidden="true" />
          {mod.title}
        </SafeLink>
      ))}
    </div>
  )
}

/** Clickable links to the Compliance frameworks that cite this record's issuing body. */
export function TimelineComplianceLinks({
  event,
}: {
  event: Pick<TimelineEvent, 'complianceRefs'>
}) {
  const compliance = (event.complianceRefs ?? []).filter((id) => frameworkLabel.has(id))
  const [showAllCompliance, setShowAllCompliance] = useState(false)
  if (compliance.length === 0) return null
  const shownCompliance = showAllCompliance ? compliance : compliance.slice(0, COMPLIANCE_LIMIT)
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1 type-small"
      data-testid="timeline-compliance-links"
    >
      <span className="type-eyebrow text-muted-foreground font-medium">Cited by frameworks</span>
      <Expander compact title="What this means">
        Compliance frameworks that cite this record&apos;s issuing body. They cite the body, not
        necessarily this record.
      </Expander>
      {shownCompliance.map((id) => (
        <SafeLink
          key={id}
          to={`/compliance?framework=${encodeURIComponent(id)}`}
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          <ShieldCheck size={12} aria-hidden="true" />
          {frameworkLabel.get(id)}
        </SafeLink>
      ))}
      {compliance.length > COMPLIANCE_LIMIT && !showAllCompliance && (
        <Button
          variant="ghost"
          type="button"
          onClick={() => setShowAllCompliance(true)}
          className="h-auto p-0 type-small text-muted-foreground hover:text-foreground underline"
        >
          {compliance.length - COMPLIANCE_LIMIT} more
        </Button>
      )}
    </div>
  )
}

/** Canonical share path for a timeline record (`?open=TL:<id>`). */
export function timelineRecordSharePath(recordId: string): string {
  return `/timeline?open=${encodeURIComponent(`TL:${recordId}`)}`
}

/** Reviewed badge + revision drilldown trigger for a timeline record. */
export function TimelineRevisionAccess({
  event,
}: {
  event: Pick<TimelineEvent, 'eventId' | 'title'>
}) {
  const { revisions } = useRevisions()
  const [drilldownOpen, setDrilldownOpen] = useState(false)
  const recordId = event.eventId || event.title
  return (
    <>
      <ReviewedBadge
        domain="timeline"
        entityId={recordId}
        showUnreviewed={false}
        onOpenDrilldown={() => setDrilldownOpen(true)}
      />
      {drilldownOpen && (
        <RevisionDrilldownPanel
          domain="timeline"
          entityId={recordId}
          entityLabel={event.title}
          revisions={byRecord(revisions, 'timeline', recordId)}
          onClose={() => setDrilldownOpen(false)}
          sharePath={timelineRecordSharePath(recordId)}
        />
      )}
    </>
  )
}

export function TimelineRecordFacts({ event }: { event: FactsEvent }) {
  return (
    <div className="space-y-2 type-small" data-testid="timeline-record-facts">
      <div className="flex flex-wrap items-center gap-2">
        <BindingForcePill value={event.bindingForce} />
        {event.reviewStatus && (
          <span className="text-muted-foreground">
            Status: <span className="text-foreground">{event.reviewStatus}</span>
          </span>
        )}
        <TimelineRevisionAccess event={event} />
      </div>

      <TimelineSuccessionLinks event={event} />
      <TimelineDocumentLinks event={event} />
      <TimelineLearnModuleLinks event={event} />
      <TimelineComplianceLinks event={event} />
    </div>
  )
}

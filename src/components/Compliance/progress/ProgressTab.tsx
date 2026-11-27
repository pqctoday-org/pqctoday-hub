// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Progress — "What is due next, and has anything already passed?"
 *
 * Two lanes (block 8) for the dated milestones, "Dates already passed" and "Ahead", and one list
 * (block 1) for the sources with no structured date. Every date comes from the structured
 * `deadlineDates` column; nothing here parses prose, and nothing is labelled overdue (see
 * progressModel for why).
 */
import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import { Chip, EmptyState, RecordList, TimelineLanes, type LaneItem } from '@/components/grammar'
import {
  bindingDataPresent,
  getFrameworkById,
  type ComplianceFramework,
} from '@/data/complianceData'
import type { UserProfile } from '@/utils/applicabilityEngine'
import { bindingChipFor, bindingChipMeta } from '@/utils/bindingSplit'
import { buildObligations } from '../obligations/obligationsModel'
import {
  buildProgress,
  groupProgress,
  nextMilestone,
  type ProgressBucket,
  type ProgressEntry,
} from './progressModel'

interface ProgressTabProps {
  profile: UserProfile
  onOpenDetail: (framework: ComplianceFramework) => void
  /** Injected so the page and its tests agree on "now". */
  currentYear?: number
}

/** The two lanes: this year's dates have not passed, so they run with the ones ahead. */
const LANES: { id: 'passed' | 'ahead'; buckets: ProgressBucket[] }[] = [
  { id: 'passed', buckets: ['passed'] },
  { id: 'ahead', buckets: ['thisYear', 'ahead'] },
]

export function ProgressTab({ profile, onOpenDetail, currentYear }: ProgressTabProps) {
  const year = currentYear ?? new Date().getFullYear()
  const obligations = useMemo(() => buildObligations(profile), [profile])
  const entries = useMemo(() => buildProgress(obligations, year), [obligations, year])
  // A binding source binds the reader only when the applicability engine puts it
  // in their mandatory tier; elsewhere the chip says it binds others.
  const inScopeIds = useMemo(
    () => new Set(obligations.filter((o) => o.tier === 'mandatory').map((o) => o.framework.id)),
    [obligations]
  )
  const showBinding = bindingDataPresent()
  const groups = useMemo(() => groupProgress(entries), [entries])
  const next = useMemo(() => nextMilestone(entries, year), [entries, year])

  const dated = entries.filter((e) => e.year !== undefined).length
  const undated = entries.length - dated

  const bindingChip = (entry: ProgressEntry) => {
    if (!showBinding) return null
    const chip = bindingChipFor(entry.framework.bindingStatus, inScopeIds.has(entry.framework.id))
    const meta = bindingChipMeta(chip)
    return (
      <span
        data-testid="progress-binding-chip"
        title={
          entry.framework.bindingBasis
            ? `${meta.description}. Basis: ${entry.framework.bindingBasis}`
            : meta.description
        }
      >
        <Chip family="category" word={meta.chip} />
      </span>
    )
  }

  const group = (bucket: ProgressBucket) => groups.find((g) => g.bucket === bucket)
  const lanes = LANES.map((lane) => {
    const lists = lane.buckets.flatMap((b) => group(b)?.entries ?? [])
    const first = group(lane.buckets[0])
    return {
      id: lane.id,
      label: lane.id === 'passed' ? 'Dates already passed' : 'Ahead',
      note: lane.id === 'passed' ? first?.note : group('ahead')?.note,
      items: lists
        .filter((e) => e.year !== undefined)
        .map((e, i): LaneItem => ({
          id: `${e.framework.id}-${e.year}-${i}`,
          label: `${e.framework.label}${e.label ? ` — ${e.label}` : ''}`,
          date: String(e.year),
          tag: e.framework.id,
          chips: bindingChip(e),
        })),
    }
  })
  const undatedEntries = group('ongoing')?.entries ?? []
  const laneList = lanes.filter((l) => l.items.length > 0)

  const open = (id: string) => {
    const fw = getFrameworkById(id)
    if (fw) onOpenDetail(fw)
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <EmptyState thing="dates" reason="not-recorded" />
        <p className="type-small text-muted-foreground">
          Set a country and a sector on Rules & Standards and the dates those instruments state will
          appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <p className="type-small text-muted-foreground">
          {next ? (
            <>
              Next stated date:{' '}
              <span className="font-semibold text-foreground">
                {next.year} — {next.framework.label}
              </span>
              {next.label ? ` (${next.label})` : ''}.{' '}
            </>
          ) : (
            <>No dated milestone ahead in this scope. </>
          )}
          {dated} dated milestone{dated === 1 ? '' : 's'} across the scoped examples
          {undated > 0 && `, and ${undated} sources with no structured date`}.
        </p>
        <p className="type-small">
          <Link to="/timeline" className="text-primary-legible underline underline-offset-2">
            Compare national roadmaps on Timeline
            <ExternalLink size={11} className="ml-0.5 inline" />
          </Link>
          <span className="text-muted-foreground">
            {' '}
            — that page answers what each country is doing; this lesson compares dates in the
            selected source set.
          </span>
        </p>
      </div>

      {laneList.length > 0 && (
        <div className="flex flex-col gap-1">
          {laneList.map((lane) => (
            <p key={lane.id} className="type-small text-muted-foreground">
              <span className="font-semibold text-foreground">{lane.label}.</span> {lane.note}
            </p>
          ))}
          <TimelineLanes
            title="Dated milestones"
            hideTitle
            lanes={laneList.map(({ id, label, items }) => ({ id, label, items }))}
            onOpen={open}
          />
        </div>
      )}

      {undatedEntries.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="type-small text-muted-foreground">{group('ongoing')?.note}</p>
          <RecordList
            title="No structured date recorded"
            rows={undatedEntries}
            toRow={(e) => ({
              tag: e.framework.id,
              title: e.framework.label,
              meta:
                frameworkDateLine(e.framework).kind !== 'none'
                  ? [frameworkDateLine(e.framework).text]
                  : undefined,
              chips: bindingChip(e),
            })}
            onOpen={open}
          />
        </div>
      )}
    </div>
  )
}

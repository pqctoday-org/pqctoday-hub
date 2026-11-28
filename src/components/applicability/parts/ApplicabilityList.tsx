// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The applicability lists of the For You views and the Report, as the grammar's block 1 (record
 * list): one row per framework, threat, library document or timeline event, 25 at a time with the
 * true total. A row opens the item in the record viewer (`onSelect`) or, where the page holds no
 * viewer, the page the item lives on. Pages compose these; none draws its own row.
 */
import * as React from 'react'
import { useNavigate } from 'react-router'
import { Chip, RecordList, firstSentence, type RecordListProps } from '@/components/grammar'
import type { RecordRowProps } from '@/components/grammar'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import { bindingChipFor, bindingChipMeta } from '../../../utils/bindingSplit'
import { TIER_META } from '../../../utils/applicabilityEngine'
import { PQC_EXPECTATION } from '../../Compliance/views/forYouSelection'
import { TrustPathPopover } from '../../Compliance/TrustPathPopover'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'
import type { ApplicabilityResult } from '../../../utils/applicabilityEngine'
import { ReviewedBadge } from '../../ui/ReviewedBadge'

type RowProps = Omit<RecordRowProps, 'onOpen' | 'selected'>

/** A list's frame: the block title and the state words, shared by every kind. */
type ListFrame = Pick<
  RecordListProps<unknown>,
  | 'title'
  | 'hideTitle'
  | 'description'
  | 'dataAttrs'
  | 'emptyThing'
  | 'emptyReason'
  | 'status'
  | 'className'
  | 'pageSize'
>

interface CoreProps<T> extends ListFrame {
  results: ApplicabilityResult<T>[]
  /** The prefix that keeps a tag unique across kinds: `fw`, `threat`, `LIB`, `TL`. */
  kind: string
  idOf: (item: T) => string
  rowOf: (result: ApplicabilityResult<T>) => Omit<RowProps, 'tag'>
  /** Where a row goes when the page holds no viewer for it. */
  hrefOf: (item: T) => string
  onSelect?: (item: T) => void
}

function ApplicabilityRecordList<T>({
  results,
  kind,
  idOf,
  rowOf,
  hrefOf,
  onSelect,
  emptyReason = 'does-not-apply',
  ...frame
}: CoreProps<T>) {
  const navigate = useNavigate()
  // Two results can share an id (a threat listed for two industries): the tag stays unique.
  const rows = React.useMemo(() => {
    const seen = new Map<string, number>()
    return results.map((result) => {
      const base = `${kind}:${idOf(result.item)}`
      const n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      return { tag: n === 0 ? base : `${base}#${n}`, result }
    })
  }, [results, kind, idOf])
  const byTag = React.useMemo(() => new Map(rows.map((r) => [r.tag, r.result.item])), [rows])
  return (
    <RecordList
      {...frame}
      rows={rows}
      emptyReason={emptyReason}
      status={frame.status ?? (rows.length === 0 ? 'empty' : 'ready')}
      toRow={(row) => ({ tag: row.tag, ...rowOf(row.result) })}
      onOpen={(tag) => {
        const item = byTag.get(tag)
        if (item === undefined) return
        if (onSelect) onSelect(item)
        else navigate(hrefOf(item))
      }}
    />
  )
}

interface KindProps<T> extends ListFrame {
  results: ApplicabilityResult<T>[]
  /** The Report and the summary card list titles only. */
  compact?: boolean
  onSelect?: (item: T) => void
}

const frameworkId = (fw: ComplianceFramework) => fw.id
const frameworkHref = (fw: ComplianceFramework) =>
  `/compliance?framework=${encodeURIComponent(fw.id)}`

/**
 * How a framework row reads. The default is the title with its date and first sentence. `review`
 * (GRC) and `evidence` (Researcher) add the evidence a reader checks: the tier and binding words,
 * the data confidence, the source, the review state and the trust path in a pop-up after the row.
 * `scheme` (Cert Engineer) is the title, what the scheme expects of PQC as a word and its deadline.
 * `deadline` (Ops) is the title with its deadline as the line under it.
 * `tier` (Architect) is the title and the tier word, with what the tier means as the row's
 * hover note.
 */
export type FrameworkDetail = 'review' | 'evidence' | 'tier' | 'scheme' | 'deadline'

export function FrameworkList({
  results,
  compact = false,
  detail,
  onSelect,
  ...frame
}: KindProps<ComplianceFramework> & { detail?: FrameworkDetail }) {
  return (
    <ApplicabilityRecordList
      {...frame}
      emptyThing={frame.emptyThing ?? 'frameworks'}
      results={results}
      kind="fw"
      idOf={frameworkId}
      hrefOf={frameworkHref}
      onSelect={onSelect}
      rowOf={(r) => {
        const fw = r.item
        const line = frameworkDateLine(fw)
        if (detail === 'deadline') {
          return {
            title: fw.label,
            hint: `${fw.label} — ${fw.deadline || 'no deadline'}`,
            meta: [fw.deadline || 'no deadline'],
          }
        }
        if (detail === 'scheme') {
          return {
            title: fw.label,
            hint: r.reason,
            meta: [fw.deadline || 'no date recorded'],
            chips: <Chip family="category" word={PQC_EXPECTATION[fw.pqcRequirement ?? ''] ?? ''} />,
          }
        }
        if (detail === 'tier') {
          const tier = TIER_META[r.tier]
          return {
            title: fw.label,
            hint: `${fw.label} — ${tier.label}: ${tier.description}`,
            chips: <Chip family="category" word={tier.label} />,
          }
        }
        if (detail) {
          const dateText = line.kind !== 'none' ? line.text : ''
          return {
            title: fw.label,
            hint: r.reason,
            trailing: r.trustPath ? (
              <TrustPathPopover path={r.trustPath} standardLabel={fw.label} />
            ) : undefined,
            meta:
              detail === 'review'
                ? [
                    r.reason,
                    [
                      dateText,
                      fw.trustedSourceId ? `source: ${fw.trustedSourceId}` : '',
                      fw.bindingBasis ? `Basis: ${fw.bindingBasis}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · '),
                  ].filter(Boolean)
                : [
                    [dateText, fw.trustedSourceId ? `source: ${fw.trustedSourceId}` : '']
                      .filter(Boolean)
                      .join(' · '),
                  ].filter(Boolean),
            chips: (
              <>
                {detail === 'review' && (
                  <>
                    <Chip family="category" word={TIER_META[r.tier].label} />
                    <Chip
                      family="category"
                      word={
                        bindingChipMeta(bindingChipFor(fw.bindingStatus, r.tier === 'mandatory'))
                          .chip
                      }
                    />
                  </>
                )}
                {detail === 'evidence' && fw.peerReviewed === 'yes' && (
                  <Chip family="category" word="Peer-reviewed" />
                )}
                {detail === 'evidence' && fw.peerReviewed === 'partial' && (
                  <Chip family="category" word="Partial review" />
                )}
                {fw.confidenceScore !== undefined && (
                  <Chip family="source" word="Confidence" value={fw.confidenceScore} />
                )}
                {detail === 'review' && fw.lastVerified && (
                  <Chip family="freshness" word="Verified" date={fw.lastVerified} />
                )}
              </>
            ),
          }
        }
        return {
          title: fw.label,
          hint: r.reason,
          meta: compact
            ? undefined
            : [line.kind !== 'none' ? line.text : '', firstSentence(fw.description)].filter(
                Boolean
              ),
          chips: compact ? undefined : (
            <>
              {fw.requiresPQC && <Chip family="category" word="PQC" />}
              <ReviewedBadge domain="compliance" entityId={fw.id} showUnreviewed={false} />
            </>
          ),
        }
      }}
    />
  )
}

const threatId = (t: ThreatData) => t.threatId
const threatHref = (t: ThreatData) => `/threats?id=${encodeURIComponent(t.threatId)}`

export function ThreatList({ results, onSelect, ...frame }: KindProps<ThreatData>) {
  return (
    <ApplicabilityRecordList
      {...frame}
      emptyThing={frame.emptyThing ?? 'threats'}
      results={results}
      kind="threat"
      idOf={threatId}
      hrefOf={threatHref}
      onSelect={onSelect}
      rowOf={(r) => {
        const t = r.item
        return {
          title: t.title || t.threatId,
          hint: r.reason,
          meta: [t.title ? t.threatId : '', firstSentence(t.description)].filter(Boolean),
          chips:
            t.criticality === 'Critical' ||
            t.criticality === 'High' ||
            t.criticality === 'Medium' ||
            t.criticality === 'Low' ? (
              <Chip family="severity" word={t.criticality} />
            ) : (
              <Chip family="category" word={t.criticality} />
            ),
        }
      }}
    />
  )
}

const libraryId = (d: LibraryItem) => d.referenceId
const libraryHref = (d: LibraryItem) => `/library?ref=${encodeURIComponent(d.referenceId)}`

export function LibraryList({ results, onSelect, ...frame }: KindProps<LibraryItem>) {
  return (
    <ApplicabilityRecordList
      {...frame}
      emptyThing={frame.emptyThing ?? 'documents'}
      results={results}
      kind="LIB"
      idOf={libraryId}
      hrefOf={libraryHref}
      onSelect={onSelect}
      rowOf={(r) => ({
        title: r.item.documentTitle,
        hint: r.reason,
        meta: r.item.authorsOrOrganization ? [r.item.authorsOrOrganization] : undefined,
      })}
    />
  )
}

const timelineId = (ev: TimelineEvent) => ev.eventId || ev.title
// Same shape as timelineEventPageUrl(): `event=` resolves by event_id (title fallback), so the
// link opens this event, not just its country.
const timelineHref = (ev: TimelineEvent) =>
  `/timeline?country=${encodeURIComponent(ev.countryName)}&event=${encodeURIComponent(ev.eventId || ev.title)}`

export function TimelineList({ results, onSelect, ...frame }: KindProps<TimelineEvent>) {
  return (
    <ApplicabilityRecordList
      {...frame}
      emptyThing={frame.emptyThing ?? 'events'}
      results={results}
      kind="TL"
      idOf={timelineId}
      hrefOf={timelineHref}
      onSelect={onSelect}
      rowOf={(r) => {
        const ev = r.item
        const years = `${ev.startYear}${ev.endYear !== ev.startYear ? `–${ev.endYear}` : ''}`
        return {
          title: ev.title,
          hint: r.reason,
          meta: [years, `${ev.orgName} — ${ev.countryName}`],
        }
      }}
    />
  )
}

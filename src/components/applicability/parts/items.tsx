// SPDX-License-Identifier: AGPL-3.0-only
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import { Link } from 'react-router'
import { ShieldCheck, AlertTriangle, BookOpen, Calendar } from 'lucide-react'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'
import type { ApplicabilityResult, ApplicabilityTier } from '../../../utils/applicabilityEngine'
import { TIER_STYLES } from './tierStyles'
import { ReviewedBadge } from '../../ui/ReviewedBadge'
import { Button } from '../../ui/button'
import { Chip } from '@/components/grammar'

/**
 * Compact tier badge — used inline next to item titles when the tier needs
 * to be visible without the section header (e.g. inside ExecutiveTimelineView's
 * framework cards).
 */
export function TierBadge({ tier }: { tier: ApplicabilityTier }) {
  // eslint-disable-next-line security/detect-object-injection
  return <Chip family="category" word={TIER_STYLES[tier].label} />
}

export function FrameworkItem({
  result,
  compact,
  onSelect,
}: {
  result: ApplicabilityResult<ComplianceFramework>
  compact: boolean
  onSelect?: (item: ComplianceFramework) => void
}) {
  const fw = result.item
  const cls = 'flex items-start gap-2 py-1 px-2 rounded hover:bg-muted/40 transition-colors'
  const content = (
    <>
      <ShieldCheck size={14} className="text-primary mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground">{fw.label}</span>
          {fw.requiresPQC && !compact && <Chip family="category" word="PQC" />}
          {frameworkDateLine(fw).kind !== 'none' && !compact && (
            <span className="text-[10px] text-muted-foreground">{frameworkDateLine(fw).text}</span>
          )}
        </div>
        {!compact && <p className="text-xs text-muted-foreground line-clamp-1">{fw.description}</p>}
        {!compact && <ReviewedBadge domain="compliance" entityId={fw.id} showUnreviewed={false} />}
      </div>
    </>
  )
  if (onSelect)
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelect(fw)}
        className={`${cls} h-auto text-left w-full`}
        title={result.reason}
      >
        {content}
      </Button>
    )
  return (
    <Link
      to={`/compliance?framework=${encodeURIComponent(fw.id)}`}
      className={cls}
      title={result.reason}
    >
      {content}
    </Link>
  )
}

export function ThreatItem({
  result,
  onSelect,
}: {
  result: ApplicabilityResult<ThreatData>
  onSelect?: (item: ThreatData) => void
}) {
  const t = result.item
  const cls = 'flex items-start gap-2 py-1 px-2 rounded hover:bg-muted/40 transition-colors'
  const content = (
    <>
      <AlertTriangle size={14} className="text-status-warning mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground">{t.threatId}</span>
          {t.criticality === 'Critical' ||
          t.criticality === 'High' ||
          t.criticality === 'Medium' ||
          t.criticality === 'Low' ? (
            <Chip family="severity" word={t.criticality} />
          ) : (
            <Chip family="category" word={t.criticality} />
          )}
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">{t.description}</p>
      </div>
    </>
  )
  if (onSelect)
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelect(t)}
        className={`${cls} h-auto w-full text-left`}
        title={result.reason}
      >
        {content}
      </Button>
    )
  return (
    <Link
      to={`/threats?id=${encodeURIComponent(t.threatId)}`}
      className={cls}
      title={result.reason}
    >
      {content}
    </Link>
  )
}

export function LibraryDocItem({
  result,
  onSelect,
}: {
  result: ApplicabilityResult<LibraryItem>
  onSelect?: (item: LibraryItem) => void
}) {
  const doc = result.item
  const cls = 'flex items-start gap-2 py-1 px-2 rounded hover:bg-muted/40 transition-colors'
  const content = (
    <>
      <BookOpen size={14} className="text-secondary mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground line-clamp-1">
            {doc.documentTitle}
          </span>
        </div>
        {doc.authorsOrOrganization && (
          <p className="text-xs text-muted-foreground line-clamp-1">{doc.authorsOrOrganization}</p>
        )}
      </div>
    </>
  )
  if (onSelect)
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelect(doc)}
        className={`${cls} h-auto w-full text-left`}
        title={result.reason}
      >
        {content}
      </Button>
    )
  return (
    <Link
      to={`/library?ref=${encodeURIComponent(doc.referenceId)}`}
      className={cls}
      title={result.reason}
    >
      {content}
    </Link>
  )
}

export function TimelineItem({
  result,
  onSelect,
}: {
  result: ApplicabilityResult<TimelineEvent>
  onSelect?: (item: TimelineEvent) => void
}) {
  const ev = result.item
  const cls = 'flex items-start gap-2 py-1 px-2 rounded hover:bg-muted/40 transition-colors'
  const content = (
    <>
      <Calendar size={14} className="text-status-info mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground line-clamp-1">{ev.title}</span>
          <span className="text-[10px] text-muted-foreground">
            {ev.startYear}
            {ev.endYear !== ev.startYear ? `–${ev.endYear}` : ''}
          </span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {ev.orgName} — {ev.countryName}
        </p>
      </div>
    </>
  )
  if (onSelect)
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelect(ev)}
        className={`${cls} h-auto w-full text-left`}
        title={result.reason}
      >
        {content}
      </Button>
    )
  return (
    <Link
      // Same shape as timelineEventPageUrl(); `event=` resolves by event_id
      // (title fallback), so the link opens this event, not just its country.
      to={`/timeline?country=${encodeURIComponent(ev.countryName)}&event=${encodeURIComponent(ev.eventId || ev.title)}`}
      className={cls}
      title={result.reason}
    >
      {content}
    </Link>
  )
}

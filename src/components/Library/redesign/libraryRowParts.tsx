// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a Library document shows in a shared Record row (and card): everything the 4.228.2 card
 * carried, composed for the grammar's two-line rich row (decision 118). Line 1: type chip, title,
 * New/Updated and lifecycle chips, the bookmark and Open source. Line 2: ID, publisher, date and
 * the one-line summary. Behind the expand: topics, urgency and revisions as tag chips, Trust, the
 * review status, the size and the source process.
 */
import { Bookmark, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ReviewedBadge } from '@/components/ui/ReviewedBadge'
import { parseDateMs, type LibraryItem } from '@/data/libraryData'
import { documentWeight } from '@/data/libraryDocumentWeight'
import { Chip, type RecordRowProps } from '@/components/grammar'
import { cmsSourceRole, sourceReviewContext } from '../librarySourceContext'
import { resolveLibrarySourceAction } from '../librarySourceAction'
import { MISSING_REVIEWED_SUMMARY, needsScopeVerification } from '../libraryClaimSemantics'
import { formatLibDate, trustInfo } from './libraryPills'
import { libraryFreshnessChip, libraryLifecycleChip } from './libraryChips'
import { libraryCanonicalOrgs } from './useLibraryPipeline'

const LATE_MS = 30 * 24 * 60 * 60 * 1000

/** The publisher shown for a document: its canonical organisation, else the authors as recorded. */
export const libraryIssuer = (item: LibraryItem) =>
  libraryCanonicalOrgs(item)[0] ?? item.authorsOrOrganization

/** The date the reader looks for: the document's own publication date. */
export function libraryDateText(item: LibraryItem): string {
  if (!item.initialPublicationDate) return 'Published date not recorded'
  const published = formatLibDate(item.initialPublicationDate)
  const p = parseDateMs(item.initialPublicationDate)
  const u = parseDateMs(item.lastUpdateDate)
  // A living document keeps its first-publication date for years; say when the record was updated.
  return p !== null && u !== null && u - p > LATE_MS
    ? `${published} (record updated ${formatLibDate(item.lastUpdateDate)})`
    : published
}

export function libraryTopicsOf(item: LibraryItem): string[] {
  const out = (item.categories ?? []).slice(0, 2)
  if (item.migrationUrgency === 'Critical' || item.migrationUrgency === 'High')
    out.push(`${item.migrationUrgency} urgency`)
  const revs = item.priorRevisions?.length ?? 0
  if (revs > 0) out.push(`${revs} rev${revs === 1 ? '' : 's'}`)
  return out
}

/** Line 1's status chips (decision 118): the New or Updated mark and the lifecycle. */
export function LibraryRowChips({ item }: { item: LibraryItem }) {
  const fresh = libraryFreshnessChip(item)
  return (
    <>
      {fresh && <Chip {...fresh} />}
      <Chip {...libraryLifecycleChip(item)} />
    </>
  )
}

/** The Trust chip: behind the row's expand and in the card. */
export function LibraryTrustChip({ item }: { item: LibraryItem }) {
  const trust = trustInfo(item.referenceId)
  return trust.score != null ? (
    <Chip
      family="source"
      word="Trust"
      value={trust.score}
      title="Trust score: how well this catalog record is sourced and checked. It does not say how mature the document is."
    />
  ) : null
}

export function LibraryRowActions({
  item,
  bookmarked,
  onToggleBookmark,
}: {
  item: LibraryItem
  bookmarked: boolean
  onToggleBookmark: (referenceId: string) => void
}) {
  const source = resolveLibrarySourceAction(item)
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
        aria-pressed={bookmarked}
        onClick={() => onToggleBookmark(item.referenceId)}
        className="h-auto px-1.5 py-1 max-md:min-h-[44px] max-md:min-w-[44px]"
      >
        <Bookmark
          size={15}
          aria-hidden="true"
          className={bookmarked ? 'fill-primary text-primary' : 'text-muted-foreground'}
        />
      </Button>
      {source.href ? (
        <a
          href={source.href}
          target="_blank"
          rel="noopener noreferrer"
          title={source.description}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-bold text-primary-legible hover:underline max-md:min-h-[44px]"
        >
          {source.compactLabel}
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      ) : (
        <span
          className="px-1.5 py-1 text-xs font-medium text-muted-foreground"
          title={source.description}
        >
          {source.compactLabel}
        </span>
      )}
    </>
  )
}

/** The rich Record-row props of one document (without `tag`, `title`, `onOpen`, `selected`). */
export function libraryRichRow(
  item: LibraryItem,
  bookmark: { bookmarked: boolean; onToggle: (referenceId: string) => void }
): Omit<RecordRowProps, 'tag' | 'title' | 'onOpen' | 'selected'> {
  const weight = documentWeight(item.referenceId)
  const process = sourceReviewContext(item).label
  const cms = cmsSourceRole(item)
  return {
    before: item.documentType ? <Chip family="category" word={item.documentType} /> : null,
    meta: [item.referenceId, libraryIssuer(item), libraryDateText(item)].filter(Boolean),
    metaLimit: 3,
    summary: item.shortDescription?.trim() || MISSING_REVIEWED_SUMMARY,
    details: (
      <>
        <div className="flex flex-wrap items-center gap-1.5">
          <LibraryTrustChip item={item} />
          <ReviewedBadge
            domain="library"
            entityId={item.referenceId}
            showUnreviewed={false}
            compact
          />
          {weight?.label && (
            <span className="type-small text-muted-foreground">{weight.label}</span>
          )}
        </div>
        <p
          data-testid="library-row-process"
          className="line-clamp-1 text-[11px] leading-snug text-muted-foreground"
        >
          <span className="font-semibold">Source process:</span> {process}
          {needsScopeVerification(item) && (
            <span className="font-semibold text-warning-legible">
              {' '}
              · Scope-sensitive — verify the official source.
            </span>
          )}
          {cms && ` · RFC ${cms.number}: ${cms.role}`}
        </p>
      </>
    ),
    topics: libraryTopicsOf(item),
    chips: <LibraryRowChips item={item} />,
    actions: (
      <LibraryRowActions
        item={item}
        bookmarked={bookmark.bookmarked}
        onToggleBookmark={bookmark.onToggle}
      />
    ),
    dataAttrs: { 'data-deeplink-id': item.referenceId },
  }
}

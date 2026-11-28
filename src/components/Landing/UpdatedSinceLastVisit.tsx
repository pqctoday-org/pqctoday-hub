// SPDX-License-Identifier: AGPL-3.0-only
/**
 * B+ round 8 UX fix (2026-09-19): the tracker's revisions fix — "surface
 * 'updated since your last visit' on the landing". One line, only when there
 * is something to say (see useRevisionsSinceLastVisit), linking to the
 * revisions ledger where the row-level detail lives.
 */
import { NoticeLine } from '@/components/grammar'
import { useRevisionsSinceLastVisit } from '@/hooks/useRevisionsSinceLastVisit'
import { formatDate } from '@/lib/format'

function formatSince(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : formatDate(d, 'day', { relative: false })
}

export function UpdatedSinceLastVisit({ className }: { className?: string }) {
  const fresh = useRevisionsSinceLastVisit()
  if (!fresh) return null
  const when = formatSince(fresh.since)
  return (
    <div data-notice data-testid="updated-since-last-visit" className={className}>
      <NoticeLine
        text={
          <>
            <strong>
              {fresh.count} reviewed data update{fresh.count === 1 ? '' : 's'}
            </strong>{' '}
            since your last visit{when ? ` (${when})` : ''}
            {fresh.domains.length > 0 ? ` — ${fresh.domains.join(', ')}` : ''}
          </>
        }
        action={{ label: 'See what changed ›', href: '/revisions' }}
      />
    </div>
  )
}

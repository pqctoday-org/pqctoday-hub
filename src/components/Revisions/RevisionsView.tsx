// SPDX-License-Identifier: AGPL-3.0-only
import { Link, useSearchParams } from 'react-router'
import { GlobalRevisionsFeed } from '@/components/ui/GlobalRevisionsFeed'
import { useRevisions, type RevisionEntry } from '@/hooks/useRevisions'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/grammar'

// Kept as a module-level helper (like formatRelative in GlobalRevisionsFeed) so the
// Date.now() read isn't an impure call in the component render body.
function summarizeRecentRevisions(
  revisions: RevisionEntry[],
  windowDays = 30
): { count: number; topDomains: string } | null {
  const cutoff = Date.now() - windowDays * 86400000
  const recent = revisions.filter((r) => {
    const t = new Date(r.merge_timestamp).getTime()
    return !Number.isNaN(t) && t >= cutoff
  })
  if (recent.length === 0) return null

  const byDomain = new Map<string, number>()
  for (const r of recent) byDomain.set(r.domain, (byDomain.get(r.domain) ?? 0) + 1)
  const topDomains = [...byDomain.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([domain, count]) => `${count} ${domain}`)
    .join(' · ')

  return { count: recent.length, topDomains }
}

function RevisionsSummary() {
  const { revisions, isLoading } = useRevisions()
  if (isLoading || revisions.length === 0) return null

  const summary = summarizeRecentRevisions(revisions)
  if (!summary) return null

  return (
    <p className="type-body text-foreground">
      <span className="font-semibold">{summary.count}</span> logged update
      {summary.count !== 1 ? 's' : ''} in the last 30 days
      {summary.topDomains && <span className="text-muted-foreground"> — {summary.topDomains}</span>}
    </p>
  )
}

export function RevisionsView() {
  const [searchParams] = useSearchParams()
  const entityFilter = searchParams.get('entity') ?? undefined
  const domainFilter = searchParams.get('domain') ?? undefined
  const { revisions } = useRevisions()
  const forYou = usePersonaForYou('/revisions')
  const phoneGutter = usePhoneGutter()

  return (
    <div className={cn('flex flex-col gap-5', phoneGutter)}>
      <PageHeader
        eyebrow="Revisions"
        forYou={forYou}
        title="Content Revisions"
        titleClassName="page-title"
        count={revisions.length > 0 ? { value: revisions.length, unit: 'revisions' } : undefined}
        summary={
          <>
            This feed shows recorded changes to Hub content and data. Entries show the authorship,
            reviewer and approval-method metadata available for each change; missing metadata does
            not establish review. See our{' '}
            <Link to="/editorial-independence" className="text-primary-legible underline">
              editorial-independence policy
            </Link>{' '}
            for how changes are approved.
          </>
        }
      />
      <p className="type-body text-muted-foreground">
        Use each record to inspect what changed and the references supplied. A named reviewer,
        recorded approval method or source link alone does not establish an independent human review
        or confirm that the changed claim is accurate.
      </p>
      <RevisionsSummary />

      <GlobalRevisionsFeed
        pageSize={25}
        entityFilter={entityFilter}
        domainFilter={domainFilter}
        urlState
      />

      <p className="type-small text-muted-foreground">
        Raw feed:{' '}
        <a href="/data/revisions.jsonl" className="type-code text-primary-legible underline">
          /data/revisions.jsonl
        </a>
      </p>
    </div>
  )
}

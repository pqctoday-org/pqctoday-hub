// SPDX-License-Identifier: AGPL-3.0-only
import { revisionAuthorshipLabel, revisionReviewLabel } from './revisionProvenance'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { GitMerge, Bot, History } from 'lucide-react'
import { useRevisions, byDomain, type RevisionEntry } from '@/hooks/useRevisions'
import { CollapsibleSection } from '@/components/ui/CollapsibleSection'
import { FormattedDate } from '@/lib/format'
import { roleButtonClass } from '@/components/grammar'

interface ContentUpdatesFeedProps {
  /** Filter to a specific domain; omit for all domains */
  domain?: string
  /** Max entries to show */
  limit?: number
  /** Section title */
  title?: string
  /** Default collapsed state */
  defaultCollapsed?: boolean
}

function UpdateRow({ r }: { r: RevisionEntry }) {
  return (
    <div className="flex items-start gap-2 py-1.5">
      {r.authored_by_llm ? (
        <Bot
          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent"
          aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
        />
      ) : (
        <GitMerge
          className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground"
          aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-foreground line-clamp-1">
          {r.scope_summary || r.change_type.replace(/_/g, ' ')}
        </p>
        <p className="text-xs text-muted-foreground">
          {revisionReviewLabel(r)} · <FormattedDate value={r.merge_timestamp} />
        </p>
      </div>
    </div>
  )
}

export function ContentUpdatesFeed({
  domain,
  limit = 5,
  title = 'Recent Updates',
  defaultCollapsed = true,
}: ContentUpdatesFeedProps) {
  const { revisions, isLoading } = useRevisions()

  const entries = useMemo(() => {
    const filtered = domain ? byDomain(revisions, domain) : revisions
    return filtered.slice(0, limit)
  }, [revisions, domain, limit])

  if (isLoading || entries.length === 0) return null

  const rows = (
    <>
      <div className="divide-y divide-border">
        {entries.map((r, i) => (
          <UpdateRow key={`${r.pr_number}-${i}`} r={r} />
        ))}
      </div>
      <Link to="/revisions" className={roleButtonClass('quiet', true)}>
        View all revisions
      </Link>
    </>
  )

  // A page that draws its own heading passes an empty title: the rows then show as they are,
  // with no collapsible header (a header with no words has no name for a screen reader).
  if (!title) return rows

  return (
    <CollapsibleSection
      title={title}
      icon={<History className="w-4 h-4 text-muted-foreground" />}
      defaultOpen={!defaultCollapsed}
    >
      {rows}
    </CollapsibleSection>
  )
}

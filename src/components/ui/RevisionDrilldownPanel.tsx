// SPDX-License-Identifier: AGPL-3.0-only
import {
  revisionAuthorshipLabel,
  revisionReviewLabel,
  hasCommitReference,
  nonCommitReferenceLabel,
  formatRevisionDate,
} from './revisionProvenance'
import { Expander, RecordViewer, type ViewerRecord } from '@/components/grammar'
import toast from 'react-hot-toast'
import { createPortal } from 'react-dom'
import { GitMerge, Bot } from 'lucide-react'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { revisionHistoryQuestion } from './revisionAssistantQuestions'
import { byRecord, type RevisionEntry, type FieldChange } from '@/hooks/useRevisions'
import { BypassChip } from '@/components/ui/BypassChip'
import { diffList, isListColumn } from '@/utils/listDiff'

interface RevisionDrilldownPanelProps {
  domain: string
  entityId: string
  entityLabel: string
  revisions: RevisionEntry[]
  onClose: () => void
  /** The entity's CLEAN canonical link (e.g. `/library?ref=FIPS-203`). When
   *  given, the panel carries a Share for it: the panel covers the parent
   *  overlay's own Share. History itself has no URL; the link reopens the item. */
  sharePath?: string
}

function ChangeTypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    data_update: 'bg-status-info/10 text-status-info',
    content_review: 'bg-status-success/10 text-status-success',
    schema_change: 'bg-status-warning/10 text-status-warning',
    enrichment: 'bg-accent/10 text-accent',
  }
  const cls = colors[type] ?? 'bg-muted text-muted-foreground'
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${cls}`}>
      {type.replace(/_/g, ' ')}
    </span>
  )
}

function ListDiffPills({ before, after }: { before: string | null; after: string | null }) {
  const d = diffList(before, after)
  if (d.ordered.length === 0) {
    return <span className="text-xs text-muted-foreground italic">(empty)</span>
  }
  return (
    <div className="flex flex-wrap gap-1">
      {d.ordered.map((tok, i) => {
        const cls =
          tok.status === 'added'
            ? 'bg-status-success/15 text-status-success border-status-success/30'
            : tok.status === 'removed'
              ? 'bg-status-error/10 text-status-error border-status-error/30 line-through'
              : 'bg-muted text-muted-foreground border-border'
        const prefix = tok.status === 'added' ? '+ ' : tok.status === 'removed' ? '− ' : ''
        return (
          <span
            key={`${tok.status}-${tok.token}-${i}`}
            className={`text-xs font-mono px-1.5 py-0.5 rounded border ${cls}`}
            title={`${tok.status}: ${tok.token}`}
          >
            {prefix}
            {tok.token}
          </span>
        )
      })}
    </div>
  )
}

function ScalarDiff({ before, after }: { before: string | null; after: string | null }) {
  const beforeStr = (before ?? '').trim()
  const afterStr = (after ?? '').trim()
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-xs">
      <span className="text-status-error font-mono shrink-0">before</span>
      <span className="font-mono text-foreground/80 break-all">
        {beforeStr || <em className="text-muted-foreground">∅</em>}
      </span>
      <span className="text-status-success font-mono shrink-0">after</span>
      <span className="font-mono text-foreground break-all">
        {afterStr || <em className="text-muted-foreground">∅</em>}
      </span>
    </div>
  )
}

function FieldChangeRow({ change }: { change: FieldChange }) {
  return (
    <div className="py-1.5 first:pt-0 last:pb-0 border-t border-border/50 first:border-t-0">
      <div className="flex items-baseline gap-2">
        <code className="text-xs font-mono text-accent shrink-0">{change.field}</code>
        {change.record_id && (
          <span className="text-xs text-muted-foreground truncate">{change.record_id}</span>
        )}
      </div>
      <div className="mt-1">
        {isListColumn(change.field) ? (
          <ListDiffPills before={change.before} after={change.after} />
        ) : (
          <ScalarDiff before={change.before} after={change.after} />
        )}
      </div>
    </div>
  )
}

function RevisionRow({ r, entityId }: { r: RevisionEntry; entityId: string }) {
  const recordChanges = r.field_changes?.filter((c) => c.record_id === entityId) ?? []
  const offlineSuffix =
    r.approval_method === 'offline' && r.approved_via ? ` via ${r.approved_via}` : ''

  return (
    <div className="py-2.5 border-b border-border last:border-0">
      <div className="flex items-start justify-between gap-2">
        {/* flex-wrap + a shrinkable suffix: `approved_via` is free text and
            runs to a full sentence, which as a `shrink-0` span overran the
            merge date to its right. */}
        <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
          {r.authored_by_llm ? (
            <Bot
              className="w-3.5 h-3.5 shrink-0 text-accent"
              aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
            />
          ) : (
            <GitMerge
              className="w-3.5 h-3.5 shrink-0 text-muted-foreground"
              aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
            />
          )}
          <span className="text-sm text-foreground truncate">{revisionReviewLabel(r)}</span>
          {offlineSuffix && (
            <span className="text-xs text-muted-foreground min-w-0 break-words">
              {offlineSuffix}
            </span>
          )}
        </div>
        <time dateTime={r.merge_timestamp} className="text-xs text-muted-foreground shrink-0">
          {formatRevisionDate(r.merge_timestamp)}
        </time>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-1 ml-5">
        {typeof r.authored_by_llm === 'boolean' && (
          <span className="text-xs text-muted-foreground">
            {r.authored_by_llm ? 'Drafted with an AI model' : 'Not drafted with an AI model'}
          </span>
        )}
        <ChangeTypeBadge type={r.change_type} />
        <BypassChip revision={r} />
        {r.pr_number > 0 ? (
          <a
            href={`https://github.com/pqctoday-org/pqctoday-hub/pull/${r.pr_number}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline"
          >
            <GitMerge className="w-3 h-3" />#{r.pr_number}
          </a>
        ) : hasCommitReference(r.merge_sha) ? (
          <>
            <a
              href={`https://github.com/pqctoday-org/pqctoday-hub/commit/${r.merge_sha}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline font-mono"
            >
              <GitMerge className="w-3 h-3" />
              {r.merge_sha.slice(0, 7)}
            </a>
            <Expander compact title="What this means">
              Recorded Git reference; commit availability is not checked here.
            </Expander>
          </>
        ) : (
          <span className="text-xs text-muted-foreground break-words [overflow-wrap:anywhere]">
            {nonCommitReferenceLabel(r.merge_sha)}
          </span>
        )}
        {r.rows_affected !== null && (
          <span className="text-xs text-muted-foreground">{r.rows_affected} rows</span>
        )}
        {r.confidence_delta !== null && r.confidence_delta !== 0 && (
          <span
            className={`text-xs ${r.confidence_delta > 0 ? 'text-status-success' : 'text-status-error'}`}
          >
            {r.confidence_delta > 0 ? '+' : ''}
            {r.confidence_delta} confidence
          </span>
        )}
      </div>
      {r.scope_summary && (
        <p className="text-xs text-muted-foreground ml-5 mt-0.5 line-clamp-2">{r.scope_summary}</p>
      )}
      {recordChanges.length > 0 && (
        <div className="ml-5 mt-2 p-2 rounded border border-border bg-muted/20 space-y-1">
          <p className="type-eyebrow text-muted-foreground">
            {recordChanges.length} field change{recordChanges.length !== 1 ? 's' : ''}
          </p>
          {recordChanges.map((c, i) => (
            <FieldChangeRow key={`${c.record_id}-${c.field}-${i}`} change={c} />
          ))}
        </div>
      )}
    </div>
  )
}

export function RevisionDrilldownPanel({
  domain,
  entityId,
  entityLabel,
  revisions,
  onClose,
  sharePath,
}: RevisionDrilldownPanelProps) {
  const matches = byRecord(revisions, domain, entityId)
  const ask = useAskAssistant()

  // R-Depth: the history is a record, so it opens in the one record viewer (it used to be its own
  // drawer). The history rows are the viewer's detail panel, in the same words and order.
  const record: ViewerRecord = {
    tag: `REVISIONS:${domain}:${entityId}`,
    typeLabel: 'Revision history',
    title: entityLabel,
    summary:
      matches.length === 0
        ? 'No revision records found.'
        : `${matches.length} revision${matches.length !== 1 ? 's' : ''} · sorted newest first`,
    identityNote: `${domain} · revision history`,
    detail:
      matches.length === 0 ? undefined : (
        <div>
          {matches.map((r, i) => (
            <RevisionRow key={`${r.pr_number}-${i}`} r={r} entityId={entityId} />
          ))}
        </div>
      ),
    // The history is not in the knowledge file: an empty list keeps the viewer from looking one up.
    related: [],
    href: sharePath,
  }

  const copyLink = () => {
    const url = sharePath ? `${window.location.origin}${sharePath}` : window.location.href
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success('Link copied'))
      .catch(() => toast.error('Could not copy the link'))
  }

  // On the page body, as the drawer was: the record viewer it is opened from does not hold it.
  return createPortal(
    <RecordViewer
      record={record}
      onClose={onClose}
      onAskAssistant={() => ask(revisionHistoryQuestion(domain, entityId, entityLabel))}
      onCopyLink={copyLink}
      onOpenRelated={() => {}}
    />,
    document.body
  )
}

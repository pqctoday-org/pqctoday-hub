// SPDX-License-Identifier: AGPL-3.0-only
import {
  revisionAuthorshipLabel,
  revisionReviewLabel,
  hasCommitReference,
  nonCommitReferenceLabel,
  formatRevisionDate,
} from './revisionProvenance'
import { Expander } from '@/components/grammar'
import { useRef } from 'react'
import { X, GitMerge, Bot } from 'lucide-react'
import FocusLock from 'react-focus-lock'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { byRecord, type RevisionEntry, type FieldChange } from '@/hooks/useRevisions'
import { Button } from '@/components/ui/button'
import { BypassChip } from '@/components/ui/BypassChip'
import { diffList, isListColumn } from '@/utils/listDiff'
import { ItemShareButton, itemShareTitle } from '@/components/common/ItemShareButton'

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
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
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
  const panelRef = useRef<HTMLDivElement>(null)

  // Esc closes only this panel, not the drawer / pop-up it was opened from.
  useOverlayEscape(true, onClose, { rootRef: panelRef })
  useBodyScrollLock(true)

  // aria-modal promises focus stays inside; FocusLock keeps that promise.
  // It is opened from inside other focus-locked overlays (framework drawer /
  // pop-ups): react-focus-lock hands focus to the most recently activated
  // lock and gives it back to the parent's lock when this one unmounts.
  return (
    <FocusLock returnFocus>
      <div
        className="fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-label={`Revision history for ${entityLabel}`}
      >
        {/* backdrop */}
        <div className="absolute inset-0 bg-scrim/60" onClick={onClose} aria-hidden="true" />
        {/* panel */}
        <div
          ref={panelRef}
          className="relative z-10 w-full max-w-md bg-card border-l-2 border-ink flex flex-col h-full"
        >
          <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground capitalize">
                {domain} · revision history
              </p>
              <h2 className="type-section-title truncate">{entityLabel}</h2>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {sharePath && (
                <ItemShareButton title={itemShareTitle(entityLabel)} path={sharePath} />
              )}
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close panel">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-2">
            {matches.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No revision records found.
              </p>
            ) : (
              <>
                <p className="text-xs text-muted-foreground pb-2">
                  {matches.length} revision{matches.length !== 1 ? 's' : ''} · sorted newest first
                </p>
                {matches.map((r, i) => (
                  <RevisionRow key={`${r.pr_number}-${i}`} r={r} entityId={entityId} />
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </FocusLock>
  )
}

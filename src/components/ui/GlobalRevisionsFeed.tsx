// SPDX-License-Identifier: AGPL-3.0-only
import {
  revisionReviewStatus,
  revisionAuthorshipLabel,
  revisionReviewLabel,
  hasCommitReference,
  nonCommitReferenceLabel,
} from './revisionProvenance'
import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { GitMerge, Bot } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useRevisions, byRecord, type RevisionEntry } from '@/hooks/useRevisions'
import { bypassNote } from './BypassChip'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { conceptXwalkData } from '@/data/conceptXwalkData'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { revisionAssistantQuestion } from './revisionAssistantQuestions'
import { PERSONA_REVISION_DOMAINS } from '@/data/personaConfig'
import { applyPersonaSort } from './applyPersonaSort'
import { formatDate } from '@/lib/format'
import {
  BlockFrame,
  Chip,
  DataTable,
  EmptyState,
  FilterRow,
  ListFooter,
  RecordViewer,
  RoleButton,
  useRecordParam,
  verbLabel,
  type DataColumn,
  type ViewerRecord,
  Expander,
} from '@/components/grammar'

// Label lookup: pt_id / moduleId / xwalkId → human-readable name. Built lazily to avoid circular dependency crashes.
let entityLabelsCache: Map<string, string> | null = null
function getEntityLabels(): Map<string, string> {
  if (entityLabelsCache) return entityLabelsCache
  const m = new Map<string, string>()
  if (WORKSHOP_TOOLS) for (const t of WORKSHOP_TOOLS) m.set(t.pt_id, t.name)
  if (MODULE_CATALOG) for (const [id, mod] of Object.entries(MODULE_CATALOG)) m.set(id, mod.title)
  if (conceptXwalkData)
    for (const x of conceptXwalkData) m.set(x.xwalkId, `${x.fromConcept} → ${x.toConcept}`)
  entityLabelsCache = m
  return m
}

// ADDED 2026-08-01: timeline, leaders, trusted-sources, vendors, multi,
// rag-index were live domain='...' values in revisions.jsonl that this list
// never named — those entries could never be shown or filtered on, even
// though useRevisions/byDomain would happily return them. A domain with zero
// current entries is harmless here: chipDomains (below) already hides any
// chip with no matching revisions, so listing every domain the data model
// supports costs nothing and just stops future entries from being silently
// invisible again.
export const ALL_DOMAINS = [
  'module',
  'tool',
  'library',
  'compliance',
  'migrate',
  'threats',
  'algorithms',
  'timeline',
  'leaders',
  'trusted-sources',
  'vendors',
  'rag-index',
  'multi',
  'data',
  // ADDED 2026-09-17: live since 08-27 (one hand-written entry) and now
  // written by emit_revision.py --data-edit; was invisible here until now.
  'industry-landscape',
]

interface GlobalRevisionsFeedProps {
  /** Limit to specific domains; omit for all */
  domains?: string[]
  /** Maximum entries to show before "Show 25 more" */
  pageSize?: number
  className?: string
  /** When set, show only revisions for this entity */
  entityFilter?: string
  /** Limit to a domain, independently of entityFilter */
  domainFilter?: string
  /** Keep the open revision in the address (?open=) and the area filter in ?domain=. The page does; a feed inside another page does not. */
  urlState?: boolean
}

const RevisionArtifactLinks = lazy(() => import('./RevisionArtifactLinks'))

/** The calendar day the author recorded, whatever the reader's time zone. */
export const dayOf = (timestamp: string): string => /^\d{4}-\d{2}-\d{2}/.exec(timestamp)?.[0] ?? ''

/** An area slug in words: "trusted-sources" reads "Trusted sources". */
export const domainWords = (slug: string): string => {
  const words = slug.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const changeWords = (r: RevisionEntry) => r.change_type.replace(/_/g, ' ')

/** Who wrote the change: the icon the reader and a screen reader get beside the review word. */
function AuthorshipMark({ r }: { r: RevisionEntry }) {
  return r.authored_by_llm ? (
    <Bot
      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
      aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
    />
  ) : (
    <GitMerge
      className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
      aria-label={revisionAuthorshipLabel(r.authored_by_llm)}
    />
  )
}

export function ReviewCell({ r }: { r: RevisionEntry }) {
  const offline =
    r.approval_method === 'offline' && r.approved_via ? ` · via ${r.approved_via}` : ''
  return (
    <span className="flex items-start gap-2">
      <AuthorshipMark r={r} />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {revisionReviewLabel(r)}
        {offline}
      </span>
    </span>
  )
}

export function ReferenceCell({ r }: { r: RevisionEntry }) {
  const link =
    'text-primary-legible underline underline-offset-2 inline-flex min-h-[24px] items-center'
  if (r.pr_number > 0)
    return (
      <a
        href={`https://github.com/pqctoday-org/pqctoday-hub/pull/${r.pr_number}`}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
        onClick={(e) => e.stopPropagation()}
      >
        PR #{r.pr_number}
      </a>
    )
  if (hasCommitReference(r.merge_sha))
    return (
      <>
        <a
          href={`https://github.com/pqctoday-org/pqctoday-hub/commit/${r.merge_sha}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${link} type-code`}
          onClick={(e) => e.stopPropagation()}
        >
          {r.merge_sha.slice(0, 7)}
        </a>
        {/* The row opens the record on click: this toggle must not. */}
        <div role="presentation" onClick={(e) => e.stopPropagation()}>
          <Expander compact title="What this means">
            Recorded Git reference; commit availability is not checked here.
          </Expander>
        </div>
      </>
    )
  return <span className="[overflow-wrap:anywhere]">{nonCommitReferenceLabel(r.merge_sha)}</span>
}

/**
 * The revision log's state, shared by the feed (inside other pages) and the Revisions page: the
 * filtered and paged rows, the area facet, the persona ordering, the table columns and the record the
 * viewer holds.
 */
export function useRevisionLog({
  domains,
  pageSize = 25,
  entityFilter,
  domainFilter,
  urlState = false,
}: Pick<
  GlobalRevisionsFeedProps,
  'domains' | 'pageSize' | 'entityFilter' | 'domainFilter' | 'urlState'
>) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { revisions, isLoading, error, retry } = useRevisions()
  const availableDomains = domains ?? ALL_DOMAINS
  const [localDomain, setLocalDomain] = useState<string | null>(null)
  const [urlOpen, setUrlOpen] = useRecordParam()
  const [localOpen, setLocalOpen] = useState<string | null>(null)
  const openTag = urlState ? urlOpen : localOpen
  const setOpenTag = urlState ? setUrlOpen : setLocalOpen
  const scopeKey = JSON.stringify([domainFilter, entityFilter, localDomain])
  const [pagination, setPagination] = useState({ scopeKey, page: 1 })
  const page = pagination.scopeKey === scopeKey ? pagination.page : 1
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const [personaSortActive, setPersonaSortActive] = useState(true)

  // A domain facet that can never surface a result is a dead end, not a filter —
  // hide it until at least one entry in that domain has actually been logged.
  const domainCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of revisions) {
      counts.set(r.domain, (counts.get(r.domain) ?? 0) + 1)
    }
    return counts
  }, [revisions])
  const chipDomains = useMemo(
    () => availableDomains.filter((d) => (domainCounts.get(d) ?? 0) > 0),
    [availableDomains, domainCounts]
  )

  // Domains the active persona cares about. Empty when no persona is selected,
  // when the user has dismissed the persona pill, or when the persona's
  // priority list is intentionally empty (researcher).
  const personaDomains = useMemo<readonly string[]>(() => {
    if (!selectedPersona || !personaSortActive) return []
    // eslint-disable-next-line security/detect-object-injection
    return PERSONA_REVISION_DOMAINS[selectedPersona] ?? []
  }, [selectedPersona, personaSortActive])

  const activeDomain = domainFilter ?? localDomain

  const filtered = useMemo(() => {
    // REMOVED 2026-08-01: this used to drop every merge_sha==='baseline'
    // entry unconditionally (81 of 143 as of the audit that found this) —
    // a badge could claim a review the feed had no visible record of.
    // Baseline entries are now shown with an "Initial import" label
    // instead of a PR/commit link, rather than hidden.
    const base = entityFilter
      ? byRecord(revisions, domainFilter ?? '', entityFilter)
      : revisions.filter((r) => !activeDomain || r.domain === activeDomain)

    // When entityFilter is active the entries are already scoped to one
    // record, so persona sort is a no-op.
    if (entityFilter) return base
    return applyPersonaSort(base, personaDomains)
  }, [revisions, entityFilter, domainFilter, activeDomain, personaDomains])

  // One address per revision: the area, the day, the commit, and a count when those repeat.
  const tags = useMemo(() => {
    const seen = new Map<string, number>()
    const out = new Map<RevisionEntry, string>()
    for (const r of revisions) {
      const base = `${r.domain}:${dayOf(r.merge_timestamp)}:${String(r.merge_sha).slice(0, 12)}`
      const n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      out.set(r, n ? `${base}:${n}` : base)
    }
    return out
  }, [revisions])
  const tagOf = useCallback((r: RevisionEntry) => tags.get(r) ?? '', [tags])

  const visible = filtered.slice(0, page * pageSize)

  const setDomain = (slug: string | null) => {
    setPagination({ scopeKey, page: 1 })
    if (urlState) navigate({ pathname, search: slug ? `?domain=${slug}` : '' }, { replace: true })
    else setLocalDomain(slug)
  }

  const columns: DataColumn<RevisionEntry>[] = [
    {
      key: 'date',
      header: 'Date',
      phone: 'meta',
      className: 'whitespace-nowrap',
      render: (r) => formatDate(dayOf(r.merge_timestamp) || null, 'day'),
    },
    {
      key: 'area',
      header: 'Area',
      phone: 'meta',
      phoneText: (r) =>
        [
          r.domain,
          changeWords(r),
          r.record_ids?.[0],
          r.pr_number > 0 ? `PR #${r.pr_number}` : 'No PR recorded',
        ]
          .filter(Boolean)
          .join(' · '),
      render: (r) => `${r.domain} · ${changeWords(r)}`,
    },
    {
      key: 'item',
      header: 'Item',
      phone: 'meta',
      className: 'min-w-[10rem]',
      render: (r) =>
        r.record_ids && r.record_ids.length > 0 ? (
          <span className="type-code [overflow-wrap:anywhere]">
            {r.record_ids[0]}
            {r.record_ids.length > 1 ? ` +${r.record_ids.length - 1} more` : ''}
          </span>
        ) : null,
    },
    { key: 'summary', header: 'What changed', phone: 'title', render: (r) => r.scope_summary },
    {
      key: 'review',
      header: 'Review',
      phone: 'status',
      render: (r) => (
        <span className="flex items-center gap-2" title={revisionReviewLabel(r)}>
          <AuthorshipMark r={r} />
          <Chip family="evidence" word={revisionReviewStatus(r)} />
        </span>
      ),
    },
    {
      key: 'reference',
      header: 'Reference',
      className: 'min-w-[7rem]',
      render: (r) => (
        <span className="flex flex-col">
          <ReferenceCell r={r} />
          {r.pr_number <= 0 && (
            <span className="type-small text-muted-foreground">No PR recorded</span>
          )}
        </span>
      ),
    },
  ]

  const openRevision =
    visible.find((r) => tagOf(r) === openTag) ?? revisions.find((r) => tagOf(r) === openTag)
  // Ask Assistant: about the one lesson or tool the open revision changed; otherwise it only opens the chat.
  const askAssistant = useAskAssistant()
  const askAboutOpen = () => {
    const question = openRevision
      ? revisionAssistantQuestion(openRevision, (id) => getEntityLabels().get(id))
      : null
    if (question) askAssistant(question)
    else useRightPanelStore.getState().open('chat')
  }
  const viewerRecord: ViewerRecord | null = openRevision
    ? (() => {
        const r = openRevision
        const note = bypassNote(r)
        return {
          tag: tagOf(r),
          typeLabel: 'Revision',
          title: r.scope_summary,
          issuedBy: undefined,
          date: formatDate(dayOf(r.merge_timestamp) || null, 'day'),
          summary:
            typeof r.rows_affected === 'number'
              ? `${r.rows_affected} affected ${r.rows_affected === 1 ? 'row' : 'rows'} recorded.`
              : undefined,
          detail: (
            <div className="flex flex-col gap-2">
              <Suspense fallback={<p role="status">Loading affected record links…</p>}>
                <RevisionArtifactLinks revision={r} />
              </Suspense>
              {r.record_ids && r.record_ids.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Records changed">
                  {r.record_ids.map((id) => (
                    <li key={id}>
                      <RoleButton
                        emphasis="quiet"
                        dense
                        title={getEntityLabels().get(id)}
                        onClick={() =>
                          navigate(`/revisions?domain=${r.domain}&entity=${encodeURIComponent(id)}`)
                        }
                      >
                        <span className="type-code [overflow-wrap:anywhere]">{id}</span>
                      </RoleButton>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
          sourceAndTrust: (
            <div className="flex flex-col gap-1 type-small">
              <ReviewCell r={r} />
              <span>
                <ReferenceCell r={r} />
              </span>
              {note && (
                <span className="flex flex-col gap-1">
                  <Chip family="category" word={note.short} className="self-start" />
                  <span className="text-muted-foreground">{note.tooltip}</span>
                </span>
              )}
            </div>
          ),
        }
      })()
    : null

  return {
    revisions,
    isLoading,
    error,
    retry,
    chipDomains,
    domainCounts,
    activeDomain,
    setDomain,
    selectedPersona,
    personaSortActive,
    setPersonaSortActive,
    personaDomains,
    filtered,
    visible,
    showMore: () => setPagination({ scopeKey, page: page + 1 }),
    tagOf,
    openTag,
    setOpenTag,
    columns,
    viewerRecord,
    askAboutOpen,
    navigate,
  }
}

export function GlobalRevisionsFeed({
  domains,
  pageSize = 25,
  className = '',
  entityFilter,
  domainFilter,
  urlState = false,
}: GlobalRevisionsFeedProps) {
  const {
    revisions,
    isLoading,
    error,
    retry,
    chipDomains,
    domainCounts,
    activeDomain,
    setDomain,
    selectedPersona,
    personaSortActive,
    setPersonaSortActive,
    personaDomains,
    filtered,
    visible,
    showMore,
    tagOf,
    openTag,
    setOpenTag,
    columns,
    viewerRecord,
    askAboutOpen,
    navigate,
  } = useRevisionLog({ domains, pageSize, entityFilter, domainFilter, urlState })

  if (isLoading) {
    return (
      <div className={className}>
        <BlockFrame title="revision history" hideTitle status="loading" />
      </div>
    )
  }

  if (error) {
    return (
      <div className={className}>
        <BlockFrame title="revision history" hideTitle status="error" onRetry={retry} />
        <p className="type-small text-muted-foreground">{error}</p>
      </div>
    )
  }

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {entityFilter || domainFilter ? (
        <div className="flex flex-wrap items-center gap-2 type-small">
          <RoleButton emphasis="quiet" dense onClick={() => navigate('/revisions')}>
            ← All revisions
          </RoleButton>
          <span className="text-muted-foreground">/</span>
          <span className="type-code text-foreground">{entityFilter ?? 'Domain scope'}</span>
          {domainFilter && (
            <span className="text-muted-foreground capitalize">({domainFilter})</span>
          )}
        </div>
      ) : (
        chipDomains.length > 1 && (
          <>
            <FilterRow
              facetKey="domain"
              facets={chipDomains.map((d) => ({
                slug: d,
                label: domainWords(d),
                count: domainCounts.get(d) ?? 0,
              }))}
              value={activeDomain}
              onFacetChange={setDomain}
            />
            {selectedPersona && personaSortActive && personaDomains.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-2 type-small text-muted-foreground"
                aria-label="Persona ranking active"
              >
                <span>
                  Prioritised for{' '}
                  <span className="capitalize text-foreground">{selectedPersona}</span>:{' '}
                  <span className="text-foreground">{personaDomains.join(' · ')}</span>
                </span>
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => setPersonaSortActive(false)}
                  aria-label="Disable persona ranking for this session"
                >
                  {verbLabel('close')}
                </RoleButton>
              </div>
            )}
          </>
        )
      )}

      {visible.length === 0 ? (
        revisions.length === 0 ? (
          <EmptyState thing="revision records" reason="not-recorded" />
        ) : (
          <BlockFrame
            title="revision history"
            hideTitle
            status="empty"
            emptyThing="revision records"
            activeFilter={activeDomain ? `Area: ${activeDomain}` : undefined}
            onClearFilters={activeDomain && !entityFilter ? () => setDomain(null) : undefined}
          />
        )
      ) : (
        <>
          <DataTable
            title="Revisions"
            hideTitle
            columns={columns}
            rows={visible}
            getTag={tagOf}
            onOpen={setOpenTag}
            openTag={openTag}
          />
          <ListFooter shown={visible.length} total={filtered.length} onShowMore={showMore} />
        </>
      )}

      <RecordViewer
        record={viewerRecord}
        onClose={() => setOpenTag(null)}
        onAskAssistant={askAboutOpen}
        onCopyLink={(tag) =>
          void navigator.clipboard
            ?.writeText(`${window.location.origin}/revisions?open=${encodeURIComponent(tag)}`)
            .catch(() => undefined)
        }
        onOpenRelated={() => undefined}
      />
    </div>
  )
}

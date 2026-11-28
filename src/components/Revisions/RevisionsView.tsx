// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Revisions page, as the list shape (decisions 111, 114, 115). First screen: the header (one
 * line; the honesty text is the notice band, its More holds the rest), the lens (the Role pill:
 * "Prioritised for <role>", All roles shows the log in date order), the one filter row (area pills,
 * search), the At a glance tiles (updates in the last 30 days, the busiest areas), then the table.
 * The area facet column lists every area with its count. A row opens the one record viewer, whose
 * affected-records list and "Open current record" links are the trust function of the page.
 */
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  BlockFrame,
  DataTable,
  LensBar,
  NoticeLine,
  PageHeader,
  RecordViewer,
  RoleButton,
  StatTiles,
  roleButtonClass,
  type ActiveFilter,
  type FacetColumnGroup,
} from '@/components/grammar'
import { ListPageFrame } from '@/components/shared/ListPageFrame'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import type { RevisionEntry } from '@/hooks/useRevisions'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { PERSONAS } from '@/data/learningPersonas'
import { domainWords, useRevisionLog } from '@/components/ui/GlobalRevisionsFeed'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 25

/** The areas with the most logged updates in the last `windowDays` days. */
function recentRevisionSummary(
  revisions: RevisionEntry[],
  windowDays = 30
): { count: number; top: { domain: string; count: number }[] } | null {
  const cutoff = Date.now() - windowDays * 86400000
  const recent = revisions.filter((r) => {
    const t = new Date(r.merge_timestamp).getTime()
    return !Number.isNaN(t) && t >= cutoff
  })
  if (recent.length === 0) return null
  const byDomain = new Map<string, number>()
  for (const r of recent) byDomain.set(r.domain, (byDomain.get(r.domain) ?? 0) + 1)
  const top = [...byDomain.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([domain, count]) => ({ domain, count }))
  return { count: recent.length, top }
}

export function RevisionsView() {
  const [searchParams] = useSearchParams()
  const entityFilter = searchParams.get('entity') ?? undefined
  const domainFilter = searchParams.get('domain') ?? undefined
  const forYou = usePersonaForYou('/revisions')
  const phoneGutter = usePhoneGutter()
  const isPhone = useIsMobileShell()
  const [query, setQuery] = useState('')

  const log = useRevisionLog({
    pageSize: PAGE_SIZE,
    entityFilter,
    domainFilter,
    urlState: true,
  })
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
    tagOf,
    openTag,
    setOpenTag,
    columns,
    viewerRecord,
    navigate,
  } = log

  // The search narrows the loaded log by what a reader sees: the summary, the area, the changed records.
  const needle = query.trim().toLowerCase()
  const matched = useMemo(
    () =>
      needle
        ? filtered.filter((r) =>
            `${r.scope_summary} ${r.domain} ${r.change_type} ${(r.record_ids ?? []).join(' ')}`
              .toLowerCase()
              .includes(needle)
          )
        : filtered,
    [filtered, needle]
  )
  // The table pages itself, 25 rows at a time; a new filter starts it again at the first page.
  const scopeKey = JSON.stringify([activeDomain, needle, entityFilter, domainFilter])

  const summary = useMemo(() => recentRevisionSummary(revisions), [revisions])
  const scoped = !!(entityFilter || domainFilter)

  const header = (
    <PageHeader
      eyebrow="Revisions"
      forYou={forYou}
      title="Content Revisions"
      titleClassName="page-title"
      count={revisions.length > 0 ? { value: revisions.length, unit: 'revisions' } : undefined}
      summary="This feed shows recorded changes to Hub content and data."
    />
  )

  const notice = (
    <>
      <NoticeLine
        text="A named reviewer, recorded approval method or source link alone does not establish an independent human review or confirm that the changed claim is accurate."
        more={
          <div className="flex flex-col gap-2">
            <p>
              Entries show the authorship, reviewer and approval-method metadata available for each
              change; missing metadata does not establish review. See our{' '}
              <Link to="/editorial-independence" className="text-primary-legible underline">
                editorial-independence policy
              </Link>{' '}
              for how changes are approved.
            </p>
            <p>
              Use each record to inspect what changed and the references supplied. A named reviewer,
              recorded approval method or source link alone does not establish an independent human
              review or confirm that the changed claim is accurate.
            </p>
          </div>
        }
      />
      {scoped && (
        <div data-notice className="flex flex-wrap items-center gap-2 type-small">
          <RoleButton emphasis="quiet" dense onClick={() => navigate('/revisions')}>
            ← All revisions
          </RoleButton>
          <span className="text-muted-foreground">/</span>
          <span className="type-code text-foreground">{entityFilter ?? 'Domain scope'}</span>
          {domainFilter && (
            <span className="text-muted-foreground capitalize">({domainFilter})</span>
          )}
        </div>
      )}
    </>
  )

  // The reader's role puts its areas first; the pill shows it and All roles returns to date order (decision 47).
  const prioritised = !!selectedPersona && personaSortActive && personaDomains.length > 0
  const lensFor = () => (
    <LensBar
      groupNotMapped
      order={['Role']}
      dimensions={[
        { dimension: 'NICE area', available: false, options: [], value: null },
        {
          dimension: 'Role',
          available: !!selectedPersona && personaDomains.length > 0,
          options: [],
          value: null,
          control:
            selectedPersona && personaDomains.length > 0 ? (
              <FilterDropdown
                pill="Role"
                items={[
                  { id: 'All', label: 'Show all in date order' },
                  {
                    id: selectedPersona,
                    label: `Prioritised for ${PERSONAS[selectedPersona].label}`,
                  },
                ]}
                selectedId={prioritised ? selectedPersona : 'All'}
                onSelect={(id) => setPersonaSortActive(id !== 'All')}
                defaultLabel="All roles"
                ariaLabel="Role"
              />
            ) : undefined,
        },
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Geography', available: false, options: [], value: null },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => undefined}
    />
  )

  const areaFacets = chipDomains.map((d) => ({
    slug: d,
    label: domainWords(d),
    count: domainCounts.get(d) ?? 0,
  }))
  const facets: FacetColumnGroup[] =
    scoped || areaFacets.length < 2
      ? []
      : [
          {
            id: 'area',
            title: 'Area',
            active: !!activeDomain,
            items: areaFacets.map((f) => ({
              id: f.slug,
              label: f.label,
              count: f.count,
              pressed: activeDomain === f.slug,
              emphasis: prioritised && personaDomains.includes(f.slug),
              title:
                prioritised && personaDomains.includes(f.slug)
                  ? `Prioritised for ${PERSONAS[selectedPersona!].label}`
                  : undefined,
              onToggle: (on: boolean) => setDomain(on ? f.slug : null),
            })),
          },
        ]

  const clearAll = () => {
    setDomain(null)
    setQuery('')
  }
  const activeFilters: ActiveFilter[] = [
    ...(activeDomain && !scoped
      ? [
          {
            id: 'area',
            label: `Area: ${domainWords(activeDomain)}`,
            onClear: () => setDomain(null),
          },
        ]
      : []),
    ...(needle ? [{ id: 'q', label: `Search: ${query.trim()}`, onClear: () => setQuery('') }] : []),
  ]

  const tiles = summary ? (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="logged updates in the last 30 days"
      tiles={[
        {
          id: 'recent',
          label: 'Logged updates',
          value: summary.count.toLocaleString('en-GB'),
          hint: 'in the last 30 days',
        },
        ...summary.top.map((t) => ({
          id: t.domain,
          label: domainWords(t.domain),
          value: t.count.toLocaleString('en-GB'),
          hint: 'in the last 30 days',
          action: 'See the list ›',
          pressed: activeDomain === t.domain,
          onSelect: () => setDomain(activeDomain === t.domain ? null : t.domain),
        })),
      ]}
    />
  ) : undefined

  const main = isLoading ? (
    <BlockFrame title="Revision log" hideTitle={false} status="loading" />
  ) : error ? (
    <>
      <BlockFrame title="Revision log" hideTitle={false} status="error" onRetry={retry} />
      <p className="type-small text-muted-foreground">{error}</p>
    </>
  ) : revisions.length === 0 ? (
    <BlockFrame
      title="Revision log"
      hideTitle={false}
      status="empty"
      emptyThing="revision records"
      emptyReason="not-recorded"
    />
  ) : (
    <DataTable
      key={scopeKey}
      title="Revision log"
      hideTitle={false}
      aside={
        <a href="/data/revisions.jsonl" className={cn(roleButtonClass('quiet', true), 'type-code')}>
          Raw feed
        </a>
      }
      columns={columns}
      rows={matched}
      getTag={tagOf}
      onOpen={setOpenTag}
      openTag={openTag}
      pageSize={PAGE_SIZE}
      emptyThing="revision records"
      activeFilter={
        activeDomain && !scoped
          ? `Area: ${domainWords(activeDomain)}`
          : needle
            ? 'Search'
            : undefined
      }
      onClearFilters={activeFilters.length > 0 ? clearAll : undefined}
    />
  )

  return (
    <ListPageFrame
      chrome={{
        header,
        notice,
        lensFor,
        isPhone,
        className: cn('animate-fade-in', phoneGutter),
      }}
      roleNarrows
      pills={
        scoped || areaFacets.length < 2
          ? undefined
          : {
              facetKey: 'domain',
              label: 'Area',
              facets: areaFacets,
              value: activeDomain ?? null,
              onChange: setDomain,
              maxVisible: 4,
            }
      }
      search={{ value: query, onChange: setQuery, label: 'Search revisions' }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={facets}
      facetsLabel="Filter the revisions"
      main={main}
      viewer={
        <RecordViewer
          record={viewerRecord}
          onClose={() => setOpenTag(null)}
          onAskAssistant={() => useRightPanelStore.getState().open('chat')}
          onCopyLink={(tag) =>
            void navigator.clipboard
              ?.writeText(`${window.location.origin}/revisions?open=${encodeURIComponent(tag)}`)
              .catch(() => undefined)
          }
          onOpenRelated={() => undefined}
        />
      }
    />
  )
}

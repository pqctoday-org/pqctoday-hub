// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The AI side of the Threats page (`/threats?side=ai`): the same page, table and viewer as the
 * quantum side, over the AI attack records. With no record published it says so and shows none.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { threatsAiCopy, threatsHeading } from '@/components/cataloguePageCopy'
import {
  Chip,
  DataTable,
  FacetColumn,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  RecordList,
  SortControl,
  type ActiveFilter,
  type DataColumn,
  type FacetColumnGroup,
} from '@/components/grammar'
import { AI_ATTACK_KIND_LABEL, AI_ATTACK_KINDS } from '@/data/aiAttackKinds'
import {
  AI_ATTACK_BASES,
  AI_ATTACK_SEVERITIES,
  aiHadPart,
  loadAiAttackRecords,
  type AiAttackBasis,
  type AiAttackRecord,
} from '@/data/aiAttackRecords'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { THREAT_SECTORS } from '@/data/threatRowRules'
import {
  savedIndustryLabel,
  savedSectors,
  sectorsFromLink,
  UNKNOWN_SECTOR_MESSAGE,
} from './threatSectorLink'
import {
  AI_ATTACK_BASIS_LABEL,
  AI_PART_LABEL,
  DEVELOPING_LABEL,
  aiAttackSourceLabel,
  caseDate,
} from './aiAttackLabels'
import { getIndustryIcon } from './threatsHelper'
import { ListLandscapeLink, ThreatListStatus } from './ThreatListStatus'
import { ThreatSideSwitch } from './ThreatSideSwitch'
import { aiListNewLine } from './aiListNew'
import { unknownLinkValues, withoutUnknown } from './unknownLinkValues'
import { aiAttacksHref, severityFromParam, severitySlug, threatIdParam } from './threatsUrlParams'

const AiAttackViewer = lazy(() =>
  import('./AiAttackViewer').then((m) => ({ default: m.AiAttackViewer }))
)

/** "AI was the method · Nov 2026", where the two have no column of their own. */
const partAndDate = (r: AiAttackRecord) => `${AI_PART_LABEL[r.aiPart]} · ${caseDate(r)}`
/** The kind of attack in words, or '' for a case without one. */
const kindWords = (r: AiAttackRecord) =>
  // eslint-disable-next-line security/detect-object-injection -- closed union
  (r.kinds ?? []).map((k) => AI_ATTACK_KIND_LABEL[k]).join(' · ')

const COLUMNS: DataColumn<AiAttackRecord>[] = [
  {
    key: 'title',
    header: 'Case',
    render: (r) => (
      <span className="flex flex-col gap-0.5">
        <span className="type-body font-semibold break-words">{r.title}</span>
        <code className="type-code text-muted-foreground">{r.id}</code>
        {/* Below 1280 px what AI was and the date have no column of their own. */}
        <span className="type-small text-muted-foreground xl:hidden">{partAndDate(r)}</span>
        {kindWords(r) && <span className="type-small text-muted-foreground">{kindWords(r)}</span>}
        {r.developing && <span className="type-small text-status-warning">{DEVELOPING_LABEL}</span>}
      </span>
    ),
    phone: 'title',
    phoneText: (r) => (r.developing ? `${r.title} (${DEVELOPING_LABEL.toLowerCase()})` : r.title),
    className: 'min-w-[170px]',
  },
  {
    key: 'industry',
    header: 'Industry',
    render: (r) => (
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true">{getIndustryIcon(r.industry, 14)}</span>
        {r.industry}
      </span>
    ),
    className: 'min-w-[110px]',
  },
  {
    key: 'severity',
    header: 'Severity',
    render: (r) => <Chip family="severity" word={r.severity} />,
    phone: 'status',
  },
  {
    key: 'part',
    header: 'Part of AI',
    render: (r) => <span className="break-words">{AI_PART_LABEL[r.aiPart]}</span>,
    // Below 1280 px it stands under the title.
    className: 'min-w-[96px] max-xl:hidden',
  },
  {
    key: 'basis',
    header: 'Basis and source',
    render: (r) => (
      <span className="flex flex-col items-start gap-1">
        <Chip family="category" word={AI_ATTACK_BASIS_LABEL[r.basis]} />
        <span className={r.sourceKind === 'vendor' ? 'text-status-warning' : undefined}>
          {aiAttackSourceLabel(r)}
        </span>
      </span>
    ),
  },
  {
    key: 'date',
    header: 'Date',
    render: (r) => caseDate(r),
    className: 'whitespace-nowrap max-xl:hidden',
  },
]

/**
 * Beside an open record there is room for what tells rows apart: the case with its date, its industry
 * and its severity. The open record gives the rest.
 */
const COLUMNS_BESIDE_RECORD: DataColumn<AiAttackRecord>[] = COLUMNS.filter((c) =>
  ['title', 'industry', 'severity'].includes(c.key)
).map((c) =>
  c.key === 'title'
    ? {
        ...c,
        render: (r) => (
          <span className="flex flex-col gap-0.5">
            <span className="type-body font-semibold break-words">{r.title}</span>
            <code className="type-code text-muted-foreground">{r.id}</code>
            <span className="type-small text-muted-foreground">{partAndDate(r)}</span>
            {kindWords(r) && (
              <span className="type-small text-muted-foreground">{kindWords(r)}</span>
            )}
          </span>
        ),
      }
    : c
)

/** The orders the list offers; the first is the page's own. */
const SORTS = [
  { id: 'severity', label: 'Severity, most urgent first' },
  { id: 'newest', label: 'Newest case first' },
  { id: 'industry', label: 'Industry A–Z' },
] as const

/** The search: every word must be somewhere in the case. */
const matchesCase = (r: AiAttackRecord, query: string): boolean => {
  const text = [
    r.id,
    r.title,
    r.attackSummary,
    r.impact,
    r.industry,
    r.sourceTitle,
    AI_PART_LABEL[r.aiPart],
    AI_ATTACK_BASIS_LABEL[r.basis],
    kindWords(r),
  ]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

/** The two part-of-AI filters; a case of both kinds is in each. */
const AI_PART_FILTERS = ['method', 'target'] as const

export function AiAttacksView({ records: given }: { records?: readonly AiAttackRecord[] }) {
  const phoneGutter = usePhoneGutter(false)
  const [params, setParams] = useSearchParams()
  const records = useMemo(() => loadAiAttackRecords(given), [given])

  const industries = useMemo<string[]>(
    () => [...new Set(records.map((r) => r.industry))].sort(),
    [records]
  )
  // The same reading of a sector link as the quantum side: current names, old names and slugs.
  const { sectors: named, unknown } = sectorsFromLink(params.get('industry'))
  // The industry saved with the reader's role narrows this side as it does the quantum side, until
  // the reader clears it, or follows a link to a case outside it.
  const storeIndustries = usePersonaStore((s) => s.selectedIndustries)
  const saved = savedSectors(storeIndustries, industries)
  const [savedOff, setSavedOff] = useState(() => {
    const linked = records.find((r) => r.id === threatIdParam(params))
    return linked !== undefined && !saved.includes(linked.industry)
  })
  const industryIsSaved = !params.get('industry') && !savedOff && saved.length > 0
  const chosenIndustries = industryIsSaved ? saved : named.filter((s) => industries.includes(s))
  const wantedWithoutCase = named.filter((s) => !industries.includes(s))
  const sectorsWithoutCase = THREAT_SECTORS.filter((s) => !industries.includes(s))
  const part = AI_PART_FILTERS.find((p) => p === params.get('part')?.toLowerCase()) ?? null
  // Only the kinds that some case is of: with none there is no filter, and the key does nothing.
  const kinds = AI_ATTACK_KINDS.filter((k) => records.some((r) => r.kinds?.includes(k)))
  const kind = kinds.find((k) => k === params.get('kind')?.toLowerCase()) ?? null
  const basis: AiAttackBasis | null =
    AI_ATTACK_BASES.find((b) => b === params.get('basis')?.toLowerCase()) ?? null
  const severity = severityFromParam(params.get('severity'), AI_ATTACK_SEVERITIES)
  const query = params.get('q') ?? ''
  const sort = SORTS.find((s) => s.id === params.get('sort'))?.id ?? 'severity'
  const isPhone = useIsMobileShell()
  const openId = threatIdParam(params)
  const newLine = aiListNewLine()
  const unknownValues =
    records.length > 0
      ? unknownLinkValues(params, [
          { key: 'kind', name: 'kind of attack', known: () => kind !== null },
          { key: 'part', name: 'part of AI', known: () => part !== null },
          { key: 'basis', name: 'basis', known: () => basis !== null },
          { key: 'severity', name: 'severity', known: () => severity !== null },
          {
            key: 'sort',
            name: 'sort order',
            known: (v) => SORTS.some((s) => s.id === v),
            instead: 'the most urgent cases come first',
          },
          // With no sector known at all, a line of its own says so.
          {
            key: 'industry',
            name: 'industry',
            known: () => unknown.length === 0 || named.length === 0,
            unknownPart: unknown.join(', '),
            instead: 'it is left out',
          },
        ])
      : null
  const openRecord = openId ? records.find((r) => r.id === openId) : undefined

  /** Write some keys and leave the rest; opening a record is a step Back undoes. */
  const write = (changes: Record<string, string | null>, push = false) => {
    if ('industry' in changes) setSavedOff(true)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('side', 'ai')
        // Older links name the record with ?id= or ?threat=: closing or changing it clears those too.
        if ('open' in changes) {
          next.delete('id')
          next.delete('threat')
        }
        for (const [k, v] of Object.entries(changes)) {
          if (v) next.set(k, v)
          else next.delete(k)
        }
        return next
      },
      { replace: !push }
    )
  }

  /** One test for every filter; the count of a filter leaves that filter out. */
  const passes = (r: AiAttackRecord, skip?: 'industry' | 'severity' | 'basis' | 'part' | 'kind') =>
    (skip === 'industry' ||
      chosenIndustries.length === 0 ||
      chosenIndustries.includes(r.industry)) &&
    (skip === 'severity' || !severity || r.severity === severity) &&
    (skip === 'basis' || !basis || r.basis === basis) &&
    (skip === 'part' || !part || aiHadPart(r, part)) &&
    (skip === 'kind' || !kind || !!r.kinds?.includes(kind)) &&
    (!query.trim() || matchesCase(r, query.trim()))
  // `records` comes most urgent first; the sort is stable, so equal records keep that order.
  const rows = records
    .filter((r) => passes(r))
    .sort((a, b) =>
      sort === 'newest'
        ? b.date.localeCompare(a.date)
        : sort === 'industry'
          ? a.industry.localeCompare(b.industry)
          : 0
    )

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const subject = {
      category: 'threat-endorsement' as const,
      resourceType: 'Threats Page',
      resourceId: 'Threats page: AI',
      resourceDetails:
        '**Page:** Threats, AI side: cases in which AI helped the attacker or was the target.',
      pageUrl: aiAttacksHref(),
    }
    setPageActions({
      title: threatsHeading.title,
      endorseUrl: buildEndorsementUrl({ ...subject, title: 'Endorse: Threats page (AI)' }),
      endorseLabel: 'Threats Page',
      endorseResourceType: 'Threats',
      flagUrl: buildFlagUrl({ ...subject, title: 'Flag: Threats page (AI)' }),
      flagLabel: 'Threats Page',
      flagResourceType: 'Threats',
    })
    return () => clearPageActions()
  }, [])

  const clearAll = () =>
    write({ industry: null, basis: null, part: null, kind: null, severity: null, q: null })
  const activeFilters: ActiveFilter[] = [
    ...(industryIsSaved
      ? [
          {
            id: 'industry:saved',
            label: savedIndustryLabel(storeIndustries, chosenIndustries),
            onClear: () => write({ industry: null }),
          },
        ]
      : chosenIndustries.map((ind) => ({
          id: `industry:${ind}`,
          label: `Industry: ${ind}`,
          onClear: () =>
            write({ industry: chosenIndustries.filter((x) => x !== ind).join(',') || null }),
        }))),
    ...(severity
      ? [
          {
            id: 'severity',
            label: `Severity: ${severity}`,
            onClear: () => write({ severity: null }),
          },
        ]
      : []),
    ...(query.trim()
      ? [{ id: 'q', label: `Search: ${query.trim()}`, onClear: () => write({ q: null }) }]
      : []),
    ...(basis
      ? [
          {
            id: 'basis',
            label: `Basis: ${AI_ATTACK_BASIS_LABEL[basis]}`,
            onClear: () => write({ basis: null }),
          },
        ]
      : []),
    ...(part
      ? [{ id: 'part', label: AI_PART_LABEL[part], onClear: () => write({ part: null }) }]
      : []),
    ...(kind
      ? [
          {
            id: 'kind',
            // eslint-disable-next-line security/detect-object-injection -- closed union
            label: `Kind of attack: ${AI_ATTACK_KIND_LABEL[kind]}`,
            onClear: () => write({ kind: null }),
          },
        ]
      : []),
  ]

  const search = {
    value: query,
    onChange: (v: string) => write({ q: v || null }),
    label: 'Search AI cases',
  }
  const severityFacets = {
    facetKey: 'severity',
    allLabel: 'All severities',
    facets: AI_ATTACK_SEVERITIES.filter((s) => records.some((r) => r.severity === s)).map((s) => ({
      slug: severitySlug(s),
      label: s,
      count: records.filter((r) => passes(r, 'severity') && r.severity === s).length,
    })),
    value: severity ? severitySlug(severity) : null,
    onFacetChange: (slug: string | null) => write({ severity: slug }),
  }
  const industryLens = (
    <FilterDropdown
      pill="Industry"
      items={industries.map((i) => ({ id: i, label: i }))}
      selectedId="All"
      onSelect={() => {}}
      multiSelectedIds={chosenIndustries}
      onMultiSelect={(ids) => write({ industry: ids.join(',') || null })}
      defaultLabel="Industry"
      ariaLabel="Industry"
    />
  )
  const facetGroups: FacetColumnGroup[] = [
    ...(kinds.length > 0
      ? [
          {
            id: 'kind',
            title: 'Kind of attack',
            active: kind !== null,
            items: kinds.map((k) => ({
              id: k,
              // eslint-disable-next-line security/detect-object-injection -- closed union
              label: AI_ATTACK_KIND_LABEL[k],
              count: records.filter((r) => passes(r, 'kind') && r.kinds?.includes(k)).length,
              pressed: kind === k,
              onToggle: (on: boolean) => write({ kind: on ? k : null }),
            })),
            children: records.some((r) => (r.kinds?.length ?? 0) > 1) ? (
              <p className="type-small text-muted-foreground">
                A case of two kinds is counted in both.
              </p>
            ) : undefined,
          },
        ]
      : []),
    {
      id: 'part',
      title: 'What AI was in the case',
      active: part !== null,
      items: AI_PART_FILTERS.map((p) => ({
        id: p,
        // eslint-disable-next-line security/detect-object-injection -- closed union
        label: AI_PART_LABEL[p],
        count: records.filter((r) => passes(r, 'part') && aiHadPart(r, p)).length,
        pressed: part === p,
        onToggle: (on: boolean) => write({ part: on ? p : null }),
      })),
      children: records.some((r) => r.aiPart === 'both') ? (
        <p className="type-small text-muted-foreground">
          A case in which AI was both is counted in both.
        </p>
      ) : undefined,
    },
    {
      id: 'basis',
      title: 'Basis',
      active: basis !== null,
      items: AI_ATTACK_BASES.map((b) => ({
        id: b,
        // eslint-disable-next-line security/detect-object-injection -- closed union
        label: AI_ATTACK_BASIS_LABEL[b],
        count: records.filter((r) => passes(r, 'basis') && r.basis === b).length,
        pressed: basis === b,
        onToggle: (on: boolean) => write({ basis: on ? b : null }),
      })),
    },
    {
      id: 'industry',
      title: 'Industry',
      active: chosenIndustries.length > 0,
      items: industries.map((ind) => ({
        id: ind,
        label: ind,
        count: records.filter((r) => passes(r, 'industry') && r.industry === ind).length,
        pressed: chosenIndustries.includes(ind),
        onToggle: (on: boolean) =>
          write({
            industry:
              (on ? [...chosenIndustries, ind] : chosenIndustries.filter((x) => x !== ind)).join(
                ','
              ) || null,
          }),
      })),
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the AI cases" />
  const filters = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {industryLens}
            <FilterRow {...severityFacets} />
            {facetColumn}
          </>
        }
        activeFilterCount={activeFilters.length}
        onClearAll={clearAll}
      />
      <div className="min-w-0 flex-1">
        <FilterRow facetKey="q" facets={[]} value={null} onFacetChange={() => {}} search={search} />
      </div>
    </div>
  ) : (
    <FilterRow {...severityFacets} lens={industryLens} search={search} />
  )
  const list = {
    title: 'AI cases',
    hideTitle: false,
    rows,
    onOpen: (id: string) => write({ open: id }, true),
    openTag: openRecord?.id ?? null,
    emptyThing: 'AI cases',
    activeFilter: activeFilters.map((f) => f.label).join(' · ') || undefined,
    onClearFilters: activeFilters.length > 0 ? clearAll : undefined,
    aside: (
      <SortControl
        value={sort}
        onChange={(id) => write({ sort: id === 'severity' ? null : id })}
        options={SORTS.map((o) => ({ ...o }))}
      />
    ),
  }

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      skipToMain={records.length > 0 ? 'Skip to the list' : undefined}
      reserveViewer
      facets={records.length > 0 && !isPhone ? facetColumn : undefined}
      facetsLabel="Filter the AI cases"
      header={
        <PageHeader
          title={threatsHeading.title}
          titleClassName="page-title"
          titleAside={<ThreatSideSwitch side="ai" />}
          count={{ value: records.length, unit: records.length === 1 ? 'AI case' : 'AI cases' }}
          decision={threatsAiCopy.decision}
          takeaway={threatsAiCopy.framing}
        />
      }
      notice={
        <>
          <NoticeLine compact text={threatsAiCopy.notice} />
          {openId && !openRecord && (
            <div data-notice>
              <DeepLinkNotice
                kind="not-found"
                message={`No AI case "${openId}" is published. The link may be mistyped, or the record is still being reviewed.`}
                onDismiss={() => write({ open: null })}
              />
            </div>
          )}
          {unknownValues && (
            <div data-notice>
              <DeepLinkNotice
                kind="not-found"
                message={unknownValues.message}
                onDismiss={() => write(withoutUnknown(unknownValues.keys, named))}
              />
            </div>
          )}
          {records.length > 0 && named.length === 0 && unknown.length > 0 && (
            <div data-notice>
              <DeepLinkNotice
                kind="not-found"
                message={UNKNOWN_SECTOR_MESSAGE}
                onDismiss={() => write({ industry: null })}
              />
            </div>
          )}
          {records.length > 0 && wantedWithoutCase.length > 0 && (
            <div data-notice>
              <DeepLinkNotice
                kind="not-found"
                message={`No AI case for ${wantedWithoutCase.join(', ')} yet: a case is added only when its source is saved in our libraries.${
                  chosenIndustries.length === 0 ? ' Showing all sectors.' : ''
                }`}
                onDismiss={() => write({ industry: chosenIndustries.join(',') || null })}
              />
            </div>
          )}
        </>
      }
      // With nothing published there is nothing to filter.
      filters={records.length > 0 ? filters : undefined}
      main={
        <div className="flex flex-col gap-2">
          {records.length === 0 ? (
            <div
              data-testid="ai-attacks-empty"
              className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card p-4"
            >
              <h2 className="type-section-title">AI cases</h2>
              <p className="type-body font-semibold">{threatsAiCopy.empty}</p>
              <p className="type-body text-muted-foreground">
                Until then, the{' '}
                <Link
                  to="/world?level=city&mode=ai"
                  className="text-primary underline underline-offset-2"
                >
                  City shows illustrative stories
                </Link>{' '}
                of AI-assisted attacks, and the{' '}
                <Link to="/ai" className="text-primary underline underline-offset-2">
                  AI library
                </Link>{' '}
                lists the documents we have on file.
              </p>
            </div>
          ) : (
            <>
              <ThreatListStatus
                shown={rows.length}
                total={records.length}
                noun="AI cases"
                filters={activeFilters}
                onClearAll={clearAll}
              />
              {newLine && (
                <p className="type-small font-semibold" data-testid="ai-list-new">
                  {newLine}
                </p>
              )}
              <p className="type-small text-muted-foreground">
                {threatsAiCopy.parts} {threatsAiCopy.coverage} {threatsAiCopy.severity}
              </p>
              <ListLandscapeLink industries={industryIsSaved ? [] : chosenIndustries} />
              {sectorsWithoutCase.length > 0 && activeFilters.length === 0 && (
                <p
                  className="type-small text-muted-foreground"
                  data-testid="ai-sectors-without-case"
                >
                  No case yet for: {sectorsWithoutCase.join('; ')}. We have not saved a source that
                  reports one.
                </p>
              )}
              {isPhone ? (
                <RecordList
                  {...list}
                  // Every case at once: a short list behind a "Show more" button hides half of it.
                  pageSize={records.length}
                  toRow={(r) => ({
                    tag: r.id,
                    title: r.title,
                    before: <Chip family="category" word={AI_ATTACK_BASIS_LABEL[r.basis]} />,
                    meta: [r.industry, caseDate(r)],
                    metaLimit: 2,
                    ladderOrder: true,
                    summary: r.attackSummary,
                    chips: (
                      <>
                        <Chip family="severity" word={r.severity} />
                        <Chip family="category" word={AI_PART_LABEL[r.aiPart]} />
                      </>
                    ),
                    details: (
                      <p className="type-small">
                        {kindWords(r) && `${kindWords(r)} · `}
                        {aiAttackSourceLabel(r)}
                        {r.developing && ` · ${DEVELOPING_LABEL}`}
                      </p>
                    ),
                  })}
                />
              ) : (
                <DataTable
                  {...list}
                  flowing
                  columns={openRecord ? COLUMNS_BESIDE_RECORD : COLUMNS}
                  getTag={(r) => r.id}
                />
              )}
            </>
          )}
        </div>
      }
      viewer={
        records.length > 0 ? (
          <Suspense fallback={null}>
            {openRecord && (
              <AiAttackViewer record={openRecord} onClose={() => write({ open: null })} />
            )}
          </Suspense>
        ) : undefined
      }
    />
  )
}

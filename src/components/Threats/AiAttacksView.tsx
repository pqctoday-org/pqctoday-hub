// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The AI side of the Threats page (`/threats?side=ai`): the same page, table and viewer as the
 * quantum side, over the AI attack records. With no record published it says so and shows none.
 */
import { lazy, Suspense, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { threatsAiCopy, threatsHeading } from '@/components/cataloguePageCopy'
import {
  Chip,
  DataTable,
  FacetPill,
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  type ActiveFilter,
  type DataColumn,
} from '@/components/grammar'
import {
  AI_ATTACK_BASES,
  aiHadPart,
  loadAiAttackRecords,
  type AiAttackBasis,
  type AiAttackRecord,
} from '@/data/aiAttackRecords'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { THREAT_SECTORS } from '@/data/threatRowRules'
import { sectorsFromLink, UNKNOWN_SECTOR_MESSAGE } from './threatSectorLink'
import {
  AI_ATTACK_BASIS_LABEL,
  AI_PART_LABEL,
  DEVELOPING_LABEL,
  aiAttackSourceLabel,
} from './aiAttackLabels'
import { getIndustryIcon } from './threatsHelper'
import { ThreatListStatus } from './ThreatListStatus'
import { ThreatSideSwitch } from './ThreatSideSwitch'
import { aiAttacksHref, threatIdParam } from './threatsUrlParams'

const AiAttackViewer = lazy(() =>
  import('./AiAttackViewer').then((m) => ({ default: m.AiAttackViewer }))
)

const COLUMNS: DataColumn<AiAttackRecord>[] = [
  {
    key: 'title',
    header: 'Case',
    render: (r) => (
      <span className="flex flex-col gap-0.5">
        <span className="type-body font-semibold break-words">{r.title}</span>
        <code className="type-code text-muted-foreground">{r.id}</code>
        {r.developing && <span className="type-small text-status-warning">{DEVELOPING_LABEL}</span>}
      </span>
    ),
    phone: 'title',
    phoneText: (r) => (r.developing ? `${r.title} (${DEVELOPING_LABEL.toLowerCase()})` : r.title),
    className: 'min-w-[190px]',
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
    // The only detail on a phone card: a second one would be cut off.
    phone: 'meta',
    phoneMeta: (r) => AI_PART_LABEL[r.aiPart],
    className: 'min-w-[96px]',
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
  { key: 'date', header: 'Date', className: 'whitespace-nowrap' },
  {
    key: 'impact',
    header: 'Impact',
    render: (r) => <span className="line-clamp-2 break-words">{r.impact}</span>,
    // Below 1280 px it would be cut off at the edge; the open record gives the whole text.
    className: 'min-w-[150px] max-xl:hidden',
  },
]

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
  const chosenIndustries = named.filter((s) => industries.includes(s))
  const wantedWithoutCase = named.filter((s) => !industries.includes(s))
  const sectorsWithoutCase = THREAT_SECTORS.filter((s) => !industries.includes(s))
  const part = AI_PART_FILTERS.find((p) => p === params.get('part')?.toLowerCase()) ?? null
  const basis: AiAttackBasis | null =
    AI_ATTACK_BASES.find((b) => b === params.get('basis')?.toLowerCase()) ?? null
  const openId = threatIdParam(params)
  const openRecord = openId ? records.find((r) => r.id === openId) : undefined

  /** Write some keys and leave the rest; opening a record is a step Back undoes. */
  const write = (changes: Record<string, string | null>, push = false) =>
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

  const inIndustry = records.filter(
    (r) => chosenIndustries.length === 0 || chosenIndustries.includes(r.industry)
  )
  const rows = inIndustry.filter(
    (r) => (!basis || r.basis === basis) && (!part || aiHadPart(r, part))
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

  const clearAll = () => write({ industry: null, basis: null, part: null })
  const activeFilters: ActiveFilter[] = [
    ...chosenIndustries.map((ind) => ({
      id: `industry:${ind}`,
      label: `Industry: ${ind}`,
      onClear: () =>
        write({ industry: chosenIndustries.filter((x) => x !== ind).join(',') || null }),
    })),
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
  ]

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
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
      filters={
        records.length > 0 ? (
          <FilterRow
            facetKey="basis"
            label="Basis"
            facets={AI_ATTACK_BASES.map((b) => ({
              slug: b,
              label: AI_ATTACK_BASIS_LABEL[b],
              count: inIndustry.filter((r) => r.basis === b).length,
            }))}
            value={basis}
            onFacetChange={(slug) => write({ basis: slug })}
            extra={AI_PART_FILTERS.map((p) => (
              <FacetPill
                key={p}
                label={AI_PART_LABEL[p]}
                count={inIndustry.filter((r) => aiHadPart(r, p)).length}
                pressed={part === p}
                onToggle={(on) => write({ part: on ? p : null })}
              />
            ))}
            lens={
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
            }
          />
        ) : undefined
      }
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
              <p className="type-small text-muted-foreground">
                {threatsAiCopy.parts} {threatsAiCopy.coverage} {threatsAiCopy.severity}
              </p>
              {sectorsWithoutCase.length > 0 && (
                <p
                  className="type-small text-muted-foreground"
                  data-testid="ai-sectors-without-case"
                >
                  No case yet for: {sectorsWithoutCase.join('; ')}. We have not saved a source that
                  reports one.
                </p>
              )}
              <DataTable
                title="AI cases"
                hideTitle={false}
                columns={COLUMNS}
                rows={rows}
                getTag={(r) => r.id}
                onOpen={(id) => write({ open: id }, true)}
                openTag={openRecord?.id ?? null}
                emptyThing="AI cases"
                activeFilter={activeFilters.map((f) => f.label).join(' · ') || undefined}
                onClearFilters={activeFilters.length > 0 ? clearAll : undefined}
              />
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

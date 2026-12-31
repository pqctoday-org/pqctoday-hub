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
  FilterRow,
  ListPage,
  NoticeLine,
  PageHeader,
  type ActiveFilter,
  type DataColumn,
} from '@/components/grammar'
import {
  AI_ATTACK_BASES,
  loadAiAttackRecords,
  type AiAttackBasis,
  type AiAttackRecord,
} from '@/data/aiAttackRecords'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { AI_ATTACK_BASIS_LABEL, DEVELOPING_LABEL, aiAttackSourceLabel } from './aiAttackLabels'
import { getIndustryIcon } from './threatsHelper'
import { ThreatSideSwitch } from './ThreatSideSwitch'
import { aiAttacksHref } from './threatsUrlParams'

const AiAttackViewer = lazy(() =>
  import('./AiAttackViewer').then((m) => ({ default: m.AiAttackViewer }))
)

const COLUMNS: DataColumn<AiAttackRecord>[] = [
  {
    key: 'title',
    header: 'Attack',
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
    phone: 'meta',
    phoneText: (r) => r.industry,
    className: 'min-w-[110px]',
  },
  {
    key: 'severity',
    header: 'Severity',
    render: (r) => <Chip family="severity" word={r.severity} />,
    phone: 'status',
  },
  {
    key: 'basis',
    header: 'Basis',
    render: (r) => <Chip family="category" word={AI_ATTACK_BASIS_LABEL[r.basis]} />,
    phone: 'meta',
    phoneText: (r) => AI_ATTACK_BASIS_LABEL[r.basis],
  },
  {
    key: 'source',
    header: 'Reported by',
    render: (r) => (
      <Chip
        family="category"
        tone={r.sourceKind === 'vendor' ? 'warn' : undefined}
        word={aiAttackSourceLabel(r)}
      />
    ),
    phone: 'meta',
    phoneText: aiAttackSourceLabel,
  },
  { key: 'date', header: 'Date', phoneText: (r) => r.date },
  {
    key: 'impact',
    header: 'Impact',
    render: (r) => <span className="line-clamp-2 break-words">{r.impact}</span>,
    className: 'min-w-[150px]',
  },
]

export function AiAttacksView({ records: given }: { records?: readonly AiAttackRecord[] }) {
  const phoneGutter = usePhoneGutter(false)
  const [params, setParams] = useSearchParams()
  const records = useMemo(() => loadAiAttackRecords(given), [given])

  const industries = useMemo(() => [...new Set(records.map((r) => r.industry))].sort(), [records])
  const wanted = (params.get('industry') ?? '').split(',').map((v) => v.trim().toLowerCase())
  const chosenIndustries = industries.filter((i) => wanted.includes(i.toLowerCase()))
  const basis: AiAttackBasis | null =
    AI_ATTACK_BASES.find((b) => b === params.get('basis')?.toLowerCase()) ?? null
  const openId = params.get('open')
  const openRecord = openId ? records.find((r) => r.id === openId) : undefined

  /** Write some keys and leave the rest; opening a record is a step Back undoes. */
  const write = (changes: Record<string, string | null>, push = false) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('side', 'ai')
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
  const rows = inIndustry.filter((r) => !basis || r.basis === basis)

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    const subject = {
      category: 'threat-endorsement' as const,
      resourceType: 'Threats Page',
      resourceId: 'Threats page: AI',
      resourceDetails: '**Page:** Threats, AI side: attacks in which AI helps the attacker.',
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

  const clearAll = () => write({ industry: null, basis: null })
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
  ]

  return (
    <ListPage
      className={cn('pb-24', phoneGutter)}
      header={
        <PageHeader
          title={threatsHeading.title}
          titleClassName="page-title"
          titleAside={<ThreatSideSwitch side="ai" />}
          count={{ value: records.length, unit: records.length === 1 ? 'AI attack' : 'AI attacks' }}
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
                message={`No AI attack record "${openId}" is published. The link may be mistyped, or the record is still being reviewed.`}
                onDismiss={() => write({ open: null })}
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
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      main={
        <div className="flex flex-col gap-2">
          {records.length === 0 ? (
            <div
              data-testid="ai-attacks-empty"
              className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card p-4"
            >
              <h2 className="type-section-title">AI attacks</h2>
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
              <p className="type-small text-muted-foreground">
                {threatsAiCopy.coverage} {threatsAiCopy.severity}
              </p>
              <DataTable
                title="AI attacks"
                hideTitle={false}
                columns={COLUMNS}
                rows={rows}
                getTag={(r) => r.id}
                onOpen={(id) => write({ open: id }, true)}
                openTag={openRecord?.id ?? null}
                pageSize={25}
                emptyThing="AI attacks"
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

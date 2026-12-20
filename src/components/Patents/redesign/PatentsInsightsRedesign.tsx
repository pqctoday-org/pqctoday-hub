// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Patents Insights tab, composed from the UX grammar (owner decision 57): two charts up front,
 * the filing years and the top assignees (block 5, each with its table form and a source line), and
 * every other breakdown in one closed "More breakdowns" section after them. Every bar is a button
 * that filters the Explore tab.
 */
import { useMemo } from 'react'
import {
  countBy,
  countByList,
  filingJurisdictionLabel,
  NIST_STATUS_LABELS,
} from '@/components/Patents/PatentsInsights'
import type { PatentItem, InsightsFilter } from '@/types/PatentTypes'
import { pqcCountingLabel, pqcCountingName } from '@/data/patentFilters'
import { patentsMetadata } from '@/data/patentsData'
import { formatDataSourceLine } from '@/lib/format'
import { ChartPanel, RoleButton } from '@/components/grammar'
import { ChartBlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { buildFlagUrl } from '@/utils/endorsement'

interface Props {
  patents: PatentItem[]
  onFilter: (filter: InsightsFilter) => void
  /** The filing year applied as a filter, so the chart can highlight it. */
  selectedYear?: number | null
}

const AGILITY_LABEL_TO_ID: Record<string, string> = {
  'Classical only': 'classical_only',
  Hybrid: 'hybrid',
  'PQC only': 'pqc_only',
  Negotiated: 'negotiated',
  Unclear: 'unclear',
}

const RELEVANCE_LABEL_TO_ID: Record<string, string> = {
  'Core invention': 'core_invention',
  'Dependent claim': 'dependent_claim_only',
  'Background only': 'background_only',
  None: 'none',
}

type Row = { label: string; value: number }

const sourceLine = (n: number) =>
  `Data source: ${
    patentsMetadata
      ? formatDataSourceLine(patentsMetadata.filename, patentsMetadata.lastUpdate)
      : 'patents file'
  } · ${n.toLocaleString('en-GB')} patents`

// The same definition the page's PQC scope uses.
const isPqc = (p: PatentItem) =>
  p.pqcAlgorithms.length > 0 ||
  p.cryptoAgilityMode === 'pqc_only' ||
  p.cryptoAgilityMode === 'hybrid'

function Breakdown({
  title,
  description,
  rows,
  total,
  onSelect,
  labelTransform = (l: string) => l,
}: {
  title: string
  description?: string
  rows: Row[]
  total: number
  onSelect?: (label: string) => void
  labelTransform?: (l: string) => string
}) {
  const shown = rows.map((r) => ({ label: labelTransform(r.label), value: r.value, raw: r.label }))
  return (
    <ChartPanel
      title={title}
      description={description}
      bars={shown.slice(0, 12).map(({ label, value }) => ({ label, value }))}
      table={{ columns: [title, 'Patents'], rows: shown.map((r) => [r.label, r.value]) }}
      source={sourceLine(total)}
      status={rows.length === 0 ? 'empty' : 'ready'}
      emptyThing="values"
      onSelectBar={
        onSelect
          ? (label) => onSelect(shown.find((s) => s.label === label)?.raw ?? label)
          : undefined
      }
    />
  )
}

function FilingYearChart({ patents, onFilter, selectedYear = null }: Props) {
  const total = patents.length
  const yearRows = useMemo(() => {
    const byYear = new Map<number, { pqc: number; classical: number }>()
    let counted = 0
    for (const p of patents) {
      if (!Number.isInteger(p.filingYear) || p.filingYear <= 0) continue
      counted += 1
      const cur = byYear.get(p.filingYear) ?? { pqc: 0, classical: 0 }
      if (isPqc(p)) cur.pqc += 1
      else cur.classical += 1
      byYear.set(p.filingYear, cur)
    }
    const years = [...byYear.keys()]
    const rows: { year: number; pqc: number; classical: number }[] = []
    if (years.length > 0)
      for (let y = Math.min(...years); y <= Math.max(...years); y++)
        rows.push({ year: y, ...(byYear.get(y) ?? { pqc: 0, classical: 0 }) })
    return { rows, counted, excluded: patents.length - counted }
  }, [patents])
  const hasClassical = yearRows.rows.some((r) => r.classical > 0)
  const first = yearRows.rows[0]?.year
  const last = yearRows.rows[yearRows.rows.length - 1]?.year
  const filingBars = yearRows.rows.map(({ year, pqc, classical }) => ({
    label: String(year),
    value: pqc + classical,
  }))
  const peakCount = Math.max(0, ...filingBars.map(({ value }) => value))
  const peakYears = new Intl.ListFormat('en-GB').format(
    filingBars.filter(({ value }) => value === peakCount).map(({ label }) => label)
  )

  const yearSpan = first != null ? (first === last ? String(first) : `${first}–${last}`) : null
  const coverageSummary = `${yearRows.counted.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} dated${
    yearRows.excluded > 0
      ? ` · ${yearRows.excluded.toLocaleString('en-GB')} without filing year`
      : ''
  }`

  return (
    <ChartPanel
      title="Patents by filing year"
      hideTitle={false}
      aside={[yearSpan, coverageSummary].filter(Boolean).join(' · ')}
      layout="columns"
      bars={filingBars}
      table={
        hasClassical
          ? {
              columns: ['Filing year', 'PQC patents', 'Classical patents', 'Patents'],
              rows: yearRows.rows.map((r) => [r.year, r.pqc, r.classical, r.pqc + r.classical]),
            }
          : {
              columns: ['Filing year', 'Patents'],
              rows: yearRows.rows.map((r) => [r.year, r.pqc + r.classical]),
            }
      }
      note={
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            {peakCount > 0 && (
              <>
                {yearRows.counted.toLocaleString('en-GB')} catalogue record
                {yearRows.counted === 1 ? '' : 's'} with filing year. The largest single-year count
                is {peakCount.toLocaleString('en-GB')} ({peakYears}).{' '}
              </>
            )}
            {yearRows.excluded > 0 && (
              <>
                {yearRows.excluded.toLocaleString('en-GB')} selected catalogue record
                {yearRows.excluded === 1 ? ' has' : 's have'} no usable filing year and{' '}
                {yearRows.excluded === 1 ? 'is' : 'are'} excluded from the chart.{' '}
              </>
            )}
            Selected catalogue records only; not a census of patent filings.
          </span>
          {yearRows.excluded > 0 && (
            <RoleButton
              type="button"
              emphasis="quiet"
              dense
              onClick={() => onFilter({ filingYear: 'undated' })}
            >
              Show {yearRows.excluded.toLocaleString('en-GB')} undated{' '}
              {yearRows.excluded === 1 ? 'record' : 'records'} ›
            </RoleButton>
          )}
        </span>
      }
      source={sourceLine(total)}
      selectedBar={selectedYear ? String(selectedYear) : null}
      onSelectBar={(label) => onFilter({ filingYear: selectedYear === +label ? undefined : label })}
      status={yearRows.rows.length === 0 ? 'empty' : 'ready'}
      emptyThing="patents"
    />
  )
}

function AssigneesChart({ patents, onFilter }: Props) {
  const total = patents.length
  const assignees = useMemo(() => countBy(patents, (p) => p.assignee || 'Unknown'), [patents])
  return (
    <ChartPanel
      title="Top assignees"
      hideTitle={false}
      aside={`${assignees.length.toLocaleString('en-GB')} organisations`}
      layout="bars"
      bars={assignees.slice(0, 8).map(({ label, value }) => ({ label, value }))}
      table={{
        columns: ['Assignee', 'Patents', 'Share of patents'],
        rows: assignees.map((a) => [
          a.label,
          a.value,
          `${total ? Math.round((a.value / total) * 100) : 0}%`,
        ]),
      }}
      note={
        assignees[0] ? (
          <>
            Top assignee: {assignees[0].label}, {assignees[0].value.toLocaleString('en-GB')}
          </>
        ) : undefined
      }
      source={sourceLine(total)}
      onSelectBar={(label) => onFilter({ assignee: label })}
      status={assignees.length === 0 ? 'empty' : 'ready'}
      emptyThing="assignees"
    />
  )
}

function chartReportUrl(title: string) {
  return buildFlagUrl({
    category: 'patent-endorsement',
    title: `Flag: ${title}`,
    resourceType: 'Patents Page',
    resourceId: 'PQC Patents',
    resourceDetails: `The ${title} chart could not load.`,
    pageUrl: '/patents',
  })
}

/** Each chart recovers independently so the other breakdown stays available. */
export function PatentsInsightsCharts(props: Props) {
  return (
    <>
      <ChartBlockBoundary
        title="Patents by filing year"
        errorThing="patents by filing year"
        reportUrl={chartReportUrl('Patents by filing year')}
      >
        <FilingYearChart {...props} />
      </ChartBlockBoundary>
      <ChartBlockBoundary
        title="Top assignees"
        errorThing="top assignees"
        reportUrl={chartReportUrl('Top assignees')}
      >
        <AssigneesChart {...props} />
      </ChartBlockBoundary>
    </>
  )
}

/** Every other breakdown, in live's compact grid: the content of the closed "More breakdowns" section. */
export function PatentsMoreBreakdowns({ patents, onFilter }: Props) {
  const total = patents.length
  const count = (key: (p: PatentItem) => boolean) => patents.filter(key).length
  const agility = useMemo<Row[]>(
    () =>
      Object.keys(AGILITY_LABEL_TO_ID)
        .map((label) => ({
          label,
          value: count((p) => p.cryptoAgilityMode === AGILITY_LABEL_TO_ID[label]),
        }))
        .filter((r) => r.value > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patents]
  )
  const relevance = useMemo<Row[]>(
    () =>
      Object.keys(RELEVANCE_LABEL_TO_ID)
        .map((label) => ({
          label,
          value: count((p) => p.quantumRelevance === RELEVANCE_LABEL_TO_ID[label]),
        }))
        .filter((r) => r.value > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patents]
  )
  const regionRows = useMemo(() => countBy(patents, (p) => filingJurisdictionLabel(p)), [patents])
  const quantumTech = useMemo(
    () =>
      countByList(patents, (p) => p.quantumTechnology).filter((r) => r.label && r.label !== 'none'),
    [patents]
  )
  const pqcAlgos = useMemo(
    () => countByList(patents, (p) => Array.from(new Set(p.pqcAlgorithms.map(pqcCountingName)))),
    [patents]
  )
  const classicalAlgos = useMemo(
    () => countByList(patents, (p) => p.classicalAlgorithms),
    [patents]
  )
  const domains = useMemo(() => countByList(patents, (p) => p.applicationDomain), [patents])
  const protocols = useMemo(() => countByList(patents, (p) => p.protocols), [patents])
  const threats = useMemo(() => countByList(patents, (p) => p.threatModel), [patents])
  const standards = useMemo(() => countByList(patents, (p) => p.standardsReferenced), [patents])
  const hardware = useMemo(() => countByList(patents, (p) => p.hardwareComponents), [patents])
  const strategies = useMemo(
    () => countBy(patents, (p) => p.migrationStrategy || 'unknown'),
    [patents]
  )
  const nistStatus = useMemo(
    () => countByList(patents, (p) => p.nistRoundStatus.map((n) => n.status)),
    [patents]
  )
  const unscore = (l: string) => l.replace(/_/g, ' ')

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Breakdown
        title="Crypto agility"
        rows={agility}
        total={total}
        onSelect={(l) => onFilter({ agility: AGILITY_LABEL_TO_ID[l] ?? l })}
      />
      <Breakdown
        title="Quantum relevance in claims"
        rows={relevance}
        total={total}
        onSelect={(l) => onFilter({ quantumRelevance: RELEVANCE_LABEL_TO_ID[l] ?? l })}
      />
      <Breakdown
        title="Records by filing office"
        description="Chart and filters count the same displayed records by their sourced publication/application office. They do not count every family filing, assignee headquarters or grant status."
        rows={regionRows}
        total={total}
        onSelect={(l) => onFilter({ region: l })}
      />
      <Breakdown
        title="Quantum hardware"
        rows={quantumTech}
        total={total}
        onSelect={(l) => onFilter({ quantumTech: l })}
      />
      <Breakdown
        title="PQC algorithm coverage"
        rows={pqcAlgos}
        total={total}
        onSelect={(l) => onFilter({ pqc: l })}
        labelTransform={pqcCountingLabel}
      />
      <Breakdown
        title="Classical algorithms replaced"
        rows={classicalAlgos}
        total={total}
        onSelect={(l) => onFilter({ classicalAlgorithm: l })}
      />
      <Breakdown
        title="Application domains"
        rows={domains}
        total={total}
        onSelect={(l) => onFilter({ domain: l })}
      />
      <Breakdown
        title="Protocol coverage"
        rows={protocols}
        total={total}
        onSelect={(l) => onFilter({ protocol: l })}
      />
      <Breakdown
        title="Threat models"
        rows={threats}
        total={total}
        onSelect={(l) => onFilter({ threatModel: l })}
      />
      <Breakdown
        title="Standards referenced"
        rows={standards}
        total={total}
        onSelect={(l) => onFilter({ standard: l })}
      />
      <Breakdown
        title="Hardware components"
        rows={hardware}
        total={total}
        onSelect={(l) => onFilter({ hardwareComponent: l })}
        labelTransform={unscore}
      />
      <Breakdown
        title="Migration strategy"
        rows={strategies}
        total={total}
        onSelect={(l) => onFilter({ migrationStrategy: l })}
        labelTransform={unscore}
      />
      <Breakdown
        title="NIST round status"
        rows={nistStatus}
        total={total}
        onSelect={(l) => onFilter({ nistStatus: l })}
        labelTransform={(l: string) => NIST_STATUS_LABELS[l] ?? l}
      />
    </div>
  )
}

/** The whole Insights content in one piece: the charts, then the other breakdowns. */
export function PatentsInsightsRedesign(props: Props) {
  return (
    <div className="flex flex-col gap-6">
      <PatentsInsightsCharts {...props} />
      <PatentsMoreBreakdowns {...props} />
    </div>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Patents Insights tab, composed from the UX grammar: the filing-year chart and four landscape
 * charts (block 5, each with a table form and a source line), the assignees as one list (block 1)
 * and the long-tail breakdowns in one closed accordion group (block 7). Every bar is a button that
 * filters the Explore tab; the assignee rows filter it by assignee.
 */
import { useMemo } from 'react'
import { PatentsFilingYearChart } from '@/components/Patents/PatentsFilingYearChart'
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
import { AccordionGroup, ChartPanel, RecordList } from '@/components/grammar'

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

function Breakdown({
  title,
  rows,
  total,
  onSelect,
  labelTransform = (l: string) => l,
}: {
  title: string
  rows: Row[]
  total: number
  onSelect?: (label: string) => void
  labelTransform?: (l: string) => string
}) {
  const shown = rows.map((r) => ({ label: labelTransform(r.label), value: r.value, raw: r.label }))
  return (
    <ChartPanel
      title={title}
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

export function PatentsInsightsRedesign({ patents, onFilter, selectedYear = null }: Props) {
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
  const years = useMemo(
    () =>
      countBy(
        patents.filter((p) => p.filingYear),
        (p) => String(p.filingYear)
      ).sort((a, b) => a.label.localeCompare(b.label)),
    [patents]
  )
  const regionRows = useMemo(() => countBy(patents, (p) => filingJurisdictionLabel(p)), [patents])
  const quantumTech = useMemo(
    () =>
      countByList(patents, (p) => p.quantumTechnology).filter((r) => r.label && r.label !== 'none'),
    [patents]
  )
  const assignees = useMemo(() => countBy(patents, (p) => p.assignee || 'Unknown'), [patents])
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
  const more = [
    {
      id: 'pqc',
      title: 'PQC algorithm coverage',
      rows: pqcAlgos,
      onSelect: (l: string) => onFilter({ pqc: l }),
      labelTransform: pqcCountingLabel,
    },
    {
      id: 'classical',
      title: 'Classical algorithms replaced',
      rows: classicalAlgos,
      onSelect: (l: string) => onFilter({ classicalAlgorithm: l }),
    },
    {
      id: 'domains',
      title: 'Application domains',
      rows: domains,
      onSelect: (l: string) => onFilter({ domain: l }),
    },
    {
      id: 'protocols',
      title: 'Protocol coverage',
      rows: protocols,
      onSelect: (l: string) => onFilter({ protocol: l }),
    },
    {
      id: 'threats',
      title: 'Threat models',
      rows: threats,
      onSelect: (l: string) => onFilter({ threatModel: l }),
    },
    {
      id: 'standards',
      title: 'Standards referenced',
      rows: standards,
      onSelect: (l: string) => onFilter({ standard: l }),
    },
    {
      id: 'hardware',
      title: 'Hardware components',
      rows: hardware,
      onSelect: (l: string) => onFilter({ hardwareComponent: l }),
      labelTransform: unscore,
    },
    {
      id: 'strategy',
      title: 'Migration strategy',
      rows: strategies,
      onSelect: (l: string) => onFilter({ migrationStrategy: l }),
      labelTransform: unscore,
    },
    {
      id: 'nist',
      title: 'NIST round status',
      rows: nistStatus,
      onSelect: (l: string) => onFilter({ nistStatus: l }),
      labelTransform: (l: string) => NIST_STATUS_LABELS[l] ?? l,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <ChartPanel
        title="Filing activity over time"
        bars={years.map(({ label, value }) => ({ label, value }))}
        table={{ columns: ['Filing year', 'Patents'], rows: years.map((y) => [y.label, y.value]) }}
        source={sourceLine(total)}
        onSelectBar={(label) =>
          onFilter({ filingYear: selectedYear === +label ? undefined : label })
        }
      >
        <PatentsFilingYearChart
          patents={patents}
          selectedYear={selectedYear}
          onYearClick={(year) => onFilter({ filingYear: year != null ? String(year) : undefined })}
        />
      </ChartPanel>

      <div className="grid gap-6 lg:grid-cols-2">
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
      </div>

      <RecordList
        title="Top assignees"
        rows={assignees}
        total={assignees.length}
        toRow={(a) => ({
          tag: `assignee:${a.label}`,
          title: a.label,
          meta: [`${a.value.toLocaleString('en-GB')} patents`],
        })}
        onOpen={(tag) => onFilter({ assignee: tag.slice('assignee:'.length) })}
      />

      <AccordionGroup
        title="More breakdowns"
        items={more.map((m) => ({
          id: m.id,
          title: m.title,
          content: (
            <Breakdown
              title={m.title}
              rows={m.rows}
              total={total}
              onSelect={m.onSelect}
              labelTransform={m.labelTransform}
            />
          ),
        }))}
      />

      <p className="type-small text-muted-foreground">
        Chart and filters count the same displayed records by their sourced publication/application
        office. They do not count every family filing, assignee headquarters or grant status. EP
        identifies the European Patent Office; WO identifies a PCT international publication, not a
        country. Records without established bibliography remain Unassigned.
      </p>
      <p className="type-small text-center text-muted-foreground">
        Patent data sourced from USPTO. For research and education — not legal, IP, or
        freedom-to-operate (FTO) advice.
      </p>
    </div>
  )
}

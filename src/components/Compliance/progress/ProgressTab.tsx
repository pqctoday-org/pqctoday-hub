// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Progress & landscape — "What is due next, and has anything already passed?", as the list shape.
 *
 * The main block is the Deadlines chart: one row per jurisdiction, a dot at each stated milestone
 * (a dot opens its framework). The At a glance tiles are the date classes (next stated date, passed,
 * ahead, no structured date); each filters the chart. The two lanes (block 8) "Dates already passed"
 * and "Ahead", the list of sources with no structured date, and the Landscape (standardization
 * bodies, certification schemes, compliance frameworks, by jurisdiction) are closed sections.
 * Every date comes from the structured `deadlineDates` column; nothing here parses prose, and
 * nothing is labelled overdue (see progressModel for why).
 */
import { JurisdictionFlags } from '@/components/common/JurisdictionFlags'
import { useMemo, useState, type ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import {
  Chip,
  EmptyState,
  LanesChart,
  RecordList,
  StatTiles,
  TimelineLanes,
  type ActiveFilter,
  type LaneItem,
  type LaneRow,
  type ShapeSection,
} from '@/components/grammar'
import {
  bindingDataPresent,
  getFrameworkById,
  type ComplianceFramework,
} from '@/data/complianceData'
import { bindingChipFor, bindingChipMeta } from '@/utils/bindingSplit'
import type { ObligationRow } from '../obligations/obligationsModel'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import {
  buildProgress,
  formatProgressAside,
  groupProgress,
  nextMilestone,
  summarizeProgressScope,
  type ProgressBucket,
  type ProgressEntry,
} from './progressModel'

interface ProgressTabProps {
  chrome: ComplianceChrome
  /** The register: the engine's rows for the chosen scope, or every active entry when none is set. */
  rows: ObligationRow[]
  onOpenDetail: (framework: ComplianceFramework) => void
  /** The Landscape (`ComplianceLandscape`), the page's element: it holds the pillar and region state. */
  landscape: ReactNode
  /** The Landscape section is open (a pillar or a CSWP.39 cross-walk jump chose a Landscape view). */
  landscapeOpen: boolean
  onLandscapeOpenChange: (open: boolean) => void
  /** Injected so the page and its tests agree on "now". */
  currentYear?: number
}

type DateClass = 'passed' | 'ahead' | 'undated'

/** The two lanes: this year's dates have not passed, so they run with the ones ahead. */
const LANES: { id: 'passed' | 'ahead'; buckets: ProgressBucket[] }[] = [
  { id: 'passed', buckets: ['passed'] },
  { id: 'ahead', buckets: ['thisYear', 'ahead'] },
]

const CLASS_LABEL: Record<DateClass, string> = {
  passed: 'Dates already passed',
  ahead: 'Ahead',
  undated: 'No structured date recorded',
}

const classOf = (e: ProgressEntry): DateClass =>
  e.bucket === 'passed' ? 'passed' : e.bucket === 'ongoing' ? 'undated' : 'ahead'

export function ProgressTab({
  chrome,
  rows,
  onOpenDetail,
  landscape,
  landscapeOpen,
  onLandscapeOpenChange,
  currentYear,
}: ProgressTabProps) {
  const year = currentYear ?? new Date().getFullYear()
  const today = useMemo(() => {
    const now = new Date()
    const start = Date.UTC(now.getUTCFullYear(), 0, 1)
    return now.getUTCFullYear() + (now.getTime() - start) / (365 * 86400000)
  }, [])
  const entries = useMemo(() => buildProgress(rows, year), [rows, year])
  // A binding source binds the reader only when the applicability engine puts it
  // in their mandatory tier; elsewhere the chip says it binds others.
  const inScopeIds = useMemo(
    () =>
      new Set(rows.filter((o) => o.scoped && o.tier === 'mandatory').map((o) => o.framework.id)),
    [rows]
  )
  const showBinding = bindingDataPresent()
  const next = useMemo(() => nextMilestone(entries, year), [entries, year])

  const [dateClass, setDateClass] = useState<DateClass | null>(null)
  const [jurisdiction, setJurisdiction] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [searchFocus, setSearchFocus] = useState(0)

  const needle = query.trim().toLowerCase()
  const inView = (e: ProgressEntry, skip?: 'class' | 'jurisdiction') =>
    (skip === 'class' || !dateClass || classOf(e) === dateClass) &&
    (skip === 'jurisdiction' ||
      !jurisdiction ||
      (jurisdiction === 'Not recorded'
        ? e.framework.countries.length === 0
        : e.framework.countries.includes(jurisdiction))) &&
    (!needle || `${e.framework.id} ${e.framework.label}`.toLowerCase().includes(needle))
  const shown = entries.filter((e) => inView(e))
  const scopeEntries = entries.filter((e) => inView(e, 'class'))
  const scopeSummary = summarizeProgressScope(scopeEntries)
  const classCount = (c: DateClass) => scopeEntries.filter((e) => classOf(e) === c).length

  const bindingChip = (entry: ProgressEntry) => {
    if (!showBinding) return null
    const chip = bindingChipFor(entry.framework.bindingStatus, inScopeIds.has(entry.framework.id))
    const meta = bindingChipMeta(chip)
    return (
      <span data-testid="progress-binding-chip">
        <Chip family="category" word={meta.chip} />
      </span>
    )
  }

  const open = (id: string) => {
    const fw = getFrameworkById(id)
    if (fw) onOpenDetail(fw)
  }

  // ── Deadlines chart: a row per jurisdiction, a dot per stated milestone ─────────────
  const dated = shown.filter((e) => e.year !== undefined)
  const laneRows = useMemo<LaneRow[]>(() => {
    const byCountry = new Map<string, ProgressEntry[]>()
    for (const e of dated) {
      const countries = e.framework.countries.length > 0 ? e.framework.countries : ['Not recorded']
      for (const c of countries) byCountry.set(c, [...(byCountry.get(c) ?? []), e])
    }
    return [...byCountry.entries()]
      .map(([country, list]) => ({
        id: country,
        label: country,
        icon: <JurisdictionFlags label={country} />,
        count: new Set(list.map((e) => e.framework.id)).size,
        marks: list.map((e, i) => ({
          id: `${country}-${e.framework.id}-${e.year}-${i}`,
          year: e.year as number,
          label: `${e.framework.label}${e.label ? ` — ${e.label}` : ''}`,
          tag: e.framework.id,
        })),
        bars: [],
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `dated` follows `shown`
  }, [entries, dateClass, jurisdiction, needle])
  const years = dated.map((e) => e.year as number)
  const yearFrom = Math.min(2024, ...years, year)
  const yearTo = Math.max(2030, ...years, year)

  const groups = useMemo(() => groupProgress(shown), [shown])
  const group = (bucket: ProgressBucket) => groups.find((g) => g.bucket === bucket)
  const lanes = LANES.map((lane) => {
    const lists = lane.buckets.flatMap((b) => group(b)?.entries ?? [])
    const first = group(lane.buckets[0])
    return {
      id: lane.id,
      label: CLASS_LABEL[lane.id],
      note: lane.id === 'passed' ? first?.note : group('ahead')?.note,
      items: lists
        .filter((e) => e.year !== undefined)
        .map((e, i): LaneItem => ({
          id: `${e.framework.id}-${e.year}-${i}`,
          label: `${e.framework.label}${e.label ? ` — ${e.label}` : ''}`,
          date: String(e.year),
          tag: e.framework.id,
          chips: bindingChip(e),
        })),
    }
  })
  const laneList = lanes.filter((l) => l.items.length > 0)
  const undatedEntries = group('ongoing')?.entries ?? []

  const clearAll = () => {
    setDateClass(null)
    setJurisdiction(null)
    setQuery('')
    setSearchFocus((n) => n + 1)
  }
  const activeFilters: ActiveFilter[] = [
    ...(dateClass
      ? [
          {
            id: 'class',
            label: `Dates: ${CLASS_LABEL[dateClass]}`,
            onClear: () => setDateClass(null),
          },
        ]
      : []),
    ...(jurisdiction
      ? [
          {
            id: 'jur',
            label: `Jurisdiction: ${jurisdiction}`,
            onClear: () => setJurisdiction(null),
          },
        ]
      : []),
  ]

  const tile = (c: DateClass) => ({
    id: c,
    label: CLASS_LABEL[c],
    value: classCount(c).toLocaleString('en-GB'),
    action: 'See the list ›',
    pressed: dateClass === c,
    onSelect: () => setDateClass(dateClass === c ? null : c),
  })
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={formatProgressAside(scopeSummary)}
      info={
        scopeSummary.multiPhaseOverlap > 0
          ? `Counts cover ${scopeSummary.uniqueFrameworks.toLocaleString('en-GB')} active rules and standards (matching Rules & standards). ${scopeSummary.multiPhaseOverlap} multi-phase entries have both passed and upcoming milestones and appear in both date buckets.`
          : undefined
      }
      tiles={[
        {
          id: 'next',
          label: 'Next stated date',
          value: next ? String(next.year) : 'None',
          hint: next ? `${next.framework.label}${next.label ? ` (${next.label})` : ''}` : undefined,
          action: next ? 'Open it ›' : undefined,
          onSelect: next ? () => onOpenDetail(next.framework) : undefined,
        },
        tile('passed'),
        tile('ahead'),
        tile('undated'),
      ]}
    />
  )

  const main =
    entries.length === 0 ? (
      <div className="flex flex-col gap-2">
        <EmptyState thing="dates" reason="not-recorded" />
        <p className="type-small text-muted-foreground">
          Set a country and a sector on Rules &amp; standards and the dates those instruments state
          will appear here.
        </p>
      </div>
    ) : (
      <LanesChart
        title="Deadlines"
        hideTitle={false}
        aside="Compare dates stated by sources associated with the selected profile. A past or upcoming date does not determine your organization's implementation status."
        rows={laneRows}
        yearFrom={yearFrom}
        yearTo={yearTo}
        today={today}
        rowWord="Jurisdiction"
        tick={1}
        limit={10}
        countWord="dated deadlines"
        emptyThing="dated deadlines"
        onOpen={open}
        onSelectRow={(id) => setJurisdiction(jurisdiction === id ? null : id)}
        legend="● milestone · dashed line: today. A dot opens its framework. Year read from each record's structured deadline dates."
        table={{
          columns: ['Jurisdiction', 'Instrument', 'Year', 'Stated as'],
          rows: dated
            .flatMap((e) =>
              (e.framework.countries.length > 0 ? e.framework.countries : ['Not recorded']).map(
                (c) => [c, e.framework.label, e.year as number, e.label ?? '']
              )
            )
            .sort(
              (a, b) => String(a[0]).localeCompare(String(b[0])) || Number(a[2]) - Number(b[2])
            ),
        }}
      />
    )

  const sections: ShapeSection[] = []
  if (laneList.length > 0)
    sections.push({
      id: 'dates',
      title: 'Dates already passed and ahead',
      summary: 'Each date with the wording its source used',
      count: dated.length,
      content: (
        <div className="flex flex-col gap-2">
          <p className="type-small">
            <Link to="/timeline" className="text-primary-legible underline underline-offset-2">
              Compare national roadmaps on Timeline
              <ExternalLink size={11} className="ml-0.5 inline" />
            </Link>
            <span className="text-muted-foreground">
              {' '}
              — that page answers what each country is doing; this lesson compares dates in the
              selected source set.
            </span>
          </p>
          {laneList.map((lane) => (
            <p key={lane.id} className="type-small text-muted-foreground">
              <span className="font-semibold text-foreground">{lane.label}.</span> {lane.note}
            </p>
          ))}
          <TimelineLanes
            title="Dated milestones"
            hideTitle
            lanes={laneList.map(({ id, label, items }) => ({ id, label, items }))}
            onOpen={open}
          />
        </div>
      ),
    })
  if (undatedEntries.length > 0)
    sections.push({
      id: 'undated',
      title: CLASS_LABEL.undated,
      summary: 'Listed so the absence of a date is visible',
      count: undatedEntries.length,
      content: (
        <div className="flex flex-col gap-1">
          <p className="type-small text-muted-foreground">{group('ongoing')?.note}</p>
          <RecordList
            title="No structured date recorded"
            hideTitle
            rows={undatedEntries}
            toRow={(e) => ({
              tag: e.framework.id,
              title: e.framework.label,
              meta:
                frameworkDateLine(e.framework).kind !== 'none'
                  ? [frameworkDateLine(e.framework).text]
                  : undefined,
              chips: bindingChip(e),
            })}
            onOpen={open}
          />
        </div>
      ),
    })
  sections.push({
    id: 'landscape',
    title: 'Landscape: where the rules come from',
    summary:
      'Standardization bodies, certification schemes and compliance frameworks, by jurisdiction',
    open: landscapeOpen,
    onOpenChange: onLandscapeOpenChange,
    content: landscape,
  })

  return (
    <ComplianceTabFrame
      chrome={chrome}
      pills={{
        facetKey: 'dates',
        label: 'Dates',
        facets: (['passed', 'ahead', 'undated'] as DateClass[]).map((c) => ({
          slug: c,
          label: CLASS_LABEL[c],
          count: classCount(c),
        })),
        value: dateClass,
        onChange: (slug) => setDateClass((slug as DateClass | null) ?? null),
        maxVisible: 3,
      }}
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search compliance',
        focusToken: searchFocus,
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      main={main}
      sections={sections}
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo, useCallback } from 'react'
import {
  Network,
  CreditCard,
  TrendingUp,
  ShieldCheck,
  CheckSquare,
  Square,
  X,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander, TagChip, RoleButton } from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { PAYMENT_NETWORKS } from '../data/paymentNetworkData'
import {
  compareCardCounts,
  comparePurchaseVolume,
  formatCardTotal,
  formatUsdBillions,
} from '../data/networkVolumeComparison'
import { RADAR_RUBRIC, RADAR_SCORES_NOTICE } from '../data/networkRadarRubric'
import {
  PQC_POSTURE_COLORS,
  PQC_POSTURE_LABELS,
  RADAR_AXES,
  type PaymentNetwork,
} from '../data/emvConstants'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const REGION_ITEMS = [
  { id: 'All', label: 'All Regions' },
  { id: 'Americas', label: 'Americas' },
  { id: 'Asia-Pacific', label: 'Asia-Pacific' },
]

const POSTURE_ITEMS = [
  { id: 'All', label: 'All Postures' },
  { id: 'prototype-testing', label: 'Prototype Testing' },
  { id: 'published-guidance', label: 'Published Guidance' },
  { id: 'readiness-program', label: 'Readiness Program' },
  { id: 'shared-standards', label: 'Shared Standards Work' },
]

const OFFLINE_ITEMS = [
  { id: 'All', label: 'All' },
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
]

const COMPARE_ROWS = [
  'Cards',
  'Volume',
  'Offline Auth',
  'Token Platform',
  'PQC Posture',
  'Official Stance',
  'Public / Tentative Plan',
] as const

// ---------------------------------------------------------------------------
// Radar Chart (SVG)
// ---------------------------------------------------------------------------

const RADAR_SIZE = 220
const RADAR_CX = RADAR_SIZE / 2
const RADAR_CY = RADAR_SIZE / 2
const RADAR_R = 80

const NETWORK_STROKE_COLORS: Record<string, string> = {
  visa: 'hsl(var(--status-info))',
  mastercard: 'hsl(var(--status-warning))',
  amex: 'hsl(var(--status-success))',
  unionpay: 'hsl(var(--status-error))',
  discover: 'hsl(var(--primary))',
}

function radarPoint(axisIndex: number, value: number, total: number): [number, number] {
  const angle = (Math.PI * 2 * axisIndex) / total - Math.PI / 2
  const r = (value / 5) * RADAR_R
  return [RADAR_CX + r * Math.cos(angle), RADAR_CY + r * Math.sin(angle)]
}

/** Points for the axes that have a score. An axis that is "not scored" is skipped, never plotted as 0. */
function radarScoredPoints(network: PaymentNetwork): [number, number][] {
  const points: [number, number][] = []
  RADAR_AXES.forEach((axis, i) => {
    const score = network.radarScores[axis.key]
    if (score !== null) points.push(radarPoint(i, score, RADAR_AXES.length))
  })
  return points
}

const RadarChart: React.FC<{ networks: PaymentNetwork[] }> = ({ networks }) => {
  const axisCount = RADAR_AXES.length

  return (
    <svg
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      className="w-full max-w-[280px] mx-auto"
      role="img"
      aria-label="Illustrative network score comparison, not measured readiness"
    >
      {/* Background rings */}
      {[1, 2, 3, 4, 5].map((ring) => (
        <polygon
          key={ring}
          points={Array.from({ length: axisCount })
            .map((_, i) => radarPoint(i, ring, axisCount).join(','))
            .join(' ')}
          fill="none"
          className="stroke-border"
          strokeWidth={0.5}
          opacity={0.5}
        />
      ))}

      {/* Axis lines */}
      {RADAR_AXES.map((_, i) => {
        const [x, y] = radarPoint(i, 5, axisCount)
        return (
          <line
            key={i}
            x1={RADAR_CX}
            y1={RADAR_CY}
            x2={x}
            y2={y}
            className="stroke-border"
            strokeWidth={0.5}
            opacity={0.5}
          />
        )
      })}

      {/* Axis labels */}
      {RADAR_AXES.map((axis, i) => {
        const [x, y] = radarPoint(i, 5.8, axisCount)
        return (
          <text
            key={axis.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground"
            fontSize={7}
          >
            {axis.label}
          </text>
        )
      })}

      {/* Network polygons */}
      {networks.map((net) => {
        const points = radarScoredPoints(net)
        const color = NETWORK_STROKE_COLORS[net.id] ?? 'hsl(var(--muted-foreground))'
        return (
          <g key={net.id}>
            {points.length >= 3 && (
              <polygon
                points={points.map((pt) => pt.join(',')).join(' ')}
                fill={color}
                fillOpacity={0.12}
                stroke={color}
                strokeWidth={1.5}
              />
            )}
            {points.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={2.5} fill={color} />
            ))}
          </g>
        )
      })}
    </svg>
  )
}

// ---------------------------------------------------------------------------
// NetworkComparator
// ---------------------------------------------------------------------------

export const NetworkComparator: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState('All')
  const [postureFilter, setPostureFilter] = useState('All')
  const [offlineFilter, setOfflineFilter] = useState('All')
  const [compareMode, setCompareMode] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const toggleSelected = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else if (next.size < 3) {
        next.add(id)
      }
      return next
    })
  }, [])

  const filtered = useMemo(() => {
    return PAYMENT_NETWORKS.filter((n) => {
      if (regionFilter !== 'All' && n.headquartersRegion !== regionFilter) return false
      if (postureFilter !== 'All' && n.pqcPosture !== postureFilter) return false
      if (offlineFilter !== 'All') {
        const want = offlineFilter === 'yes'
        if (n.offlineAuthSupported !== want) return false
      }
      return true
    })
  }, [regionFilter, postureFilter, offlineFilter])

  const comparedNetworks = useMemo(
    () => PAYMENT_NETWORKS.filter((n) => selected.has(n.id)),
    [selected]
  )

  // Summary stats
  const unscoredForAll = useMemo(
    () =>
      RADAR_AXES.filter((axis) =>
        PAYMENT_NETWORKS.every((n) => n.radarScores[axis.key] === null)
      ).map((axis) => axis.label),
    []
  )
  const cardComparison = useMemo(() => compareCardCounts(filtered), [filtered])
  const reviewedProfileCount = filtered.filter((n) => n.officialSources.length > 0).length
  const volumeComparison = useMemo(() => comparePurchaseVolume(filtered), [filtered])

  const compareValue = (net: PaymentNetwork, row: (typeof COMPARE_ROWS)[number]): string => {
    switch (row) {
      case 'Cards':
        return net.cardsInCirculation
      case 'Volume':
        return net.annualTransactionVolume
      case 'Offline Auth':
        return net.offlineAuthSupported ? 'Yes' : 'No'
      case 'Token Platform':
        return net.tokenizationPlatform
      case 'PQC Posture':
        return PQC_POSTURE_LABELS[net.pqcPosture]
      case 'Official Stance':
        return net.pqcStance
      case 'Public / Tentative Plan':
        return net.pqcTimeline
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Reported network card counts may overlap; their sum is not a count of unique cards at risk.
        Each network&rsquo;s figures below carry their own date, unit and scope, and only figures
        that describe the same thing for the same period are added together. The radar plots only
        scores that have a sourced basis and leaves other axes unscored. It is not measured
        readiness, certification or a validated ranking. Evaluate the criteria, scope, dates and
        source evidence with your own tools before comparing real networks.
      </p>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <FilterDropdown
          items={REGION_ITEMS}
          selectedId={regionFilter}
          onSelect={setRegionFilter}
          label="Region"
          noContainer
        />
        <FilterDropdown
          items={POSTURE_ITEMS}
          selectedId={postureFilter}
          onSelect={setPostureFilter}
          label="PQC Posture"
          noContainer
        />
        <FilterDropdown
          items={OFFLINE_ITEMS}
          selectedId={offlineFilter}
          onSelect={setOfflineFilter}
          label="Offline Auth"
          noContainer
        />
        <div className="ml-auto">
          <RoleButton
            emphasis="primary"
            dense
            onClick={() => {
              setCompareMode((p) => !p)
              if (compareMode) setSelected(new Set())
            }}
          >
            <BarChart3 size={16} className="mr-1" />
            {compareMode ? 'Exit Compare' : 'Compare'}
          </RoleButton>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <CreditCard size={20} className="mx-auto text-primary mb-1" />
          <div className="type-stat">
            {cardComparison.total === null
              ? 'no compatible total'
              : formatCardTotal(cardComparison.total)}
          </div>
          <div className="text-xs text-muted-foreground">Gross Reported Network Card Counts</div>
          <div className="text-xs text-muted-foreground">
            At 31 Dec 2025 ({cardComparison.coverageLabel})
          </div>
          <div className="type-small text-muted-foreground mt-1">
            Only exact counts dated the same day are added. Cards and accounts are defined a little
            differently and can overlap, so this is not a count of unique or at-risk cards.
          </div>
          {cardComparison.excluded.length > 0 && (
            <ul className="type-small text-muted-foreground mt-1 text-left list-disc list-inside">
              {cardComparison.excluded.map((e) => (
                <li key={e.id}>
                  <span className="font-medium text-foreground">{e.name}</span> is not in the card
                  total: {e.reason.charAt(0).toLowerCase() + e.reason.slice(1)}.
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <ShieldCheck size={20} className="mx-auto text-status-success mb-1" />
          <div className="type-stat">{reviewedProfileCount}</div>
          <div className="text-xs text-muted-foreground">Evidence-Reviewed Profiles</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <TrendingUp size={20} className="mx-auto text-primary mb-1" />
          <div className="type-stat">
            {volumeComparison.totalUsdBn === null
              ? 'no compatible total'
              : formatUsdBillions(volumeComparison.totalUsdBn)}
          </div>
          <div className="text-xs text-muted-foreground">
            Purchase volume, {volumeComparison.periodLabel} ({volumeComparison.coverageLabel})
          </div>
          <div className="type-small text-muted-foreground mt-1">
            Gross purchases of the networks that report them on the same basis, in US dollars. Not
            an all-network market total, unique spend or cryptographic risk.
          </div>
          {volumeComparison.excluded.length > 0 && (
            <ul className="type-small text-muted-foreground mt-1 text-left list-disc list-inside">
              {volumeComparison.excluded.map((e) => (
                <li key={e.id}>
                  <span className="font-medium text-foreground">{e.name}</span> is not in the total:{' '}
                  {e.reason.charAt(0).toLowerCase() + e.reason.slice(1)}.
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {compareMode && selected.size > 0 && (
        <p className="text-sm text-muted-foreground">
          {selected.size}/3 networks selected for comparison.{' '}
          {selected.size < 2 && 'Select at least 2 to compare.'}
        </p>
      )}

      {/* Network cards grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((net) => {
          const isChecked = selected.has(net.id)
          return (
            <div
              key={net.id}
              className={`rounded-2xl border border-border bg-card p-4 space-y-3 transition-all ${
                compareMode && isChecked ? 'ring-2 ring-primary' : ''
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {compareMode && (
                    <Button
                      variant="ghost"
                      onClick={() => toggleSelected(net.id)}
                      className="max-md:min-h-touch max-md:min-w-touch shrink-0"
                      aria-label={isChecked ? `Deselect ${net.name}` : `Select ${net.name}`}
                    >
                      {isChecked ? (
                        <CheckSquare size={18} className="text-primary" />
                      ) : (
                        <Square size={18} className="text-muted-foreground" />
                      )}
                    </Button>
                  )}
                  <div>
                    <h3 className="type-block-title">{net.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      {net.abbreviation} &middot; {net.headquartersRegion}
                    </span>
                  </div>
                </div>
                <TagChip
                  className={`px-2 py-0.5 border whitespace-nowrap ${PQC_POSTURE_COLORS[net.pqcPosture]}`}
                >
                  {PQC_POSTURE_LABELS[net.pqcPosture]}
                </TagChip>
              </div>

              {/* Stats row */}
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted-foreground">
                  <CreditCard size={14} className="inline mr-1" />
                  {net.cardsInCirculation}
                </span>
                <span className="text-muted-foreground">
                  <TrendingUp size={14} className="inline mr-1" />
                  {net.annualTransactionVolume}
                </span>
              </div>

              {/* Dated, sourced figures */}
              <div className="text-xs text-muted-foreground space-y-1">
                <h4 className="type-block-title">Figures and their scope</h4>
                <p>
                  <span className="font-medium text-foreground">Cards:</span>{' '}
                  {net.figures.cards.scope}
                </p>
                <p>
                  <span className="font-medium text-foreground">Volume:</span>{' '}
                  {net.figures.volumeNote}
                </p>
                {net.figures.otherFacts.map((fact) => (
                  <p key={fact}>{fact}</p>
                ))}
                {net.figures.source && (
                  <p>
                    Source:{' '}
                    <a
                      href={net.figures.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {net.figures.source.label}
                    </a>
                    {net.figures.source.published
                      ? `, published ${net.figures.source.published}`
                      : net.figures.source.checked
                        ? `, checked ${net.figures.source.checked}`
                        : ''}
                    {` (${net.figures.source.location})`}
                  </p>
                )}
              </div>

              {/* Crypto summary */}
              <div className="text-xs text-muted-foreground space-y-1">
                <div>
                  <span className="font-medium text-secondary">Offline:</span>{' '}
                  {net.currentCrypto.offlineAuth.join(', ')}
                </div>
                <div>
                  <span className="font-medium text-secondary">Online:</span>{' '}
                  {net.currentCrypto.onlineAuth.join(', ')}
                </div>
              </div>

              {/* Initiatives */}
              <div className="space-y-1">
                <h4 className="type-eyebrow text-secondary">Official Stance</h4>
                <p className="text-xs text-muted-foreground">{net.pqcStance}</p>
              </div>

              <div>
                <h4 className="type-eyebrow text-secondary mb-1">Public Evidence</h4>
                <ul className="text-xs text-muted-foreground space-y-0.5 list-disc list-inside">
                  {net.pqcInitiatives.map((init, i) => (
                    <li key={i}>{init}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="type-eyebrow text-secondary">Public / Tentative Plan</h4>
                <p className="text-xs text-muted-foreground">{net.pqcTimeline}</p>
                <p className="type-small text-muted-foreground italic">{net.evidenceBasis}</p>
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {net.officialSources.map((source) => (
                  <a
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline"
                  >
                    {source.label}
                  </a>
                ))}
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <Network size={32} className="mx-auto mb-2 opacity-50" />
            No networks match the current filters.
          </div>
        )}
      </div>

      {/* Radar score rubric */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <Expander
          title="How the six radar scores are assigned (authored rubric)"
          className="border-b-0"
        >
          <p className="text-xs text-muted-foreground mt-2">{RADAR_SCORES_NOTICE}</p>
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-2">Criterion</th>
                  <th className="p-2">Question and direction</th>
                  <th className="p-2">0</th>
                  <th className="p-2">1</th>
                  <th className="p-2">3</th>
                  <th className="p-2">5</th>
                  <th className="p-2">Rule used</th>
                  <th className="p-2">Check</th>
                </tr>
              </thead>
              <tbody>
                {RADAR_RUBRIC.map((entry) => (
                  <tr key={entry.key} className="border-b border-border last:border-0 align-top">
                    <td className="p-2 font-medium text-foreground">{entry.label}</td>
                    <td className="p-2 text-muted-foreground">
                      {entry.question} {entry.direction}
                    </td>
                    <td className="p-2 text-muted-foreground">{entry.anchors.zero}</td>
                    <td className="p-2 text-muted-foreground">{entry.anchors.one}</td>
                    <td className="p-2 text-muted-foreground">{entry.anchors.three}</td>
                    <td className="p-2 text-muted-foreground">{entry.anchors.five}</td>
                    <td className="p-2 text-muted-foreground">{entry.rule}</td>
                    <td className="p-2 text-muted-foreground">{entry.evidenceToCheck}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="type-small text-muted-foreground mt-2">
            Scores 2 and 4 sit between the anchors on either side.
          </p>
        </Expander>
      </div>

      {/* Side-by-side comparison */}
      {compareMode && comparedNetworks.length >= 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="type-section-title">Side-by-Side Comparison</h3>
            <Button
              className="max-md:min-h-touch"
              variant="ghost"
              size="sm"
              onClick={() => setSelected(new Set())}
            >
              <X size={14} className="mr-1" /> Clear
            </Button>
          </div>

          {/* Comparison table */}
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-muted-foreground font-medium">Metric</th>
                  {comparedNetworks.map((net) => (
                    <th key={net.id} className="text-left p-3 text-foreground font-semibold">
                      {net.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row} className="border-b border-border last:border-0">
                    <td className="p-3 text-muted-foreground font-medium">{row}</td>
                    {comparedNetworks.map((net) => (
                      <td key={net.id} className="p-3 text-foreground">
                        {row === 'PQC Posture' ? (
                          <TagChip
                            className={`px-2 py-0.5 border ${PQC_POSTURE_COLORS[net.pqcPosture]}`}
                          >
                            {compareValue(net, row)}
                          </TagChip>
                        ) : (
                          compareValue(net, row)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {/* Radar scores row */}
                {RADAR_AXES.map((axis) => (
                  <tr key={axis.key} className="border-b border-border last:border-0">
                    <td className="p-3 text-muted-foreground font-medium">{axis.label}</td>
                    {comparedNetworks.map((net) => (
                      <td key={net.id} className="p-3 text-foreground">
                        {net.radarScores[axis.key] === null ? (
                          <div className="text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">not scored</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{
                                  width: `${((net.radarScores[axis.key] ?? 0) / 5) * 100}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground w-5 text-right">
                              {net.radarScores[axis.key]}/5
                            </span>
                          </div>
                        )}
                        <div className="text-xs text-muted-foreground mt-1">
                          {net.radarBasis[axis.key]}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Radar chart overlay */}
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="type-block-title mb-3 text-center">Illustrative Score Overlay</h3>
            <p className="text-xs text-muted-foreground mb-3 text-center">{RADAR_SCORES_NOTICE}</p>
            <p className="text-xs text-muted-foreground mb-3 text-center">
              Axes that are not scored are left out of the chart.{' '}
              {unscoredForAll.length > 0 &&
                `${unscoredForAll.join(', ')} ${unscoredForAll.length === 1 ? 'is' : 'are'} not scored for any network. `}
              A network with fewer than three scored axes appears as points only, without an
              outline.
            </p>
            <RadarChart networks={comparedNetworks} />
            <div className="flex justify-center gap-4 mt-3">
              {comparedNetworks.map((net) => (
                <div key={net.id} className="flex items-center gap-1.5 text-xs text-foreground">
                  <span
                    className="inline-block w-3 h-3 rounded-full"
                    style={{ backgroundColor: NETWORK_STROKE_COLORS[net.id] }}
                  />
                  {net.abbreviation}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

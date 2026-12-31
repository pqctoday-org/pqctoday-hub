// SPDX-License-Identifier: AGPL-3.0-only
/**
 * GovernanceWire — Command Center Fig 3 Governance zone data wire.
 *
 * Three sub-blocks (each renders only if its source data is present):
 *   1. Tracked frameworks  — informational under Standards / Regulations.
 *   2. Attack scenarios    — top 5 from /threats filtered by metrics.industry.
 *   3. Industry + country  — chips under Business Requirements.
 */
import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Briefcase, Calendar, ShieldAlert } from 'lucide-react'
import { Chip, RoleButton } from '@/components/grammar'
import { implementationAttackChip, severityChipProps } from '@/components/Threats/threatGrammar'
import type { BusinessMetrics } from '../../hooks/useBusinessMetrics'
import { selectApplicableFrameworks } from '../../hooks/useBusinessMetrics'
import { FrameworkDeadlineList } from '../../widgets/FrameworkDeadlineList'
import { HiddenFrameworksToggle } from '../../widgets/HiddenFrameworksToggle'
import { isThreatScenario } from '@/data/threatRecordTypes'
import type { ThreatData } from '@/data/threatsData'
import { useThreatsData } from '@/hooks/useThreatsData'
import { INDUSTRY_TO_THREATS_MAP } from '@/data/personaConfig'
import { resolveIndustryParam, threatsIndustryHref } from '@/components/Threats/threatsUrlParams'
import { isCrossIndustry } from '@/data/industryMatch'

export interface GovernanceWireProps {
  metrics: BusinessMetrics
}

const CRITICALITY_RANK: Record<ThreatData['criticality'], number> = {
  Critical: 5,
  High: 4,
  'Medium-High': 3,
  Medium: 2,
  Low: 1,
  Unrated: 0,
}

function complianceUrl(industry?: string, country?: string): string {
  const params = new URLSearchParams({ tab: 'compliance' })
  if (industry) params.set('industry', industry)
  if (country) params.set('country', country)
  return `/compliance?${params.toString()}`
}

function FrameworksBlock({ metrics }: { metrics: BusinessMetrics }) {
  const navigate = useNavigate()
  const { visible, hiddenCount, hasContext, hidden } = useMemo(
    () => selectApplicableFrameworks(metrics.trackedFrameworks, metrics.industry, metrics.country),
    [metrics.trackedFrameworks, metrics.industry, metrics.country]
  )

  if (metrics.trackedFrameworks.length === 0 && !hasContext) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-muted-foreground" />
          <span className="type-eyebrow font-semibold text-muted-foreground">
            Standards &amp; Regulations · {visible.length} tracked
          </span>
        </div>
        <RoleButton
          emphasis="quiet"
          dense
          onClick={() => navigate(complianceUrl(metrics.industry, metrics.country))}
        >
          Manage on Compliance <ArrowRight size={12} className="ml-0.5" />
        </RoleButton>
      </div>
      {visible.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          No frameworks tracked for {metrics.industry || 'your industry'}
          {metrics.country ? ` in ${metrics.country}` : ''} yet — open Compliance to add some.
        </p>
      ) : (
        <FrameworkDeadlineList frameworks={visible} limit={5} />
      )}
      {hasContext && hiddenCount > 0 && (
        <div className="flex flex-col gap-1">
          <HiddenFrameworksToggle
            hidden={hidden}
            jurisdictionLabel={metrics.country || metrics.industry}
          />
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => navigate(complianceUrl(metrics.industry, metrics.country))}
          >
            Review on Compliance
          </RoleButton>
        </div>
      )}
    </div>
  )
}

/**
 * Threat-row industry labels for an assessment industry, through the same map
 * the applicability lens uses. An industry the map does not know keeps its own
 * name. Cross-industry rows are not part of this set; ThreatsBlock shows them
 * under their own heading.
 */
function threatLabelsFor(industry: string): string[] {
  return Object.prototype.hasOwnProperty.call(INDUSTRY_TO_THREATS_MAP, industry)
    ? (INDUSTRY_TO_THREATS_MAP[industry] ?? []) // eslint-disable-line security/detect-object-injection
    : [industry]
}

/** Highest criticality first, at most five rows per block. */
function rankThreats(rows: ThreatData[]): ThreatData[] {
  return [...rows]
    .sort((a, b) => (CRITICALITY_RANK[b.criticality] ?? 0) - (CRITICALITY_RANK[a.criticality] ?? 0))
    .slice(0, 5)
}

function ThreatRows({ rows }: { rows: ThreatData[] }) {
  return (
    <div className="space-y-1.5">
      {rows.map((t) => {
        const attackLabel = implementationAttackChip(t)
        return (
          <Link
            key={t.threatId}
            to={`/threats?open=${encodeURIComponent(t.threatId)}`}
            className="flex items-start gap-2 p-2 rounded border border-border bg-card/50 hover:border-primary/40 transition-colors"
          >
            <Chip {...severityChipProps(t.criticality)} className="shrink-0" />
            {attackLabel && <Chip {...attackLabel} className="shrink-0" />}
            <p className="text-xs text-foreground/85 leading-relaxed flex-1 min-w-0">
              {t.description}
            </p>
          </Link>
        )
      })}
    </div>
  )
}

/**
 * The industry's own attack scenarios first, then the cross-industry ones under
 * "Applies to every sector". A cross-industry row never appears under the
 * industry heading as well, so an industry with no rows of its own shows only
 * the cross-industry heading.
 */
function ThreatsBlock({ metrics }: { metrics: BusinessMetrics }) {
  const navigate = useNavigate()
  const { data: threatsData } = useThreatsData()
  // Attack scenarios only, the records the Threats page lists and counts.
  const scenarios = useMemo(() => threatsData.filter(isThreatScenario), [threatsData])
  const industry = metrics.industry
  const labels = useMemo(() => (industry ? threatLabelsFor(industry) : []), [industry])
  const own = useMemo(() => {
    if (labels.length === 0) return []
    const wanted = new Set(labels.map((l) => l.toLowerCase()))
    return rankThreats(
      scenarios.filter((t) => !isCrossIndustry(t.industry) && wanted.has(t.industry.toLowerCase()))
    )
  }, [labels, scenarios])
  // The rows the "Open Threats" link opens: /threats?industry=Cross-Industry
  // selects exactly these labels, so the list is built from the same resolution.
  const crossIndustry = useMemo(() => {
    const crossLabels = new Set(resolveIndustryParam('Cross-Industry', scenarios))
    return rankThreats(scenarios.filter((t) => crossLabels.has(t.industry)))
  }, [scenarios])

  if (!industry || (own.length === 0 && crossIndustry.length === 0)) return null

  return (
    <div className="space-y-4">
      {own.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert size={14} className="text-muted-foreground" />
              <span className="type-eyebrow font-semibold text-muted-foreground">
                Attack scenarios · {industry} · top {own.length}
              </span>
            </div>
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() =>
                navigate(threatsIndustryHref(labels.join(','), scenarios) ?? '/threats')
              }
            >
              Open Threats <ArrowRight size={12} className="ml-0.5" />
            </RoleButton>
          </div>
          <ThreatRows rows={own} />
        </div>
      )}
      {crossIndustry.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert size={14} className="text-muted-foreground" />
              <span className="type-eyebrow font-semibold text-muted-foreground">
                Applies to every sector
              </span>
            </div>
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() =>
                navigate(threatsIndustryHref('Cross-Industry', scenarios) ?? '/threats')
              }
            >
              Open Threats <ArrowRight size={12} className="ml-0.5" />
            </RoleButton>
          </div>
          <ThreatRows rows={crossIndustry} />
        </div>
      )}
    </div>
  )
}

function ContextChipsBlock({ metrics }: { metrics: BusinessMetrics }) {
  const navigate = useNavigate()
  const hasContext = metrics.industry || metrics.country
  if (!hasContext) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/10 p-3">
        <div className="flex items-start gap-2">
          <Briefcase size={16} className="text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1 flex-wrap">
            Business context not yet set — complete the assessment to populate industry +
            jurisdiction.
            <RoleButton emphasis="quiet" dense onClick={() => navigate('/assess')}>
              Open Assess
            </RoleButton>
          </p>
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Briefcase size={14} className="text-muted-foreground" />
      <span className="type-eyebrow font-semibold text-muted-foreground">
        Business Requirements
      </span>
      {metrics.industry && <Chip family="category" word={metrics.industry} />}
      {metrics.country && <Chip family="category" word={metrics.country} />}
      <RoleButton emphasis="quiet" dense onClick={() => navigate('/assess')}>
        Edit
      </RoleButton>
    </div>
  )
}

export const GovernanceWire: React.FC<GovernanceWireProps> = ({ metrics }) => {
  return (
    <div className="space-y-3">
      <ContextChipsBlock metrics={metrics} />
      <FrameworksBlock metrics={metrics} />
      <ThreatsBlock metrics={metrics} />
    </div>
  )
}

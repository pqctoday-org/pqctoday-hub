// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import clsx from 'clsx'
import { Chip } from '@/components/grammar'
import type { AssessmentResult } from '../../hooks/assessmentTypes'
import type { ROISummary } from '../shared/ROICalculatorSection'
import { findReferenceEstate } from '../../data/assessmentScenarios'
import { formatDateStamp } from '@/lib/format'

interface BoardBriefOwnership {
  programOwner: string
  budgetOwner: string
  accountableExecutive: string
}

interface BoardBriefProps {
  result: AssessmentResult
  industry: string
  country: string
  roiSummary: ROISummary | null
  generatedAt: string
  visible: boolean
  ownership?: BoardBriefOwnership
  shared?: boolean
}

const RISK_LEVEL_LABEL: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

const RISK_LEVEL_TONE: Record<string, { border: string; text: string }> = {
  low: { border: 'border-success', text: 'text-success-legible' },
  medium: { border: 'border-warning', text: 'text-warning' },
  high: { border: 'border-destructive', text: 'text-destructive' },
  critical: { border: 'border-critical', text: 'text-destructive-legible' },
}

function formatUSD(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`
  return `$${value.toFixed(0)}`
}

const ScoreBar = ({
  value,
  max = 100,
  higherIsBetter = false,
}: {
  value: number
  max?: number
  higherIsBetter?: boolean
}) => {
  // Concern drives colour; higher-is-better axes (e.g. Organizational Readiness)
  // invert so a high value reads green, not red.
  const concern = higherIsBetter ? max - value : value
  const fillClass = concern >= 70 ? 'bg-destructive' : concern >= 40 ? 'bg-warning' : 'bg-success'
  return (
    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
      <div
        className={clsx('h-full rounded-full', fillClass)}
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
  )
}

export const BoardBriefSection: React.FC<BoardBriefProps> = ({
  result,
  industry,
  country,
  roiSummary: providedRoiSummary,
  generatedAt,
  visible,
  ownership,
  shared = false,
}) => {
  if (!visible) return null

  const roiSummary = shared ? null : providedRoiSummary
  const ownershipRows = (
    shared
      ? []
      : [
          ['Program Owner', ownership?.programOwner],
          ['Budget Owner', ownership?.budgetOwner],
          ['Accountable Executive', ownership?.accountableExecutive],
        ]
  ).filter(([, v]) => !!v) as [string, string][]

  const riskLevel = result.riskLevel
  const riskTone = RISK_LEVEL_TONE[riskLevel] ?? RISK_LEVEL_TONE.medium
  const severityWord = (RISK_LEVEL_LABEL[riskLevel] ?? 'Medium') as
    'Low' | 'Medium' | 'High' | 'Critical'
  const topActions = result.recommendedActions?.slice(0, 3) ?? []
  const mandatedFrameworks = result.complianceImpacts?.filter((c) => c.requiresPQC === true) ?? []
  const hndlAtRisk = result.hndlRiskWindow?.isAtRisk
  const tnflAtRisk = result.tnflRiskWindow?.isAtRisk
  const formattedDate = formatDateStamp(generatedAt)
  const assessUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/assess`
      : 'https://pqctoday.org/assess'

  // The per-domain scores are a full-assessment result: the engine emits coarse
  // ones on every track, but the report keeps them locked on a quick assessment,
  // so the executive brief must not print them either.
  const categoryScores =
    result.assessmentProfile?.mode === 'comprehensive' ? result.categoryScores : undefined
  const referenceEstate = findReferenceEstate(result.assessmentProfile?.scenarioEstateId ?? null)

  return (
    <div className="exec-brief-content">
      {/* ─── Page 1: Risk Summary ─── */}
      <div className="type-body text-foreground">
        {/* Header */}
        <div className="mb-5 flex items-end justify-between border-b-2 border-primary pb-3">
          <div>
            <h1 className="type-section-title text-heading">PQC Educational Priority Brief</h1>
            <p className="type-small mt-0.5 text-muted-foreground">
              Self-reported learning model — review assumptions before reuse
            </p>
          </div>
          <div className="type-small text-right text-muted-foreground">
            <div>{industry}</div>
            {country && <div>{country}</div>}
            <div>{formattedDate}</div>
          </div>
        </div>

        <div className="type-small mb-4 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 text-foreground">
          Educational output from self-reported answers and model assumptions. Not a scan, audit,
          compliance determination, certification result, measured loss probability, quote, or
          finance-approved forecast.
        </div>

        {referenceEstate && (
          <div className="type-small mb-4 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 text-foreground">
            <strong>Reference estate: {referenceEstate.label}.</strong> {referenceEstate.caveat}
          </div>
        )}

        {shared && (
          <p className="type-small mb-4 text-muted-foreground">
            Shared assessment: program ownership and interactive ROI scenarios are not included.
            Saved work from this browser has not been added to this brief.
          </p>
        )}

        {/* Program ownership — only shown once at least one field is filled in */}
        {ownershipRows.length > 0 && (
          <div className="type-small mb-4 flex flex-wrap gap-5 text-foreground">
            {ownershipRows.map(([label, value]) => (
              <div key={label}>
                <span className="type-eyebrow block text-muted-foreground">{label}</span>
                <div className="font-semibold text-foreground">{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Risk score + level */}
        <div
          className={clsx(
            'mb-6 flex items-center gap-6 rounded-xl border-2 bg-card px-5 py-4',
            riskTone.border
          )}
        >
          <div className="min-w-24 text-center">
            <div className={clsx('type-hero-stat leading-none', riskTone.text)}>
              {result.riskScore}
            </div>
            <div className="type-small mt-1 text-muted-foreground">out of 100</div>
          </div>
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <Chip family="severity" word={severityWord} />
              <span className="type-small font-semibold text-foreground">
                {RISK_LEVEL_LABEL[riskLevel] ?? riskLevel} priority band
              </span>
            </div>
            <p className="type-small leading-relaxed text-muted-foreground">
              {result.executiveSummary ?? result.narrative ?? ''}
            </p>
          </div>
        </div>

        {/* Category scores grid */}
        {categoryScores && (
          <div className="mb-6">
            <h2 className="type-block-title mb-2.5">Model Category Breakdown</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Quantum Exposure', value: categoryScores.quantumExposure },
                { label: 'Migration Complexity', value: categoryScores.migrationComplexity },
                { label: 'Regulatory Pressure', value: categoryScores.regulatoryPressure },
                {
                  label: 'Organizational Readiness',
                  value: categoryScores.organizationalReadiness,
                  higherIsBetter: true,
                },
              ].map(({ label, value, higherIsBetter }) => (
                <div key={label} className="rounded-lg border border-border bg-card p-3">
                  <div className="type-small flex justify-between">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-bold text-foreground">{value}</span>
                  </div>
                  <ScoreBar value={value} higherIsBetter={higherIsBetter} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top 3 actions */}
        {topActions.length > 0 && (
          <div className="mb-5">
            <h2 className="type-block-title mb-2.5">Priority Actions</h2>
            <ol className="list-decimal space-y-1.5 pl-5">
              {topActions.map((action, i) => (
                <li key={i} className="type-small text-foreground">
                  <span
                    className={clsx(
                      'type-eyebrow mr-1.5 inline-block',
                      action.category === 'immediate' ? 'text-destructive' : 'text-warning'
                    )}
                  >
                    [{action.category}]
                  </span>
                  {action.action}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* HNDL / HNFL */}
        {(hndlAtRisk || tnflAtRisk) && (
          <div className="type-small rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-foreground">
            <strong className="text-destructive">Harvest-Now Risk Detected: </strong>
            {hndlAtRisk && (
              <span>
                Long-lived data may be at risk from &ldquo;Harvest Now, Decrypt Later&rdquo;
                attacks.{' '}
              </span>
            )}
            {tnflAtRisk && (
              <span>
                Signing credentials that expire past the quantum threat window are at risk.
              </span>
            )}
          </div>
        )}
      </div>

      {/* ─── Page 2: Financial Case & Next Steps ─── */}
      <div className="type-body break-before-page pt-5 text-foreground">
        <h2 className="type-section-title mb-4 border-b border-border pb-2 text-heading">
          Financial Case &amp; Compliance Obligations
        </h2>

        {/* ROI table */}
        {roiSummary && (
          <div className="mb-6">
            <h3 className="type-block-title mb-2.5">Illustrative Financial Scenario</h3>
            <table className="type-small w-full border-collapse">
              <tbody>
                {[
                  ['Migration Budget', formatUSD(roiSummary.migrationCost)],
                  ['Avoided Quantum Breach Loss', formatUSD(roiSummary.avoidedBreachCost)],
                  ['Compliance Savings', formatUSD(roiSummary.complianceSavings)],
                  [
                    'Net ROI',
                    `${roiSummary.netRoiPercent >= 0 ? '+' : ''}${roiSummary.netRoiPercent.toFixed(0)}%`,
                  ],
                  [
                    'Payback Period',
                    isFinite(roiSummary.paybackMonths)
                      ? `${Math.ceil(roiSummary.paybackMonths)} months`
                      : 'N/A',
                  ],
                ].map(([label, value], i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-muted/30' : 'bg-card'}>
                    <td className="px-3 py-1.5 text-muted-foreground">{label}</td>
                    <td className="px-3 py-1.5 text-right font-semibold text-foreground">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Compliance obligations */}
        {mandatedFrameworks.length > 0 && (
          <div className="mb-6">
            <h3 className="type-block-title mb-2.5">Selected Sources Stating PQC Requirements</h3>
            <table className="type-small w-full border-collapse">
              <thead>
                <tr className="bg-muted/40">
                  <th className="px-3 py-1.5 text-left font-semibold text-foreground">Framework</th>
                  <th className="px-3 py-1.5 text-left font-semibold text-foreground">Deadline</th>
                  <th className="px-3 py-1.5 text-left font-semibold text-foreground">Notes</th>
                </tr>
              </thead>
              <tbody>
                {mandatedFrameworks.map((impact, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-card' : 'bg-muted/30'}>
                    <td className="px-3 py-1.5 text-foreground">{impact.framework}</td>
                    <td className="px-3 py-1.5 text-foreground">{impact.deadline}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{impact.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Key findings */}
        {result.keyFindings && result.keyFindings.length > 0 && (
          <div className="mb-5">
            <h3 className="type-block-title mb-2.5">Key Findings</h3>
            <ul className="list-disc space-y-1 pl-5">
              {result.keyFindings.map((finding, i) => (
                <li key={i} className="type-small text-foreground">
                  {finding}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        <div className="type-small mt-8 flex justify-between border-t border-border pt-2.5 text-muted-foreground">
          <span>{assessUrl}</span>
          <span>Generated {formattedDate}</span>
        </div>
      </div>
    </div>
  )
}

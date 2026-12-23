// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { Network, Shield, CheckCircle, AlertTriangle, Info } from 'lucide-react'
import { ZTNA_COMPONENTS } from '../data/networkConstants'
import { Button } from '@/components/ui/button'

type MigrationApproach = 'classical' | 'hybrid' | 'pure-pqc'

interface ComponentConfig {
  approach: MigrationApproach
}

const APPROACH_LABELS: Record<
  MigrationApproach,
  { label: string; colorClass: string; bg: string; border: string }
> = {
  classical: {
    label: 'Classical',
    colorClass: 'text-status-error',
    bg: 'bg-destructive/5',
    border: 'border-destructive/30',
  },
  hybrid: {
    label: 'Hybrid',
    colorClass: 'text-status-warning',
    bg: 'bg-warning/5',
    border: 'border-warning/30',
  },
  'pure-pqc': {
    label: 'Pure PQC',
    colorClass: 'text-status-success',
    bg: 'bg-success/5',
    border: 'border-success/30',
  },
}

function RiskScore({ score }: { score: number }) {
  const color =
    score <= 30 ? 'text-status-success' : score <= 60 ? 'text-status-warning' : 'text-status-error'
  const label = score <= 30 ? 'Low Risk' : score <= 60 ? 'Moderate Risk' : 'High Risk'
  return (
    <div className="text-center">
      <div className={`type-stat ${color}`}>{score}</div>
      <div className={`text-xs font-bold ${color}`}>{label}</div>
      <div className="type-small text-muted-foreground mt-1">Transition Risk Score</div>
    </div>
  )
}

function ArchitectureDiagram({ configs }: { configs: Record<string, ComponentConfig> }) {
  const components = ZTNA_COMPONENTS

  const getApproachStyle = (id: string) => {
    const approach = configs[id]?.approach ?? 'classical'
    return APPROACH_LABELS[approach]
  }

  return (
    <div>
      <div className="text-xs font-bold text-foreground mb-4 flex items-center gap-2">
        <Network size={14} className="text-primary" />
        ZTNA Architecture — PQC Migration State
      </div>

      {/* User → Identity → Device → Policy → App → Data */}
      <div className="flex flex-col items-center gap-2 type-small">
        {/* External User */}
        <div className="bg-muted border border-border rounded-lg px-4 py-2 font-bold text-muted-foreground">
          External User
        </div>
        <div className="w-0.5 h-3 bg-border" />

        {/* Row 1: Identity + Device */}
        <div className="flex items-start gap-4 w-full justify-center">
          {components.slice(0, 2).map((comp) => {
            const style = getApproachStyle(comp.id)
            return (
              <div
                key={comp.id}
                className={`flex-1 max-w-[140px] rounded-lg p-2 border text-center transition-all ${style.bg} ${style.border}`}
              >
                <div className={`font-bold ${style.colorClass} mb-0.5`}>{comp.name}</div>
                <div className="text-muted-foreground type-small">
                  {APPROACH_LABELS[configs[comp.id]?.approach ?? 'classical'].label}
                </div>
              </div>
            )
          })}
        </div>
        <div className="w-0.5 h-3 bg-border" />

        {/* Policy Engine */}
        {components.slice(2, 3).map((comp) => {
          const style = getApproachStyle(comp.id)
          return (
            <div
              key={comp.id}
              className={`w-full max-w-xs rounded-lg p-2 border text-center transition-all ${style.bg} ${style.border}`}
            >
              <div className={`font-bold ${style.colorClass}`}>{comp.name}</div>
              <div className="text-muted-foreground type-small">
                {APPROACH_LABELS[configs[comp.id]?.approach ?? 'classical'].label}
              </div>
            </div>
          )
        })}
        <div className="w-0.5 h-3 bg-border" />

        {/* Row 2: Micro-seg + App Gateway */}
        <div className="flex items-start gap-4 w-full justify-center">
          {components.slice(3, 5).map((comp) => {
            const style = getApproachStyle(comp.id)
            return (
              <div
                key={comp.id}
                className={`flex-1 max-w-[140px] rounded-lg p-2 border text-center transition-all ${style.bg} ${style.border}`}
              >
                <div className={`font-bold ${style.colorClass} mb-0.5`}>{comp.name}</div>
                <div className="text-muted-foreground type-small">
                  {APPROACH_LABELS[configs[comp.id]?.approach ?? 'classical'].label}
                </div>
              </div>
            )
          })}
        </div>
        <div className="w-0.5 h-3 bg-border" />

        {/* Application Resources */}
        <div className="bg-muted border border-border rounded-lg px-4 py-2 font-bold text-muted-foreground">
          Protected Applications
        </div>
      </div>
    </div>
  )
}

export const ZTNAPQCDesigner: React.FC = () => {
  const [configs, setConfigs] = useState<Record<string, ComponentConfig>>(
    Object.fromEntries(
      ZTNA_COMPONENTS.map((c) => [
        c.id,
        { approach: c.pqcMigrationPath === 'not-applicable' ? 'classical' : 'hybrid' },
      ])
    )
  )

  const setApproach = (id: string, approach: MigrationApproach) => {
    setConfigs((prev) => ({ ...prev, [id]: { approach } }))
  }

  const riskScore = useMemo(() => {
    let score = 0
    for (const comp of ZTNA_COMPONENTS) {
      const approach = configs[comp.id]?.approach ?? 'classical'
      const complexityWeight =
        comp.migrationComplexity === 'high' ? 20 : comp.migrationComplexity === 'medium' ? 10 : 5
      if (approach === 'classical') score += complexityWeight
      else if (approach === 'hybrid') score += Math.round(complexityWeight * 0.4)
      // pure-pqc adds operational complexity but reduces crypto risk
      else if (approach === 'pure-pqc') score += Math.round(complexityWeight * 0.15)
    }
    return Math.min(100, score)
  }, [configs])

  const readinessScore = useMemo(() => {
    const pqcCount = Object.values(configs).filter(
      (c) => c.approach === 'hybrid' || c.approach === 'pure-pqc'
    ).length
    return Math.round((pqcCount / ZTNA_COMPONENTS.length) * 100)
  }, [configs])

  const weakestLink = useMemo(() => {
    const classical = ZTNA_COMPONENTS.filter((c) => configs[c.id]?.approach === 'classical')
    if (classical.length === 0) return null
    return classical.reduce((worst, comp) =>
      comp.migrationComplexity === 'high' ||
      (worst.migrationComplexity !== 'high' && comp.migrationComplexity === 'medium')
        ? comp
        : worst
    )
  }, [configs])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">ZTNA PQC Designer</h3>
        <p className="text-sm text-muted-foreground">
          Design your Zero Trust Network Access architecture for PQC transition. Select the
          migration approach for each ZTNA component and see the overall risk profile.
        </p>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 flex items-center justify-center">
          <RiskScore score={riskScore} />
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 text-center">
          <div
            className={`type-stat ${readinessScore >= 80 ? 'text-status-success' : readinessScore >= 50 ? 'text-status-warning' : 'text-status-error'}`}
          >
            {readinessScore}%
          </div>
          <div className="text-xs font-bold text-foreground mt-1">PQC Readiness</div>
          <div className="type-small text-muted-foreground mt-1">
            {Object.values(configs).filter((c) => c.approach !== 'classical').length} of{' '}
            {ZTNA_COMPONENTS.length} components protected
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          {weakestLink ? (
            <>
              <div className="text-xs font-bold text-status-warning mb-1 flex items-center gap-1">
                <AlertTriangle size={12} /> Weakest Link
              </div>
              <div className="text-sm font-bold text-foreground">{weakestLink.name}</div>
              <div className="type-small text-muted-foreground mt-1">
                Still using classical crypto — upgrade to hybrid minimum.
              </div>
            </>
          ) : (
            <>
              <div className="text-xs font-bold text-status-success mb-1 flex items-center gap-1">
                <CheckCircle size={12} /> All Protected
              </div>
              <div className="text-sm text-muted-foreground">
                All ZTNA components are using PQC-protected algorithms.
              </div>
            </>
          )}
        </div>
      </div>

      {/* Component Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          {ZTNA_COMPONENTS.map((comp) => {
            const currentApproach = configs[comp.id]?.approach ?? 'classical'
            const style = APPROACH_LABELS[currentApproach]
            return (
              <div
                key={comp.id}
                className={`rounded-2xl border border-border bg-card p-4 border-l-4 ${style.border}`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="text-sm font-bold text-foreground">{comp.name}</div>
                    <div className="type-small text-muted-foreground">{comp.description}</div>
                  </div>
                  <span
                    className={`type-small px-1.5 py-0.5 rounded border font-bold shrink-0 ${
                      comp.migrationComplexity === 'high'
                        ? 'bg-destructive/10 text-status-error border-destructive/30'
                        : comp.migrationComplexity === 'medium'
                          ? 'bg-warning/10 text-status-warning border-warning/30'
                          : 'bg-success/10 text-status-success border-success/30'
                    }`}
                  >
                    {comp.migrationComplexity} complexity
                  </span>
                </div>

                <div className="flex gap-1 mt-3">
                  {(['classical', 'hybrid', 'pure-pqc'] as MigrationApproach[]).map((approach) => (
                    <Button
                      variant="ghost"
                      key={approach}
                      onClick={() => setApproach(comp.id, approach)}
                      className={`max-md:min-h-touch flex-1 py-1.5 type-small font-medium rounded border transition-colors ${
                        currentApproach === approach
                          ? approach === 'classical'
                            ? 'bg-destructive/20 text-status-error border-destructive/50'
                            : approach === 'hybrid'
                              ? 'bg-warning/20 text-foreground border-warning/50'
                              : 'bg-success/20 text-status-success border-success/50'
                          : 'bg-muted/50 text-muted-foreground border-border hover:border-primary/30'
                      }`}
                    >
                      {approach === 'classical'
                        ? 'Classical'
                        : approach === 'hybrid'
                          ? 'Hybrid'
                          : 'Pure PQC'}
                    </Button>
                  ))}
                </div>

                {/* Show key algorithm when not classical */}
                {currentApproach !== 'classical' && (
                  <div className="mt-2 flex items-start gap-1">
                    <Info size={10} className="text-primary shrink-0 mt-0.5" />
                    <p className="type-small text-muted-foreground">
                      <strong className="text-foreground">
                        {currentApproach === 'pure-pqc'
                          ? 'Hybrid reference algorithm:'
                          : 'Algorithm:'}
                      </strong>{' '}
                      {comp.keyAlgorithm}
                      {currentApproach === 'pure-pqc'
                        ? ' — in Pure PQC, drop the classical component and keep only the ML-KEM / ML-DSA part.'
                        : ''}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Architecture Diagram */}
        <div className="space-y-4">
          <ArchitectureDiagram configs={configs} />

          {/* Recommendations */}
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={14} className="text-primary" />
              <h4 className="type-block-title">Migration Guidance</h4>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {riskScore > 60 && (
                <div className="flex items-start gap-2 bg-destructive/5 rounded-lg p-3 border border-destructive/30">
                  <AlertTriangle size={12} className="text-status-error shrink-0 mt-0.5" />
                  <span>
                    High transition risk — multiple critical components remain on classical crypto.
                    Move key exchange first wherever data must stay secret; among signature
                    migrations, start with the Identity Provider.
                  </span>
                </div>
              )}
              {riskScore > 30 && riskScore <= 60 && (
                <div className="flex items-start gap-2 bg-warning/5 rounded-lg p-3 border border-warning/30">
                  <AlertTriangle size={12} className="text-status-warning shrink-0 mt-0.5" />
                  <span>
                    Moderate risk — hybrid mode provides good interim protection. Plan complete
                    migration against the authority that applies. For NSS, CNSA 2.0 FAQ version 2.2
                    records 2027, 2030 and 2031 milestones; NSM-10 separately sets a broader 2035
                    objective.
                  </span>
                </div>
              )}
              {riskScore <= 30 && weakestLink && (
                <div className="flex items-start gap-2 bg-warning/5 rounded-lg p-3 border border-warning/30">
                  <AlertTriangle size={12} className="text-status-warning shrink-0 mt-0.5" />
                  <span>
                    Low score, but {weakestLink.name} still uses classical cryptography, so this
                    design is not fully protected. Move it to hybrid at minimum.
                  </span>
                </div>
              )}
              {riskScore <= 30 && !weakestLink && (
                <div className="flex items-start gap-2 bg-success/5 rounded-lg p-3 border border-success/30">
                  <CheckCircle size={12} className="text-status-success shrink-0 mt-0.5" />
                  <span>
                    Low risk configuration. All five ZTNA components use hybrid or post-quantum
                    algorithms. Document current state for compliance audit.
                  </span>
                </div>
              )}
              <p>
                <strong className="text-foreground">Recommended order:</strong> Key exchange first
                wherever data must stay secret. For signatures: Identity Provider → Policy Engine →
                Application Gateway → Device Posture → Micro-Segmentation
              </p>
              <p>
                <strong className="text-foreground">Hybrid mode:</strong> Keeps classical protection
                while adding quantum resistance. BSI recommends hybrid use for quantum-safe key
                agreement (TR-02102-1, 2026), and recommends the sole use of classical key agreement
                only until the end of 2031; NSA does not require hybrids for national security
                systems (where NSA has published hybrid guidance for a protocol, only that hybrid
                counts as CNSA 2.0 compliant). NIST SP 800-227 (final, September 2025) specifies
                approved key combiners for PQ/T hybrid KEMs rather than mandating hybrid.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

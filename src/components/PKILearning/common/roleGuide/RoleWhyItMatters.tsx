// SPDX-License-Identifier: AGPL-3.0-only

import React from 'react'
import { Link } from 'react-router'
import { AlertTriangle, Shield, Clock } from 'lucide-react'
import type { RoleGuideData } from './types'
import { Expander, TagChip } from '@/components/grammar'

const SEVERITY_STYLES: Record<string, string> = {
  critical: 'border-status-error/40 bg-status-error/5',
  high: 'border-status-warning/40 bg-status-warning/5',
  medium: 'border-primary/30 bg-primary/5',
  low: 'border-border bg-muted/30',
}

interface Props {
  data: RoleGuideData
  onComplete?: () => void
  practiceResources?: readonly {
    readonly label: string
    readonly href: string
    readonly decision: string
    readonly capability: string
    readonly limits: string
  }[]
}

export const RoleWhyItMatters: React.FC<Props> = ({ data, practiceResources = [] }) => {
  return (
    <div className="space-y-8 w-full">
      {/* Role-specific urgency statement */}
      <div className="glass-panel p-5 border-l-4 border-primary">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/90">{data.urgencyStatement}</p>
        </div>
      </div>

      {/* Impact Matrix */}
      <div>
        <h3 className="type-block-title mb-4 flex items-center gap-2">
          <Shield size={18} className="text-primary" />
          Quantum Threat Impact on Your Role
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.threatImpacts.map((impact) => {
            return (
              <div
                key={impact.id}
                className={`glass-panel p-4 border-l-4 ${SEVERITY_STYLES[impact.severity]} transition-all`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="type-block-title">{impact.title}</h4>
                      <TagChip
                        tone={
                          impact.severity === 'critical'
                            ? 'critical'
                            : impact.severity === 'high'
                              ? 'high'
                              : impact.severity === 'medium'
                                ? 'medium'
                                : 'low'
                        }
                        word={impact.severity}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{impact.description}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock size={12} className="text-muted-foreground" />
                      <span className="type-small text-muted-foreground">{impact.timeframe}</span>
                    </div>
                  </div>
                </div>
                <Expander compact title={`Scenario: ${impact.title}`} className="mt-2">
                  <p className="text-xs text-foreground/80 italic">
                    <strong className="not-italic text-foreground">Scenario:</strong>{' '}
                    {impact.exampleScenario}
                  </p>
                </Expander>
              </div>
            )
          })}
        </div>
      </div>
      {practiceResources.length > 0 && (
        <section aria-label="Put the role guidance into practice" className="space-y-4">
          <h3 className="type-block-title">Try the linked sample tools</h3>
          <p className="text-sm text-muted-foreground">
            Use these separate Hub resources to test the decisions introduced here. Each opens its
            own sample; returning to this guide does not establish a production result.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {practiceResources.map((resource) => (
              <article key={resource.href} className="glass-panel space-y-2 p-4">
                <h4 className="type-block-title">
                  <Link to={resource.href} className="text-primary underline underline-offset-2">
                    {resource.label}
                  </Link>
                </h4>
                <p className="text-sm text-foreground">{resource.decision}</p>
                <p className="text-xs text-muted-foreground">{resource.capability}</p>
                <p className="text-xs text-muted-foreground">{resource.limits}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

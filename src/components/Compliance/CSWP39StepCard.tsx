// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, type ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import type { CSWP39Step, CSWP39CrossWalkRow } from './cswp39Data'

interface CSWP39StepCardProps {
  step: CSWP39Step
  crossWalk?: CSWP39CrossWalkRow
  onFrameworkChipClick: (
    targetTab: 'standards' | 'technical' | 'certification' | 'compliance',
    searchQuery: string
  ) => void
  /** Optional badge rendered next to the section-ref chip (Command Center: maturity tier). */
  tierBadge?: ReactNode
  /** Optional content rendered inside the expanded panel below "Aligns with". */
  children?: ReactNode
  /** Initial expansion state. Defaults to false (collapsed). */
  defaultOpen?: boolean
}

export const CSWP39StepCard: React.FC<CSWP39StepCardProps> = ({
  step,
  crossWalk,
  onFrameworkChipClick,
  tierBadge,
  children,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="glass-panel px-4 py-2">
      <Expander
        open={open}
        onOpenChange={setOpen}
        className="border-b-0"
        title={
          <span className="flex items-start gap-3">
            <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary font-bold text-sm shrink-0">
              {step.number}
            </span>
            <span className="flex-1 min-w-0">
              <span className="flex items-center gap-2 flex-wrap">
                <h3 className="type-block-title">{step.title}</h3>
                <span className="type-eyebrow font-semibold text-muted-foreground px-2 py-0.5 rounded bg-muted/60">
                  CSWP.39 {step.sectionRef}
                </span>
                <span className="type-small text-secondary font-medium px-2 py-0.5 rounded bg-secondary/10">
                  CPM {step.cpmPillar}
                </span>
                {tierBadge}
              </span>
              <span className="block text-xs font-normal text-foreground/80 mt-1.5">
                {step.explainer}
              </span>
            </span>
          </span>
        }
      >
        <div className="mt-2 pl-12 space-y-3">
          <div>
            <div className="type-eyebrow font-semibold text-muted-foreground mb-1.5">
              Requirements
            </div>
            <ul className="space-y-1">
              {step.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                  <CheckCircle2 size={12} className="text-status-success mt-0.5 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {crossWalk && crossWalk.frameworks.length > 0 && (
            <div>
              <div className="type-eyebrow font-semibold text-muted-foreground mb-1.5">
                Aligns with
              </div>
              <div className="flex flex-wrap gap-1.5">
                {crossWalk.frameworks.map((fw) => (
                  <Button
                    key={fw.label}
                    variant="ghost"
                    onClick={() => onFrameworkChipClick(fw.targetTab, fw.searchQuery)}
                    title={fw.hint}
                    className="h-auto type-small px-2 py-1 rounded-md bg-muted/60 hover:bg-primary/10 border border-border hover:border-primary/40 text-foreground hover:text-primary transition-colors font-normal"
                  >
                    {fw.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {children}
        </div>
      </Expander>
    </div>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, type Ref } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Expander, renderInlineCode } from '@/components/grammar'
import { getModuleCapabilityChecklist } from '@/data/moduleCapabilityChecklists'
import { ProductionEvidenceWorksheet } from './ProductionEvidenceWorksheet'

export interface ProductionCapabilityChecklistProps {
  moduleId: string
  defaultOpen?: boolean
  worksheetRef?: Ref<HTMLDetailsElement>
  onReturn?: () => void
}

export const ProductionCapabilityChecklist: React.FC<ProductionCapabilityChecklistProps> = ({
  moduleId,
  defaultOpen = false,
  worksheetRef,
  onReturn,
}) => {
  const [open, setOpen] = useState(defaultOpen)
  const spec = getModuleCapabilityChecklist(moduleId)
  if (!spec) return null

  return (
    <div
      data-testid="production-capability-checklist"
      data-module-id={moduleId}
      aria-label="Production Tool Capabilities and Verification Checklist"
      className="mt-6 rounded-xl border border-primary/25 bg-card/80 px-4 py-1 text-sm shadow-sm"
    >
      <Expander
        open={open}
        onOpenChange={setOpen}
        className="border-b-0"
        title={
          <span className="flex min-w-0 flex-wrap items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Production Tool Capabilities &amp; Verification Checklist</span>
            <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 type-small font-medium text-primary">
              {spec.roleFocus}
            </span>
          </span>
        }
      >
        <div className="mt-1 space-y-3 border-t border-border/60 pt-3 text-muted-foreground">
          <div>
            <p className="font-semibold text-foreground">
              Capabilities to require in your production tools:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs sm:text-sm">
              {spec.productionCapabilities.map((cap, idx) => (
                <li key={idx}>{renderInlineCode(cap)}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5">
              <p className="type-eyebrow text-foreground">How to evaluate in your environment</p>
              <p className="mt-1 text-xs leading-relaxed">
                {renderInlineCode(spec.evaluationMethod)}
              </p>
            </div>
            <div className="rounded-lg border border-border/60 bg-muted/20 p-2.5">
              <p className="type-eyebrow text-foreground">Production evidence to collect</p>
              <p className="mt-1 text-xs leading-relaxed">
                {renderInlineCode(spec.evidenceRequired)}
              </p>
            </div>
          </div>

          {spec.sources && (
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {spec.sources.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2"
                >
                  {label}
                </a>
              ))}
            </div>
          )}
          <p className="text-xs italic text-muted-foreground">
            {renderInlineCode(spec.educationalBoundary)}
          </p>
          <ProductionEvidenceWorksheet
            key={moduleId}
            spec={spec}
            ref={worksheetRef}
            onOpenChecklist={() => setOpen(true)}
            onReturn={onReturn}
          />
        </div>
      </Expander>
    </div>
  )
}

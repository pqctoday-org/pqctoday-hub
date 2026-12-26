// SPDX-License-Identifier: AGPL-3.0-only
import { CheckCircle2, FlaskConical } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { cn } from '@/lib/utils'

interface ScopeTransparencyBannerProps {
  realOps: string[]
  simulatedOps: string[]
  className?: string
}

export const ScopeTransparencyBanner = ({
  realOps,
  simulatedOps,
  className,
}: ScopeTransparencyBannerProps) => {
  return (
    <div className={cn('rounded-2xl border border-border bg-muted/30 px-3 py-1', className)}>
      <Expander
        className="border-b-0"
        title={
          <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <FlaskConical size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            What runs live vs. simulated?
          </span>
        }
      >
        <div className="mt-1 grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="type-eyebrow font-bold text-status-success">Browser engine / PKCS#11</p>
            <ul className="space-y-1">
              {realOps.map((op) => (
                <li key={op} className="flex items-start gap-1.5 text-xs text-foreground">
                  <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-status-success" />
                  {op}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-1.5">
            <p className="type-eyebrow font-bold text-muted-foreground">Simulated / Illustrative</p>
            <ul className="space-y-1">
              {simulatedOps.map((op) => (
                <li key={op} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <FlaskConical size={12} className="mt-0.5 shrink-0" />
                  {op}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Expander>
    </div>
  )
}

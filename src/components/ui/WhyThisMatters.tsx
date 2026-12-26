// SPDX-License-Identifier: AGPL-3.0-only
import { Info } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { cn } from '@/lib/utils'

interface WhyThisMattersProps {
  title?: string
  children: React.ReactNode
  defaultOpen?: boolean
  variant?: 'info' | 'warning' | 'highlight'
  className?: string
}

const VARIANT_STYLES = {
  info: 'bg-status-info/10 border-status-info/30 text-status-info',
  warning: 'bg-status-warning/10 border-status-warning/30 text-status-warning',
  highlight: 'bg-primary/10 border-primary/30 text-primary',
}

export const WhyThisMatters = ({
  title = 'Why This Matters',
  children,
  defaultOpen = false,
  variant = 'info',
  className,
}: WhyThisMattersProps) => {
  return (
    <div className={cn('rounded-lg border px-3 py-1', VARIANT_STYLES[variant], className)}>
      <Expander
        defaultOpen={defaultOpen}
        className="border-b-0"
        title={
          <span className="flex items-center gap-2 text-xs font-semibold">
            <Info size={14} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0">{title}</span>
          </span>
        }
      >
        <div className="text-xs text-muted-foreground leading-relaxed space-y-1.5 text-left">
          {children}
        </div>
      </Expander>
    </div>
  )
}

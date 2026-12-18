// SPDX-License-Identifier: AGPL-3.0-only
// Compact link pill used on Hub resource views to jump back to the matching World City building
// or Globe country/site. Imports nothing heavy from World.
import { Earth } from 'lucide-react'
import { Link } from 'react-router'

export function WorldLinkPill({
  to,
  label = 'See it in the World',
  title,
  testId = 'world-back-link',
  className = '',
}: {
  to: string
  label?: string
  title?: string
  testId?: string
  className?: string
}) {
  return (
    <Link
      to={to}
      title={title}
      data-testid={testId}
      className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary max-md:min-h-touch max-md:px-3 ${className}`}
    >
      <Earth className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {label}
    </Link>
  )
}

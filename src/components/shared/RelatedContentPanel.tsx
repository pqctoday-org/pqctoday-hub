// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 1.1 (2026-09-19) — "Related content" for playground and
 * business tools, from `src/data/toolRelations.ts`. Same slot and shape as
 * the modules' RelatedModulesPanel: rendered unconditionally, nothing when
 * there is nothing to show.
 */
import { Link } from 'react-router'
import { Network, ArrowRight } from 'lucide-react'
import type { RelatedEntry } from '@/data/toolRelations'
import { cn } from '@/lib/utils'

interface RelatedContentPanelProps {
  id: string
  entries: RelatedEntry[]
  className?: string
}

export function RelatedContentPanel({ id, entries, className }: RelatedContentPanelProps) {
  if (entries.length === 0) return null
  return (
    <section
      aria-labelledby={`related-content-${id}`}
      data-testid="related-content"
      className={cn('border-t border-border pt-5', className)}
    >
      <div className="mb-2 flex items-center gap-2">
        <Network size={16} className="shrink-0 text-primary-legible" aria-hidden="true" />
        <h2 id={`related-content-${id}`} className="type-section-title">
          Related content
        </h2>
      </div>
      <ul className="grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
        {entries.map((entry) => (
          <li key={entry.to} className="border-b border-border">
            <Link
              to={entry.to}
              className="flex items-start justify-between gap-3 py-3 text-sm transition-colors hover:bg-muted/50"
            >
              <span className="min-w-0">
                <span className="block font-semibold text-primary-legible">{entry.title}</span>
                <span className="mt-0.5 block type-small text-muted-foreground">
                  {entry.reason}
                </span>
              </span>
              <ArrowRight
                size={15}
                className="mt-0.5 shrink-0 text-primary-legible"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

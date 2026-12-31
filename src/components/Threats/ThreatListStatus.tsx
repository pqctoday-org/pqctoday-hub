// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The first line of a Threats list: how many records it shows of how many there are, and what holds
 * the others back. It is the page's only list of active filters: it stands on the list itself,
 * because the pills used to sit above the tiles, a screen away from the rows they had removed.
 */
import { ActiveFilters, type ActiveFilter } from '@/components/grammar'
import { cn } from '@/lib/utils'

export function ThreatListStatus({
  shown,
  total,
  noun,
  filters,
  onClearAll,
}: {
  shown: number
  total: number
  /** The plural name of the records: "threat scenarios". */
  noun: string
  filters: ActiveFilter[]
  onClearAll: () => void
}) {
  const filtered = filters.length > 0
  return (
    <div
      data-testid="threat-list-status"
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2',
        filtered && 'rounded-[6px] border border-highlight-border bg-card px-3 py-2'
      )}
    >
      <p className="type-body font-semibold" aria-live="polite">
        Showing {shown.toLocaleString('en-GB')} of {total.toLocaleString('en-GB')} {noun}
        {filtered && ', filtered by:'}
      </p>
      <ActiveFilters filters={filters} onClearAll={onClearAll} />
    </div>
  )
}

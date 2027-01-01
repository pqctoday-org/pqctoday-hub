// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The first line of a Threats list: how many records it shows of how many there are, and what holds
 * the others back. It is the page's only list of active filters: it stands on the list itself,
 * because the pills used to sit above the tiles, a screen away from the rows they had removed.
 */
import { Factory } from 'lucide-react'
import { Link } from 'react-router'
import { ActiveFilters, type ActiveFilter } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { landscapeHref } from './threatsUrlParams'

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

/**
 * Under a protocol filter: how many records name the protocol, how many more only use an algorithm
 * it also uses, and the switch that shows the second kind. Both numbers count over the other filters.
 */
export function ProtocolMatchLine({
  protocol,
  stated,
  inferred,
  showInferred,
  onShowInferred,
}: {
  protocol: string
  stated: number
  inferred: number
  showInferred: boolean
  onShowInferred: (on: boolean) => void
}) {
  const names =
    stated === 0
      ? `No record here names ${protocol}.`
      : `${stated.toLocaleString('en-GB')} ${stated === 1 ? 'record names' : 'records name'} ${protocol}.`
  const n = inferred.toLocaleString('en-GB')
  return (
    <div
      data-testid="protocol-match-line"
      className="type-small flex flex-wrap items-center gap-x-3 gap-y-1.5 text-muted-foreground"
    >
      <p>
        <span className="font-semibold text-foreground">{names}</span>
        {inferred > 0 &&
          ` ${n} ${stated > 0 ? 'more ' : ''}${inferred === 1 ? 'does' : 'do'} not name it but ${inferred === 1 ? 'uses' : 'use'} an algorithm that it also uses. That is a lead to check, not a finding.`}
      </p>
      {(inferred > 0 || showInferred) && (
        <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-foreground max-md:min-h-touch">
          <input
            type="checkbox"
            role="switch"
            className="h-4 w-4 accent-primary"
            checked={showInferred}
            onChange={(e) => onShowInferred(e.target.checked)}
          />
          Also show the {n} inferred {inferred === 1 ? 'record' : 'records'}
        </label>
      )}
    </div>
  )
}

/** From the list to the Industry Landscape: where each industry uses this cryptography today. */
export function ListLandscapeLink({ industries }: { industries: readonly string[] }) {
  const one = industries.length === 1 ? industries[0] : undefined
  return (
    <p className="type-small text-muted-foreground" data-testid="list-landscape-link">
      Where {one ? 'this industry uses' : 'each industry uses'} cryptography today:{' '}
      <Link
        to={landscapeHref(one)}
        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline max-md:min-h-touch"
      >
        <Factory size={14} className="shrink-0" aria-hidden="true" />
        Industry Landscape{one ? `: ${one}` : ''}
      </Link>
    </p>
  )
}

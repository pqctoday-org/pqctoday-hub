// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { eventLinkKey, timelineData, timelineEventPageUrl } from '@/data/timelineData'
import { periodLabel } from '@/utils/timelinePeriod'
import { BindingForcePill } from './TimelineRecordFacts'

const milestonesByCountry = timelineData
  .map(({ countryName, bodies }) => ({
    countryName,
    records: bodies.flatMap(({ name, events }) =>
      events
        .filter((event) => event.type === 'Milestone')
        .map((event) => ({
          key: JSON.stringify([countryName, name, eventLinkKey(event)]),
          countryName,
          issuer: name,
          event,
        }))
    ),
  }))
  .filter(({ records }) => records.length > 0)
const milestonesByKey = new Map(
  milestonesByCountry.flatMap(({ records }) =>
    records.map((milestone) => [milestone.key, milestone] as const)
  )
)
const fields = [
  { key: 'milestoneA', label: 'First milestone' },
  { key: 'milestoneB', label: 'Second milestone' },
] as const

/**
 * `bare`: the comparison's body only, for a closed section that already names it (no second
 * disclosure, no panel of its own).
 */
export function TimelineMilestoneComparison({ bare = false }: { bare?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const hasSelection = fields.some(({ key }) => params.has(key))
  const [open, setOpen] = useState(hasSelection)
  const firstSelect = useRef<HTMLSelectElement>(null)

  // The router hands a write the address of the last render. On a heavy page the second choice can
  // come before the first has rendered, and would then put the first choice back: each write starts
  // from the address the previous write asked for, until a render shows it.
  const pending = useRef<URLSearchParams | null>(null)
  useEffect(() => {
    pending.current = null
  }, [params])
  const writeParams = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(pending.current ?? params)
    change(next)
    pending.current = next
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const setMilestone = (key: (typeof fields)[number]['key'], value: string) =>
    writeParams((next) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })

  const shown = bare || open
  const body = (
    <>
      {shown && (
        <>
          <p className="mb-3 text-sm text-muted-foreground">
            Compare dates, issuers and binding status. Open each source to check which organizations
            and systems it covers.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {fields.map(({ key, label }) => {
              const selectedKey = params.get(key) ?? ''
              const selected = milestonesByKey.get(selectedKey)
              const event = selected?.event
              return (
                <div key={key} className="min-w-0 space-y-3">
                  <label className="block min-w-0 space-y-1 text-sm font-medium">
                    <span>{label}</span>
                    {/* eslint-disable-next-line no-restricted-syntax -- Native <select> is required for country <optgroup> grouping, focus ref, and combobox/selectOption semantics */}
                    <select
                      ref={key === 'milestoneA' ? firstSelect : undefined}
                      className="block min-h-touch w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm"
                      value={selectedKey}
                      onChange={(change) => setMilestone(key, change.target.value)}
                    >
                      <option value="">Choose a record</option>
                      {!selected && selectedKey && (
                        <option value={selectedKey}>Record unavailable</option>
                      )}
                      {milestonesByCountry.map(({ countryName, records }) => (
                        <optgroup key={countryName} label={countryName}>
                          {records.map(({ key: recordKey, event: { title }, issuer }) => (
                            <option key={recordKey} value={recordKey}>
                              {issuer} — {title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  {selected && event ? (
                    <article
                      aria-label={`${label} details`}
                      className="min-w-0 space-y-2 break-words rounded-2xl border border-border p-3 text-sm"
                    >
                      <h3 className="font-semibold text-foreground">{event.title}</h3>
                      <p>
                        {selected.countryName} · {selected.issuer}
                      </p>
                      <p>{periodLabel(event.startYear, event.endYear, event.openEnded)}</p>
                      <p>
                        {event.bindingForce ? (
                          <BindingForcePill value={event.bindingForce} />
                        ) : (
                          'Binding status unavailable'
                        )}
                      </p>
                      <p>{event.description}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        <Link
                          to={timelineEventPageUrl(selected.countryName, eventLinkKey(event))}
                          className="text-primary underline"
                        >
                          Open timeline record
                        </Link>
                        {event.sourceUrl && (
                          <a
                            className="text-primary underline"
                            href={event.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {event.sourceClass === 'primary'
                              ? 'Open primary source'
                              : 'Open cited source'}
                          </a>
                        )}
                      </div>
                    </article>
                  ) : (
                    selectedKey && (
                      <div role="status" className="text-sm text-muted-foreground">
                        This milestone is unavailable in the current timeline. Choose a current
                        record.
                      </div>
                    )
                  )}
                </div>
              )
            })}
          </div>
          {hasSelection && (
            <Button
              type="button"
              variant="outline"
              className="mt-3 min-h-touch"
              onClick={() => {
                writeParams((next) => fields.forEach(({ key }) => next.delete(key)))
                firstSelect.current?.focus()
              }}
            >
              Clear comparison
            </Button>
          )}
        </>
      )}
    </>
  )
  if (bare) return <div data-testid="timeline-comparison">{body}</div>
  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="glass-panel my-4 p-3"
    >
      <summary className="min-h-8 cursor-pointer font-semibold text-foreground">
        Compare published milestones
      </summary>
      {body}
    </details>
  )
}

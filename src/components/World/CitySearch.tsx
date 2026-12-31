// SPDX-License-Identifier: AGPL-3.0-only
// The City's search: a field that stays where it is, with its results in a list as wide as the field.
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { filterWorldSearch, type WorldSearchEntry } from './worldSearch'

const KIND_LABEL: Record<WorldSearchEntry['kind'], string> = {
  building: 'Place',
  service: 'Service',
  protocol: 'Protocol',
  algorithm: 'Algorithm',
  story: 'Story',
}

export const NO_RESULTS_HINT =
  'Try a place (hospital), something you use (passport, card payment) or a method (TLS, RSA).'

export function CitySearch({
  entries,
  onSelect,
}: {
  entries: readonly WorldSearchEntry[]
  onSelect: (entry: WorldSearchEntry) => void
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const id = useId()
  const found = useMemo(() => filterWorldSearch(entries, query, 30), [entries, query])
  const shown = open && query.trim() !== ''
  const current = Math.min(at, found.length - 1)

  const close = () => setOpen(false)
  useOverlayEscape(shown, close, { rootRef: root })

  const choose = (entry: WorldSearchEntry) => {
    setQuery('')
    setOpen(false)
    onSelect(entry)
  }
  const step = (to: number) => {
    const next = (to + found.length) % found.length
    setAt(next)
    document.getElementById(`${id}-${next}`)?.scrollIntoView?.({ block: 'nearest' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (!shown || found.length === 0) return
    if (e.key === 'ArrowDown') step(current + 1)
    else if (e.key === 'ArrowUp') step(current - 1)
    else if (e.key === 'Enter') choose(found[current])
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={root}
      className="relative mb-2"
      data-city-search
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      {shown && (
        <div className="absolute inset-x-0 bottom-full z-10 mb-1 overflow-hidden rounded-[6px] border border-border bg-card shadow-lg">
          {found.length > 0 ? (
            <ul
              id={`${id}-list`}
              role="listbox"
              aria-label="Search results"
              className="max-h-64 overflow-y-auto py-1"
            >
              {found.map((entry, i) => (
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- the field owns the keys
                <li
                  key={entry.id}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === current}
                  className={`cursor-pointer px-3 py-1.5 text-left ${i === current ? 'bg-highlight' : 'hover:bg-muted'}`}
                  // The field keeps the focus, so that a click is not a way out of the list.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(entry)}
                >
                  <span className="block text-sm font-semibold text-foreground">{entry.label}</span>
                  <span className="block text-xs text-fg2">
                    {KIND_LABEL[entry.kind]} · {entry.detail}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-2 text-sm text-fg2" role="status" data-no-results>
              <span className="block font-semibold text-foreground">
                No results for “{query.trim()}”
              </span>
              {NO_RESULTS_HINT}
            </p>
          )}
        </div>
      )}
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg2"
        aria-hidden
      />
      <input
        ref={field}
        type="text"
        role="combobox"
        aria-label="Search places, services, stories, protocols or algorithms"
        aria-expanded={shown && found.length > 0}
        aria-controls={shown && found.length > 0 ? `${id}-list` : undefined}
        aria-activedescendant={shown && found.length > 0 ? `${id}-${current}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search places, stories, TLS…"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setAt(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        className="type-field min-h-touch w-full rounded-[6px] border border-border bg-card pl-9 pr-10 text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
      />
      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear search"
          className="absolute right-0.5 top-1/2 -translate-y-1/2"
          onClick={() => {
            setQuery('')
            field.current?.focus()
          }}
        >
          <X className="h-4 w-4" aria-hidden />
        </Button>
      )}
    </div>
  )
}

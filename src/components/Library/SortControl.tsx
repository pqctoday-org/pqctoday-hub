// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable react-refresh/only-export-components */
import { ArrowUpDown } from 'lucide-react'
import clsx from 'clsx'
import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'

export type SortOption =
  'relevance' | 'newest' | 'published' | 'name' | 'referenceId' | 'urgency' | 'mostCited'

export const LIBRARY_SORT_OPTIONS: { id: SortOption; label: string }[] = [
  // 'newest' orders by catalog activity (when we last touched the record);
  // 'published' orders by the document's own publication date, which is what a
  // reader means by "newest" — see newestFirstMs vs publishedMs.
  { id: 'published', label: 'Publication date' },
  { id: 'newest', label: 'Recent catalog activity' },
  { id: 'name', label: 'Name A-Z' },
  { id: 'referenceId', label: 'Reference ID' },
  { id: 'urgency', label: 'Urgency' },
  { id: 'mostCited', label: 'Most referenced in this catalog' },
]

/** The menu while a search is active: "Best match" leads, the rest as usual.
 *  'relevance' is only offered with a query — without one it has nothing to rank. */
export const LIBRARY_SEARCH_SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'relevance', label: 'Best match' },
  ...LIBRARY_SORT_OPTIONS,
]

interface SortControlProps<T extends string = SortOption> {
  value: T
  onChange: (value: T) => void
  options?: { id: T; label: string }[]
}

export function SortControl<T extends string = SortOption>({
  value,
  onChange,
  options,
}: SortControlProps<T>) {
  const items = (options ?? LIBRARY_SORT_OPTIONS) as { id: T; label: string }[]
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const selected = items.find((o) => o.id === value)

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Sort: ${selected?.label ?? 'Sort'}`}
        className="flex h-auto min-h-[32px] items-center gap-1.5 rounded-full border-2 border-ink bg-card px-3.5 py-1 text-[12.5px] font-bold text-foreground transition-colors hover:bg-muted max-md:min-h-[44px] max-md:min-w-[44px]"
      >
        <ArrowUpDown size={14} aria-hidden="true" />
        <span className="hidden sm:inline">{selected?.label ?? 'Sort'}</span>
      </Button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Sort by"
          className="absolute top-full right-0 mt-1 w-40 bg-popover overflow-hidden z-50 glass-panel rounded-2xl"
        >
          {items.map((option) => (
            <Button
              variant="ghost"
              key={option.id}
              role="option"
              aria-selected={value === option.id}
              onClick={() => {
                onChange(option.id)
                setIsOpen(false)
              }}
              className={clsx(
                'w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors border-b border-border last:border-0',
                value === option.id ? 'text-primary bg-muted/30' : 'text-muted-foreground'
              )}
            >
              {option.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

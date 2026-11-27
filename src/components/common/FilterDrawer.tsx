// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'

interface FilterDrawerProps {
  filterContent: React.ReactNode
  activeFilterCount: number
  onClearAll: () => void
  /** Label shown on the trigger button (default: "Filters") */
  label?: string
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  filterContent,
  activeFilterCount,
  onClearAll,
  label = 'Filters',
}) => {
  const [isOpen, setIsOpen] = useState(false)

  // Ref-counted: never unlocks the page under another open overlay.
  useBodyScrollLock(isOpen)

  return (
    <>
      {/* Trigger Button */}
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className={`flex h-auto min-h-[32px] max-md:min-h-[44px] items-center gap-1.5 shrink-0 rounded-full border-2 border-ink px-3.5 py-1 text-[12.5px] font-bold ${
          activeFilterCount > 0 ? 'bg-highlight text-heading' : 'bg-card text-foreground'
        }`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span aria-hidden="true">⚙</span>
        <span>
          {label}
          {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </span>
      </Button>

      {/* Drawer — portaled to body so backdrop-filter on sticky toolbar doesn't trap it */}
      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter options"
            className="fixed inset-0 z-[120] flex"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-scrim/60"
              onClick={() => setIsOpen(false)}
              role="presentation"
            />

            {/* Side panel */}
            <div className="relative ml-auto w-full max-w-sm bg-card border-l-2 border-ink animate-in slide-in-from-right duration-300 flex flex-col h-full">
              {/* Header */}
              <div className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0">
                <h2 className="text-lg font-bold flex items-center gap-2 font-display text-heading">
                  <Filter size={18} className="text-primary" />
                  Refine Results
                </h2>
                <Button
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-muted"
                  aria-label="Close filters"
                >
                  <X size={18} />
                </Button>
              </div>

              {/* Scrollable content */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">{filterContent}</div>

              {/* Footer */}
              <div className="p-6 border-t border-border bg-muted/20 flex gap-3 shrink-0">
                <Button
                  variant="ghost"
                  onClick={() => {
                    onClearAll()
                  }}
                  className="flex-1 border border-border bg-background hover:bg-muted font-medium"
                >
                  Clear All
                </Button>
                <Button
                  variant="gradient"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 font-bold"
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

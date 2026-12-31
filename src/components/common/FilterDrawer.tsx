// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RoleButton } from '@/components/grammar'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'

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
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useFocusTrap(isOpen)
  const closeRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  // Ref-counted: never unlocks the page under another open overlay.
  useBodyScrollLock(isOpen)
  // Esc closes the sheet (the app's one Escape stack: only the topmost overlay closes).
  useOverlayEscape(isOpen, () => setIsOpen(false), { rootRef: panelRef })
  // A modal sheet takes focus when it opens and gives it back to its button when it closes.
  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
    else if (wasOpen.current) triggerRef.current?.focus()
    wasOpen.current = isOpen
  }, [isOpen])

  return (
    <>
      {/* Trigger Button */}
      <Button
        ref={triggerRef}
        variant="outline"
        onClick={() => setIsOpen(true)}
        className={`flex h-auto min-h-[32px] max-md:min-h-touch items-center gap-1.5 shrink-0 rounded-[6px] border border-border px-3 py-1 type-small font-semibold ${
          activeFilterCount > 0
            ? 'border-highlight-border bg-highlight text-heading'
            : 'bg-card text-foreground'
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
            <div
              ref={panelRef}
              className="relative ml-auto w-full max-w-sm bg-card border-l border-border flex flex-col h-full"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-border flex items-center justify-between shrink-0">
                <h2 className="type-section-title flex items-center gap-2">
                  <Filter size={18} className="text-primary" />
                  Refine Results
                </h2>
                <Button
                  ref={closeRef}
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-muted"
                  aria-label="Close filters"
                >
                  <X size={18} />
                </Button>
              </div>

              {/* Scrollable content */}
              <div className="p-6 overflow-y-auto flex-1">
                <div className="flex flex-col gap-6 pb-2">{filterContent}</div>
              </div>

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
                <RoleButton
                  emphasis="primary"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 font-bold"
                >
                  Apply
                </RoleButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

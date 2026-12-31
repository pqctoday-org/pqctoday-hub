import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RoleButton } from '@/components/grammar'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { useFocusTrap } from '@/hooks/useFocusTrap'

interface MobileFilterDrawerProps {
  // We'll pass the exact same props as the dropdowns
  filterContent: React.ReactNode
  activeFilterCount: number
  onClearAll: () => void
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  filterContent,
  activeFilterCount,
  onClearAll,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const drawerRef = useFocusTrap(isOpen, () => setIsOpen(false))

  // Disallow body scrolling when drawer is open (ref-counted: never unlocks
  // the page under another open overlay).
  useBodyScrollLock(isOpen)

  return (
    <div className="md:hidden">
      {/* Trigger Button */}
      <Button
        variant="ghost"
        onClick={() => setIsOpen(true)}
        className={`flex items-center gap-2 px-4 py-2 w-full justify-between rounded-lg border transition-colors min-h-touch ${
          activeFilterCount > 0
            ? 'bg-primary/10 text-primary border-primary/30'
            : 'bg-muted/30 text-foreground border-border hover:bg-muted/50'
        }`}
      >
        <div className="flex items-center gap-2 font-medium">
          <Filter size={18} />
          <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
        </div>
        {activeFilterCount > 0 && (
          <div
            role="button"
            tabIndex={0}
            className="text-xs bg-background rounded-full px-2 py-0.5 border"
            onClick={(e) => {
              e.stopPropagation()
              onClearAll()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation()
                onClearAll()
              }
            }}
          >
            Clear
          </div>
        )}
      </Button>

      {/* Drawer — portaled to body so backdrop-filter on sticky toolbar doesn't trap it */}
      {isOpen &&
        createPortal(
          <div className="fixed inset-0 embed-backdrop z-[120] flex flex-col justify-end">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
              onClick={() => setIsOpen(false)}
              role="presentation"
            />

            {/* Bottom Sheet */}
            <div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Refine Results"
              className="relative bg-card border-t border-border rounded-t-2xl max-h-[85vh] flex flex-col"
            >
              {/* Drawer Handle */}
              <div className="w-full flex justify-center pt-3 pb-1">
                <div className="w-12 h-1.5 bg-muted rounded-full" />
              </div>

              {/* Header */}
              <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between">
                <h2 className="type-section-title flex items-center gap-2">
                  <Filter size={20} className="text-primary" />
                  Refine Results
                </h2>
                <Button
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-muted transition-colors"
                  aria-label="Close filters"
                >
                  <X size={20} />
                </Button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 overflow-y-auto flex-1">
                <div className="flex flex-col gap-6 pb-2">{filterContent}</div>
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-border/50 bg-muted/20 flex gap-4">
                <Button
                  variant="ghost"
                  onClick={() => {
                    onClearAll()
                  }}
                  className="flex-1 py-3 px-4 rounded-lg border border-border bg-background hover:bg-muted font-medium transition-colors"
                >
                  Clear All
                </Button>
                <RoleButton
                  emphasis="primary"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-3 px-4 rounded-lg font-bold hover:brightness-110 transition-all"
                >
                  Apply Filters
                </RoleButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

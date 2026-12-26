// SPDX-License-Identifier: AGPL-3.0-only
import { useId, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFocusTrap } from '@/hooks/useFocusTrap'

/**
 * A dialog for the simulation's phone screens: the whole screen (`full`) or a sheet at the
 * bottom. Its title row stays put while the content scrolls, and it keeps to the sim's own
 * layers, so a confirmation (z-80) or a message (z-110) still opens above it.
 */
export function SimPhoneDialog({
  title,
  onClose,
  headerAction,
  full = false,
  covered = false,
  testId,
  children,
}: {
  title: string
  onClose: () => void
  headerAction?: ReactNode
  full?: boolean
  /** True while another dialog is open on top: Escape then belongs to that one. */
  covered?: boolean
  testId?: string
  children: ReactNode
}) {
  const titleId = useId()
  const trapRef = useFocusTrap(!covered, onClose)
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop; Escape and the close button are the keyboard ways out
    <div
      className="fixed inset-0 z-[70] flex flex-col justify-end bg-foreground/40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        className={`flex flex-col bg-background text-left text-foreground ${
          full ? 'h-full' : 'max-h-[85dvh] rounded-t-[6px] border-t border-border'
        }`}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 pb-1 pt-[calc(0.25rem+env(safe-area-inset-top,0px))]">
          <h2 id={titleId} className="type-section-title min-w-0 flex-1">
            {title}
          </h2>
          {headerAction}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close"
            className="size-touch shrink-0"
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-3">
          <div className="mx-auto w-full max-w-[600px]">{children}</div>
        </div>
      </div>
    </div>
  )
}

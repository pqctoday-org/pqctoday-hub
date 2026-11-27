// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Slot T5 on a phone (UX grammar v2.1, section 7.1): the setup collapses to one row, "Setup · n
 * settings · current value", which opens the fields as a bottom sheet. From 768 px up the fields
 * stay in the page, as before. The fields themselves belong to the tool; the sheet only holds them.
 */
import * as React from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { RoleButton } from '../RoleButton'
import { verbLabel } from '../verbs'

export interface SetupSheetProps {
  /** How many settings the sheet holds ("3 settings"). */
  settings: number
  /** The current value in a few words, shown in the row ("Average org · 5 yr"). */
  summary?: string
  /** The name of the sheet; "Setup" unless the tool calls its inputs something else. */
  title?: string
  children: React.ReactNode
  className?: string
}

export function SetupSheet({
  settings,
  summary,
  title = 'Setup',
  children,
  className,
}: SetupSheetProps) {
  const phone = useIsBelowMdViewport()
  const [open, setOpen] = React.useState(false)
  const sheet = React.useRef<HTMLDivElement>(null)
  const opener = React.useRef<HTMLButtonElement>(null)
  const onClose = React.useCallback(() => setOpen(false), [])
  useOverlayEscape(phone && open, onClose, { rootRef: sheet })
  React.useEffect(() => {
    if (!phone || !open) return
    const row = opener.current
    sheet.current?.focus()
    return () => row?.focus()
  }, [phone, open])
  if (!phone)
    return (
      <div data-setup="inline" className={className}>
        {children}
      </div>
    )
  return (
    <div data-setup="row" className={className}>
      {/* eslint-disable-next-line no-restricted-syntax -- the whole row is the control */}
      <button
        ref={opener}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex min-h-[44px] w-full items-center gap-2 rounded-2xl border-2 border-ink bg-card px-3 py-2 text-left type-button focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <span className="min-w-0 flex-1">
          {title} · {settings} {settings === 1 ? 'setting' : 'settings'}
          {summary ? ` · ${summary}` : ''}
        </span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={sheet}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={cn(
            'fixed inset-x-0 bottom-0 z-panel flex max-h-[85dvh] flex-col rounded-t-3xl border-t-2 border-ink bg-card text-card-foreground'
          )}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border p-3">
            <h2 className="type-block-title">{title}</h2>
            <RoleButton emphasis="quiet" dense onClick={onClose}>
              {verbLabel('close')}
            </RoleButton>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">{children}</div>
        </div>
      )}
    </div>
  )
}

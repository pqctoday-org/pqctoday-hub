// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'
import { X } from 'lucide-react'
import { CompletionLine, RoleButton } from '@/components/grammar'
import { Button } from '@/components/ui/button'

export interface SimNoticeMessage {
  tone: 'ok' | 'error' | 'info'
  message: string
}

/** How long a message stays over a phone screen. An error stays until it is dismissed. */
const FLOATING_MS = 6000

/**
 * The simulation's one message line: a save restored, a link copied, a file that could not be
 * read. `bar` is a row in the page flow (the board and the start screen). `floating` sits over
 * a phone screen and over any dialog, because the player can trigger a message from inside one.
 *
 * The caller renders one copy only, so assistive technology hears each message once.
 */
export function SimNotice({
  notice,
  onDismiss,
  placement = 'bar',
}: {
  notice: SimNoticeMessage | null
  onDismiss: () => void
  placement?: 'bar' | 'floating'
}) {
  const floating = placement === 'floating'
  useEffect(() => {
    if (!floating || !notice || notice.tone === 'error') return
    const timer = setTimeout(onDismiss, FLOATING_MS)
    return () => clearTimeout(timer)
    // A new message is a new object, so it restarts the clock; the callback's identity does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floating, notice])

  if (!notice) return null
  const text =
    notice.tone === 'ok' ? (
      <CompletionLine text={notice.message} />
    ) : (
      <span
        className={`type-small font-semibold ${
          notice.tone === 'error' ? 'text-destructive' : 'text-foreground'
        }`}
      >
        {notice.message}
      </span>
    )
  return (
    <div
      role={notice.tone === 'error' ? 'alert' : 'status'}
      data-testid="sim-notice"
      className={
        floating
          ? 'fixed inset-x-3 top-[calc(0.5rem+env(safe-area-inset-top,0px))] z-[110] mx-auto flex max-w-[600px] items-center justify-between gap-2 rounded-[6px] border border-border bg-card py-1 pl-3 pr-1 text-left text-foreground shadow-md'
          : 'flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-4 py-2'
      }
    >
      {text}
      {floating ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="size-touch shrink-0"
        >
          <X size={18} aria-hidden="true" />
        </Button>
      ) : (
        <RoleButton
          type="button"
          emphasis="quiet"
          dense
          onClick={onDismiss}
          aria-label="Dismiss notice"
        >
          Dismiss
        </RoleButton>
      )}
    </div>
  )
}

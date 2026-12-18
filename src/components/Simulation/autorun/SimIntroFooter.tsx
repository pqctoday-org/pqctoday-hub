// SPDX-License-Identifier: AGPL-3.0-only
import type { Ref } from 'react'
import { Button } from '@/components/ui/button'

/**
 * The bottom of every narrated-run intro card: go on, stop, and the framework's credit. On a
 * narrow screen it stacks, main button first, because side by side the buttons ran off a
 * 320 px phone.
 */
export function SimIntroFooter({
  beginLabel,
  beginRef,
  onBegin,
  onStop,
}: {
  beginLabel: string
  beginRef: Ref<HTMLButtonElement>
  onBegin: () => void
  onStop: () => void
}) {
  return (
    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border px-6 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <span className="font-mono type-code text-muted-foreground">
        Applied Quantum PQC Migration Framework v2.1 by Marin Ivezić ·{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          CC BY 4.0
        </a>
      </span>
      <div className="flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          onClick={onStop}
          className="h-auto rounded-lg px-3 py-2 type-small font-bold text-foreground max-sm:min-h-touch"
        >
          Stop play
        </Button>
        <Button
          ref={beginRef}
          onClick={onBegin}
          className="h-auto rounded-lg bg-primary px-5 py-2 type-body font-extrabold text-background hover:opacity-90 max-sm:min-h-touch"
        >
          {beginLabel}
        </Button>
      </div>
    </div>
  )
}

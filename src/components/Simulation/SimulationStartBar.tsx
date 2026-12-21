// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { markSimExited } from './simChrome'

/** The start screen's header: one row at every width, down to 320 px. */
import { SimAssistantButton } from './SimAssistant'

export function SimulationStartBar({ onExit }: { onExit?: () => void }) {
  return (
    <header
      aria-label="Simulation console"
      className="flex shrink-0 items-center gap-2.5 border-b border-border bg-card px-4 py-1 pt-[calc(0.25rem+env(safe-area-inset-top,0px))] text-card-foreground"
    >
      <BrandLogo variant="emblem" size={32} />
      <div className="min-w-0 flex-1 truncate type-body font-extrabold">PQC Today Sim</div>
      <SimAssistantButton />
      <Link
        to="/"
        aria-label="Exit to hub"
        onClick={() => {
          onExit?.()
          markSimExited()
        }}
        className="flex min-h-touch min-w-touch shrink-0 items-center justify-end type-small font-bold text-primary underline-offset-4 hover:underline"
      >
        ← Hub
      </Link>
    </header>
  )
}

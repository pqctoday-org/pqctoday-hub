// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { BrandLogo } from '@/components/brand/BrandLogo'
import {
  FRAMEWORK_AUTHOR,
  FRAMEWORK_LICENSE,
  FRAMEWORK_NAME,
  FRAMEWORK_URL,
  FRAMEWORK_VERSION,
} from '@/data/frameworkPhases'
import { markSimExited } from './simChrome'

export function SimulationStartBar({ onExit }: { onExit?: () => void }) {
  return (
    <header
      aria-label="Simulation console"
      className="flex shrink-0 flex-wrap items-center gap-3 bg-foreground px-4 py-2 text-background"
    >
      {/* NEW-locked-header-clip (mobile-only): this early-return header has
              no md: gate at all (a visitor with no saved assessment sees it on
              any viewport), so unlike the desktop full-board header below it
              must not pin itself to its unwrapped max-content width on phones —
              that pushed the framework-attribution link off the right edge of a
              390px viewport with no way to scroll to it. */}
      <div className="flex shrink-0 items-center gap-2 max-md:shrink max-md:min-w-0">
        <BrandLogo variant="emblem" size={60} />
        <div className="max-md:min-w-0">
          <div className="whitespace-nowrap text-[13.5px] font-extrabold">PQC Today Sim</div>
          {/* 2026-08-02 — subtitle + framework attribution merged into one line
                (was 2 lines); the version stays a real link, just compacted. */}
          <div className="font-mono text-sim-micro font-bold uppercase tracking-[0.14em] text-background/70 max-md:truncate">
            Migration Sim ·{' '}
            <a
              href={FRAMEWORK_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={`${FRAMEWORK_NAME} ${FRAMEWORK_VERSION} — ${FRAMEWORK_AUTHOR} (${FRAMEWORK_LICENSE})`}
              className="underline decoration-dotted underline-offset-2 hover:text-background/80"
            >
              {FRAMEWORK_VERSION} ↗
            </a>
          </div>
        </div>
      </div>
      <Link
        to="/"
        aria-label="Exit to hub"
        onClick={() => {
          onExit?.()
          markSimExited()
        }}
        className="ml-auto flex h-auto items-center rounded-full border border-background/20 px-2.5 py-1.5 font-mono text-sim-chip font-bold text-background/70 hover:bg-background/10"
      >
        ← HUB
      </Link>
    </header>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ResumeSimBar — a sim-branded header strip shown on hub pages while a PQC Today
 * Sim run is in progress. The player reaches hub resources from inside the sim
 * (a reference look-up, an assessment, a workshop — anything that navigates out
 * of the full-screen console); this strip keeps the simulation's identity and a
 * one-click way back visible the whole time, so the sim context is never lost.
 *
 * Visibility is driven by TWO signals so it can't fall through the cracks:
 *   1. `sim:resume` sessionStorage flag — set on known outbound clicks
 *      (`markSimResume`), the PWA-safe return path (no browser Back in
 *      installed/standalone apps).
 *   2. An ACTIVE RUN detected from the persisted sim store — any progress the
 *      player has made — BUT only once they've opened the sim console THIS
 *      session (`hasOpenedSimThisSession`). This covers outbound navigations that
 *      never set the flag (which is why the header used to disappear), while the
 *      session gate stops a run left in localStorage from a past visit from
 *      resurrecting the strip on a fresh session with no sim actually running.
 *
 * The strip hides only on an explicit dismiss (per session) and never renders on
 * the full-screen `/simulation` console itself (that route lives outside this
 * layout and has its own header).
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useSimulationStore } from '@/store/useSimulationStore'
import { useModuleStore } from '@/store/useModuleStore'
import { failedStorageWrites } from '@/store/guardedStorage'
import { hasSimExited, hasOpenedSimThisSession } from '@/components/Simulation/simChrome'
import { BrandLogo } from '@/components/brand/BrandLogo'

const FLAG = 'sim:resume'
const DISMISSED = 'sim:resume:dismissed'

/** True once the player has done anything in a run — the robust "in progress"
 *  signal. Every field here is mutated only by a player action, so a brand-new
 *  store reads false (no false positives). */
function useHasActiveRun(): boolean {
  return useSimulationStore((s) => {
    if (s.runCompleteSeen) return true
    if (Object.keys(s.edgeDecisions).length > 0) return true
    return (
      s.visitedRefs.length > 0 ||
      s.visitedWorkshops.length > 0 ||
      s.visitedScenarios.length > 0 ||
      s.picks.length > 0 ||
      s.catalogCompleted.length > 0
    )
  })
}

export function ResumeSimBar() {
  // A persisted run only counts as "in progress" if the console was opened this
  // session — otherwise stale localStorage progress shows the strip with no run.
  const hasActiveRun = useHasActiveRun() && hasOpenedSimThisSession()
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISSED) === '1'
    } catch {
      return false
    }
  })

  // Say that a save on this page landed: the tool's own "Saved" line can be far down the page and
  // this strip is always in view. It claims the save only. Whether the save completes a task is
  // the run's decision (a repeated check also needs a new quarter), and the board shows that.
  const [savedHere, setSavedHere] = useState(false)
  useEffect(
    () =>
      useModuleStore.subscribe((state, prev) => {
        const before = new Map(
          (prev.artifacts.executiveDocuments ?? []).map((d) => [d.id, d.createdAt])
        )
        const saved = (state.artifacts.executiveDocuments ?? []).some(
          (d) => before.get(d.id) !== d.createdAt
        )
        if (!saved) return
        // The write to browser storage follows this call; a dropped one is not a save.
        const failuresBefore = failedStorageWrites()
        queueMicrotask(() => {
          if (failedStorageWrites() === failuresBefore) setSavedHere(true)
        })
      }),
    []
  )

  let flagged = false
  try {
    flagged = sessionStorage.getItem(FLAG) === '1'
  } catch {
    /* ignore */
  }

  // The player quit the sim via the "← HUB" button — they chose to leave, so the
  // resume header stays hidden until they re-open the sim from the top nav.
  if (hasSimExited()) return null
  if (dismissed || (!flagged && !hasActiveRun)) return null

  const dismiss = () => {
    try {
      sessionStorage.removeItem(FLAG)
      sessionStorage.setItem(DISMISSED, '1')
    } catch {
      /* ignore */
    }
    setDismissed(true)
  }

  return (
    <div
      className="sticky top-0 z-[60] flex items-center gap-3 bg-foreground px-4 py-2 text-background print:hidden"
      role="region"
      aria-label="Simulation in progress"
    >
      <BrandLogo variant="emblem" size={32} decorative />
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="whitespace-nowrap type-small font-extrabold">PQC Today Sim</span>
        <span
          role="status"
          data-testid="resume-sim-status"
          className={`type-eyebrow font-mono font-bold ${savedHere ? 'text-background' : 'text-background/55'}`}
        >
          {savedHere ? '✓ Document saved' : 'Simulation in progress'}
        </span>
      </div>
      <span className="hidden min-w-0 flex-1 truncate type-small text-background/70 sm:block">
        {savedHere
          ? 'Go back to the simulation to see your progress.'
          : "You're viewing a hub resource from inside the simulation."}
      </span>
      <Link
        to="/simulation"
        className="ml-auto shrink-0 rounded-md bg-background px-3 py-1.5 type-small font-extrabold text-foreground hover:opacity-90 sm:ml-0"
      >
        ← Resume Simulation
      </Link>
      <Button
        variant="ghost"
        type="button"
        onClick={dismiss}
        aria-label="Dismiss simulation header"
        className="h-auto shrink-0 px-1 py-0 text-background/70 hover:bg-background/10 hover:text-background"
      >
        ✕
      </Button>
    </div>
  )
}

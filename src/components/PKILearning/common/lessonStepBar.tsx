// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One step bar for a lesson that embeds a guided flow (owner decision, 27 Nov 2026).
 *
 * A lesson's workshop has a step bar of its own (Back, Skip step, Next step and one Start over). A
 * guided flow inside it has steps too. Instead of two bars, the flow tells the lesson where it is
 * and the lesson's bar steps through the flow's steps first, then on to the lesson's next step. On
 * its own Playground page there is no lesson around the flow, so it keeps its own bar.
 *
 * Only a lesson's workshop (`LessonStepBarHost`) offers the hand-off; `useLessonFlowBar` is a no-op
 * anywhere else and says so (it returns false), which is how a flow knows to draw its own bar.
 */
import * as React from 'react'

/** What a guided flow hands the lesson's step bar. */
export interface LessonFlowBar {
  /** The flow's current step, counting from 0. */
  step: number
  /** How many steps the flow has. */
  total: number
  /** Next step is off until the step has run (the flow's own gate). */
  nextDisabled?: boolean
  onBack: () => void
  onSkip: () => void
  onNext: () => void
  /** Runs when the lesson's Next step leaves the flow's last step (the flow records that it reached its end). */
  onLast?: () => void
}

interface HostValue {
  bar: LessonFlowBar | null
  setBar: (bar: LessonFlowBar | null) => void
}

const HostContext = React.createContext<HostValue | null>(null)

/** Wraps a lesson's workshop: the step bar and the flow inside it share what the flow registers. */
export function LessonStepBarHost({ children }: { children: React.ReactNode }) {
  const [bar, setBar] = React.useState<LessonFlowBar | null>(null)
  const value = React.useMemo(() => ({ bar, setBar }), [bar])
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>
}

/** The flow the lesson's step bar is stepping through, or null (no host, or no flow on this step). */
export function useHostedFlowBar(): LessonFlowBar | null {
  return React.useContext(HostContext)?.bar ?? null
}

/**
 * A guided flow calls this with its position and its three moves. Inside a lesson's workshop it
 * registers them with the lesson's bar and returns true: the flow then leaves out its own Back, Skip
 * step and Next step. Anywhere else it does nothing and returns false.
 */
export function useLessonFlowBar(bar: LessonFlowBar): boolean {
  const host = React.useContext(HostContext)
  const setBar = host?.setBar
  const { step, total, nextDisabled, onBack, onSkip, onNext, onLast } = bar
  // The moves are the flow's own closures, new on every render; the bar keeps the latest ones in
  // a ref so a render of the flow does not re-render the lesson.
  const moves = React.useRef({ onBack, onSkip, onNext, onLast })
  React.useLayoutEffect(() => {
    moves.current = { onBack, onSkip, onNext, onLast }
  })
  // A layout effect, so the lesson's bar shows the flow's new step in the same frame, not a frame later.
  React.useLayoutEffect(() => {
    if (!setBar) return
    setBar({
      step,
      total,
      nextDisabled,
      onBack: () => moves.current.onBack(),
      onSkip: () => moves.current.onSkip(),
      onNext: () => moves.current.onNext(),
      onLast: () => moves.current.onLast?.(),
    })
  }, [setBar, step, total, nextDisabled])
  React.useLayoutEffect(() => {
    if (!setBar) return
    return () => setBar(null)
  }, [setBar])
  return host !== null
}

/** True inside a lesson's workshop: a flow's own Reset or Start over then gives way to the lesson's one Start over. */
export function useInLessonStepBar(): boolean {
  return React.useContext(HostContext) !== null
}

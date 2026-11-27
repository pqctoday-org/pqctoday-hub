// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The seeded-from line (slot S of the tool frame). A tool that pre-fills its inputs from the
 * reader's own data says so through `PreFilledBanner`; inside the Business tool frame that report
 * is collected here and drawn once, in slot S, as one Origin chip per source and "Start blank".
 * Outside the frame (a Learn module that embeds the same tool) the banner draws the same line
 * in place.
 */
import * as React from 'react'

export interface ToolSeed {
  id: string
  /** One chip per source: "your assessment". */
  sources: string[]
  /** What was seeded, in the tool's own words (shown under "Details"). */
  details?: string
  /** Clears the seeded values; the tool decides what "blank" means. */
  onClear?: () => void
}

/** What a blank tool can offer the reader: its own sample, and a fill from their assessment. */
export interface ToolStart {
  id: string
  loadSample?: () => void
  seedFromAssessment?: () => void
  /** One line on what "Seed from my assessment" fills for this tool. */
  seedNote?: string
}

export interface ToolSeedApi {
  /** Adds or updates a seed; returns the function that removes it. */
  report: (seed: ToolSeed) => () => void
  /** Adds or updates the tool's start actions ("Load sample", "Seed from my assessment"). */
  registerStart: (start: ToolStart) => () => void
}

export const ToolSeedContext = React.createContext<ToolSeedApi | null>(null)

/** The store the frame owns: the seeds in the order they were reported, and the context value. */
export function useToolSeedStore(): {
  seeds: ToolSeed[]
  starts: ToolStart[]
  api: ToolSeedApi
  startBlank: () => void
} {
  const [seeds, setSeeds] = React.useState<ToolSeed[]>([])
  const [starts, setStarts] = React.useState<ToolStart[]>([])
  const api = React.useMemo<ToolSeedApi>(
    () => ({
      report: (seed) => {
        setSeeds((all) => {
          const i = all.findIndex((s) => s.id === seed.id)
          return i === -1 ? [...all, seed] : all.map((s, j) => (j === i ? seed : s))
        })
        return () => setSeeds((all) => all.filter((s) => s.id !== seed.id))
      },
      registerStart: (start) => {
        setStarts((all) => {
          const i = all.findIndex((s) => s.id === start.id)
          return i === -1 ? [...all, start] : all.map((s, j) => (j === i ? start : s))
        })
        return () => setStarts((all) => all.filter((s) => s.id !== start.id))
      },
    }),
    []
  )
  const startBlank = React.useCallback(() => {
    seeds.forEach((s) => s.onClear?.())
  }, [seeds])
  return { seeds, starts, api, startBlank }
}

/**
 * A tool says what it can offer a blank screen. Inside the Business tool frame the two actions
 * show in slot S ("Load sample", "Seed from my assessment"); elsewhere (a Learn module that
 * embeds the same tool) this does nothing. The handlers may change on every render: the frame
 * always calls the latest ones. Pass only what the tool really does; an action left out is not shown.
 */
export function useToolStart(actions: {
  loadSample?: () => void
  seedFromAssessment?: () => void
  seedNote?: string
}) {
  const frame = React.useContext(ToolSeedContext)
  const id = React.useId()
  const ref = React.useRef(actions)
  React.useEffect(() => {
    ref.current = actions
  })
  const hasSample = actions.loadSample !== undefined
  const hasSeed = actions.seedFromAssessment !== undefined
  const seedNote = actions.seedNote
  React.useEffect(() => {
    if (!frame) return
    return frame.registerStart({
      id,
      loadSample: hasSample ? () => ref.current.loadSample?.() : undefined,
      seedFromAssessment: hasSeed ? () => ref.current.seedFromAssessment?.() : undefined,
      seedNote,
    })
  }, [frame, id, hasSample, hasSeed, seedNote])
}

/** True when the tool is drawn inside the Business tool frame (which draws the start actions itself). */
export function useToolStartFrame(): boolean {
  return React.useContext(ToolSeedContext) !== null
}

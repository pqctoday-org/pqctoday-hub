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

export interface ToolSeedApi {
  /** Adds or updates a seed; returns the function that removes it. */
  report: (seed: ToolSeed) => () => void
}

export const ToolSeedContext = React.createContext<ToolSeedApi | null>(null)

/** The store the frame owns: the seeds in the order they were reported, and the context value. */
export function useToolSeedStore(): {
  seeds: ToolSeed[]
  api: ToolSeedApi
  startBlank: () => void
} {
  const [seeds, setSeeds] = React.useState<ToolSeed[]>([])
  const api = React.useMemo<ToolSeedApi>(
    () => ({
      report: (seed) => {
        setSeeds((all) => {
          const i = all.findIndex((s) => s.id === seed.id)
          return i === -1 ? [...all, seed] : all.map((s, j) => (j === i ? seed : s))
        })
        return () => setSeeds((all) => all.filter((s) => s.id !== seed.id))
      },
    }),
    []
  )
  const startBlank = React.useCallback(() => {
    seeds.forEach((s) => s.onClear?.())
  }, [seeds])
  return { seeds, api, startBlank }
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Says where a tool's starting values came from. It no longer draws a banner: inside the Business
 * tool frame it reports to slot S (the seeded-from line); elsewhere it draws that same line in
 * place. `sources` names each pre-fill source (one Origin chip each); `summary` is what was
 * seeded, in the tool's own words, shown under "Details".
 */
import * as React from 'react'
import { SeededFromLine } from '@/components/grammar'
import { ToolSeedContext } from '../lib/toolSeedContext'

export interface PreFilledBannerProps {
  /** What was pre-filled, in the tool's own words (e.g. "3 algorithms from your assessment"). */
  summary: string
  /** One short source name per chip ("your assessment"). Defaults to one chip from `summary`. */
  sources?: string[]
  /**
   * Called when the reader chooses "Start blank" — the tool should reset its state. Omit it for
   * purely informational lines (no resettable state); "Start blank" is then hidden rather than
   * rendered as a dead no-op.
   */
  onClear?: () => void
}

export function PreFilledBanner({ summary, sources, onClear }: PreFilledBannerProps) {
  const frame = React.useContext(ToolSeedContext)
  const id = React.useId()
  const clearRef = React.useRef(onClear)
  React.useEffect(() => {
    clearRef.current = onClear
  })
  const hasClear = onClear !== undefined
  const names = sources && sources.length > 0 ? sources : [summary]
  const key = names.join('\u0001')
  React.useEffect(() => {
    if (!frame) return
    return frame.report({
      id,
      sources: key.split('\u0001'),
      details: sources && sources.length > 0 ? summary : undefined,
      onClear: hasClear ? () => clearRef.current?.() : undefined,
    })
  }, [frame, id, key, summary, hasClear, sources])
  if (frame) return null
  return (
    <SeededFromLine
      sources={names}
      details={sources && sources.length > 0 ? [summary] : undefined}
      onStartBlank={hasClear ? () => clearRef.current?.() : undefined}
    />
  )
}

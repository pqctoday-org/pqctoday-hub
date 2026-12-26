// SPDX-License-Identifier: AGPL-3.0-only
/**
 * DevSandboxDiffNote — the WS-I honesty surface every Developer tab shows:
 * a collapsible note stating, in plain language, exactly how running a
 * script here differs from running the same script in the dev sandbox.
 * These deltas already exist as code comments in the shims (p11/
 * __init__.py, pqctoday_kmip/__init__.py) — this is the same information
 * surfaced to the person actually reading the tab, not just the source.
 */
import { Info } from 'lucide-react'
import { Expander } from '@/components/grammar'

export interface DevSandboxDiffNoteProps {
  points: string[]
}

export const DevSandboxDiffNote: React.FC<DevSandboxDiffNoteProps> = ({ points }) => {
  return (
    <div className="border-b bg-muted/20 px-4">
      <Expander
        className="border-b-0"
        title={
          <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            How this differs from the dev sandbox
          </span>
        }
      >
        <ul className="text-xs text-muted-foreground list-disc pl-5 space-y-1">
          {points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </Expander>
    </div>
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The grammar's tool output (T7), joined to the tool frame's session: inside a frame the output
 * claims the operation log (the frame then leaves its own out) and, unless the tool passes its own
 * entries, shows the operations the frame recorded. Outside a frame it is the plain output.
 */
import * as React from 'react'
import {
  ToolOutput,
  type OperationEntry,
  type ToolOutputProps,
  type VerdictWord,
} from '@/components/grammar'
import { useToolSession, useToolSessionState, type ToolOperation } from './toolSession'

const asEntry = (o: ToolOperation): OperationEntry => ({
  id: o.id,
  status: o.status,
  label: o.label,
  durationMs: o.durationMs,
})

/** A tool's own `{status, message}` log lines, as the grammar's operation entries. */
export function logLinesToOperations(
  lines: readonly {
    status: 'pending' | 'success' | 'error' | 'skipped'
    message: string
    durationMs?: number
  }[]
): OperationEntry[] {
  const map = { pending: 'running', success: 'ok', error: 'fail', skipped: 'skipped' } as const
  return lines.map((l, i) => ({
    id: String(i),
    status: map[l.status],
    rawStatus: l.status,
    label: l.message,
    durationMs: l.durationMs,
  }))
}

/** A boolean outcome as the verdict words: a check that should hold, or a rejection that should happen. */
export const verdictOf = (ok: boolean, kind: 'validity' | 'rejection' = 'validity'): VerdictWord =>
  kind === 'rejection' ? (ok ? 'Rejected as expected' : 'Fail') : ok ? 'Valid' : 'Invalid'

export function PlaygroundToolOutput({ operations, ...props }: ToolOutputProps) {
  const session = useToolSession()
  const live = useToolSessionState()
  React.useEffect(() => session?.claimOutput(), [session])
  const entries = operations ?? (session ? live.operations.map(asEntry) : undefined)
  return <ToolOutput {...props} operations={entries} />
}

// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { OperationLog, type OperationEntry } from '@/components/grammar'
import {
  useSyncToolOperations,
  type ToolOperation,
} from '@/components/Playground/toolFrame/toolSession'

export interface LogEntry {
  status: 'pending' | 'success' | 'error' | 'skipped'
  message: string
  durationMs?: number
}

interface WorkshopOperationLogProps {
  entries: LogEntry[]
  className?: string
}

const STATUS: Record<LogEntry['status'], OperationEntry['status']> = {
  pending: 'running',
  success: 'ok',
  error: 'fail',
  skipped: 'skipped',
}

/**
 * The workshop's log of async operations (ux-standard.md S4.13): the grammar's one operation
 * log (one line per call, a status icon, the duration at the right, `aria-live="polite"`, a
 * progress bar while a call runs), fed from the workshop's entry shape.
 */
export const WorkshopOperationLog: React.FC<WorkshopOperationLogProps> = ({
  entries,
  className,
}) => {
  const syncedOps = useMemo<ToolOperation[]>(
    () =>
      entries.map((e, i) => ({
        id: `wl-${i}`,
        label: e.message,
        status: e.status === 'error' ? 'fail' : e.status === 'pending' ? 'running' : 'ok',
        durationMs: e.durationMs,
        at: i,
      })),
    [entries]
  )
  useSyncToolOperations(syncedOps, entries.length > 0)
  if (entries.length === 0) return null
  return (
    <OperationLog
      className={className ?? 'max-h-32 overflow-y-auto'}
      entries={entries.map((e, i) => ({
        id: String(i),
        status: STATUS[e.status],
        rawStatus: e.status,
        label: e.message,
        durationMs: e.durationMs,
      }))}
    />
  )
}

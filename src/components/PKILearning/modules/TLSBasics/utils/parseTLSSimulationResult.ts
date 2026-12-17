// SPDX-License-Identifier: AGPL-3.0-only
import type { SimulationResult } from '@/store/tls-learning.store'

type TraceEvent = SimulationResult['trace'][number]

function isTraceEvent(value: unknown): value is TraceEvent {
  if (!value || typeof value !== 'object') return false
  const event = value as Partial<TraceEvent>
  return (
    (event.side === 'client' ||
      event.side === 'server' ||
      event.side === 'connection' ||
      event.side === 'system') &&
    typeof event.event === 'string' &&
    typeof event.details === 'string' &&
    (event.timestamp === undefined || typeof event.timestamp === 'string')
  )
}

export function parseTLSSimulationResult(output: string): SimulationResult {
  let result: { trace?: unknown; status?: unknown; error?: unknown } | null
  try {
    result = JSON.parse(output)
  } catch {
    return { trace: [], status: 'error', error: output.slice(0, 200) || 'Empty OpenSSL response.' }
  }

  if (!result || !Array.isArray(result.trace) || !result.trace.every(isTraceEvent)) {
    return { trace: [], status: 'error', error: 'Invalid OpenSSL TLS trace.' }
  }

  const { trace, status, error } = result
  if (status === 'error' || status === 'failed') {
    return {
      trace,
      status,
      error: typeof error === 'string' && error ? error : 'TLS handshake failed.',
    }
  }
  if (
    status === 'success' &&
    trace.some(({ side, event }) => side === 'connection' && event === 'established')
  ) {
    return { trace, status }
  }
  return { trace, status: 'error', error: 'OpenSSL did not confirm a completed TLS handshake.' }
}

export interface TlsProtocolOverhead {
  totalBytes: number
  handshakeBytes: number
  sessionTicketBytes: number
  appDataBytes: number
  appPlainBytes: number
}

/**
 * Compute true network wire byte metrics for a TLS 1.3 simulation run.
 *
 * Primary source: the OpenSSL WASM `byte_metrics` trace event emitted by `tls_simulation.c`,
 * which measures exact BIO wire bytes and separates post-handshake `NewSessionTicket` records
 * from handshake flights and application-data records.
 *
 * Fallback (synthetic unit-test traces without `byte_metrics`): sums `crypto_trace_state`
 * `dec <N>` records, treating records only after the final `handshake_done` event as
 * application data so the client's final flight is not misclassified as application data.
 */
export function calculateTlsProtocolOverhead(
  events: readonly { side?: string; event: string; details: string }[]
): TlsProtocolOverhead {
  const metricsEvent = events.find((e) => e.event === 'byte_metrics')
  if (metricsEvent) {
    const match = metricsEvent.details.match(
      /handshake=(\d+)\s+tickets=(\d+)\s+app=(\d+)\s+app_plain=(\d+)\s+total=(\d+)/
    )
    if (match) {
      return {
        handshakeBytes: parseInt(match[1], 10),
        sessionTicketBytes: parseInt(match[2], 10),
        appDataBytes: parseInt(match[3], 10),
        appPlainBytes: parseInt(match[4], 10),
        totalBytes: parseInt(match[5], 10),
      }
    }
  }

  let lastHandshakeDoneIdx = -1
  for (let i = 0; i < events.length; i++) {
    if (events[i].event === 'handshake_done') {
      lastHandshakeDoneIdx = i
    }
  }

  let handshakeBytes = 0
  let appDataBytes = 0
  events.forEach((e, idx) => {
    if (e.event === 'crypto_trace_state') {
      const match = e.details.match(/^dec (\d+)/)
      if (match) {
        const bytes = parseInt(match[1], 10)
        if (lastHandshakeDoneIdx === -1 || idx < lastHandshakeDoneIdx) {
          handshakeBytes += bytes
        } else {
          appDataBytes += bytes
        }
      }
    }
  })

  return {
    totalBytes: handshakeBytes + appDataBytes,
    handshakeBytes,
    sessionTicketBytes: 0,
    appDataBytes,
    appPlainBytes: 0,
  }
}

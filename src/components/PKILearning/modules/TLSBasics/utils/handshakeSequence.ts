// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The handshake as a message sequence (UX grammar v2.1, section 7.2: a protocol simulator shows
 * its messages as block 8, one lane per party). Read from the trace the simulation already
 * returns: each `handshake_msg` event a party reports as "sent". Pure, so a test can pin it.
 */
import { formatBytes } from '@/lib/format'

export interface SequenceTraceEvent {
  side: string
  event: string
  details: string
}

export interface HandshakeMessage {
  /** 1-based place in the sequence. */
  seq: number
  /** "client" or "server". */
  party: 'client' | 'server'
  /** The message name, e.g. "ClientHello". */
  name: string
  /** What the trace says about this one (for example "retry 1 with updated key_share"), or ''. */
  note: string
  /** The message size as the trace gives it, in bytes; null when the trace gives none. */
  bytes: number | null
}

const SENT = /^(\w+) sent \((?:(.*?), )?(\d+) B\)$/

/** The messages the two parties sent, in the order the trace holds them. */
export function handshakeMessages(trace: readonly SequenceTraceEvent[]): HandshakeMessage[] {
  const out: HandshakeMessage[] = []
  for (const e of trace) {
    if (e.event !== 'handshake_msg') continue
    if (e.side !== 'client' && e.side !== 'server') continue
    const m = SENT.exec(e.details)
    if (!m) continue
    out.push({
      seq: out.length + 1,
      party: e.side,
      name: m[1],
      note: m[2] ?? '',
      bytes: Number(m[3]),
    })
  }
  return out
}

/** The size chip word of a message ("1,368 B"), or null when the trace gave none. */
export const messageSize = (m: HandshakeMessage): string | null =>
  m.bytes === null ? null : formatBytes(m.bytes)

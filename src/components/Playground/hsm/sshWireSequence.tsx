// SPDX-License-Identifier: AGPL-3.0-only
import { Chip, type DeltaRow, type TimelineLane } from '@/components/grammar'
import { formatBytes, formatRatio } from '@/lib/format'
import type { SshWirePacket } from '@/wasm/openssh'

/** One handshake as a message sequence: the client's messages in one lane, the server's in the other, numbered in order. */
export const sshSequenceLanes = (packets: SshWirePacket[], leg: string): TimelineLane[] =>
  (['C→S', 'S→C'] as const).map((direction) => ({
    id: `${leg}-${direction === 'C→S' ? 'client' : 'server'}`,
    label: direction === 'C→S' ? 'Client' : 'Server',
    items: packets.flatMap((pkt, i) =>
      pkt.direction === direction
        ? [
            {
              id: `${leg}-${i}`,
              label: pkt.msgType,
              date: null,
              seq: i + 1,
              chips: <Chip family="category" word={formatBytes(pkt.sizeBytes)} />,
            },
          ]
        : []
    ),
  }))

/** The two handshakes message by message: sizes side by side, and what the PQC leg adds. */
export const sshCompareRows = (classical: SshWirePacket[], pqc: SshWirePacket[]): DeltaRow[] =>
  Array.from({ length: Math.max(classical.length, pqc.length) }, (_, i) => {
    const c = classical.at(i)
    const p = pqc.at(i)
    return {
      id: `m${i}`,
      label: `${i + 1}. ${p?.msgType ?? c?.msgType ?? ''}`,
      cells: [c ? formatBytes(c.sizeBytes) : '', p ? formatBytes(p.sizeBytes) : ''],
      delta: c && p && c.sizeBytes > 0 ? formatRatio(p.sizeBytes, c.sizeBytes) : undefined,
    }
  })

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TimelineLanes } from '@/components/grammar'
import type { SshWirePacket } from '@/wasm/openssh'
import { sshCompareRows, sshSequenceLanes } from './sshWireSequence'

const pkt = (direction: 'C→S' | 'S→C', msgType: string, sizeBytes: number): SshWirePacket => ({
  direction,
  msgType,
  sizeBytes,
  hexPreview: '00',
  msgNum: 0,
})

const classical = [
  pkt('C→S', 'KEXINIT', 1024),
  pkt('S→C', 'KEX_ECDH_REPLY', 1088),
  pkt('C→S', 'NEWKEYS', 16),
]
const pqc = [pkt('C→S', 'KEXINIT', 1024), pkt('S→C', 'KEX_ECDH_REPLY', 2176)]

describe('SSH wire packets as a message sequence', () => {
  it('numbers the messages in order, each in its party lane, with its size', () => {
    render(
      <TimelineLanes
        sequence
        title="Classical handshake"
        lanes={sshSequenceLanes(classical, 'classical')}
      />
    )
    const rows = screen.getAllByRole('listitem').filter((li) => li.dataset.lane)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent(/1.*KEXINIT.*1,024 B/)
    expect(rows[0]).toHaveAttribute('data-lane', 'classical-client')
    expect(rows[1]).toHaveAttribute('data-lane', 'classical-server')
    expect(rows[1]).toHaveTextContent(/2.*KEX_ECDH_REPLY.*1,088 B/)
  })

  it('compares the two handshakes message by message with a separate delta column', () => {
    const rows = sshCompareRows(classical, pqc)
    expect(rows).toHaveLength(3)
    expect(rows[1].cells).toEqual(['1,088 B', '2,176 B'])
    expect(rows[1].delta).toBe('×2')
    // The third message exists only on the classical leg: no ratio.
    expect(rows[2].cells).toEqual(['16 B', ''])
    expect(rows[2].delta).toBeUndefined()
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { handshakeMessages, messageSize } from './handshakeSequence'

const trace = [
  { side: 'client', event: 'config', details: 'Loaded configuration file' },
  { side: 'client', event: 'handshake_msg', details: 'ClientHello sent (initial, 1368 B)' },
  { side: 'server', event: 'handshake_msg', details: 'ServerHello sent (1210 B)' },
  { side: 'server', event: 'handshake_msg', details: 'Certificate sent (772 B)' },
  { side: 'client', event: 'handshake_msg', details: 'Finished sent (52 B)' },
  { side: 'client', event: 'handshake_msg', details: 'ServerHello received' },
  { side: 'system', event: 'handshake_msg', details: 'Finished sent (52 B)' },
]

describe('handshakeMessages', () => {
  it('lists the messages each party sent, in trace order, numbered from 1', () => {
    const m = handshakeMessages(trace)
    expect(m.map((x) => [x.seq, x.party, x.name])).toEqual([
      [1, 'client', 'ClientHello'],
      [2, 'server', 'ServerHello'],
      [3, 'server', 'Certificate'],
      [4, 'client', 'Finished'],
    ])
  })

  it('keeps the note of a retried ClientHello and the byte count', () => {
    const m = handshakeMessages([
      {
        side: 'client',
        event: 'handshake_msg',
        details: 'ClientHello sent (retry 1 with updated key_share, 1368 B)',
      },
    ])
    expect(m[0].note).toBe('retry 1 with updated key_share')
    expect(m[0].bytes).toBe(1368)
    expect(messageSize(m[0])).toBe('1,368 B')
  })

  it('ignores received lines, other events and parties that are neither client nor server', () => {
    expect(
      handshakeMessages([{ side: 'system', event: 'handshake_msg', details: 'x sent (1 B)' }])
    ).toEqual([])
    expect(handshakeMessages([])).toEqual([])
  })
})

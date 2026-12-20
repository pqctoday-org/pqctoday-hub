// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { SSH_KEX_OPTIONS } from '@/wasm/openssh'
import { SSH_KEX_ALGORITHMS, SSH_KEX_SIZES, sshHandshakeSteps } from './sshConstants'

describe('SSH key exchange table', () => {
  it('has one size row per method, with totals that add up', () => {
    expect(SSH_KEX_SIZES.map((s) => s.id)).toEqual(SSH_KEX_ALGORITHMS.map((a) => a.id))
    for (const s of SSH_KEX_SIZES) {
      expect(s.totalHandshakeBytes, s.id).toBe(
        s.clientKexInitBytes +
          s.serverKexInitBytes +
          s.clientKexDHInitBytes +
          s.serverKexDHReplyBytes
      )
      expect(s.clientKexDHInitBytes, s.id).toBe(s.publicKeyBytes + 12)
      expect(s.serverKexDHReplyBytes, s.id).toBe(s.ciphertextOrShareBytes + 468)
    }
  })

  it('names messages 30 and 31 as each specification does', () => {
    const names = (id: Parameters<typeof sshHandshakeSteps>[0]) =>
      sshHandshakeSteps(id)
        .slice(3, 5)
        .map((s) => s.label)
    expect(names('curve25519-sha256')).toEqual(['SSH_MSG_KEX_ECDH_INIT', 'SSH_MSG_KEX_ECDH_REPLY'])
    expect(names('sntrup761x25519-sha512')[0]).toBe('SSH_MSG_KEX_ECDH_INIT')
    for (const id of [
      'mlkem768x25519-sha256',
      'mlkem768nistp256-sha256',
      'mlkem1024nistp384-sha384',
    ] as const)
      expect(names(id)).toEqual(['SSH_MSG_KEX_HYBRID_INIT', 'SSH_MSG_KEX_HYBRID_REPLY'])
    for (const id of ['mlkem512-sha256', 'mlkem768-sha256', 'mlkem1024-sha384'] as const)
      expect(names(id)).toEqual(['SSH_MSG_KEX_KEM_INIT', 'SSH_MSG_KEX_KEM_REPLY'])
  })

  it('uses only names the token engine knows, apart from sntrup761', () => {
    const engine = SSH_KEX_OPTIONS.map((o) => o.id as string)
    for (const a of SSH_KEX_ALGORITHMS)
      if (a.id !== 'sntrup761x25519-sha512') expect(engine).toContain(a.id)
  })
})

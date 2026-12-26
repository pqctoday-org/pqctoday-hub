// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { generateConfig as sshConfig } from './SSHConfigGenerator'

describe('SSH config generator', () => {
  const all = ['sshd_config', 'ssh_config'].flatMap((configType) =>
    ['classical', 'hybrid', 'hybrid-keys', 'pure-pqc'].map((mode) => ({
      configType,
      mode,
      text: sshConfig({ configType, mode }),
    }))
  )

  it('names the hybrid host and user key only in the profile that asks for it', () => {
    for (const c of all) {
      const host = /^\s*HostKeyAlgorithms\s+(\S+)/m.exec(c.text)?.[1]
      const user = /^\s*PubkeyAcceptedAlgorithms\s+(\S+)/m.exec(c.text)?.[1]
      if (c.mode === 'hybrid-keys') {
        expect(host).toBe('ssh-mldsa44-ed25519,ssh-ed25519')
        expect(user).toBe(host)
        expect(c.text).toContain('Requires OpenSSH 10.6+')
        expect(c.text).toContain('ssh-keygen -t mldsa44-ed25519')
      } else {
        expect(host).not.toContain('mldsa')
        expect(user).not.toContain('mldsa')
      }
    }
  })

  it('never uses a vendor suffix on the ML-KEM key exchange name', () => {
    // OpenSSH names it mlkem768x25519-sha256 (release 9.9); the suffixed form
    // is rejected as "Bad SSH2 KexAlgorithms".
    for (const c of all) expect(c.text).not.toMatch(/mlkem768x25519-sha256@openssh\.com/)
  })

  it('puts ML-KEM first in the hybrid and PQC-only profiles and keeps a fallback only in hybrid', () => {
    for (const c of all) {
      const kex = /^\s*KexAlgorithms\s+(\S+)/m.exec(c.text)?.[1] ?? ''
      if (c.mode === 'classical') expect(kex).not.toMatch(/mlkem|sntrup/)
      if (c.mode === 'hybrid' || c.mode === 'hybrid-keys')
        // OpenSSH 9.0 to 9.8 peers know the NTRU method only by the suffixed name.
        expect(kex).toBe(
          'mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com,curve25519-sha256'
        )
      if (c.mode === 'pure-pqc')
        expect(kex).toBe('mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com')
    }
  })
})

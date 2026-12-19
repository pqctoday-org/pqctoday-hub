// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  mapRealEventsToResult,
  mapPkcs11Event,
  buildSshConfigArtifacts,
  buildStockSshConfig,
  canBuildNativeSshRecipe,
  PINNED_SANDBOX_SSH,
  isRealCombo,
  REAL_CLASSICAL,
  REAL_PQC,
  type SshRealEvent,
} from './openssh-real'

const pqcEvents: SshRealEvent[] = [
  { evType: 'host_key_sign', payload: '{"sig_len":3309}' },
  {
    evType: 'kex_start',
    payload: '{"kex":"mlkem768x25519-sha256","hostkey":"ssh-mldsa-65","sign":"C_Sign"}',
  },
  { evType: 'newkeys', payload: '{"server":1,"client":1,"hostsign":"C_Sign"}' },
  { evType: 'user_key_sign', payload: '{"user_sig_len":3329}' },
  { evType: 'userauth_success', payload: '{"user":"pqcuser","usersign":"C_Sign"}' },
]

const classicalEvents: SshRealEvent[] = [
  { evType: 'host_key_sign', payload: '{"sig_len":64}' },
  {
    evType: 'kex_start',
    payload: '{"kex":"curve25519-sha256","hostkey":"ecdsa-sha2-nistp256","sign":"C_Sign"}',
  },
  { evType: 'newkeys', payload: '{"server":1,"client":1,"hostsign":"C_Sign"}' },
  { evType: 'user_key_sign', payload: '{"user_sig_len":100}' },
  { evType: 'userauth_success', payload: '{"user":"pqcuser","usersign":"C_Sign"}' },
]

// SLH-DSA-SHA2-128s: FIPS 205 s11 Table 2 sizes (pk=32, sig=7856).
const slhdsaEvents: SshRealEvent[] = [
  { evType: 'host_key_sign', payload: '{"sig_len":7856}' },
  {
    evType: 'kex_start',
    payload: '{"kex":"mlkem768x25519-sha256","hostkey":"ssh-slh-dsa-sha2-128s","sign":"C_Sign"}',
  },
  { evType: 'newkeys', payload: '{"server":1,"client":1,"hostsign":"C_Sign"}' },
  { evType: 'user_key_sign', payload: '{"user_sig_len":7856}' },
  { evType: 'userauth_success', payload: '{"user":"pqcuser","usersign":"C_Sign"}' },
]

describe('openssh-real mapping', () => {
  it('maps a real PQC run, flags quantum-safe, and is HSM-backed', () => {
    const r = mapRealEventsToResult(pqcEvents, 0, 200)
    expect(r.connection_ok).toBe(true)
    expect(r.quantum_safe).toBe(true)
    expect(r.kex_algorithm).toBe('mlkem768x25519-sha256')
    expect(r.host_key_algorithm).toBe('ssh-mldsa-65')
    expect(r.host_sig_bytes).toBe(3309)
    expect(r.client_sig_bytes).toBe(3329)
    expect(r.pkcs11_host_backed).toBe(true)
    expect(r.pkcs11_client_backed).toBe(true)
  })

  it('maps a real classical run as NOT quantum-safe', () => {
    const r = mapRealEventsToResult(classicalEvents, 0, 200)
    expect(r.connection_ok).toBe(true)
    expect(r.quantum_safe).toBe(false)
    expect(r.kex_algorithm).toBe('curve25519-sha256')
    expect(r.host_key_algorithm).toBe('ecdsa-sha2-nistp256')
    expect(r.host_sig_bytes).toBe(64)
  })

  // 2026-08-31: SLH-DSA UI wiring. Before this, quantum_safe was computed as
  // `hostalg.includes('mldsa')`, which silently returned false for any
  // SLH-DSA host key even though the KEX was genuinely post-quantum ML-KEM —
  // a real bug this test guards against regressing.
  it('maps a real SLH-DSA run, flags quantum-safe, and reports the real FIPS 205 sizes', () => {
    const r = mapRealEventsToResult(slhdsaEvents, 0, 200)
    expect(r.connection_ok).toBe(true)
    expect(r.quantum_safe).toBe(true)
    expect(r.kex_algorithm).toBe('mlkem768x25519-sha256')
    expect(r.host_key_algorithm).toBe('ssh-slh-dsa-sha2-128s')
    expect(r.host_sig_bytes).toBe(7856)
    expect(r.host_pubkey_bytes).toBe(32) // FIPS 205 s11 Table 2, 128-bit raw public key
    expect(r.pkcs11_host_backed).toBe(true)
    expect(r.pkcs11_client_backed).toBe(true)
  })

  it('builds the RFC 4253/4252 wire-packet ladder from real sizes', () => {
    const r = mapRealEventsToResult(pqcEvents, 0, 200)
    expect(r.wire_packets).toHaveLength(8)
    const types = r.wire_packets.map((p) => p.msgType)
    expect(types).toContain('SSH_MSG_KEXINIT')
    expect(types).toContain('SSH_MSG_KEX_HYBRID_REPLY')
    expect(types).toContain('SSH_MSG_USERAUTH_SUCCESS')
    // The reply packet carries the genuine host signature size.
    const reply = r.wire_packets.find((p) => p.msgType === 'SSH_MSG_KEX_HYBRID_REPLY')!
    expect(reply.sizeBytes).toBeGreaterThan(3309)
    expect(reply.direction).toBe('S→C')
  })

  it('produces no wire packets for a failed run', () => {
    const r = mapRealEventsToResult([], 1, 0)
    expect(r.connection_ok).toBe(false)
    expect(r.wire_packets).toHaveLength(0)
  })

  it('maps a pkcs11 trace event to a log entry', () => {
    const e = mapPkcs11Event('{"op":"C_Sign","dataLen":32,"sigLen":3309,"rv":0}', 0)
    expect(e).not.toBeNull()
    expect(e!.fn).toBe('C_Sign')
    expect(e!.rvName).toBe('CKR_OK')
    expect(e!.ok).toBe(true)
    expect(e!.args).toContain('sigLen=3309')
  })

  it('builds sshd_config/ssh_config/authorized_keys reflecting the run', () => {
    const r = mapRealEventsToResult(pqcEvents, 0, 200)
    const a = buildSshConfigArtifacts(r)
    expect(a.sshdConfig).toContain('KexAlgorithms mlkem768x25519-sha256')
    expect(a.sshdConfig).toContain('HostKeyAlgorithms ssh-mldsa-65')
    expect(a.sshdConfig).not.toMatch(/^PKCS11Provider /m)
    expect(a.sshdConfig).toContain('HostKeyAgent /root/pqc-ssh-example/agent.sock')
    expect(a.setupScript).toContain('ssh-add')
    expect(a.sshConfig).toContain('StrictHostKeyChecking yes')
    expect(a.sshConfig).toContain('KexAlgorithms mlkem768x25519-sha256')
    expect(a.authorizedKeys).toContain('ssh-mldsa-65')
  })

  it('refuses unsupported modeled, incomplete, mismatched or unknown native recipes', () => {
    const original = mapRealEventsToResult(pqcEvents, 0, 200)
    expect(canBuildNativeSshRecipe(original)).toBe(true)
    for (const changed of [
      { ...original, token_module: 'softhsmv3 (WASM)' },
      { ...original, connection_ok: false },
      { ...original, kex_algorithm: 'mlkem768nistp256-sha256' },
      { ...original, client_auth_algorithm: 'ssh-ed25519' },
      { ...original, host_key_algorithm: 'unknown', client_auth_algorithm: 'unknown' },
    ]) {
      expect(canBuildNativeSshRecipe(changed)).toBe(false)
      expect(() => buildSshConfigArtifacts(changed)).toThrow('No pinned native recipe')
    }
    const output = buildSshConfigArtifacts(original)
    expect(output.setupScript).toContain('sha256sum -c -')
    expect(output.setupScript).toContain('Expected exactly one matching host public identity')
    expect(output.setupScript).toContain('test "$host_fp" != "$client_fp"')
    expect(output.setupScript).not.toContain('ssh-keygen -t')
    expect(output.authorizedKeys).not.toContain('AAAA')
  })

  it('checks the Sandbox files against a complete list for each published architecture', () => {
    const files = [
      '/usr/local/lib/softhsm/libsofthsmv3.so',
      '/usr/local/ssh/bin/ssh',
      '/usr/local/ssh/bin/ssh-add',
      '/usr/local/ssh/bin/ssh-agent',
      '/usr/local/ssh/sbin/sshd',
    ]
    const { arm64, amd64 } = PINNED_SANDBOX_SSH.sha256
    for (const list of [arm64, amd64]) {
      expect(Object.keys(list).sort()).toEqual(files)
      for (const hash of Object.values(list)) expect(hash).toMatch(/^[0-9a-f]{64}$/)
    }
    // Two builds: no file of one architecture has the other's hash.
    expect(new Set([...Object.values(arm64), ...Object.values(amd64)]).size).toBe(10)

    const { setupScript } = buildSshConfigArtifacts(mapRealEventsToResult(pqcEvents, 0, 200))
    const arm = setupScript.slice(
      setupScript.indexOf('aarch64|arm64)'),
      setupScript.indexOf('x86_64|amd64)')
    )
    const amd = setupScript.slice(setupScript.indexOf('x86_64|amd64)'), setupScript.indexOf('esac'))
    for (const [path, hash] of Object.entries(arm64)) expect(arm).toContain(`${hash}  ${path}`)
    for (const [path, hash] of Object.entries(amd64)) expect(amd).toContain(`${hash}  ${path}`)
    expect(setupScript).toMatch(/\*\) echo "No published Sandbox image for .*exit 1 ;;/)
  })

  it('knows the real combos', () => {
    expect(isRealCombo(REAL_PQC.kex, 'ssh-mldsa-65')).toBe(true)
    expect(isRealCombo('mlkem1024nistp384-sha384', 'ssh-mldsa-65')).toBe(false)
    expect(REAL_CLASSICAL.hostalg).toBe('ecdsa-sha2-nistp256')
  })

  // 2026-08-31: the rebuilt OpenSSH WASM binary generalized ssh-mldsa.c to a
  // per-parameter-set dispatch table (all 3 FIPS 204 ML-DSA sets), so every
  // ML-DSA host key the panel offers now drives the real binary, not just
  // ssh-mldsa-65.
  it('treats ssh-mldsa-44 and ssh-mldsa-87 as real combos too', () => {
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-mldsa-44')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-mldsa-87')).toBe(true)
    // Still gated on the real KEX — an unsupported KEX stays modeled even
    // with a real-capable host key.
    expect(isRealCombo('mlkem1024nistp384-sha384', 'ssh-mldsa-44')).toBe(false)
  })

  // 2026-08-31: SLH-DSA UI wiring. All 8 real SLH-DSA parameter sets
  // openssh-pkcs11/patches/ssh-slhdsa.c implements now drive the real binary
  // too, exactly like the 3 ML-DSA sets above — same HOSTKEY_VARIANTS[]
  // dispatch table, same set_handshake_config() selection path.
  it('treats all 8 real SLH-DSA host keys as real combos', () => {
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-sha2-128s')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-sha2-128f')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-shake-128s')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-shake-128f')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-sha2-256s')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-sha2-256f')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-shake-256s')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-slh-dsa-shake-256f')).toBe(true)
    // Still gated on the real KEX, same as ML-DSA.
    expect(isRealCombo('mlkem1024nistp384-sha384', 'ssh-slh-dsa-sha2-128s')).toBe(false)
    // 192-bit SLH-DSA has no standalone SSH wire name (draft-josefsson-ssh-sphincs-02)
    // and isn't a member of SshHostKeyAlg at all, so there's nothing to assert here —
    // TypeScript itself refuses a call with an invalid id.
  })

  // OpenSSH 10.6p2 build: the second real hybrid KEX and the hybrid host key.
  it('treats sntrup761x25519-sha512 and ssh-mldsa44-ed25519 as real choices', () => {
    expect(isRealCombo('sntrup761x25519-sha512', 'ssh-mldsa-65')).toBe(true)
    expect(isRealCombo('mlkem768nistp256-sha256', 'ssh-mldsa-65')).toBe(true)
    expect(isRealCombo('mlkem768nistp256-sha256', 'ssh-mldsa44-ed25519')).toBe(true)
    expect(isRealCombo('sntrup761x25519-sha512', 'ssh-mldsa44-ed25519')).toBe(true)
    expect(isRealCombo('mlkem768x25519-sha256', 'ssh-mldsa44-ed25519')).toBe(true)
    expect(isRealCombo('sntrup761x25519-sha512', 'ecdsa-sha2-nistp256')).toBe(true)
    // The model has no sntrup761 and the binary has no modeled-only names.
    expect(isRealCombo('sntrup761x25519-sha512', 'ssh-ed25519')).toBe(false)
    expect(isRealCombo('mlkem1024-sha384', 'ssh-mldsa44-ed25519')).toBe(false)
  })

  it('maps a real sntrup761 run with the hybrid host key from the negotiated names', () => {
    const r = mapRealEventsToResult(
      [
        { evType: 'host_key_sign', payload: '{"sig_len":2484}' },
        // The requested names differ on purpose: the negotiated ones must win.
        { evType: 'kex_start', payload: '{"kex":"requested-kex","hostkey":"requested-key"}' },
        {
          evType: 'newkeys',
          payload:
            '{"hostsign":"C_Sign","kex_negotiated":"sntrup761x25519-sha512","hostkey_negotiated":"ssh-mldsa44-ed25519"}',
        },
        { evType: 'user_key_sign', payload: '{"user_sig_len":2511}' },
        { evType: 'userauth_success', payload: '{"user":"pqcuser","usersign":"C_Sign"}' },
      ],
      0,
      300
    )
    expect(r.connection_ok).toBe(true)
    expect(r.kex_algorithm).toBe('sntrup761x25519-sha512')
    expect(r.host_key_algorithm).toBe('ssh-mldsa44-ed25519')
    expect(r.quantum_safe).toBe(true)
    expect(r.kex_share_bytes).toBe(1190) // RFC 9941: 1158-byte public key + 32
    expect(r.kex_reply_share_bytes).toBe(1071) // RFC 9941: 1039-byte ciphertext + 32
    expect(r.host_pubkey_bytes).toBe(1344)
    expect(r.host_sig_bytes).toBe(2484)
    // RFC 9941 keeps the ECDH message names.
    expect(r.wire_packets.map((p) => p.msgType)).toContain('SSH_MSG_KEX_ECDH_INIT')
    expect(canBuildNativeSshRecipe(r)).toBe(false)
  })

  it('gives a stock OpenSSH 10.6 configuration only for pairings that release implements', () => {
    const real = mapRealEventsToResult(pqcEvents, 0, 200)
    const hybridKey = {
      ...real,
      host_key_algorithm: 'ssh-mldsa44-ed25519',
      client_auth_algorithm: 'ssh-mldsa44-ed25519',
    }
    for (const kex of [
      'mlkem768x25519-sha256',
      'mlkem768nistp256-sha256',
      'sntrup761x25519-sha512',
    ]) {
      const c = buildStockSshConfig({ ...hybridKey, kex_algorithm: kex })
      expect(c?.sshdConfig).toContain(`KexAlgorithms ${kex}`)
      expect(c?.sshdConfig).toContain('HostKeyAlgorithms ssh-mldsa44-ed25519')
      expect(c?.sshConfig).toContain('IdentityFile ~/.ssh/id_mldsa44_ed25519')
      expect(c?.commands).toContain('ssh-keygen -t mldsa44-ed25519')
    }
    // Standalone ML-DSA keys, modeled runs, failed runs and unimplemented methods get none.
    expect(buildStockSshConfig(real)).toBeNull()
    expect(buildStockSshConfig({ ...hybridKey, token_module: 'softhsmv3 (WASM)' })).toBeNull()
    expect(buildStockSshConfig({ ...hybridKey, connection_ok: false })).toBeNull()
    expect(
      buildStockSshConfig({ ...hybridKey, kex_algorithm: 'mlkem1024nistp384-sha384' })
    ).toBeNull()
  })

  it('marks a post-quantum key exchange with a classical host key as not quantum-safe', () => {
    const r = mapRealEventsToResult(
      [
        { evType: 'host_key_sign', payload: '{"sig_len":64}' },
        {
          evType: 'kex_start',
          payload: '{"kex":"mlkem768x25519-sha256","hostkey":"ecdsa-sha2-nistp256"}',
        },
        { evType: 'newkeys', payload: '{"hostsign":"C_Sign"}' },
        { evType: 'user_key_sign', payload: '{"user_sig_len":100}' },
        { evType: 'userauth_success', payload: '{"user":"pqcuser","usersign":"C_Sign"}' },
      ],
      0,
      100
    )
    expect(r.connection_ok).toBe(true)
    expect(r.quantum_safe).toBe(false)
    expect(canBuildNativeSshRecipe(r)).toBe(false)
  })
})

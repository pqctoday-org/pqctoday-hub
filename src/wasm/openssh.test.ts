// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./softhsm', () => {
  let ecKeyPairCallCount = 0
  const mlkemPublicKeyBytes: Record<number, number> = { 512: 800, 768: 1184, 1024: 1568 }
  let mlkemVariant = 768
  return {
    hsm_generateEdDSAKeyPair: vi.fn().mockReturnValue({ pubHandle: 1, privHandle: 2 }),
    hsm_generateECKeyPair: vi.fn().mockImplementation(() => {
      ecKeyPairCallCount++
      return ecKeyPairCallCount === 1
        ? { pubHandle: 3, privHandle: 4 }
        : { pubHandle: 5, privHandle: 6 }
    }),
    hsm_generateMLDSAKeyPair: vi.fn().mockReturnValue({ pubHandle: 8, privHandle: 9 }),
    hsm_generateMLKEMKeyPair: vi.fn().mockImplementation((_m, _h, variant: number) => {
      mlkemVariant = variant
      return { pubHandle: 10, privHandle: 11 }
    }),
    hsm_generateSLHDSAKeyPair: vi.fn().mockReturnValue({ pubHandle: 13, privHandle: 14 }),
    hsm_ecdhDerive: vi.fn().mockReturnValue(7),
    hsm_decapsulate: vi.fn().mockReturnValue(15),
    hsm_eddsaVerify: vi.fn().mockImplementation((M) => M._C_Verify() === 0),
    hsm_verifyBytesMLDSA: vi.fn().mockImplementation((M) => M._C_VerifyMessage() === 0),
    hsm_slhdsaVerifyBytes: vi.fn().mockImplementation((M) => M._C_VerifyMessage() === 0),
    hsm_eddsaSign: vi.fn().mockReturnValue(new Uint8Array(64).fill(0x03)),
    hsm_signBytesMLDSA: vi.fn().mockReturnValue(new Uint8Array(3309).fill(0x04)),
    hsm_signBytesSLHDSA: vi.fn().mockReturnValue(new Uint8Array(7856).fill(0x06)),
    hsm_encapsulate: vi.fn().mockReturnValue({
      ciphertextBytes: new Uint8Array(1088).fill(0x05),
      secretHandle: 12,
    }),
    hsm_extractECPoint: vi.fn().mockReturnValue(new Uint8Array(32).fill(0x01)),
    // Handle 10 is the ML-KEM public key, at its real size; every other value is a 32-byte secret.
    hsm_extractKeyValue: vi
      .fn()
      .mockImplementation((_m, _h, handle: number) =>
        new Uint8Array(handle === 10 ? mlkemPublicKeyBytes[mlkemVariant] : 32).fill(0x02)
      ),
    hsm_digest: vi.fn().mockReturnValue(new Uint8Array(32).fill(0x07)),
    CKM_SHA256: 0x250,
    CKM_SHA384: 0x260,
    CKD_NULL: 0x00000001,
    // Real values from softhsm.ts (pkcs11t.h ordering) — the modeled engine's
    // hostKeyAlgInfo() switch keys off these to pick the SLH-DSA param set.
    CKP_SLH_DSA_SHA2_128S: 0x01,
    CKP_SLH_DSA_SHAKE_128S: 0x02,
    CKP_SLH_DSA_SHA2_128F: 0x03,
    CKP_SLH_DSA_SHAKE_128F: 0x04,
    CKP_SLH_DSA_SHA2_256S: 0x09,
    CKP_SLH_DSA_SHAKE_256S: 0x0a,
    CKP_SLH_DSA_SHA2_256F: 0x0b,
    CKP_SLH_DSA_SHAKE_256F: 0x0c,
    createLoggingProxy: vi.fn().mockImplementation((m: unknown) => m),
  }
})

import {
  SshEngine,
  SSH_KEX_OPTIONS,
  SSH_KEX_LEGACY_IDS,
  SSH_CNSA2_PRESET,
  mlkemClientShareProblem,
} from './openssh'
import {
  hsm_generateEdDSAKeyPair,
  hsm_generateECKeyPair,
  hsm_generateMLDSAKeyPair,
  hsm_generateMLKEMKeyPair,
  hsm_generateSLHDSAKeyPair,
  hsm_eddsaSign,
  hsm_signBytesMLDSA,
  hsm_signBytesSLHDSA,
  hsm_encapsulate,
  hsm_extractKeyValue,
  hsm_digest,
} from './softhsm'

const fakeModule = { _C_Verify: () => 0, _C_VerifyMessage: () => 0 } as Parameters<
  SshEngine['bindHsm']
>[0] extends { module: infer M }
  ? M
  : never

describe('SshEngine', () => {
  let engine: SshEngine

  beforeEach(() => {
    vi.clearAllMocks()
    engine = new SshEngine()
  })

  it('bindHsm sets ready state — runHandshake resolves after bind', async () => {
    engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    const result = await engine.runHandshake('classical')
    expect(result.connection_ok).toBe(true)
  })

  it('unbound engine throws on runHandshake', async () => {
    await expect(engine.runHandshake('classical')).rejects.toThrow('No HSM binding')
  })

  describe('classical handshake', () => {
    beforeEach(() => {
      engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    })

    it('calls hsm_generateEdDSAKeyPair exactly twice', async () => {
      await engine.runHandshake('classical')
      expect(hsm_generateEdDSAKeyPair).toHaveBeenCalledTimes(2)
    })

    it('calls hsm_generateECKeyPair exactly twice', async () => {
      await engine.runHandshake('classical')
      expect(hsm_generateECKeyPair).toHaveBeenCalledTimes(2)
    })

    it('calls hsm_eddsaSign exactly twice', async () => {
      await engine.runHandshake('classical')
      expect(hsm_eddsaSign).toHaveBeenCalledTimes(2)
    })

    it('does NOT call ML-DSA or ML-KEM functions', async () => {
      await engine.runHandshake('classical')
      expect(hsm_generateMLDSAKeyPair).not.toHaveBeenCalled()
      expect(hsm_generateMLKEMKeyPair).not.toHaveBeenCalled()
      expect(hsm_signBytesMLDSA).not.toHaveBeenCalled()
      expect(hsm_encapsulate).not.toHaveBeenCalled()
    })

    it('returns classical algorithm names', async () => {
      const result = await engine.runHandshake('classical')
      expect(result.kex_algorithm).toBe('curve25519-sha256')
      expect(result.host_key_algorithm).toBe('ssh-ed25519')
      expect(result.quantum_safe).toBe(false)
    })

    it('returns pkcs11_host_backed true', async () => {
      const result = await engine.runHandshake('classical')
      expect(result.pkcs11_host_backed).toBe(true)
      expect(result.pkcs11_client_backed).toBe(true)
    })
  })

  describe('PQC handshake', () => {
    beforeEach(() => {
      engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    })

    it('calls hsm_generateMLDSAKeyPair with variant 65 exactly twice', async () => {
      await engine.runHandshake('pqc')
      expect(hsm_generateMLDSAKeyPair).toHaveBeenCalledTimes(2)
      expect(hsm_generateMLDSAKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        65,
        false
      )
    })

    it('calls hsm_generateMLKEMKeyPair with variant 768 exactly once', async () => {
      await engine.runHandshake('pqc')
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledTimes(1)
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        768,
        true
      )
    })

    it('calls hsm_encapsulate exactly once', async () => {
      await engine.runHandshake('pqc')
      expect(hsm_encapsulate).toHaveBeenCalledTimes(1)
    })

    it('calls hsm_signBytesMLDSA exactly twice', async () => {
      await engine.runHandshake('pqc')
      expect(hsm_signBytesMLDSA).toHaveBeenCalledTimes(2)
    })

    it('does NOT call Ed25519 sign', async () => {
      await engine.runHandshake('pqc')
      expect(hsm_eddsaSign).not.toHaveBeenCalled()
    })

    it('returns PQC algorithm names', async () => {
      const result = await engine.runHandshake('pqc')
      // Legacy 'pqc' mode now maps to the canonical IETF KEX name used by the
      // structured-config refactor (Fix 2).
      expect(result.kex_algorithm).toBe('mlkem768x25519-sha256')
      expect(result.host_key_algorithm).toBe('ssh-mldsa-65')
      expect(result.quantum_safe).toBe(true)
    })
  })

  it('terminate() clears binding and subsequent runHandshake throws', async () => {
    engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    engine.terminate()
    await expect(engine.runHandshake('classical')).rejects.toThrow()
  })

  describe('structured config (Fix 2)', () => {
    beforeEach(() => {
      engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    })

    it('pure ML-KEM-768 + ML-DSA-87 skips classical EC keygen', async () => {
      const result = await engine.runHandshake({ kex: 'mlkem768-sha256', hostKey: 'ssh-mldsa-87' })
      expect(result.connection_ok).toBe(true)
      expect(result.kex_algorithm).toBe('mlkem768-sha256')
      expect(result.host_key_algorithm).toBe('ssh-mldsa-87')
      expect(result.quantum_safe).toBe(true)
      // Pure ML-KEM: no classical EC keypair is generated.
      expect(hsm_generateECKeyPair).not.toHaveBeenCalled()
      expect(hsm_generateMLDSAKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        87,
        false
      )
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        768,
        true
      )
    })

    it('pure ML-KEM refuses a client key of the wrong length or out of range, before encapsulating', async () => {
      const good = new Uint8Array(1184).fill(0x02)
      expect(mlkemClientShareProblem(good, 1184)).toBeNull()
      expect(mlkemClientShareProblem(good.slice(1), 1184)).toMatch(/1183 bytes, expected 1184/)
      // 3329 (0xd01) is the first value that is not below q; 3328 (0xd00) is the last that is.
      const atQ = good.slice()
      atQ.set([0x01, 0x0d])
      expect(mlkemClientShareProblem(atQ, 1184)).toMatch(/encapsulation key check/)
      const belowQ = good.slice()
      belowQ.set([0x00, 0x0d])
      expect(mlkemClientShareProblem(belowQ, 1184)).toBeNull()
      // The second value of a pair, and the 32-byte seed, which is not a coefficient.
      const second = good.slice()
      second.set([0x02, 0x10, 0xd0])
      expect(mlkemClientShareProblem(second, 1184)).toMatch(/encapsulation key check/)
      expect(mlkemClientShareProblem(good.slice().fill(0xff, 1152), 1184)).toBeNull()

      vi.mocked(hsm_encapsulate).mockClear()
      const readKey = vi.mocked(hsm_extractKeyValue).getMockImplementation()!
      vi.mocked(hsm_extractKeyValue).mockImplementation((m, h, handle) =>
        handle === 10 ? atQ : readKey(m, h, handle)
      )
      const result = await engine.runHandshake({ kex: 'mlkem768-sha256', hostKey: 'ssh-mldsa-87' })
      vi.mocked(hsm_extractKeyValue).mockImplementation(readKey)
      expect(result.connection_ok).toBe(false)
      expect(hsm_encapsulate).not.toHaveBeenCalled()
      expect(JSON.stringify(result)).toContain('SSH_DISCONNECT_KEY_EXCHANGE_FAILED')
    })

    it('pure ML-KEM-1024 + ML-DSA-44 uses requested parameter sets', async () => {
      const result = await engine.runHandshake({ kex: 'mlkem1024-sha384', hostKey: 'ssh-mldsa-44' })
      expect(result.connection_ok).toBe(true)
      expect(result.kex_algorithm).toBe('mlkem1024-sha384')
      expect(result.host_key_algorithm).toBe('ssh-mldsa-44')
      expect(hsm_generateMLDSAKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        44,
        false
      )
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        1024,
        true
      )
    })

    it('hybrid ML-KEM-768 + nistp256 still generates a classical EC keypair', async () => {
      const result = await engine.runHandshake({
        kex: 'mlkem768nistp256-sha256',
        hostKey: 'ssh-mldsa-65',
      })
      expect(result.connection_ok).toBe(true)
      expect(result.kex_algorithm).toBe('mlkem768nistp256-sha256')
      // Hybrid path: server + client EC keypair generation (2 calls).
      expect(hsm_generateECKeyPair).toHaveBeenCalledTimes(2)
      expect(hsm_generateECKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        'P-256',
        false
      )
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        768,
        true
      )
    })

    // RFC 10042's third method: ML-KEM-1024 with P-384, hashed with SHA-384.
    it('hybrid ML-KEM-1024 + nistp384 uses P-384 and SHA-384', async () => {
      const result = await engine.runHandshake({
        kex: 'mlkem1024nistp384-sha384',
        hostKey: 'ssh-mldsa-87',
      })
      expect(result.connection_ok).toBe(true)
      expect(result.kex_algorithm).toBe('mlkem1024nistp384-sha384')
      expect(hsm_generateECKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        'P-384',
        false
      )
      expect(hsm_generateMLKEMKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        1024,
        true
      )
      const digestMechs = vi.mocked(hsm_digest).mock.calls.map((c) => c[3])
      expect(digestMechs.length).toBeGreaterThan(0)
      expect(digestMechs.every((m) => m === 0x260)).toBe(true)
    })

    it('offers only method names the IANA SSH registry carries', () => {
      expect(SSH_KEX_OPTIONS.map((o) => o.id)).toEqual([
        'curve25519-sha256',
        'mlkem768x25519-sha256',
        'mlkem768nistp256-sha256',
        'mlkem1024nistp384-sha384',
        'mlkem512-sha256',
        'mlkem768-sha256',
        'mlkem1024-sha384',
      ])
      for (const target of Object.values(SSH_KEX_LEGACY_IDS)) {
        expect(SSH_KEX_OPTIONS.some((o) => o.id === target)).toBe(true)
      }
      expect(SSH_CNSA2_PRESET).toEqual({ kex: 'mlkem1024-sha384', hostKey: 'ssh-mldsa-87' })
    })
  })

  // 2026-08-31: SLH-DSA UI wiring — the modeled engine (this file's SUT) now
  // dispatches to hsm_generateSLHDSAKeyPair/hsm_signBytesSLHDSA for any of the
  // 8 real SLH-DSA host keys, mirroring the ML-DSA dispatch above via the same
  // generateHostKeyPair/signWithHostKeyFamily family-dispatch helpers in
  // openssh.ts. This exercises the fallback path a user hits by picking an
  // SLH-DSA host key with a non-real KEX (the real-combo case skips this
  // engine entirely and drives the actual OpenSSH WASM binary instead).
  describe('SLH-DSA host keys (structured config)', () => {
    beforeEach(() => {
      engine.bindHsm({ module: fakeModule as never, hSession: 1 })
    })

    it('ssh-slh-dsa-sha2-128s dispatches to SLH-DSA gen/sign, not ML-DSA', async () => {
      const result = await engine.runHandshake({
        kex: 'mlkem768x25519-sha256',
        hostKey: 'ssh-slh-dsa-sha2-128s',
      })
      expect(result.connection_ok).toBe(true)
      expect(result.host_key_algorithm).toBe('ssh-slh-dsa-sha2-128s')
      expect(result.quantum_safe).toBe(true)
      expect(hsm_generateSLHDSAKeyPair).toHaveBeenCalledTimes(2)
      expect(hsm_generateSLHDSAKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        0x01, // CKP_SLH_DSA_SHA2_128S
        false
      )
      expect(hsm_signBytesSLHDSA).toHaveBeenCalledTimes(2)
      expect(hsm_generateMLDSAKeyPair).not.toHaveBeenCalled()
      expect(hsm_signBytesMLDSA).not.toHaveBeenCalled()
    })

    it('ssh-slh-dsa-shake-256f resolves the correct CKP_SLH_DSA_SHAKE_256F param set', async () => {
      await engine.runHandshake({
        kex: 'mlkem1024-sha384',
        hostKey: 'ssh-slh-dsa-shake-256f',
      })
      expect(hsm_generateSLHDSAKeyPair).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        0x0c, // CKP_SLH_DSA_SHAKE_256F
        false
      )
      // Pure ML-KEM-1024: no classical EC keypair generated.
      expect(hsm_generateECKeyPair).not.toHaveBeenCalled()
    })

    it('reports the real signature bytes returned by hsm_signBytesSLHDSA', async () => {
      const result = await engine.runHandshake({
        kex: 'mlkem768x25519-sha256',
        hostKey: 'ssh-slh-dsa-sha2-256s',
      })
      // Mock always returns a 7856-byte signature regardless of param set —
      // this just asserts the result plumbs through hostSig.length honestly
      // rather than a hardcoded ML-DSA-sized constant.
      expect(result.host_sig_bytes).toBe(7856)
      expect(result.client_sig_bytes).toBe(7856)
    })
  })
})

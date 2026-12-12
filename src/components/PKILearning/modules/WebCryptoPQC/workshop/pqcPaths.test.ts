// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  fallbackPath,
  nativeAvailable,
  nativePath,
  rawFromSpki,
  runVectors,
  sameBytes,
} from './pqcPaths'

/** Every bundled vector, byte for byte: the counts are the files' own case counts. */
const EXPECTED = [
  ['ML-KEM-768 key generation (NIST ACVP)', 3],
  ['ML-KEM-768 decapsulation (Wycheproof)', 201],
  ['ML-DSA-65 key generation (NIST ACVP)', 1],
  ['ML-DSA-65 verification (Wycheproof)', 210],
] as const
/** SLH-DSA-SHAKE-128f, fallback only: the bundled ACVP files' pure-interface cases for that set. */
const EXPECTED_SLH = [
  ['SLH-DSA-SHAKE-128f key generation (NIST ACVP)', 2],
  ['SLH-DSA-SHAKE-128f deterministic signing (NIST ACVP)', 1],
  ['SLH-DSA-SHAKE-128f verification (NIST ACVP)', 1],
] as const

describe('JavaScript fallback (@webpqc)', () => {
  it('passes every bundled ML-KEM-768, ML-DSA-65 and SLH-DSA-SHAKE-128f vector', async () => {
    const tallies = await runVectors(fallbackPath)
    expect(tallies.map((t) => [t.label, t.passed, t.failed, t.failedIds])).toEqual(
      [...EXPECTED, ...EXPECTED_SLH].map(([label, n]) => [label, n, 0, []])
    )
  }, 120_000)

  it('round-trips a fresh encapsulation and a signature', async () => {
    const kem = await fallbackPath.kemFromSeed(new Uint8Array(64).fill(1))
    const { ciphertext, sharedKey } = await fallbackPath.kemEncapsulate(kem.publicKey)
    expect(sameBytes(await kem.decapsulate(ciphertext), sharedKey)).toBe(true)

    const dsa = await fallbackPath.dsaFromSeed(new Uint8Array(32).fill(2))
    const msg = new TextEncoder().encode('hello')
    const sig = await dsa.sign(msg)
    expect(await fallbackPath.dsaVerifyRaw(dsa.publicKey, msg, sig)).toBe(true)
    sig[0] ^= 1
    expect(await fallbackPath.dsaVerifyRaw(dsa.publicKey, msg, sig)).toBe(false)
  }, 60_000)

  it('refuses an SPKI that is not exactly an ML-DSA-65 key', () => {
    expect(rawFromSpki(new Uint8Array(10))).toBeNull()
  })
})

describe('Native Web Cryptography API', async () => {
  // Node 24 ships the Modern Algorithms methods; older runtimes (Node 22 in CI) do not, and
  // the workshop then uses the fallback, which is what the page tells the reader.
  const native = await nativeAvailable()
  it.skipIf(!native)(
    'passes every bundled vector (skipped: this runtime has no native ML-KEM/ML-DSA)',
    async () => {
      const tallies = await runVectors(nativePath)
      expect(tallies.map((t) => [t.label, t.passed, t.failed])).toEqual(
        EXPECTED.map(([label, n]) => [label, n, 0])
      )
    },
    120_000
  )
})

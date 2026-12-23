// SPDX-License-Identifier: AGPL-3.0-only
/**
 * EMV's own limits and paths, as the data must state them: RSA keys of at most
 * 1984 bits (248 B), no RSA on the per-payment authorization path, and symmetric
 * transport keys for card master keys.
 */
import { describe, expect, it } from 'vitest'
import { CARD_AUTH_SPECS, CERT_CHAIN_COMPARISONS, PROVISIONING_STEPS } from './data/cardCryptoData'
import { TRANSACTION_FLOWS } from './data/transactionFlowData'

describe('EMV RSA limits', () => {
  it('never shows an EMV card key or signature above the 1984-bit limit', () => {
    for (const spec of CARD_AUTH_SPECS) {
      expect(spec.keySize, spec.id).toBeLessThanOrEqual(1984)
      expect(spec.signatureBytes, spec.id).toBeLessThanOrEqual(248)
    }
    const rsa = CERT_CHAIN_COMPARISONS.find((c) => c.algorithm === 'rsa-2048')!
    for (const level of rsa.levels) expect(level.certificateBytes).toBeLessThanOrEqual(248)
    expect(rsa.totalChainBytes).toBe(rsa.levels.reduce((n, l) => n + l.certificateBytes, 0))
  })

  it('puts no RSA step on the issuer, detokenization or authorization path', () => {
    const issuerSide = TRANSACTION_FLOWS.flatMap((f) => f.steps).filter(
      (s) => s.toActor === 'issuer' || s.toActor === 'tsp'
    )
    for (const step of issuerSide) expect(step.cryptoUsed.join(' '), step.id).not.toMatch(/RSA-/)
  })

  it('loads card master keys under symmetric transport keys', () => {
    const injection = PROVISIONING_STEPS.find((s) => s.phase === 'key-injection')!
    const used = injection.cryptoUsed.join(' ')
    expect(used).toMatch(/Symmetric transport keys/)
    expect(used).not.toMatch(/RSA[^,;]*key transport/i)
  })
})

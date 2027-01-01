// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import {
  classifyUseCaseCrypto,
  classifyUseCaseSubjectKind,
  isQuantumBroken,
  isQuantumExposed,
  matchesQuantumFocus,
  QUANTUM_BROKEN,
} from './worldCrypto'

describe('what a quantum computer breaks', () => {
  it('is every classical public-key family of the site vocabulary, and no symmetric one', () => {
    for (const f of ['RSA-sig', 'RSA-kex', 'ECDSA', 'ECDH', 'EdDSA', 'X25519', 'FFDH'])
      expect(QUANTUM_BROKEN.has(f), f).toBe(true)
    for (const f of ['AES', 'SHA', '3DES', 'ML-KEM', 'ML-DSA', 'SLH-DSA'])
      expect(QUANTUM_BROKEN.has(f), f).toBe(false)
  })

  it('covers every classical mechanism the Industry Landscape names, one way or the other', () => {
    const { useCases } = loadIndustryLandscape()
    const named = new Set(useCases.flatMap((u) => u.classicalMechanisms))
    const symmetric = new Set(['AES', '3DES', 'SHA', 'ChaCha20', 'SNOW3G', 'ZUC'])
    for (const m of named) expect(QUANTUM_BROKEN.has(m) || symmetric.has(m), m).toBe(true)
    expect(useCases.filter(isQuantumBroken).length).toBeGreaterThan(140)
  })

  it('distinguishes hybrid-KEM production, legacy symmetric, policy, and subject kinds accurately', () => {
    const { useCases } = loadIndustryLandscape()
    const byId = new Map(useCases.map((u) => [u.useCaseId, u]))

    const ssh = byId.get('it-ssh')!
    expect(isQuantumExposed(ssh)).toBe(false)
    expect(classifyUseCaseCrypto(ssh)).toBe('production-hybrid-kem')

    // A published standard, but no use in production found: still exposed.
    const certifiedHsm = byId.get('hsm-certified-product')!
    expect(classifyUseCaseCrypto(certifiedHsm)).toBe('exposed')

    // Still being tested: public keys at risk until the replacement is in production.
    const pilots = useCases.filter((u) => u.migrationStatus === 'pilot' && isQuantumBroken(u))
    expect(pilots.length).toBeGreaterThan(0)
    for (const u of pilots) expect(isQuantumExposed(u), u.useCaseId).toBe(true)

    // Only a draft for its replacement: exposed as well.
    const cloudKeys = byId.get('cloud-hsm-roots')!
    expect(cloudKeys.migrationStatus).toBe('draft')
    expect(classifyUseCaseCrypto(cloudKeys)).toBe('exposed')

    const pinKeys = byId.get('retail-pin-keys')!
    expect(classifyUseCaseCrypto(pinKeys)).toBe('legacy-symmetric')

    const cyberIns = byId.get('ins-cyber-underwriting')!
    expect(classifyUseCaseCrypto(cyberIns)).toBe('policy-or-unmapped')
    expect(classifyUseCaseSubjectKind(cyberIns)).toBe('Policy')

    const archives = byId.get('fin-archives')!
    expect(classifyUseCaseSubjectKind(archives)).toBe('Long-lived records')

    const tpm = byId.get('semis-tpm')!
    expect(classifyUseCaseSubjectKind(tpm)).toBe('Hardware / ID')

    // Sectors without published Threat scenarios still match QuantumFocus from their crypto profile
    const notary = useCases.filter((u) => u.useCaseId === 'leg-qes')
    expect(matchesQuantumFocus(notary, undefined, 'hnfl')).toBe(true)
    expect(matchesQuantumFocus(notary, undefined, 'hndl')).toBe(false)
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { groupTransitionsIntoChips, CRYPTO_CATEGORY_IDS } from './cryptoAlgorithmChips'
import { loadAlgorithmsData } from './algorithmsData'
import { ALGORITHM_DB } from './assessmentReferenceData'
import { INFRA_COMPLEXITY, ALGORITHM_WEIGHTS } from '@/hooks/assessmentData'
import { LAYERS } from './infrastructureLayers'
import { computeSmartDefaults } from '@/components/Assess/smartDefaults'

describe('cryptoAlgorithmChips — Step 3 chips align 100% with ALGORITHM_DB', () => {
  it('emits only valid ALGORITHM_DB keys with zero policy prose or mangled ranges', async () => {
    const transitions = await loadAlgorithmsData()
    const grouped = groupTransitionsIntoChips(transitions)
    const allChips = CRYPTO_CATEGORY_IDS.flatMap((id) => grouped[id] ?? [])
    expect(allChips.length).toBeGreaterThanOrEqual(Object.keys(ALGORITHM_DB).length)

    for (const chip of allChips) {
      expect(chip.storedKey in ALGORITHM_DB).toBe(true)
      expect(chip.storedKey).not.toMatch(/classical only|\d{6,}/i)
    }

    const keys = new Set(allChips.map((c) => c.storedKey))
    // Classical vulnerable algorithms normalize to canonical ALGORITHM_DB keys
    expect(keys.has('RSA-2048')).toBe(true)
    expect(keys.has('ECDSA P-256')).toBe(true)
    expect(keys.has('X25519')).toBe(true)
    expect(keys.has('Ed25519')).toBe(true)
    expect(keys.has('DH (Diffie-Hellman)')).toBe(true)
    // PQC algorithms are selectable for organizations already migrating
    expect(keys.has('ML-KEM-768')).toBe(true)
    expect(keys.has('ML-DSA-65')).toBe(true)
    expect(keys.has('SLH-DSA-128')).toBe(true)
    expect(keys.has('LMS/HSS')).toBe(true)
  })
})

describe('Assess scoring & defaults contracts', () => {
  it('defines INFRA_COMPLEXITY for every selectable layer in LAYERS', () => {
    for (const layer of LAYERS) {
      expect(INFRA_COMPLEXITY[layer.id]).toBeTypeOf('number')
      expect(INFRA_COMPLEXITY[layer.id]).toBeGreaterThanOrEqual(6)
    }
  })

  it('defines explicit ALGORITHM_WEIGHTS for all quantum-vulnerable algorithms', () => {
    for (const [algo, info] of Object.entries(ALGORITHM_DB)) {
      if (info.quantumVulnerable) {
        expect(ALGORITHM_WEIGHTS[algo]).toBeTypeOf('number')
      }
    }
  })

  it('produces valid ALGORITHM_DB keys and sector-specific defaults for Manufacturing and all sectors', () => {
    const mfg = computeSmartDefaults('Manufacturing', 'United States', null)
    expect(mfg.dataSensitivity).toContain('high')
    expect(mfg.credentialLifetime).toContain('10-25y')
    expect(mfg.infrastructure).toContain('Hardware')
    expect(mfg.systemCount).toBe('51-200')

    for (const sector of [
      'Finance & Banking',
      'Government & Defense',
      'Healthcare',
      'Telecommunications',
      'Technology',
      'Energy & Utilities',
      'Automotive',
      'Aerospace',
      'Retail & E-Commerce',
      'Education',
      'Manufacturing',
      'Other',
    ]) {
      const defaults = computeSmartDefaults(sector, 'United States', null)
      for (const algo of defaults.currentCrypto) {
        expect(algo in ALGORITHM_DB).toBe(true)
      }
    }
  })
})

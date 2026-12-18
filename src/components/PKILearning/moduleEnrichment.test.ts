// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  MODULE_PLAYGROUND_TOOL,
  MODULE_TAXONOMY,
  STANDARD_TAXONOMY,
  getPlaygroundToolForModule,
  shouldShowPlaygroundLink,
  getModuleAlgorithms,
  getModuleStandards,
  modulesByAlgorithm,
  modulesByStandard,
} from './moduleEnrichment'

describe('moduleEnrichment — playground mapping (P2-1)', () => {
  it('returns the curated tool id for known modules and falls back to derived tools_*.csv reverse links', () => {
    expect(getPlaygroundToolForModule('tls-basics')).toBe('tls-simulator')
    expect(getPlaygroundToolForModule('email-signing')).toBe('email-signing')
    expect(getPlaygroundToolForModule('pki-workshop')).toBe('pki-workshop')
    expect(getPlaygroundToolForModule('crypto-agility')).toBe('cacp-kmip')
    expect(getPlaygroundToolForModule('secure-boot-pqc')).toBe('firmware-signing')
    expect(getPlaygroundToolForModule('iam-pqc')).toBe('token-migration')
    expect(getPlaygroundToolForModule('crypto-dev-apis')).toBe('openssl-studio')
    expect(getPlaygroundToolForModule('confidential-computing')).toBe('tee-channel')
  })

  it('returns undefined for modules without a curated or derived mapping', () => {
    expect(getPlaygroundToolForModule('pqc-101')).toBeUndefined()
    expect(getPlaygroundToolForModule('nonexistent-module')).toBeUndefined()
  })

  it('shouldShowPlaygroundLink only fires for ops persona with a mapped module', () => {
    expect(shouldShowPlaygroundLink('ops', 'tls-basics')).toBe(true)
    expect(shouldShowPlaygroundLink('ops', 'secure-boot-pqc')).toBe(true)
    expect(shouldShowPlaygroundLink('ops', 'pqc-101')).toBe(false) // no mapping
    expect(shouldShowPlaygroundLink('developer', 'tls-basics')).toBe(false) // wrong persona
    expect(shouldShowPlaygroundLink(null, 'tls-basics')).toBe(false)
  })

  it('prefers explicit MODULE_PLAYGROUND_TOOL overrides over derived tools_*.csv reverse links', () => {
    const mutable = MODULE_PLAYGROUND_TOOL as Record<string, string | undefined>
    const prev = mutable['secure-boot-pqc']
    try {
      mutable['secure-boot-pqc'] = 'custom-manifest-override'
      expect(getPlaygroundToolForModule('secure-boot-pqc')).toBe('custom-manifest-override')
      delete mutable['secure-boot-pqc']
      expect(getPlaygroundToolForModule('secure-boot-pqc')).toBe('firmware-signing')
    } finally {
      if (prev === undefined) delete mutable['secure-boot-pqc']
      else mutable['secure-boot-pqc'] = prev
    }
  })

  it('every mapped Playground tool id is non-empty and lowercase-hyphen', () => {
    for (const [moduleId, toolId] of Object.entries(MODULE_PLAYGROUND_TOOL)) {
      expect(toolId.length).toBeGreaterThan(0)
      expect(toolId).toMatch(/^[a-z0-9-]+$/)
      expect(moduleId.length).toBeGreaterThan(0)
    }
  })
})

describe('moduleEnrichment — researcher taxonomy (P2-3)', () => {
  it('returns the curated algorithm list for tagged modules', () => {
    expect(getModuleAlgorithms('pqc-101')).toEqual(['ML-KEM', 'ML-DSA', 'SLH-DSA'])
    expect(getModuleAlgorithms('hybrid-crypto')).toContain('ML-KEM')
    expect(getModuleAlgorithms('hybrid-crypto')).toContain('X25519')
  })

  it('returns an empty list for untagged modules', () => {
    expect(getModuleAlgorithms('untagged-module')).toEqual([])
    expect(getModuleStandards('untagged-module')).toEqual([])
  })

  it('modulesByAlgorithm finds every tagged module', () => {
    const ml_kem = modulesByAlgorithm('ML-KEM')
    expect(ml_kem).toContain('pqc-101')
    expect(ml_kem).toContain('tls-basics')
    expect(ml_kem).toContain('hybrid-crypto')
    // sanity — not all modules
    expect(ml_kem.length).toBeLessThan(Object.keys(MODULE_TAXONOMY).length + 1)
  })

  it('modulesByStandard finds every tagged module', () => {
    const fips_205 = modulesByStandard('FIPS 205')
    expect(fips_205).toContain('slh-dsa')

    const jose = modulesByStandard('JOSE')
    expect(jose).toContain('email-signing')
    expect(jose).toContain('api-security-jwt')
  })

  it('every taxonomy entry references real algorithm / standard tokens', () => {
    const ALGS = new Set([
      'ML-KEM',
      'ML-DSA',
      'SLH-DSA',
      'Falcon',
      'LMS/XMSS',
      'HQC',
      'RSA',
      'ECDSA',
      'ECDH',
      'X25519',
    ])
    // Spread the canonical list rather than restating it. Restating it cost a
    // debugging pass on 2026-08-22: repointing one manifest from RFC 8446 to RFC 9846
    // failed here, and the fix needed the SAME edit in two files that had silently
    // been copies of each other. Only the extras below are listed by hand.
    const STDS = new Set<string>([
      ...STANDARD_TAXONOMY,
      'CycloneDX / ECMA-424',
      'CycloneDX Cryptography Registry',
      'SPDX / ISO 5962',
      'NIST SP 1800-38',
      'NIST IR 8547',
      'NIST SP 800-131A',
      'ISO/IEC 27001',
      'NTIA Minimum Elements',
      'CISA 2026 Minimum Elements v2.1',
      'OASIS CSAF 2.0 (VEX)',
      'draft-ietf-hpke-pq',
      'draft-ietf-plants-merkle-tree-certs',
      'RFC 9162',
      'RFC 9941',
      'RFC 10042',
      'RFC 9964',
      'NIST IR 8545',
      'BSI TR-02102-1',
      'draft-ietf-cose-hpke',
      'draft-ietf-jose-hpke-encrypt',
      'KMIP',
      'SP 800-88',
      'MiCA',
      'DORA',
      'SOC 2',
      'ISAE 3402',
      'ISAE 3000',
    ])
    for (const entry of Object.values(MODULE_TAXONOMY)) {
      for (const alg of entry.algorithms ?? []) {
        expect(ALGS.has(alg)).toBe(true)
      }
      for (const std of entry.standards ?? []) {
        expect(STDS.has(std)).toBe(true)
      }
    }
  })
})

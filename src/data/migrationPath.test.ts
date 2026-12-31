// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from './industryLandscapeData'
import { mechanismStandard, migrationPaths, replacementText } from './migrationPath'

const byId = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const lines = (id: string) =>
  migrationPaths(byId.get(id)!).map((p) => ({
    group: p.group,
    today: p.today,
    to: p.replacements.map(replacementText),
  }))

describe('a use case’s migration path', () => {
  it('names the standard of each replacement from the algorithm registry', () => {
    expect(mechanismStandard('ML-KEM')).toBe('FIPS 203')
    expect(mechanismStandard('ML-DSA')).toBe('FIPS 204')
    expect(mechanismStandard('SLH-DSA')).toBe('FIPS 205')
  })

  it('says what LMS and XMSS are', () => {
    const text = (name: string) => {
      const [p] = migrationPaths({ classicalMechanisms: ['RSA-sig'], pqcMechanisms: [name] })
      return replacementText(p.replacements[0])
    }
    expect(text('LMS')).toBe('LMS (stateful hash-based signature, NIST SP 800-208)')
    expect(text('XMSS')).toBe('XMSS (stateful hash-based signature, NIST SP 800-208)')
    expect(text('FN-DSA')).toBe('FN-DSA (FIPS 206, in development)')
  })

  it('shows no standard rather than guessing one', () => {
    expect(mechanismStandard('HQC')).toBeUndefined()
    expect(mechanismStandard('not-an-algorithm')).toBeUndefined()
    expect(replacementText({ name: 'HQC' })).toBe('HQC')
  })

  it('never pairs a key-exchange replacement with a signature', () => {
    const [kex, sig] = migrationPaths({
      classicalMechanisms: ['RSA-sig', 'RSA-kex', 'ECDH'],
      pqcMechanisms: ['ML-KEM'],
    })
    expect(kex).toMatchObject({ group: 'key-exchange', today: ['RSA', 'ECDH'] })
    expect(kex.replacements.map((r) => r.name)).toEqual(['ML-KEM'])
    expect(sig).toMatchObject({ group: 'signature', today: ['RSA'], replacements: [] })
  })

  it('leaves out symmetric ciphers and hashes, which are not replaced', () => {
    expect(migrationPaths({ classicalMechanisms: ['AES', 'SHA'], pqcMechanisms: [] })).toEqual([])
  })

  it('reads a real record', () => {
    expect(lines('hlth-devices')).toEqual([
      {
        group: 'signature',
        today: ['RSA', 'ECDSA'],
        to: ['ML-DSA (FIPS 204)', 'LMS (stateful hash-based signature, NIST SP 800-208)'],
      },
    ])
  })
})

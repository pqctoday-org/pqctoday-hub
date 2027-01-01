// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { algorithmsData } from '@/data/algorithmsData'
import {
  hasClassicalPartDate,
  hasNoEndDate,
  NIST_ASD_SYMMETRIC_NOTE,
  NIST_ASD_SYMMETRIC_SOURCES,
  transitionDateSource,
} from './transitionGuidance'

describe('transitionDateSource', () => {
  it('attributes the IR 8547 forms to NIST only on NIST rows', () => {
    expect(transitionDateSource('2030 (Deprecated) / 2035 (Disallowed)', 'NIST')).toBe(
      'nist-ir-8547'
    )
    expect(transitionDateSource('2035 (Disallowed)', 'NIST')).toBe('nist-ir-8547')
    expect(transitionDateSource('2030 (Deprecated)', 'NIST')).toBe('nist-ir-8547')
  })

  it('does not lend the NIST dates to other bodies', () => {
    expect(transitionDateSource('2035 (Disallowed)', 'BSI/ANSSI')).toBe('not-recorded')
    expect(transitionDateSource('2035 (Disallowed)', 'KpqC')).toBe('not-recorded')
    expect(transitionDateSource('2035 (Disallowed)', 'IETF')).toBe('not-recorded')
  })

  it('a pair with a NIST-approved part has no end date; its classical part may have one', () => {
    const pair = { function: 'Hybrid KEM', pqc: 'X25519MLKEM768 (Hybrid Level 3)' }
    expect(hasNoEndDate({ ...pair, deprecationDate: '' })).toBe(true)
    expect(hasClassicalPartDate({ ...pair, deprecationDate: '' })).toBe(false)
    expect(hasNoEndDate({ ...pair, deprecationDate: '2035 (Disallowed)' })).toBe(false)
    expect(hasClassicalPartDate({ ...pair, deprecationDate: '2035 (Disallowed)' })).toBe(true)
    expect(hasClassicalPartDate({ ...pair, deprecationDate: '2040' })).toBe(false)
  })

  it('never says so without an approved part, or for a single algorithm', () => {
    for (const row of [
      { function: 'Hybrid KEM', pqc: 'ECDH-P384 + NTRU+ (KpqC Level 3)' },
      { function: 'Hybrid KEM', pqc: 'X25519 + HQC-128' },
      { function: 'Hybrid KEM with Access Control', pqc: 'Covercrypt (ETSI TS 104 015)' },
      { function: 'Encryption/KEM', pqc: 'ML-KEM-768 (NIST Level 3)' },
      { function: 'Composite Signature', pqc: 'ML-DSA-44-RSA2048-PSS' },
    ])
      for (const deprecationDate of ['', '2035 (Disallowed)']) {
        expect(hasNoEndDate({ ...row, deprecationDate }), row.pqc).toBe(false)
        expect(hasClassicalPartDate({ ...row, deprecationDate }), row.pqc).toBe(false)
      }
  })

  it('leaves older or differently worded NIST dates unattributed', () => {
    expect(
      transitionDateSource(
        'Disallowed Jan 2024 — Grover reduces to ~56-bit; migrate immediately',
        'NIST'
      )
    ).toBeNull()
    expect(transitionDateSource('Deprecated 2011 / Disallowed 2030', 'NIST')).toBeNull()
    expect(transitionDateSource('2031 (Recommended until)', 'BSI')).toBeNull()
    expect(transitionDateSource('', 'NIST')).toBeNull()
  })
})

describe('the NIST and ASD sentence', () => {
  it('names both positions and links a source for each', () => {
    expect(NIST_ASD_SYMMETRIC_NOTE).toBe(
      "NIST keeps AES-128, AES-192 and SHA-256 approved and does not expect to move away from them in the post-quantum migration, while Australia's ASD will not approve them beyond 2030, for interoperability and maintainability reasons."
    )
    expect(NIST_ASD_SYMMETRIC_SOURCES.map((s) => new URL(s.href).hostname)).toEqual([
      'nvlpubs.nist.gov',
      'www.cyber.gov.au',
    ])
  })

  it("agrees with the page's ASD rows, and links the document they cite", () => {
    const asd = algorithmsData.filter(
      (t) => t.region === 'ASD' && ['AES-128', 'AES-192', 'SHA-256'].includes(t.classical)
    )
    expect(new Set(asd.map((t) => t.classical)).size).toBe(3)
    for (const t of asd) {
      expect(t.deprecationDate, t.classical).toContain('2030')
      expect(t.statusUrl, t.classical).toBe(NIST_ASD_SYMMETRIC_SOURCES[1].href)
    }
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import curiousSummary from '../curious-summary.md?raw'
import ragSummary from '../rag-summary.md?raw'
import apiData from './apiData.ts?raw'
import introduction from '../components/CryptoDevAPIsIntroduction.tsx?raw'
import { content } from '../content'
import { getRuntimeSupport, PQC_SUPPORT_MATRIX } from './pqcSupportData'
import { getStandard } from '@/data/standardsRegistry'
import { PQC_LIBRARIES } from './pqcLibraryData'
import { DECISION_QUESTIONS, MIGRATION_PATHS } from './migrationData'

describe('Crypto Developer APIs support labels reflect platform API scope', () => {
  it('.NET 10 ML-DSA is stable while the SlhDsa class stays experimental', () => {
    expect(getRuntimeSupport('dotnet', 'ML-DSA').status).toBe('stable')
    expect(getRuntimeSupport('dotnet', 'SLH-DSA').status).toBe('experimental')
    expect(getRuntimeSupport('dotnet', 'ML-DSA').evidenceUrl).toContain(
      'system.security.cryptography.mldsa'
    )
    expect(getRuntimeSupport('dotnet', 'ML-KEM').status).toBe('stable')
    expect(ragSummary).toContain('the `SlhDsa` and `CompositeMLDsa` classes are `[Experimental]`')
  })

  it('Windows BCRYPT primitive notes do not promise key storage, certificate, TLS, or FIPS support', () => {
    for (const algorithm of ['ML-KEM', 'ML-DSA'] as const) {
      const row = getRuntimeSupport('windows-cng', algorithm)
      expect(row.minVersion).toContain('Windows 11 24H2')
      expect(row.minVersion).toContain('desktop apps')
      expect(row.backend).toContain('does not establish NCrypt/KSP persisted-key support')
    }
    expect(apiData).toContain(
      'does not establish NCrypt/KSP persisted-key, certificate, or Schannel TLS support'
    )
    expect(introduction.replace(/\s+/g, ' ')).toContain(
      'Do not infer FIPS validation from an algorithm identifier'
    )
    expect(curiousSummary).not.toContain('generally available since November 2025')
    expect(curiousSummary).toContain('Always check support on your target platform')
  })

  it('current Java and Bouncy Castle release claims have direct primary references', () => {
    expect(content.standards.slice(0, 3).map((s) => s.id)).toEqual([
      'Oracle-JDK-21-Consolidated-Release-Notes',
      'Oracle-Java-SE-Latest-Releases',
      'BouncyCastle-Java-1-87-Release',
    ])
    // a product's release page is on the product's Migrate entry, not in the Library
    expect(getStandard('BouncyCastle-Java-1-87-Release').deepLink).toBe(
      '/migrate?product=bouncy-castle-java'
    )
    expect(
      PQC_SUPPORT_MATRIX.find((x) => x.apiId === 'bouncy-castle' && x.algorithmId === 'mceliece')
    ).toMatchObject({ status: 'deprecated' })
    expect(ragSummary).toContain('1.87 (11 November 2026)')
    expect(ragSummary).toContain('no longer believed safe to use')
    expect(ragSummary).not.toContain('best production choice for JVM/CLR')
  })

  it('library badges match what each library ships', () => {
    const support = (id: string) => PQC_LIBRARIES.find((l) => l.id === id)?.algorithmSupport
    expect(support('wolfssl')?.slhDsa).toBe(true)
    expect(support('liboqs')).toMatchObject({ lms: true, ntru: true })
  })

  it('Node.js native ML-KEM is stated from 24.7.0, not from any 24 release', () => {
    const text = JSON.stringify([DECISION_QUESTIONS, MIGRATION_PATHS])
    expect(text).toContain('24.7.0')
    expect(text).not.toMatch(/Node\.js 24\+|versions\.node >= 24 /)
    expect(text).not.toContain('symmetric ECDH')
  })

  it('PQC validation claims name the certificate and module version', () => {
    const awsLc = PQC_LIBRARIES.find((l) => l.id === 'aws-lc')?.fipsDetails
    expect(awsLc).toContain('#5595')
    expect(awsLc).toContain('#5596')
    expect(awsLc).toContain('module version 4.0.0')
    expect(awsLc).toContain('list ML-KEM only')
    expect(awsLc).toContain('covers only the module version it names')
    const paths = JSON.stringify(MIGRATION_PATHS)
    expect(ragSummary).toContain('OpenSSL FIPS Provider 3.5.9 (#5586)')
    expect(ragSummary + paths).not.toContain('ML-DSA is not in their approved')
    expect(paths).not.toContain('Track ML-DSA in the aws-lc-rs changelog')
  })
})

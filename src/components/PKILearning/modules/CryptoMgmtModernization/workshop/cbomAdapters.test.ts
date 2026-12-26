// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  matchLibrary,
  componentValidation,
  libraryToCbomInput,
  hsmToCbomInput,
  fileArtifactToCbomInput,
} from './cbomAdapters'
import { CRYPTO_LIBRARIES } from '../data/cryptoLibraries'
import { HSM_VENDORS } from '../data/hsmVendors'
import { FILE_ARTIFACTS } from '../data/fileArtifacts'
import { buildCbomDocument } from '@/services/cbom/cycloneDx'
import bomSchema from '@/services/cbom/schema/bom-1.7.schema.json'

interface DocComponent {
  type: string
  'bom-ref': string
  cryptoProperties?: {
    assetType: string
    algorithmProperties: {
      primitive: string
      executionEnvironment: string
      cryptoFunctions: string[]
    }
  }
}

describe('matchLibrary — version-aware SBOM → catalog matching', () => {
  it('resolves legacy openssl@1.1.1w to the EoL "crypto-debt" record, not the modern 3.5', () => {
    const m = matchLibrary('openssl', '1.1.1w')
    expect(m?.id).toBe('openssl-1.1.1')
    expect(m?.posture).toBe('red') // surfaced as crypto-debt
    expect(m?.fipsStatus).toBe('historical')
  })

  it('resolves openssl@3.5.0 to the PQC-capable 3.5 record', () => {
    const m = matchLibrary('openssl', '3.5.0')
    expect(m?.id).toBe('openssl-3.5')
    // Certificate #5586 names module version 3.5.9, so 3.5.0 does not inherit its status.
    expect(componentValidation(m!, '3.5.0').fipsStatus).toBe('unknown')
    expect(componentValidation(m!, '3.5.9').fipsStatus).toBe('active-pqc')
  })

  it('gives a certificate status only to a version the certificate names', () => {
    const status = (name: string, version: string) => {
      const lib = matchLibrary(name, version)
      return lib ? componentValidation(lib, version).fipsStatus : 'unknown'
    }
    expect(status('openssl', '3.1.2')).toBe('active')
    expect(status('openssl', '3.6.1')).toBe('unknown')
    expect(status('openssl', '1.0.2')).toBe('unknown')
    expect(status('bcprov-fips', '2.0.0')).toBe('unknown')
    expect(status('bcprov-fips', '2.1.1')).toBe('active')
    expect(status('boringssl', '20250310')).toBe('unknown')
    expect(status('aws-lc', '1.38.0')).toBe('unknown')
    expect(status('liboqs', '0.17.0')).toBe('not-validated')
  })

  it('aliases bc-fips package names to the Bouncy Castle FIPS catalog entry', () => {
    const m = matchLibrary('bcprov-fips', '2.0.0')
    expect(m?.name.toLowerCase()).toContain('bouncy castle')
  })

  it('leaves a non-catalogued / non-FIPS package unmatched (surfaced as unknown debt)', () => {
    // plain bcprov (non-FIPS) has no catalog entry → unmatched, so it is NOT
    // mislabelled as the validated FIPS build
    expect(matchLibrary('bcprov-jdk18on', '1.78')).toBeUndefined()
    expect(matchLibrary('pycryptodome', '3.20.0')).toBeUndefined()
    expect(matchLibrary('netty-handler', '4.1.105.Final')).toBeUndefined()
  })

  it('still matches single-entry libraries by primary token', () => {
    expect(matchLibrary('mbedtls', '3.6.2')?.name).toBe('Mbed TLS')
    expect(matchLibrary('liboqs', '0.12.0')?.name).toBe('liboqs')
  })
})

describe('libraryToCbomInput → buildCbomDocument', () => {
  it('produces a schema-valid component with crypto-assets for a PQC-capable library', () => {
    const openssl35 = CRYPTO_LIBRARIES.find((l) => l.id === 'openssl-3.5')!
    const doc = JSON.parse(buildCbomDocument([libraryToCbomInput(openssl35)]).json)
    const lib = doc.components.find((c: { type: string }) => c.type === 'library')
    expect(lib.name).toBe('OpenSSL')
    expect(lib.version).toBe(openssl35.latestVersion)
    // ML-KEM + ML-DSA + SLH-DSA named in openssl-3.5 pqcSupport → crypto-assets
    const assets = doc.components.filter((c: { type: string }) => c.type === 'cryptographic-asset')
    expect(assets.length).toBeGreaterThanOrEqual(2)
    expect(assets.every((a: { cryptoProperties?: unknown }) => a.cryptoProperties)).toBe(true)
  })
})

describe('full-catalog CBOM validity (CycloneDX 1.7 enums + uniqueness)', () => {
  const VALID_COMPONENT_TYPES = new Set([
    'library',
    'application',
    'device',
    'file',
    'platform',
    'cryptographic-asset',
  ])
  // Use the emitted schema version, including its explicit unknown values.
  // A missing source declaration must not force the exporter to invent a primitive.
  const algorithmSchema =
    bomSchema.definitions.cryptoProperties.properties.algorithmProperties.properties
  const VALID_PRIMITIVES = new Set<string>(algorithmSchema.primitive.enum)
  const VALID_FUNCTIONS = new Set<string>(algorithmSchema.cryptoFunctions.items.enum)

  it('every real catalog row emits enum-valid components with unique bom-refs', () => {
    const inputs = [
      ...CRYPTO_LIBRARIES.map(libraryToCbomInput),
      ...HSM_VENDORS.map(hsmToCbomInput),
      ...FILE_ARTIFACTS.map(fileArtifactToCbomInput),
    ]
    const doc = JSON.parse(buildCbomDocument(inputs).json)
    expect(doc.specVersion).toBe('1.7')
    const components = doc.components as DocComponent[]
    expect(components.length).toBeGreaterThan(inputs.length) // parents + crypto-assets

    const refs = new Set<string>()
    for (const c of components) {
      expect(VALID_COMPONENT_TYPES.has(c.type)).toBe(true)
      // bom-refs unique across the whole document (CycloneDX requirement)
      expect(refs.has(c['bom-ref'])).toBe(false)
      refs.add(c['bom-ref'])
      if (c.type === 'cryptographic-asset') {
        expect(c.cryptoProperties?.assetType).toBe('algorithm')
        const ap = c.cryptoProperties!.algorithmProperties
        expect(VALID_PRIMITIVES.has(ap.primitive)).toBe(true)
        expect(ap.executionEnvironment).toBe('unknown')
        for (const fn of ap.cryptoFunctions) expect(VALID_FUNCTIONS.has(fn)).toBe(true)
      }
    }
  })
})

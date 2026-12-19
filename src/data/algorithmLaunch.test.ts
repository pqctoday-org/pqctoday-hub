// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { algorithmCatalogue } from './algorithmCatalogue'
import {
  algorithmLaunchHref,
  getAlgorithmLaunch,
  readAlgorithmLaunch,
  algorithmLaunchError,
  algorithmLaunchPhoneReason,
} from './algorithmLaunch'
import { getAlgoCtasWithFallback } from './algorithmCtaMap'
import { getAlgorithmStatusAssertions } from './algorithmStatusAssertions'
import { loadPQCAlgorithmsData, getWithheldCatalogueRows } from './pqcAlgorithmsData'

it('accounts for every catalogue row with exact execution or an explicit reason', async () => {
  const visible = await loadPQCAlgorithmsData()
  expect(algorithmCatalogue).toHaveLength(142)
  expect(visible).toHaveLength(140)
  expect(getWithheldCatalogueRows()).toMatchObject({ unclassified: 0, placeholder: 2 })
  for (const row of visible) {
    const cta = getAlgoCtasWithFallback(row.name)
    expect(Boolean(cta.try) !== Boolean(cta.unavailableReason), row.name).toBe(true)
    expect(Boolean(cta.specRef || cta.specUrl), row.name).toBe(true)
    if (cta.try) {
      const url = new URL(cta.try, 'https://www.pqctoday.com')
      const launch = readAlgorithmLaunch(url.pathname.split('/')[2], url.search)
      expect(launch?.algorithm, row.name).toBe(row.name)
      expect(algorithmLaunchError(url.pathname.split('/')[2], url.search)).toBeNull()
    }
  }
})

describe('launch identity', () => {
  it.each([
    'FN-DSA-1024',
    'HQC-192',
    'HQC-256',
    'FrodoKEM-976',
    'FrodoKEM-1344',
    'MAYO-2',
    'MAYO-3',
    'MAYO-5',
  ])('retains %s rather than a smaller variant', (name) => {
    expect(
      new URL(algorithmLaunchHref(name)!, 'https://example.org').searchParams.get('algo')
    ).toBe(name.startsWith('FrodoKEM') ? `${name}-AES` : name)
  })
  it('selects X-Wing HPKE-9, separate from TLS and composite constructions', () => {
    expect(getAlgorithmLaunch('X-Wing')).toMatchObject({
      toolId: 'api-security-jwt',
      suite: 'HPKE-9',
      operation: 'jwe',
      backend: 'noble',
    })
    expect(getAlgorithmLaunch('X25519MLKEM768')).toMatchObject({
      toolId: 'tls-simulator',
      parameter: 'X25519MLKEM768',
    })
    expect(getAlgorithmLaunch('id-MLKEM768-X25519-SHA3-256')).toMatchObject({
      toolId: 'hsm',
      family: 'kem',
      operation: 'kem-round-trip',
      backend: 'rust',
    })
  })
  it('opens the SSH simulator on every hybrid key exchange it offers', () => {
    for (const name of [
      'mlkem768x25519-sha256',
      'mlkem768nistp256-sha256',
      'mlkem1024nistp384-sha384',
      'sntrup761x25519-sha512',
    ])
      expect(algorithmLaunchHref(name)).toBe(`/playground/pqc-ssh-sim?launchAlgo=${name}`)
  })

  it('rejects draft sets, prefix collisions and mismatched destinations', () => {
    for (const name of [
      'SLH-DSA-SHA2-128-24',
      'ML-KEM-768-RSA-OAEP-2048',
      'ML-DSA-65-composite',
      'DH (Diffie-Hellman)',
    ]) {
      expect(algorithmLaunchHref(name)).toBeUndefined()
      expect(getAlgoCtasWithFallback(name).unavailableReason).toBeTruthy()
    }
    expect(algorithmLaunchError('hybrid-encrypt', '?launchAlgo=X-Wing')).toBeTruthy()
  })
  it('maps classical names to exact option identities', () => {
    expect(getAlgorithmLaunch('ECDH P-384')?.classical).toBe('P-384')
    expect(getAlgorithmLaunch('ECDSA P-521')?.classical).toBe('ECDSA-P521')
    expect(getAlgorithmLaunch('DH (Diffie-Hellman)')).toBeUndefined()
  })
})

describe('independent status assertions', () => {
  it('keeps BSI document/publication dates separate, with no invented expiry', () => {
    for (const row of algorithmCatalogue.filter((r) =>
      r.algorithm.startsWith('Classic-McEliece')
    )) {
      const warning = getAlgorithmStatusAssertions(row.algorithm).find(
        (a) => a.kind === 'new-use-warning'
      )!
      expect(warning.documentDate).toBe('2026-09-29')
      expect(warning.publishedAt).toBe('2026-10-01')
      expect(warning.effectiveUntil).toBeUndefined()
      expect(warning.conditions).toContain('2^99')
    }
  })
  it('does not assign ANSSI PQ hybrid guidance to classical rows', () => {
    expect(getAlgorithmStatusAssertions('X25519').some((a) => a.authority === 'ANSSI')).toBe(false)
    expect(
      getAlgorithmStatusAssertions('SLH-DSA-SHA2-128s').find((a) => a.authority === 'ANSSI')?.value
    ).toContain('Exempt')
    expect(getAlgorithmStatusAssertions('Aigis-enc-L1')[0].evidenceState).toBe('needs-review')
  })
})

it('resolves exact legacy Transition labels without choosing for family/choice rows', () => {
  for (const [legacy, canonical] of [
    ['Classic McEliece 460896', 'Classic-McEliece-460896'],
    ['Classic McEliece 6688128', 'Classic-McEliece-6688128'],
  ]) {
    const href = getAlgoCtasWithFallback(legacy).try!
    expect(new URL(href, 'https://example.org').searchParams.get('launchAlgo')).toBe(canonical)
  }
  for (const family of [
    'Classic McEliece',
    'FrodoKEM',
    'FrodoKEM-976/1344',
    'ML-KEM',
    'ML-KEM-768/1024',
    'ML-DSA / SLH-DSA',
    'LMS-SHA256',
  ]) {
    const cta = getAlgoCtasWithFallback(family)
    expect(cta.try, family).toBeUndefined()
    expect(cta.unavailableReason, family).toBeTruthy()
    expect(cta.specRef || cta.specUrl, family).toBeTruthy()
  }
})

it('does not label a signature choice or composite as the component FIPS specification', () => {
  expect(getAlgoCtasWithFallback('ML-DSA / SLH-DSA').specRef).toBeUndefined()
  expect(getAlgoCtasWithFallback('ML-DSA / SLH-DSA').specUrl).toContain('post-quantum-cryptography')
  expect(getAlgoCtasWithFallback('ML-DSA-65-composite').specRef).toBeUndefined()
})

it('allows exact phone launches while distinguishing the information-only fallback', () => {
  const href = algorithmLaunchHref('ML-DSA-87')!
  const search = new URL(href, 'https://example.org').search
  expect(readAlgorithmLaunch('interactive', search)?.algorithm).toBe('ML-DSA-87')
  expect(new URL(href, 'https://example.org').searchParams.get('tab')).toBe('keystore')
  expect(algorithmLaunchPhoneReason('interactive', search)).toBeNull()
  expect(algorithmLaunchPhoneReason('interactive', search, true)).toContain('ML-DSA-87')
  expect(algorithmLaunchPhoneReason('interactive', search, true)).toContain('information-only view')
  expect(algorithmLaunchPhoneReason('interactive', '?launchAlgo=Not-An-Algorithm', true)).toBeNull()
})

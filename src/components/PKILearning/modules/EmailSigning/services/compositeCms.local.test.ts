// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { AsnConvert } from '@peculiar/asn1-schema'
import { ContentInfo, SignedData } from '@peculiar/asn1-cms'
import { buildCompositeCmsSignedData, compositeProfileByOid, verifyClassical } from './compositeCms'
import { certificateDer } from './emailArtifactMeasurements'
import emailSamples from '../data/emailSizeSamples.json'
import { DRAFT_RAW_VECTORS, DRAFT_VECTOR_MESSAGE } from '../../HybridCrypto/data/externalVectors'
import { buildCompositeMessageRepresentative } from '../../HybridCrypto/services/certBuilder'

// Existing official raw vectors, rechecked against lamps-wg/draft-composite-sigs
// b9e2674c0072df66ea09abeabc1c1be5ef9baf29, src/testvectors.json.
// Byte equality and source hash are recorded with the remediation evidence.
const decode = (b64: string) => new Uint8Array(Buffer.from(b64, 'base64'))
const cases = [
  { oid: '1.3.6.1.5.5.7.6.45', pkBytes: 1952, sigBytes: 3309 },
  { oid: '1.3.6.1.5.5.7.6.49', pkBytes: 2592, sigBytes: 4627 },
]
describe('email composite traditional hash against official raw vectors', () => {
  it.each(cases)(
    '$oid verifies the official classical signature and rejects the composite prehash as its ECDSA hash',
    async ({ oid, pkBytes, sigBytes }) => {
      const vector = DRAFT_RAW_VECTORS.find((v) => v.oid === oid)!
      const profile = compositeProfileByOid(oid)!
      const mPrime = await buildCompositeMessageRepresentative(
        profile,
        new TextEncoder().encode(DRAFT_VECTOR_MESSAGE),
        new Uint8Array()
      )
      const pk = decode(vector.pkBase64).subarray(pkBytes)
      const sig = decode(vector.sigBase64).subarray(sigBytes)
      expect(await verifyClassical(profile, pk, sig, mPrime)).toBe(true)
      if (profile.classical.kind !== 'ecdsa') throw new Error('test profile must use ECDSA')
      const wrong = {
        ...profile,
        classical: { ...profile.classical, tradHash: 'SHA-512' as const },
      }
      expect(await verifyClassical(wrong, pk, sig, mPrime)).toBe(false)
      const changed = mPrime.slice()
      changed[0] ^= 1
      expect(await verifyClassical(profile, pk, sig, changed)).toBe(false)
    }
  )
})

describe('composite CMS digest identifiers (RFC 10082: the pre-hash of the profile)', () => {
  it.each([
    ['1.3.6.1.5.5.7.6.37', '2.16.840.1.101.3.4.2.1'], // MLDSA44 RSA2048-PSS, SHA-256
    ['1.3.6.1.5.5.7.6.45', '2.16.840.1.101.3.4.2.3'], // MLDSA65 ECDSA-P256, SHA-512
    ['1.3.6.1.5.5.7.6.49', '2.16.840.1.101.3.4.2.3'], // MLDSA87 ECDSA-P384, SHA-512
  ])('%s declares %s', async (oid, digestOid) => {
    const profile = compositeProfileByOid(oid)!
    // Stand-in signatures and certificate: only the CMS identifiers are inspected.
    const der = await buildCompositeCmsSignedData(
      profile,
      certificateDer(emailSamples.samples[0].certPem),
      new Uint8Array([1]),
      async () => new Uint8Array(profile.mldsaSigBytes),
      async () => new Uint8Array(64)
    )
    const ci = AsnConvert.parse(der.slice().buffer, ContentInfo)
    const data = AsnConvert.parse(ci.content, SignedData)
    expect([...data.digestAlgorithms].map((a) => a.algorithm)).toEqual([digestOid])
    expect(data.signerInfos[0].digestAlgorithm.algorithm).toBe(digestOid)
  })
})

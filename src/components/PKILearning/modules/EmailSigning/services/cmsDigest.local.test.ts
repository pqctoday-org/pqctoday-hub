// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { cmsDigestFor } from './cmsDigest'

describe('CMS message digest per signing algorithm', () => {
  it.each([
    ['ML-DSA-44', 'sha512'],
    ['ML-DSA-65', 'sha512'],
    ['ML-DSA-87', 'sha512'],
    ['SLH-DSA-SHA2-128s', 'sha256'],
    ['SLH-DSA-SHA2-192s', 'sha512'],
    ['SLH-DSA-SHA2-256s', 'sha512'],
    ['EC', 'sha256'],
    ['RSA-PSS', 'sha256'],
  ] as const)('%s uses %s', (alg, digest) => {
    expect(cmsDigestFor(alg)).toBe(digest)
  })

  it('refuses to guess when the algorithm is unknown', () => {
    expect(() => cmsDigestFor(undefined)).toThrow(/algorithm required/)
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import type { CmsAlg } from './CMSSigningService'

export type CmsDigest = 'sha256' | 'sha512'

/**
 * CMS message digest for a signing algorithm.
 * RFC 9882: SHA-256 is too weak for ML-DSA-65 and ML-DSA-87; SHA-512 suits every ML-DSA set.
 * RFC 9814: SHA-256 with SLH-DSA-SHA2-128s, SHA-512 with the 192 and 256 bit sets.
 * The classical sample signers (ECDSA P-256, RSA-PSS) use SHA-256.
 */
export function cmsDigestFor(alg: CmsAlg | undefined): CmsDigest {
  if (!alg) throw new Error('Signing algorithm required to choose the CMS digest')
  return /^(ML-DSA-|SLH-DSA-SHA2-(192|256))/.test(alg) ? 'sha512' : 'sha256'
}

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  CMS_SIGNED_DATA_STRUCTURE,
  SMIME_CERT_EXTENSIONS,
  type ASN1Node,
} from './emailSigningConstants'

describe('S/MIME certificate extension descriptions', () => {
  it('does not call the mailbox address in subjectAltName a requirement of S/MIME in general', () => {
    const san = SMIME_CERT_EXTENSIONS.find((e) => e.name === 'subjectAltName')!
    expect(san.description).not.toMatch(/required/i)
    expect(san.description).toMatch(/commonly carried in S\/MIME certificates/)
  })
})

describe('CMS SignedData reference tree', () => {
  it('shows the digest for both views: SHA-256 is not used with ML-DSA-65', () => {
    const all = (node: ASN1Node): ASN1Node[] => [node, ...(node.children ?? []).flatMap(all)]
    const digests = all(CMS_SIGNED_DATA_STRUCTURE).filter((n) => /SHA-/.test(n.value ?? ''))
    expect(digests.map((n) => n.value)).toEqual([
      'SHA-256 (ECDSA) / SHA-512 (ML-DSA)',
      'SHA-256 (ECDSA) / SHA-512 (ML-DSA)',
    ])
  })
})

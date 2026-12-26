// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { ALGORITHM_FAMILIES, normalizeAlgorithmName } from './cyclonedxCryptoRegistry'

const familyOf = (name: string) => normalizeAlgorithmName(name)?.family.family ?? null

describe('normalizeAlgorithmName', () => {
  it.each([
    ['CKM_ECDSA_SHA256', 'ECDSA'],
    ['ES256', 'ECDSA'],
    ['aes_256_gcm', 'AES'],
    ['id-ml-dsa-65', 'ML-DSA'],
    ['RSA2048', null],
  ])('workshop preset %s -> %s', (input, family) => {
    expect(familyOf(input)).toBe(family)
  })

  it.each([
    ['SHA-384', 'SHA-2'],
    ['CKM_SHA384', 'SHA-2'],
    ['CKM_SHA384_RSA_PKCS', 'RSASSA-PKCS1'],
    ['sha384WithRSAEncryption', 'RSASSA-PKCS1'],
    ['CKM_SHA256_RSA_PKCS', 'RSASSA-PKCS1'],
    ['sha256WithRSAEncryption', 'RSASSA-PKCS1'],
    ['CKM_SHA256_RSA_PKCS_PSS', 'RSASSA-PSS'],
  ])('reads whole words and prefers the signature over the hash: %s', (input, family) => {
    expect(familyOf(input)).toBe(family)
  })

  it.each([
    'TLS_AES_256_GCM_SHA384',
    'X25519MLKEM768',
    'X25519-MLKEM768',
    'SecP256r1MLKEM768',
    'sntrup761x25519-sha512',
    'FN-DSA',
    'FN-DSA-512',
    'FN-DSA-1024',
    'Falcon-512',
    'HQC-128',
    'FrodoKEM-640-AES',
    'Classic McEliece',
    'mceliece348864',
    'RSA',
    'RSA-2048',
    'rsaEncryption',
    'CKM_RSA_PKCS',
    'DH',
    'e',
    'SHA',
  ])('gives no family for %s', (input) => {
    expect(familyOf(input)).toBeNull()
  })

  it.each([
    ['SHA3-384', 'SHA-3'],
    ['SHAKE256', 'SHA-3'],
    ['SHA-512/256', 'SHA-2'],
    ['CKM_SHA_1', 'SHA-1'],
    ['ecdsa-with-SHA384', 'ECDSA'],
    ['ECDSA-P-256-SHA-256', 'ECDSA'],
    ['HMAC-SHA256', 'HMAC'],
    ['CKM_SHA256_HMAC', 'HMAC'],
    ['PBKDF2-HMAC-SHA256', 'PBKDF2'],
    ['CKM_RSA_PKCS_OAEP', 'RSAES-OAEP'],
    ['RSA-PSS', 'RSASSA-PSS'],
    ['RSA-PKCS1-1.5-SHA-256-2048', 'RSASSA-PKCS1'],
    ['id-ml-kem-768', 'ML-KEM'],
    ['id-slh-dsa-sha2-128s', 'SLH-DSA'],
    ['SLH-DSA-SHAKE-128f', 'SLH-DSA'],
    ['LMS_SHA256_M32_H10', 'LMS'],
    ['XMSS-SHA2_10_256', 'XMSS'],
    ['Ed25519', 'EdDSA'],
    ['X25519', 'ECDH'],
    ['ChaCha20-Poly1305', 'ChaCha20'],
    ['3DES', '3DES'],
  ])('still resolves %s', (input, family) => {
    expect(familyOf(input)).toBe(family)
  })

  it('resolves every family by its own registry name', () => {
    for (const { family } of ALGORITHM_FAMILIES) expect(familyOf(family)).toBe(family)
  })
})

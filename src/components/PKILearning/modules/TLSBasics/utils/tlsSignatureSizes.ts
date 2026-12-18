// SPDX-License-Identifier: AGPL-3.0-only
export const TLS_SIGNATURE_SIZES = new Map([
  ['mldsa44', { signature: '2,420 B', publicValue: '1,312 B raw key' }],
  ['mldsa65', { signature: '3,309 B', publicValue: '1,952 B raw key' }],
  ['mldsa87', { signature: '4,627 B', publicValue: '2,592 B raw key' }],
  [
    'ecdsa_secp256r1_sha256',
    { signature: 'Up to 72 B DER', publicValue: '65 B uncompressed point' },
  ],
  [
    'ecdsa_secp384r1_sha384',
    { signature: 'Up to 104 B DER', publicValue: '97 B uncompressed point' },
  ],
  [
    'ecdsa_secp521r1_sha512',
    { signature: 'Up to 139 B DER', publicValue: '133 B uncompressed point' },
  ],
  [
    'rsa_pss_rsae_sha256',
    {
      signature: '256 B with RSA-2048 (384 / 512 B for 3072 / 4096)',
      publicValue: '256 B modulus (384 / 512 B for 3072 / 4096)',
    },
  ],
  [
    'rsa_pss_pss_sha256',
    {
      signature: '256 B with RSA-PSS 2048',
      publicValue: '256 B modulus (id-RSASSA-PSS)',
    },
  ],
  ['ed25519', { signature: '64 B', publicValue: '32 B raw key' }],
])

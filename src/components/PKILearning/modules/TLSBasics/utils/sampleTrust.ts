// SPDX-License-Identifier: AGPL-3.0-only
import {
  DEFAULT_ROOT_CA,
  DEFAULT_SERVER_KEY,
  DEFAULT_SERVER_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_CLIENT_CERT,
  DEFAULT_RSA3072_ROOT_CA,
  DEFAULT_RSA3072_SERVER_KEY,
  DEFAULT_RSA3072_SERVER_CERT,
  DEFAULT_RSA3072_CLIENT_KEY,
  DEFAULT_RSA3072_CLIENT_CERT,
  DEFAULT_RSA4096_ROOT_CA,
  DEFAULT_RSA4096_SERVER_KEY,
  DEFAULT_RSA4096_SERVER_CERT,
  DEFAULT_RSA4096_CLIENT_KEY,
  DEFAULT_RSA4096_CLIENT_CERT,
  DEFAULT_ECDSA_P256_ROOT_CA,
  DEFAULT_ECDSA_P256_SERVER_KEY,
  DEFAULT_ECDSA_P256_SERVER_CERT,
  DEFAULT_ECDSA_P256_CLIENT_KEY,
  DEFAULT_ECDSA_P256_CLIENT_CERT,
  DEFAULT_ECDSA_P384_ROOT_CA,
  DEFAULT_ECDSA_P384_SERVER_KEY,
  DEFAULT_ECDSA_P384_SERVER_CERT,
  DEFAULT_ECDSA_P384_CLIENT_KEY,
  DEFAULT_ECDSA_P384_CLIENT_CERT,
  DEFAULT_ED25519_ROOT_CA,
  DEFAULT_ED25519_SERVER_KEY,
  DEFAULT_ED25519_SERVER_CERT,
  DEFAULT_ED25519_CLIENT_KEY,
  DEFAULT_ED25519_CLIENT_CERT,
  DEFAULT_MLDSA_ROOT_CA,
  DEFAULT_MLDSA_SERVER_KEY,
  DEFAULT_MLDSA_SERVER_CERT,
  DEFAULT_MLDSA_CLIENT_KEY,
  DEFAULT_MLDSA_CLIENT_CERT,
  DEFAULT_MLDSA65_ROOT_CA,
  DEFAULT_MLDSA65_SERVER_KEY,
  DEFAULT_MLDSA65_SERVER_CERT,
  DEFAULT_MLDSA65_CLIENT_KEY,
  DEFAULT_MLDSA65_CLIENT_CERT,
  DEFAULT_MLDSA87_ROOT_CA,
  DEFAULT_MLDSA87_SERVER_KEY,
  DEFAULT_MLDSA87_SERVER_CERT,
  DEFAULT_MLDSA87_CLIENT_KEY,
  DEFAULT_MLDSA87_CLIENT_CERT,
} from './defaultCertificates'
import type { TLSConfig } from '@/store/tls-learning.store'

export interface SampleIdentityPreset {
  id: string
  dropdownLabel: string
  identityLabel: string
  tlsScheme: string
  rootCa: string
  serverCert: string
  serverKey: string
  clientCert: string
  clientKey: string
}

export const SAMPLE_IDENTITIES: readonly SampleIdentityPreset[] = [
  {
    id: 'default',
    dropdownLabel: 'Default (RSA 2048)',
    identityLabel: 'RSA-2048',
    tlsScheme: 'rsa_pss_rsae_sha256',
    rootCa: DEFAULT_ROOT_CA,
    serverCert: DEFAULT_SERVER_CERT,
    serverKey: DEFAULT_SERVER_KEY,
    clientCert: DEFAULT_CLIENT_CERT,
    clientKey: DEFAULT_CLIENT_KEY,
  },
  {
    id: 'rsa3072',
    dropdownLabel: 'Default (RSA 3072)',
    identityLabel: 'RSA-3072',
    tlsScheme: 'rsa_pss_rsae_sha256',
    rootCa: DEFAULT_RSA3072_ROOT_CA,
    serverCert: DEFAULT_RSA3072_SERVER_CERT,
    serverKey: DEFAULT_RSA3072_SERVER_KEY,
    clientCert: DEFAULT_RSA3072_CLIENT_CERT,
    clientKey: DEFAULT_RSA3072_CLIENT_KEY,
  },
  {
    id: 'rsa4096',
    dropdownLabel: 'Default (RSA 4096)',
    identityLabel: 'RSA-4096',
    tlsScheme: 'rsa_pss_rsae_sha256',
    rootCa: DEFAULT_RSA4096_ROOT_CA,
    serverCert: DEFAULT_RSA4096_SERVER_CERT,
    serverKey: DEFAULT_RSA4096_SERVER_KEY,
    clientCert: DEFAULT_RSA4096_CLIENT_CERT,
    clientKey: DEFAULT_RSA4096_CLIENT_KEY,
  },
  {
    id: 'ecdsa-p256',
    dropdownLabel: 'Default (ECDSA P-256)',
    identityLabel: 'ECDSA P-256',
    tlsScheme: 'ecdsa_secp256r1_sha256',
    rootCa: DEFAULT_ECDSA_P256_ROOT_CA,
    serverCert: DEFAULT_ECDSA_P256_SERVER_CERT,
    serverKey: DEFAULT_ECDSA_P256_SERVER_KEY,
    clientCert: DEFAULT_ECDSA_P256_CLIENT_CERT,
    clientKey: DEFAULT_ECDSA_P256_CLIENT_KEY,
  },
  {
    id: 'ecdsa-p384',
    dropdownLabel: 'Default (ECDSA P-384)',
    identityLabel: 'ECDSA P-384',
    tlsScheme: 'ecdsa_secp384r1_sha384',
    rootCa: DEFAULT_ECDSA_P384_ROOT_CA,
    serverCert: DEFAULT_ECDSA_P384_SERVER_CERT,
    serverKey: DEFAULT_ECDSA_P384_SERVER_KEY,
    clientCert: DEFAULT_ECDSA_P384_CLIENT_CERT,
    clientKey: DEFAULT_ECDSA_P384_CLIENT_KEY,
  },
  {
    id: 'ed25519',
    dropdownLabel: 'Default (Ed25519)',
    identityLabel: 'Ed25519',
    tlsScheme: 'ed25519',
    rootCa: DEFAULT_ED25519_ROOT_CA,
    serverCert: DEFAULT_ED25519_SERVER_CERT,
    serverKey: DEFAULT_ED25519_SERVER_KEY,
    clientCert: DEFAULT_ED25519_CLIENT_CERT,
    clientKey: DEFAULT_ED25519_CLIENT_KEY,
  },
  {
    id: 'mldsa44',
    dropdownLabel: 'Default (ML-DSA-44)',
    identityLabel: 'ML-DSA-44',
    tlsScheme: 'mldsa44',
    rootCa: DEFAULT_MLDSA_ROOT_CA,
    serverCert: DEFAULT_MLDSA_SERVER_CERT,
    serverKey: DEFAULT_MLDSA_SERVER_KEY,
    clientCert: DEFAULT_MLDSA_CLIENT_CERT,
    clientKey: DEFAULT_MLDSA_CLIENT_KEY,
  },
  {
    id: 'mldsa65',
    dropdownLabel: 'Default (ML-DSA-65)',
    identityLabel: 'ML-DSA-65',
    tlsScheme: 'mldsa65',
    rootCa: DEFAULT_MLDSA65_ROOT_CA,
    serverCert: DEFAULT_MLDSA65_SERVER_CERT,
    serverKey: DEFAULT_MLDSA65_SERVER_KEY,
    clientCert: DEFAULT_MLDSA65_CLIENT_CERT,
    clientKey: DEFAULT_MLDSA65_CLIENT_KEY,
  },
  {
    id: 'mldsa87',
    dropdownLabel: 'Default (ML-DSA-87)',
    identityLabel: 'ML-DSA-87',
    tlsScheme: 'mldsa87',
    rootCa: DEFAULT_MLDSA87_ROOT_CA,
    serverCert: DEFAULT_MLDSA87_SERVER_CERT,
    serverKey: DEFAULT_MLDSA87_SERVER_KEY,
    clientCert: DEFAULT_MLDSA87_CLIENT_CERT,
    clientKey: DEFAULT_MLDSA87_CLIENT_KEY,
  },
]

export function sampleIdentityPresetById(id: string): SampleIdentityPreset | undefined {
  return SAMPLE_IDENTITIES.find((preset) => preset.id === id)
}

export function sampleIdentityPresetForCertificate(pem?: string): SampleIdentityPreset | undefined {
  if (!pem) return undefined
  return SAMPLE_IDENTITIES.find((preset) => pem === preset.clientCert || pem === preset.serverCert)
}

export function sampleIdentityLabel(pem?: string): string | undefined {
  return sampleIdentityPresetForCertificate(pem)?.identityLabel
}

/** Exact bundled identities only. Unknown certificates never imply a trusted CA. */
export function sampleCaForCertificate(pem?: string): string | undefined {
  return sampleIdentityPresetForCertificate(pem)?.rootCa
}

export function initialSampleCertificateSelection(
  config: TLSConfig,
  side: 'client' | 'server'
): string {
  const pem = config.certificates.certPem
  const preset = sampleIdentityPresetForCertificate(pem)
  if (preset) return preset.id
  if (pem) return 'custom'
  if (
    config.trustSelection === 'sample-default' &&
    !Object.values(config.certificates).some(Boolean)
  )
    return 'default'
  return side === 'client' ? 'none' : 'custom'
}

export function freshSampleIdentities(
  client: TLSConfig,
  server: TLSConfig
): { client: TLSConfig['certificates']; server: TLSConfig['certificates'] } | null {
  if (
    client.trustSelection !== 'sample-default' ||
    server.trustSelection !== 'sample-default' ||
    Object.values(client.certificates).some(Boolean) ||
    Object.values(server.certificates).some(Boolean)
  )
    return null
  return {
    client: { certPem: DEFAULT_CLIENT_CERT, keyPem: DEFAULT_CLIENT_KEY, caPem: DEFAULT_ROOT_CA },
    server: { certPem: DEFAULT_SERVER_CERT, keyPem: DEFAULT_SERVER_KEY, caPem: DEFAULT_ROOT_CA },
  }
}

/** This teaching run uses explicit sample trust material, not an OS trust store. */
export function requireSampleTrustInputs(client: TLSConfig, server: TLSConfig): void {
  if (!client.certificates.caPem?.trim()) {
    throw new Error(
      'Select a trusted sample CA for the client before running server-certificate verification.'
    )
  }
  if (server.verifyClient && !server.certificates.caPem?.trim()) {
    throw new Error('Select a trusted sample CA for the server before running mutual TLS.')
  }
}

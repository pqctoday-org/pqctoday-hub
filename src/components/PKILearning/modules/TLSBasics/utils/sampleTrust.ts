// SPDX-License-Identifier: AGPL-3.0-only
import {
  DEFAULT_ROOT_CA,
  DEFAULT_SERVER_KEY,
  DEFAULT_SERVER_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_CLIENT_CERT,
  DEFAULT_RSAPSS2048_ROOT_CA,
  DEFAULT_RSAPSS2048_SERVER_KEY,
  DEFAULT_RSAPSS2048_SERVER_CERT,
  DEFAULT_RSAPSS2048_CLIENT_KEY,
  DEFAULT_RSAPSS2048_CLIENT_CERT,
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
  DEFAULT_ECDSA_P521_ROOT_CA,
  DEFAULT_ECDSA_P521_SERVER_KEY,
  DEFAULT_ECDSA_P521_SERVER_CERT,
  DEFAULT_ECDSA_P521_CLIENT_KEY,
  DEFAULT_ECDSA_P521_CLIENT_CERT,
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
import {
  THREE_TIER_DEFAULT_ROOT_CA,
  THREE_TIER_DEFAULT_INTERMEDIATE_CA,
  THREE_TIER_DEFAULT_SERVER_KEY,
  THREE_TIER_DEFAULT_SERVER_CHAIN,
  THREE_TIER_DEFAULT_CLIENT_KEY,
  THREE_TIER_DEFAULT_CLIENT_CHAIN,
  THREE_TIER_RSAPSS2048_ROOT_CA,
  THREE_TIER_RSAPSS2048_INTERMEDIATE_CA,
  THREE_TIER_RSAPSS2048_SERVER_KEY,
  THREE_TIER_RSAPSS2048_SERVER_CHAIN,
  THREE_TIER_RSAPSS2048_CLIENT_KEY,
  THREE_TIER_RSAPSS2048_CLIENT_CHAIN,
  THREE_TIER_RSA3072_ROOT_CA,
  THREE_TIER_RSA3072_INTERMEDIATE_CA,
  THREE_TIER_RSA3072_SERVER_KEY,
  THREE_TIER_RSA3072_SERVER_CHAIN,
  THREE_TIER_RSA3072_CLIENT_KEY,
  THREE_TIER_RSA3072_CLIENT_CHAIN,
  THREE_TIER_RSA4096_ROOT_CA,
  THREE_TIER_RSA4096_INTERMEDIATE_CA,
  THREE_TIER_RSA4096_SERVER_KEY,
  THREE_TIER_RSA4096_SERVER_CHAIN,
  THREE_TIER_RSA4096_CLIENT_KEY,
  THREE_TIER_RSA4096_CLIENT_CHAIN,
  THREE_TIER_ECDSA_P256_ROOT_CA,
  THREE_TIER_ECDSA_P256_INTERMEDIATE_CA,
  THREE_TIER_ECDSA_P256_SERVER_KEY,
  THREE_TIER_ECDSA_P256_SERVER_CHAIN,
  THREE_TIER_ECDSA_P256_CLIENT_KEY,
  THREE_TIER_ECDSA_P256_CLIENT_CHAIN,
  THREE_TIER_ECDSA_P384_ROOT_CA,
  THREE_TIER_ECDSA_P384_INTERMEDIATE_CA,
  THREE_TIER_ECDSA_P384_SERVER_KEY,
  THREE_TIER_ECDSA_P384_SERVER_CHAIN,
  THREE_TIER_ECDSA_P384_CLIENT_KEY,
  THREE_TIER_ECDSA_P384_CLIENT_CHAIN,
  THREE_TIER_ECDSA_P521_ROOT_CA,
  THREE_TIER_ECDSA_P521_INTERMEDIATE_CA,
  THREE_TIER_ECDSA_P521_SERVER_KEY,
  THREE_TIER_ECDSA_P521_SERVER_CHAIN,
  THREE_TIER_ECDSA_P521_CLIENT_KEY,
  THREE_TIER_ECDSA_P521_CLIENT_CHAIN,
  THREE_TIER_ED25519_ROOT_CA,
  THREE_TIER_ED25519_INTERMEDIATE_CA,
  THREE_TIER_ED25519_SERVER_KEY,
  THREE_TIER_ED25519_SERVER_CHAIN,
  THREE_TIER_ED25519_CLIENT_KEY,
  THREE_TIER_ED25519_CLIENT_CHAIN,
  THREE_TIER_MLDSA_ROOT_CA,
  THREE_TIER_MLDSA_INTERMEDIATE_CA,
  THREE_TIER_MLDSA_SERVER_KEY,
  THREE_TIER_MLDSA_SERVER_CHAIN,
  THREE_TIER_MLDSA_CLIENT_KEY,
  THREE_TIER_MLDSA_CLIENT_CHAIN,
  THREE_TIER_MLDSA65_ROOT_CA,
  THREE_TIER_MLDSA65_INTERMEDIATE_CA,
  THREE_TIER_MLDSA65_SERVER_KEY,
  THREE_TIER_MLDSA65_SERVER_CHAIN,
  THREE_TIER_MLDSA65_CLIENT_KEY,
  THREE_TIER_MLDSA65_CLIENT_CHAIN,
  THREE_TIER_MLDSA87_ROOT_CA,
  THREE_TIER_MLDSA87_INTERMEDIATE_CA,
  THREE_TIER_MLDSA87_SERVER_KEY,
  THREE_TIER_MLDSA87_SERVER_CHAIN,
  THREE_TIER_MLDSA87_CLIENT_KEY,
  THREE_TIER_MLDSA87_CLIENT_CHAIN,
} from './defaultCertificates3Tier'
import type { TLSConfig } from '@/store/tls-learning.store'

export type SampleChainDepth = '3-tier' | '2-tier'

export interface SampleThreeTierMaterial {
  rootCa: string
  intermediateCa: string
  serverChain: string
  serverKey: string
  clientChain: string
  clientKey: string
}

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
  threeTier: SampleThreeTierMaterial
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
    threeTier: {
      rootCa: THREE_TIER_DEFAULT_ROOT_CA,
      intermediateCa: THREE_TIER_DEFAULT_INTERMEDIATE_CA,
      serverChain: THREE_TIER_DEFAULT_SERVER_CHAIN,
      serverKey: THREE_TIER_DEFAULT_SERVER_KEY,
      clientChain: THREE_TIER_DEFAULT_CLIENT_CHAIN,
      clientKey: THREE_TIER_DEFAULT_CLIENT_KEY,
    },
  },
  {
    id: 'rsa-pss-2048',
    dropdownLabel: 'Default (RSA-PSS 2048)',
    identityLabel: 'RSA-PSS 2048',
    tlsScheme: 'rsa_pss_pss_sha256',
    rootCa: DEFAULT_RSAPSS2048_ROOT_CA,
    serverCert: DEFAULT_RSAPSS2048_SERVER_CERT,
    serverKey: DEFAULT_RSAPSS2048_SERVER_KEY,
    clientCert: DEFAULT_RSAPSS2048_CLIENT_CERT,
    clientKey: DEFAULT_RSAPSS2048_CLIENT_KEY,
    threeTier: {
      rootCa: THREE_TIER_RSAPSS2048_ROOT_CA,
      intermediateCa: THREE_TIER_RSAPSS2048_INTERMEDIATE_CA,
      serverChain: THREE_TIER_RSAPSS2048_SERVER_CHAIN,
      serverKey: THREE_TIER_RSAPSS2048_SERVER_KEY,
      clientChain: THREE_TIER_RSAPSS2048_CLIENT_CHAIN,
      clientKey: THREE_TIER_RSAPSS2048_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_RSA3072_ROOT_CA,
      intermediateCa: THREE_TIER_RSA3072_INTERMEDIATE_CA,
      serverChain: THREE_TIER_RSA3072_SERVER_CHAIN,
      serverKey: THREE_TIER_RSA3072_SERVER_KEY,
      clientChain: THREE_TIER_RSA3072_CLIENT_CHAIN,
      clientKey: THREE_TIER_RSA3072_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_RSA4096_ROOT_CA,
      intermediateCa: THREE_TIER_RSA4096_INTERMEDIATE_CA,
      serverChain: THREE_TIER_RSA4096_SERVER_CHAIN,
      serverKey: THREE_TIER_RSA4096_SERVER_KEY,
      clientChain: THREE_TIER_RSA4096_CLIENT_CHAIN,
      clientKey: THREE_TIER_RSA4096_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_ECDSA_P256_ROOT_CA,
      intermediateCa: THREE_TIER_ECDSA_P256_INTERMEDIATE_CA,
      serverChain: THREE_TIER_ECDSA_P256_SERVER_CHAIN,
      serverKey: THREE_TIER_ECDSA_P256_SERVER_KEY,
      clientChain: THREE_TIER_ECDSA_P256_CLIENT_CHAIN,
      clientKey: THREE_TIER_ECDSA_P256_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_ECDSA_P384_ROOT_CA,
      intermediateCa: THREE_TIER_ECDSA_P384_INTERMEDIATE_CA,
      serverChain: THREE_TIER_ECDSA_P384_SERVER_CHAIN,
      serverKey: THREE_TIER_ECDSA_P384_SERVER_KEY,
      clientChain: THREE_TIER_ECDSA_P384_CLIENT_CHAIN,
      clientKey: THREE_TIER_ECDSA_P384_CLIENT_KEY,
    },
  },
  {
    id: 'ecdsa-p521',
    dropdownLabel: 'Default (ECDSA P-521)',
    identityLabel: 'ECDSA P-521',
    tlsScheme: 'ecdsa_secp521r1_sha512',
    rootCa: DEFAULT_ECDSA_P521_ROOT_CA,
    serverCert: DEFAULT_ECDSA_P521_SERVER_CERT,
    serverKey: DEFAULT_ECDSA_P521_SERVER_KEY,
    clientCert: DEFAULT_ECDSA_P521_CLIENT_CERT,
    clientKey: DEFAULT_ECDSA_P521_CLIENT_KEY,
    threeTier: {
      rootCa: THREE_TIER_ECDSA_P521_ROOT_CA,
      intermediateCa: THREE_TIER_ECDSA_P521_INTERMEDIATE_CA,
      serverChain: THREE_TIER_ECDSA_P521_SERVER_CHAIN,
      serverKey: THREE_TIER_ECDSA_P521_SERVER_KEY,
      clientChain: THREE_TIER_ECDSA_P521_CLIENT_CHAIN,
      clientKey: THREE_TIER_ECDSA_P521_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_ED25519_ROOT_CA,
      intermediateCa: THREE_TIER_ED25519_INTERMEDIATE_CA,
      serverChain: THREE_TIER_ED25519_SERVER_CHAIN,
      serverKey: THREE_TIER_ED25519_SERVER_KEY,
      clientChain: THREE_TIER_ED25519_CLIENT_CHAIN,
      clientKey: THREE_TIER_ED25519_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_MLDSA_ROOT_CA,
      intermediateCa: THREE_TIER_MLDSA_INTERMEDIATE_CA,
      serverChain: THREE_TIER_MLDSA_SERVER_CHAIN,
      serverKey: THREE_TIER_MLDSA_SERVER_KEY,
      clientChain: THREE_TIER_MLDSA_CLIENT_CHAIN,
      clientKey: THREE_TIER_MLDSA_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_MLDSA65_ROOT_CA,
      intermediateCa: THREE_TIER_MLDSA65_INTERMEDIATE_CA,
      serverChain: THREE_TIER_MLDSA65_SERVER_CHAIN,
      serverKey: THREE_TIER_MLDSA65_SERVER_KEY,
      clientChain: THREE_TIER_MLDSA65_CLIENT_CHAIN,
      clientKey: THREE_TIER_MLDSA65_CLIENT_KEY,
    },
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
    threeTier: {
      rootCa: THREE_TIER_MLDSA87_ROOT_CA,
      intermediateCa: THREE_TIER_MLDSA87_INTERMEDIATE_CA,
      serverChain: THREE_TIER_MLDSA87_SERVER_CHAIN,
      serverKey: THREE_TIER_MLDSA87_SERVER_KEY,
      clientChain: THREE_TIER_MLDSA87_CLIENT_CHAIN,
      clientKey: THREE_TIER_MLDSA87_CLIENT_KEY,
    },
  },
]

export function sampleIdentityPresetById(id: string): SampleIdentityPreset | undefined {
  return SAMPLE_IDENTITIES.find((preset) => preset.id === id)
}

export function sampleCertMaterial(
  preset: SampleIdentityPreset,
  side: 'client' | 'server',
  depth: SampleChainDepth = '3-tier'
): { certPem: string; keyPem: string; caPem: string } {
  if (depth === '2-tier') {
    return side === 'client'
      ? { certPem: preset.clientCert, keyPem: preset.clientKey, caPem: preset.rootCa }
      : { certPem: preset.serverCert, keyPem: preset.serverKey, caPem: preset.rootCa }
  }
  return side === 'client'
    ? {
        certPem: preset.threeTier.clientChain,
        keyPem: preset.threeTier.clientKey,
        caPem: preset.threeTier.rootCa,
      }
    : {
        certPem: preset.threeTier.serverChain,
        keyPem: preset.threeTier.serverKey,
        caPem: preset.threeTier.rootCa,
      }
}

export function sampleIdentityPresetForCertificate(pem?: string): SampleIdentityPreset | undefined {
  if (!pem) return undefined
  return SAMPLE_IDENTITIES.find(
    (preset) =>
      pem === preset.threeTier.clientChain ||
      pem === preset.threeTier.serverChain ||
      pem === preset.clientCert ||
      pem === preset.serverCert
  )
}

export function sampleChainDepthForCertificate(pem?: string): SampleChainDepth {
  if (!pem) return '3-tier'
  const isTwoTier = SAMPLE_IDENTITIES.some(
    (preset) => pem === preset.clientCert || pem === preset.serverCert
  )
  return isTwoTier ? '2-tier' : '3-tier'
}

export function sampleIdentityLabel(pem?: string): string | undefined {
  return sampleIdentityPresetForCertificate(pem)?.identityLabel
}

const BUNDLED_SAMPLE_ROOT_CAS = new Set<string>(
  SAMPLE_IDENTITIES.flatMap((preset) => [preset.rootCa.trim(), preset.threeTier.rootCa.trim()])
)

export function isBundledSampleRootCa(pem?: string): boolean {
  return typeof pem === 'string' && BUNDLED_SAMPLE_ROOT_CAS.has(pem.trim())
}

/**
 * True when the party's trusted CA tracks the peer's bundled sample preset:
 * either explicit `'sample-default'`, or legacy persisted storage (`trustSelection === undefined`)
 * whose `caPem` is still one of the bundled sample Root CAs. Custom or deliberately empty CAs
 * with `trustSelection === undefined` return false so legacy custom inputs stay preserved.
 */
export function shouldFollowSampleDefaultCa(config: TLSConfig): boolean {
  if (config.trustSelection === 'sample-default') return true
  if (config.trustSelection === 'learner-selected') return false
  return isBundledSampleRootCa(config.certificates.caPem)
}

/** Exact bundled identities only. Unknown certificates never imply a trusted CA. */
export function sampleCaForCertificate(pem?: string): string | undefined {
  if (!pem) return undefined
  for (const preset of SAMPLE_IDENTITIES) {
    if (pem === preset.threeTier.clientChain || pem === preset.threeTier.serverChain) {
      return preset.threeTier.rootCa
    }
    if (pem === preset.clientCert || pem === preset.serverCert) {
      return preset.rootCa
    }
  }
  return undefined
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
    client: {
      certPem: THREE_TIER_DEFAULT_CLIENT_CHAIN,
      keyPem: THREE_TIER_DEFAULT_CLIENT_KEY,
      caPem: THREE_TIER_DEFAULT_ROOT_CA,
    },
    server: {
      certPem: THREE_TIER_DEFAULT_SERVER_CHAIN,
      keyPem: THREE_TIER_DEFAULT_SERVER_KEY,
      caPem: THREE_TIER_DEFAULT_ROOT_CA,
    },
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

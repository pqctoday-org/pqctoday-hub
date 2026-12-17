#!/usr/bin/env tsx
// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Reproducible generator and strict X.509 v3 format validator for the bundled
 * TLS 1.3 simulator sample certificates:
 *   - 2-tier chains (`defaultCertificates.ts`):   Root CA (pathlen:0) -> Server/Client Leaf
 *   - 3-tier chains (`defaultCertificates3Tier.ts`): Root CA (pathlen:1) -> Intermediate CA (pathlen:0) -> Server/Client Leaf
 *
 * Covers 11 bundled types & sizes (10-year validity, RFC 5280 X.509 v3 extensions, SANs, KU/EKU, SKI/AKI):
 *   - RSA-2048, RSA-PSS 2048 (id-RSASSA-PSS), RSA-3072, RSA-4096
 *   - ECDSA P-256, ECDSA P-384, ECDSA P-521
 *   - Ed25519
 *   - ML-DSA-44, ML-DSA-65, ML-DSA-87
 *
 * Usage:
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts           # regenerate defaultCertificates.ts + defaultCertificates3Tier.ts
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts --emit-certs-dir
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts --check   # verify existing 2-tier and 3-tier files
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { scanSource } from '../../src/lib/format/formatLint'

export interface CertChainSpec {
  id: string
  slug: string
  label: string
  rootCn: string
  keygenArgs: string[]
  expectedPubAlg: string
  expectedBits?: string
  pkeyutlDigest?: string
  tlsScheme: string
  exports: {
    rootCa: string
    serverKey: string
    serverCert: string
    clientKey: string
    clientCert: string
  }
  threeTierExports: {
    rootCa: string
    intermediateCa: string
    serverKey: string
    serverChain: string
    clientKey: string
    clientChain: string
  }
}

export const CERT_CHAIN_SPECS: readonly CertChainSpec[] = [
  {
    id: 'default',
    slug: 'rsa-2048',
    label: 'RSA-2048',
    rootCn: 'PQC Demo RSA-2048 Root',
    keygenArgs: ['-algorithm', 'RSA', '-pkeyopt', 'rsa_keygen_bits:2048'],
    expectedPubAlg: 'rsaEncryption',
    expectedBits: '2048 bit',
    tlsScheme: 'rsa_pss_rsae_sha256',
    exports: {
      rootCa: 'DEFAULT_ROOT_CA',
      serverKey: 'DEFAULT_SERVER_KEY',
      serverCert: 'DEFAULT_SERVER_CERT',
      clientKey: 'DEFAULT_CLIENT_KEY',
      clientCert: 'DEFAULT_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_DEFAULT_ROOT_CA',
      intermediateCa: 'THREE_TIER_DEFAULT_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_DEFAULT_SERVER_KEY',
      serverChain: 'THREE_TIER_DEFAULT_SERVER_CHAIN',
      clientKey: 'THREE_TIER_DEFAULT_CLIENT_KEY',
      clientChain: 'THREE_TIER_DEFAULT_CLIENT_CHAIN',
    },
  },
  {
    id: 'rsa-pss-2048',
    slug: 'rsa-pss-2048',
    label: 'RSA-PSS 2048',
    rootCn: 'PQC Demo RSA-PSS 2048 Root',
    keygenArgs: [
      '-algorithm',
      'RSA-PSS',
      '-pkeyopt',
      'rsa_keygen_bits:2048',
      '-pkeyopt',
      'rsa_pss_keygen_md:sha256',
      '-pkeyopt',
      'rsa_pss_keygen_mgf1_md:sha256',
      '-pkeyopt',
      'rsa_pss_keygen_saltlen:32',
    ],
    expectedPubAlg: 'rsassaPss',
    expectedBits: '2048 bit',
    pkeyutlDigest: 'sha256',
    tlsScheme: 'rsa_pss_pss_sha256',
    exports: {
      rootCa: 'DEFAULT_RSAPSS2048_ROOT_CA',
      serverKey: 'DEFAULT_RSAPSS2048_SERVER_KEY',
      serverCert: 'DEFAULT_RSAPSS2048_SERVER_CERT',
      clientKey: 'DEFAULT_RSAPSS2048_CLIENT_KEY',
      clientCert: 'DEFAULT_RSAPSS2048_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_RSAPSS2048_ROOT_CA',
      intermediateCa: 'THREE_TIER_RSAPSS2048_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_RSAPSS2048_SERVER_KEY',
      serverChain: 'THREE_TIER_RSAPSS2048_SERVER_CHAIN',
      clientKey: 'THREE_TIER_RSAPSS2048_CLIENT_KEY',
      clientChain: 'THREE_TIER_RSAPSS2048_CLIENT_CHAIN',
    },
  },
  {
    id: 'rsa3072',
    slug: 'rsa-3072',
    label: 'RSA-3072',
    rootCn: 'PQC Demo RSA-3072 Root',
    keygenArgs: ['-algorithm', 'RSA', '-pkeyopt', 'rsa_keygen_bits:3072'],
    expectedPubAlg: 'rsaEncryption',
    expectedBits: '3072 bit',
    tlsScheme: 'rsa_pss_rsae_sha256',
    exports: {
      rootCa: 'DEFAULT_RSA3072_ROOT_CA',
      serverKey: 'DEFAULT_RSA3072_SERVER_KEY',
      serverCert: 'DEFAULT_RSA3072_SERVER_CERT',
      clientKey: 'DEFAULT_RSA3072_CLIENT_KEY',
      clientCert: 'DEFAULT_RSA3072_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_RSA3072_ROOT_CA',
      intermediateCa: 'THREE_TIER_RSA3072_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_RSA3072_SERVER_KEY',
      serverChain: 'THREE_TIER_RSA3072_SERVER_CHAIN',
      clientKey: 'THREE_TIER_RSA3072_CLIENT_KEY',
      clientChain: 'THREE_TIER_RSA3072_CLIENT_CHAIN',
    },
  },
  {
    id: 'rsa4096',
    slug: 'rsa-4096',
    label: 'RSA-4096',
    rootCn: 'PQC Demo RSA-4096 Root',
    keygenArgs: ['-algorithm', 'RSA', '-pkeyopt', 'rsa_keygen_bits:4096'],
    expectedPubAlg: 'rsaEncryption',
    expectedBits: '4096 bit',
    tlsScheme: 'rsa_pss_rsae_sha256',
    exports: {
      rootCa: 'DEFAULT_RSA4096_ROOT_CA',
      serverKey: 'DEFAULT_RSA4096_SERVER_KEY',
      serverCert: 'DEFAULT_RSA4096_SERVER_CERT',
      clientKey: 'DEFAULT_RSA4096_CLIENT_KEY',
      clientCert: 'DEFAULT_RSA4096_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_RSA4096_ROOT_CA',
      intermediateCa: 'THREE_TIER_RSA4096_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_RSA4096_SERVER_KEY',
      serverChain: 'THREE_TIER_RSA4096_SERVER_CHAIN',
      clientKey: 'THREE_TIER_RSA4096_CLIENT_KEY',
      clientChain: 'THREE_TIER_RSA4096_CLIENT_CHAIN',
    },
  },
  {
    id: 'ecdsa-p256',
    slug: 'ecdsa-p256',
    label: 'ECDSA P-256',
    rootCn: 'PQC Demo ECDSA P-256 Root',
    keygenArgs: ['-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-256'],
    expectedPubAlg: 'id-ecPublicKey',
    expectedBits: '256 bit',
    tlsScheme: 'ecdsa_secp256r1_sha256',
    exports: {
      rootCa: 'DEFAULT_ECDSA_P256_ROOT_CA',
      serverKey: 'DEFAULT_ECDSA_P256_SERVER_KEY',
      serverCert: 'DEFAULT_ECDSA_P256_SERVER_CERT',
      clientKey: 'DEFAULT_ECDSA_P256_CLIENT_KEY',
      clientCert: 'DEFAULT_ECDSA_P256_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_ECDSA_P256_ROOT_CA',
      intermediateCa: 'THREE_TIER_ECDSA_P256_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_ECDSA_P256_SERVER_KEY',
      serverChain: 'THREE_TIER_ECDSA_P256_SERVER_CHAIN',
      clientKey: 'THREE_TIER_ECDSA_P256_CLIENT_KEY',
      clientChain: 'THREE_TIER_ECDSA_P256_CLIENT_CHAIN',
    },
  },
  {
    id: 'ecdsa-p384',
    slug: 'ecdsa-p384',
    label: 'ECDSA P-384',
    rootCn: 'PQC Demo ECDSA P-384 Root',
    keygenArgs: ['-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-384'],
    expectedPubAlg: 'id-ecPublicKey',
    expectedBits: '384 bit',
    tlsScheme: 'ecdsa_secp384r1_sha384',
    exports: {
      rootCa: 'DEFAULT_ECDSA_P384_ROOT_CA',
      serverKey: 'DEFAULT_ECDSA_P384_SERVER_KEY',
      serverCert: 'DEFAULT_ECDSA_P384_SERVER_CERT',
      clientKey: 'DEFAULT_ECDSA_P384_CLIENT_KEY',
      clientCert: 'DEFAULT_ECDSA_P384_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_ECDSA_P384_ROOT_CA',
      intermediateCa: 'THREE_TIER_ECDSA_P384_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_ECDSA_P384_SERVER_KEY',
      serverChain: 'THREE_TIER_ECDSA_P384_SERVER_CHAIN',
      clientKey: 'THREE_TIER_ECDSA_P384_CLIENT_KEY',
      clientChain: 'THREE_TIER_ECDSA_P384_CLIENT_CHAIN',
    },
  },
  {
    id: 'ecdsa-p521',
    slug: 'ecdsa-p521',
    label: 'ECDSA P-521',
    rootCn: 'PQC Demo ECDSA P-521 Root',
    keygenArgs: ['-algorithm', 'EC', '-pkeyopt', 'ec_paramgen_curve:P-521'],
    expectedPubAlg: 'id-ecPublicKey',
    expectedBits: '521 bit',
    tlsScheme: 'ecdsa_secp521r1_sha512',
    exports: {
      rootCa: 'DEFAULT_ECDSA_P521_ROOT_CA',
      serverKey: 'DEFAULT_ECDSA_P521_SERVER_KEY',
      serverCert: 'DEFAULT_ECDSA_P521_SERVER_CERT',
      clientKey: 'DEFAULT_ECDSA_P521_CLIENT_KEY',
      clientCert: 'DEFAULT_ECDSA_P521_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_ECDSA_P521_ROOT_CA',
      intermediateCa: 'THREE_TIER_ECDSA_P521_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_ECDSA_P521_SERVER_KEY',
      serverChain: 'THREE_TIER_ECDSA_P521_SERVER_CHAIN',
      clientKey: 'THREE_TIER_ECDSA_P521_CLIENT_KEY',
      clientChain: 'THREE_TIER_ECDSA_P521_CLIENT_CHAIN',
    },
  },
  {
    id: 'ed25519',
    slug: 'ed25519',
    label: 'Ed25519',
    rootCn: 'PQC Demo Ed25519 Root',
    keygenArgs: ['-algorithm', 'ED25519'],
    expectedPubAlg: 'ED25519',
    tlsScheme: 'ed25519',
    exports: {
      rootCa: 'DEFAULT_ED25519_ROOT_CA',
      serverKey: 'DEFAULT_ED25519_SERVER_KEY',
      serverCert: 'DEFAULT_ED25519_SERVER_CERT',
      clientKey: 'DEFAULT_ED25519_CLIENT_KEY',
      clientCert: 'DEFAULT_ED25519_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_ED25519_ROOT_CA',
      intermediateCa: 'THREE_TIER_ED25519_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_ED25519_SERVER_KEY',
      serverChain: 'THREE_TIER_ED25519_SERVER_CHAIN',
      clientKey: 'THREE_TIER_ED25519_CLIENT_KEY',
      clientChain: 'THREE_TIER_ED25519_CLIENT_CHAIN',
    },
  },
  {
    id: 'mldsa44',
    slug: 'mldsa-44',
    label: 'ML-DSA-44',
    rootCn: 'PQC Demo ML-DSA-44 Root',
    keygenArgs: ['-algorithm', 'ML-DSA-44'],
    expectedPubAlg: 'ML-DSA-44',
    tlsScheme: 'mldsa44',
    exports: {
      rootCa: 'DEFAULT_MLDSA_ROOT_CA',
      serverKey: 'DEFAULT_MLDSA_SERVER_KEY',
      serverCert: 'DEFAULT_MLDSA_SERVER_CERT',
      clientKey: 'DEFAULT_MLDSA_CLIENT_KEY',
      clientCert: 'DEFAULT_MLDSA_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_MLDSA_ROOT_CA',
      intermediateCa: 'THREE_TIER_MLDSA_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_MLDSA_SERVER_KEY',
      serverChain: 'THREE_TIER_MLDSA_SERVER_CHAIN',
      clientKey: 'THREE_TIER_MLDSA_CLIENT_KEY',
      clientChain: 'THREE_TIER_MLDSA_CLIENT_CHAIN',
    },
  },
  {
    id: 'mldsa65',
    slug: 'mldsa-65',
    label: 'ML-DSA-65',
    rootCn: 'PQC Demo ML-DSA-65 Root',
    keygenArgs: ['-algorithm', 'ML-DSA-65'],
    expectedPubAlg: 'ML-DSA-65',
    tlsScheme: 'mldsa65',
    exports: {
      rootCa: 'DEFAULT_MLDSA65_ROOT_CA',
      serverKey: 'DEFAULT_MLDSA65_SERVER_KEY',
      serverCert: 'DEFAULT_MLDSA65_SERVER_CERT',
      clientKey: 'DEFAULT_MLDSA65_CLIENT_KEY',
      clientCert: 'DEFAULT_MLDSA65_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_MLDSA65_ROOT_CA',
      intermediateCa: 'THREE_TIER_MLDSA65_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_MLDSA65_SERVER_KEY',
      serverChain: 'THREE_TIER_MLDSA65_SERVER_CHAIN',
      clientKey: 'THREE_TIER_MLDSA65_CLIENT_KEY',
      clientChain: 'THREE_TIER_MLDSA65_CLIENT_CHAIN',
    },
  },
  {
    id: 'mldsa87',
    slug: 'mldsa-87',
    label: 'ML-DSA-87',
    rootCn: 'PQC Demo ML-DSA-87 Root',
    keygenArgs: ['-algorithm', 'ML-DSA-87'],
    expectedPubAlg: 'ML-DSA-87',
    tlsScheme: 'mldsa87',
    exports: {
      rootCa: 'DEFAULT_MLDSA87_ROOT_CA',
      serverKey: 'DEFAULT_MLDSA87_SERVER_KEY',
      serverCert: 'DEFAULT_MLDSA87_SERVER_CERT',
      clientKey: 'DEFAULT_MLDSA87_CLIENT_KEY',
      clientCert: 'DEFAULT_MLDSA87_CLIENT_CERT',
    },
    threeTierExports: {
      rootCa: 'THREE_TIER_MLDSA87_ROOT_CA',
      intermediateCa: 'THREE_TIER_MLDSA87_INTERMEDIATE_CA',
      serverKey: 'THREE_TIER_MLDSA87_SERVER_KEY',
      serverChain: 'THREE_TIER_MLDSA87_SERVER_CHAIN',
      clientKey: 'THREE_TIER_MLDSA87_CLIENT_KEY',
      clientChain: 'THREE_TIER_MLDSA87_CLIENT_CHAIN',
    },
  },
]

const VALIDITY_DAYS = 3650
const MIN_REMAINING_DAYS = 365
const REPO_ROOT = path.resolve(process.cwd())
const TARGET_TS = path.join(
  REPO_ROOT,
  'src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates.ts'
)
const TARGET_3TIER_TS = path.join(
  REPO_ROOT,
  'src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates3Tier.ts'
)
const CERTS_DIR = path.join(REPO_ROOT, 'certs')

export interface GeneratedChain {
  spec: CertChainSpec
  rootCaPem: string
  serverKeyPem: string
  serverCertPem: string
  clientKeyPem: string
  clientCertPem: string
}

export interface Generated3TierChain {
  spec: CertChainSpec
  rootCaPem: string
  intermediateCaPem: string
  serverKeyPem: string
  serverLeafPem: string
  serverChainPem: string
  clientKeyPem: string
  clientLeafPem: string
  clientChainPem: string
}

function openssl(args: string[], input?: string): string {
  return execFileSync('openssl', args, {
    encoding: 'utf-8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  })
}

const SERVER_LEAF_EXT = [
  'basicConstraints=critical,CA:FALSE',
  'keyUsage=critical,digitalSignature',
  'extendedKeyUsage=serverAuth',
  'subjectAltName=DNS:localhost,IP:127.0.0.1',
  'subjectKeyIdentifier=hash',
  'authorityKeyIdentifier=keyid,issuer',
  '',
].join('\n')

const CLIENT_LEAF_EXT = [
  'basicConstraints=critical,CA:FALSE',
  'keyUsage=critical,digitalSignature',
  'extendedKeyUsage=clientAuth',
  'subjectAltName=DNS:client.localhost,URI:spiffe://pqc-demo.example/client',
  'subjectKeyIdentifier=hash',
  'authorityKeyIdentifier=keyid,issuer',
  '',
].join('\n')

const INTERMEDIATE_CA_EXT = [
  'basicConstraints=critical,CA:TRUE,pathlen:0',
  'keyUsage=critical,keyCertSign,cRLSign',
  'subjectKeyIdentifier=hash',
  'authorityKeyIdentifier=keyid,issuer',
  '',
].join('\n')

function generateOneChain(spec: CertChainSpec, workDir: string): GeneratedChain {
  const dir = fs.mkdtempSync(path.join(workDir, `2tier-${spec.slug}-`))
  const rootKey = path.join(dir, 'root.key')
  const rootCrt = path.join(dir, 'root.crt')
  const serverKey = path.join(dir, 'server.key')
  const serverCsr = path.join(dir, 'server.csr')
  const serverCrt = path.join(dir, 'server.crt')
  const serverExt = path.join(dir, 'server.ext')
  const clientKey = path.join(dir, 'client.key')
  const clientCsr = path.join(dir, 'client.csr')
  const clientCrt = path.join(dir, 'client.crt')
  const clientExt = path.join(dir, 'client.ext')

  openssl(['genpkey', ...spec.keygenArgs, '-out', rootKey])
  openssl([
    'req',
    '-new',
    '-x509',
    '-key',
    rootKey,
    '-days',
    String(VALIDITY_DAYS),
    '-subj',
    `/C=US/O=PQC Demo/CN=${spec.rootCn}`,
    '-addext',
    'basicConstraints=critical,CA:TRUE,pathlen:0',
    '-addext',
    'keyUsage=critical,keyCertSign,cRLSign',
    '-addext',
    'subjectKeyIdentifier=hash',
    '-addext',
    'authorityKeyIdentifier=keyid:always',
    '-out',
    rootCrt,
  ])

  fs.writeFileSync(serverExt, SERVER_LEAF_EXT)
  openssl(['genpkey', ...spec.keygenArgs, '-out', serverKey])
  openssl([
    'req',
    '-new',
    '-key',
    serverKey,
    '-subj',
    '/C=US/O=PQC Demo Server/CN=localhost',
    '-out',
    serverCsr,
  ])
  openssl([
    'x509',
    '-req',
    '-in',
    serverCsr,
    '-CA',
    rootCrt,
    '-CAkey',
    rootKey,
    '-CAcreateserial',
    '-days',
    String(VALIDITY_DAYS),
    '-extfile',
    serverExt,
    '-out',
    serverCrt,
  ])

  fs.writeFileSync(clientExt, CLIENT_LEAF_EXT)
  openssl(['genpkey', ...spec.keygenArgs, '-out', clientKey])
  openssl([
    'req',
    '-new',
    '-key',
    clientKey,
    '-subj',
    '/C=US/O=PQC Demo Client/CN=client',
    '-out',
    clientCsr,
  ])
  openssl([
    'x509',
    '-req',
    '-in',
    clientCsr,
    '-CA',
    rootCrt,
    '-CAkey',
    rootKey,
    '-CAcreateserial',
    '-days',
    String(VALIDITY_DAYS),
    '-extfile',
    clientExt,
    '-out',
    clientCrt,
  ])

  return {
    spec,
    rootCaPem: fs.readFileSync(rootCrt, 'utf-8').trim(),
    serverKeyPem: fs.readFileSync(serverKey, 'utf-8').trim(),
    serverCertPem: fs.readFileSync(serverCrt, 'utf-8').trim(),
    clientKeyPem: fs.readFileSync(clientKey, 'utf-8').trim(),
    clientCertPem: fs.readFileSync(clientCrt, 'utf-8').trim(),
  }
}

function generateOne3TierChain(spec: CertChainSpec, workDir: string): Generated3TierChain {
  const dir = fs.mkdtempSync(path.join(workDir, `3tier-${spec.slug}-`))
  const rootKey = path.join(dir, 'root.key')
  const rootCrt = path.join(dir, 'root.crt')
  const interKey = path.join(dir, 'intermediate.key')
  const interCsr = path.join(dir, 'intermediate.csr')
  const interCrt = path.join(dir, 'intermediate.crt')
  const interExt = path.join(dir, 'intermediate.ext')
  const serverKey = path.join(dir, 'server.key')
  const serverCsr = path.join(dir, 'server.csr')
  const serverCrt = path.join(dir, 'server.crt')
  const serverExt = path.join(dir, 'server.ext')
  const clientKey = path.join(dir, 'client.key')
  const clientCsr = path.join(dir, 'client.csr')
  const clientCrt = path.join(dir, 'client.crt')
  const clientExt = path.join(dir, 'client.ext')

  const interCn = `${spec.rootCn.replace(/ Root$/, '')} Intermediate CA`

  // 1. Root CA (pathlen:1)
  openssl(['genpkey', ...spec.keygenArgs, '-out', rootKey])
  openssl([
    'req',
    '-new',
    '-x509',
    '-key',
    rootKey,
    '-days',
    String(VALIDITY_DAYS),
    '-subj',
    `/C=US/O=PQC Demo/CN=${spec.rootCn}`,
    '-addext',
    'basicConstraints=critical,CA:TRUE,pathlen:1',
    '-addext',
    'keyUsage=critical,keyCertSign,cRLSign',
    '-addext',
    'subjectKeyIdentifier=hash',
    '-addext',
    'authorityKeyIdentifier=keyid:always',
    '-out',
    rootCrt,
  ])

  // 2. Intermediate CA (pathlen:0), signed by Root CA
  fs.writeFileSync(interExt, INTERMEDIATE_CA_EXT)
  openssl(['genpkey', ...spec.keygenArgs, '-out', interKey])
  openssl([
    'req',
    '-new',
    '-key',
    interKey,
    '-subj',
    `/C=US/O=PQC Demo/CN=${interCn}`,
    '-out',
    interCsr,
  ])
  openssl([
    'x509',
    '-req',
    '-in',
    interCsr,
    '-CA',
    rootCrt,
    '-CAkey',
    rootKey,
    '-CAcreateserial',
    '-days',
    String(VALIDITY_DAYS),
    '-extfile',
    interExt,
    '-out',
    interCrt,
  ])

  // 3. Server Leaf, signed by Intermediate CA
  fs.writeFileSync(serverExt, SERVER_LEAF_EXT)
  openssl(['genpkey', ...spec.keygenArgs, '-out', serverKey])
  openssl([
    'req',
    '-new',
    '-key',
    serverKey,
    '-subj',
    '/C=US/O=PQC Demo Server/CN=localhost',
    '-out',
    serverCsr,
  ])
  openssl([
    'x509',
    '-req',
    '-in',
    serverCsr,
    '-CA',
    interCrt,
    '-CAkey',
    interKey,
    '-CAcreateserial',
    '-days',
    String(VALIDITY_DAYS),
    '-extfile',
    serverExt,
    '-out',
    serverCrt,
  ])

  // 4. Client Leaf, signed by Intermediate CA
  fs.writeFileSync(clientExt, CLIENT_LEAF_EXT)
  openssl(['genpkey', ...spec.keygenArgs, '-out', clientKey])
  openssl([
    'req',
    '-new',
    '-key',
    clientKey,
    '-subj',
    '/C=US/O=PQC Demo Client/CN=client',
    '-out',
    clientCsr,
  ])
  openssl([
    'x509',
    '-req',
    '-in',
    clientCsr,
    '-CA',
    interCrt,
    '-CAkey',
    interKey,
    '-CAcreateserial',
    '-days',
    String(VALIDITY_DAYS),
    '-extfile',
    clientExt,
    '-out',
    clientCrt,
  ])

  const rootCaPem = fs.readFileSync(rootCrt, 'utf-8').trim()
  const intermediateCaPem = fs.readFileSync(interCrt, 'utf-8').trim()
  const serverKeyPem = fs.readFileSync(serverKey, 'utf-8').trim()
  const serverLeafPem = fs.readFileSync(serverCrt, 'utf-8').trim()
  const clientKeyPem = fs.readFileSync(clientKey, 'utf-8').trim()
  const clientLeafPem = fs.readFileSync(clientCrt, 'utf-8').trim()

  return {
    spec,
    rootCaPem,
    intermediateCaPem,
    serverKeyPem,
    serverLeafPem,
    serverChainPem: `${serverLeafPem}\n${intermediateCaPem}`,
    clientKeyPem,
    clientLeafPem,
    clientChainPem: `${clientLeafPem}\n${intermediateCaPem}`,
  }
}

function pemsHaveFormatLintFinding(pems: string[], scratchRoot: string): boolean {
  const sampleFile = path.join(scratchRoot, 'src', 'sampleCertCheck.ts')
  fs.mkdirSync(path.dirname(sampleFile), { recursive: true })
  fs.writeFileSync(sampleFile, pems.map((pem, i) => `export const P${i} = \`${pem}\``).join('\n'))
  return scanSource({ root: scratchRoot }).length > 0
}

function checkCertFieldsAndDates(
  spec: CertChainSpec,
  role: 'root' | 'intermediate' | 'server' | 'client',
  certPath: string
): void {
  const now = Date.now()
  const minExpiry = now + MIN_REMAINING_DAYS * 86_400_000
  const text = openssl(['x509', '-in', certPath, '-noout', '-text', '-dates'])
  if (!text.includes('Version: 3 (0x2)')) {
    throw new Error(`${spec.label} ${role} is not X.509 v3`)
  }
  if (!text.includes(`Public Key Algorithm: ${spec.expectedPubAlg}`)) {
    throw new Error(
      `${spec.label} ${role} wrong Public Key Algorithm (expected ${spec.expectedPubAlg})`
    )
  }
  if (spec.expectedBits && !text.includes(`Public-Key: (${spec.expectedBits})`)) {
    throw new Error(`${spec.label} ${role} wrong key size (expected ${spec.expectedBits})`)
  }
  if (role === 'root' || role === 'intermediate') {
    if (!text.includes('CA:TRUE') || !text.includes('Certificate Sign')) {
      throw new Error(`${spec.label} ${role} missing CA:TRUE or keyCertSign`)
    }
  } else {
    if (!text.includes('CA:FALSE') || !text.includes('Digital Signature')) {
      throw new Error(`${spec.label} ${role} missing CA:FALSE or digitalSignature`)
    }
    const expectedEku =
      role === 'server' ? 'TLS Web Server Authentication' : 'TLS Web Client Authentication'
    if (!text.includes(expectedEku)) {
      throw new Error(`${spec.label} ${role} missing EKU ${expectedEku}`)
    }
    if (role === 'server' && !text.includes('DNS:localhost')) {
      throw new Error(`${spec.label} server missing SAN DNS:localhost`)
    }
  }

  const notBeforeMatch = text.match(/notBefore=(.+)/)
  const notAfterMatch = text.match(/notAfter=(.+)/)
  if (!notBeforeMatch || !notAfterMatch) {
    throw new Error(`${spec.label} ${role} missing validity dates`)
  }
  const notBefore = Date.parse(notBeforeMatch[1].trim())
  const notAfter = Date.parse(notAfterMatch[1].trim())
  if (Number.isNaN(notBefore) || Number.isNaN(notAfter)) {
    throw new Error(`${spec.label} ${role} unparseable validity dates`)
  }
  if (notBefore > now + 60_000) {
    throw new Error(`${spec.label} ${role} notBefore is in the future`)
  }
  if (notAfter < minExpiry) {
    throw new Error(
      `${spec.label} ${role} expires too soon (${notAfterMatch[1].trim()}); require >= ${MIN_REMAINING_DAYS} days`
    )
  }
}

function checkKeyPairMatch(
  spec: CertChainSpec,
  role: string,
  crtPath: string,
  keyPath: string,
  dir: string
): void {
  const msgPath = path.join(dir, `${role}-msg.bin`)
  const sigPath = path.join(dir, `${role}-msg.sig`)
  const pubPath = path.join(dir, `${role}-leaf.pub`)
  fs.writeFileSync(msgPath, 'pqctoday-tls13-cert-key-match-probe\n')
  const pubPem = openssl(['x509', '-in', crtPath, '-noout', '-pubkey'])
  fs.writeFileSync(pubPath, pubPem)
  const digestArgs = spec.pkeyutlDigest ? ['-digest', spec.pkeyutlDigest] : []
  openssl([
    'pkeyutl',
    '-sign',
    '-inkey',
    keyPath,
    '-rawin',
    ...digestArgs,
    '-in',
    msgPath,
    '-out',
    sigPath,
  ])
  const verified = openssl([
    'pkeyutl',
    '-verify',
    '-pubin',
    '-inkey',
    pubPath,
    '-rawin',
    ...digestArgs,
    '-in',
    msgPath,
    '-sigfile',
    sigPath,
  ])
  if (!verified.includes('Signature Verified Successfully')) {
    throw new Error(`${spec.label} ${role} keypair sign/verify failed: ${verified}`)
  }
}

export function validateChainFormat(chain: GeneratedChain, workDir: string): void {
  const dir = fs.mkdtempSync(path.join(workDir, `verify-2tier-${chain.spec.slug}-`))
  const rootPath = path.join(dir, 'root.crt')
  const serverCrtPath = path.join(dir, 'server.crt')
  const serverKeyPath = path.join(dir, 'server.key')
  const clientCrtPath = path.join(dir, 'client.crt')
  const clientKeyPath = path.join(dir, 'client.key')

  fs.writeFileSync(rootPath, chain.rootCaPem + '\n')
  fs.writeFileSync(serverCrtPath, chain.serverCertPem + '\n')
  fs.writeFileSync(serverKeyPath, chain.serverKeyPem + '\n')
  fs.writeFileSync(clientCrtPath, chain.clientCertPem + '\n')
  fs.writeFileSync(clientKeyPath, chain.clientKeyPem + '\n')

  const serverVerify = openssl([
    'verify',
    '-x509_strict',
    '-purpose',
    'sslserver',
    '-verify_hostname',
    'localhost',
    '-CAfile',
    rootPath,
    serverCrtPath,
  ])
  if (!serverVerify.includes(': OK')) {
    throw new Error(`${chain.spec.label} 2-tier server verify failed: ${serverVerify}`)
  }

  const clientVerify = openssl([
    'verify',
    '-x509_strict',
    '-purpose',
    'sslclient',
    '-CAfile',
    rootPath,
    clientCrtPath,
  ])
  if (!clientVerify.includes(': OK')) {
    throw new Error(`${chain.spec.label} 2-tier client verify failed: ${clientVerify}`)
  }

  checkCertFieldsAndDates(chain.spec, 'root', rootPath)
  checkCertFieldsAndDates(chain.spec, 'server', serverCrtPath)
  checkCertFieldsAndDates(chain.spec, 'client', clientCrtPath)
  checkKeyPairMatch(chain.spec, 'server', serverCrtPath, serverKeyPath, dir)
  checkKeyPairMatch(chain.spec, 'client', clientCrtPath, clientKeyPath, dir)
}

export function validate3TierChainFormat(chain: Generated3TierChain, workDir: string): void {
  const dir = fs.mkdtempSync(path.join(workDir, `verify-3tier-${chain.spec.slug}-`))
  const rootPath = path.join(dir, 'root.crt')
  const interPath = path.join(dir, 'intermediate.crt')
  const serverLeafPath = path.join(dir, 'server-leaf.crt')
  const serverKeyPath = path.join(dir, 'server.key')
  const clientLeafPath = path.join(dir, 'client-leaf.crt')
  const clientKeyPath = path.join(dir, 'client.key')

  fs.writeFileSync(rootPath, chain.rootCaPem + '\n')
  fs.writeFileSync(interPath, chain.intermediateCaPem + '\n')
  fs.writeFileSync(serverLeafPath, chain.serverLeafPem + '\n')
  fs.writeFileSync(serverKeyPath, chain.serverKeyPem + '\n')
  fs.writeFileSync(clientLeafPath, chain.clientLeafPem + '\n')
  fs.writeFileSync(clientKeyPath, chain.clientKeyPem + '\n')

  // Full 3-tier verification with untrusted Intermediate CA + trusted Root CA
  const serverVerify = openssl([
    'verify',
    '-x509_strict',
    '-purpose',
    'sslserver',
    '-verify_hostname',
    'localhost',
    '-CAfile',
    rootPath,
    '-untrusted',
    interPath,
    serverLeafPath,
  ])
  if (!serverVerify.includes(': OK')) {
    throw new Error(`${chain.spec.label} 3-tier server verify failed: ${serverVerify}`)
  }

  const clientVerify = openssl([
    'verify',
    '-x509_strict',
    '-purpose',
    'sslclient',
    '-CAfile',
    rootPath,
    '-untrusted',
    interPath,
    clientLeafPath,
  ])
  if (!clientVerify.includes(': OK')) {
    throw new Error(`${chain.spec.label} 3-tier client verify failed: ${clientVerify}`)
  }

  // Negative check: leaf WITHOUT intermediate MUST fail against root-only trust store
  let failedWithoutInter = false
  try {
    openssl(['verify', '-x509_strict', '-CAfile', rootPath, serverLeafPath])
  } catch {
    failedWithoutInter = true
  }
  if (!failedWithoutInter) {
    throw new Error(
      `${chain.spec.label} 3-tier server leaf unexpectedly verified against Root CA without Intermediate CA`
    )
  }

  checkCertFieldsAndDates(chain.spec, 'root', rootPath)
  checkCertFieldsAndDates(chain.spec, 'intermediate', interPath)
  checkCertFieldsAndDates(chain.spec, 'server', serverLeafPath)
  checkCertFieldsAndDates(chain.spec, 'client', clientLeafPath)
  checkKeyPairMatch(chain.spec, 'server', serverLeafPath, serverKeyPath, dir)
  checkKeyPairMatch(chain.spec, 'client', clientLeafPath, clientKeyPath, dir)
}

function render2TierTypeScript(chains: readonly GeneratedChain[], opensslVer: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const lines: string[] = [
    '// SPDX-License-Identifier: AGPL-3.0-only',
    `// Default TLS 1.3 Sample Certificates (2-Tier: Root CA -> Leaf) — Generated ${today} with ${opensslVer}`,
    `// X.509 v3 chains (${VALIDITY_DAYS}-day validity, KU/EKU, SKI/AKI, SAN) for educational TLS 1.3 & mTLS simulation.`,
    '// Reproduce or verify with: npx tsx scripts/ci/generate-tls-default-certificates.ts [--check]',
    '',
  ]

  for (const chain of chains) {
    const { spec } = chain
    lines.push(`// ── ${spec.label} (${spec.tlsScheme}) ──`)
    lines.push('')
    lines.push(`export const ${spec.exports.rootCa} = \`${chain.rootCaPem}\``)
    lines.push('')
    lines.push(`export const ${spec.exports.serverKey} = \`${chain.serverKeyPem}\``)
    lines.push('')
    lines.push(`export const ${spec.exports.serverCert} = \`${chain.serverCertPem}\``)
    lines.push('')
    lines.push(`export const ${spec.exports.clientKey} = \`${chain.clientKeyPem}\``)
    lines.push('')
    lines.push(`export const ${spec.exports.clientCert} = \`${chain.clientCertPem}\``)
    lines.push('')
  }

  return lines.join('\n')
}

function render3TierTypeScript(chains: readonly Generated3TierChain[], opensslVer: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const lines: string[] = [
    '// SPDX-License-Identifier: AGPL-3.0-only',
    `// Default TLS 1.3 Sample Certificates (3-Tier: Root CA -> Intermediate CA -> Leaf) — Generated ${today} with ${opensslVer}`,
    `// X.509 v3 3-level chains (${VALIDITY_DAYS}-day validity, Root pathlen:1, Intermediate pathlen:0, Leaf + Intermediate wire bundle).`,
    '// Reproduce or verify with: npx tsx scripts/ci/generate-tls-default-certificates.ts [--check]',
    '',
  ]

  for (const chain of chains) {
    const { spec } = chain
    lines.push(`// ── ${spec.label} 3-Tier (${spec.tlsScheme}) ──`)
    lines.push('')
    lines.push(`export const ${spec.threeTierExports.rootCa} = \`${chain.rootCaPem}\``)
    lines.push('')
    lines.push(
      `export const ${spec.threeTierExports.intermediateCa} = \`${chain.intermediateCaPem}\``
    )
    lines.push('')
    lines.push(`export const ${spec.threeTierExports.serverKey} = \`${chain.serverKeyPem}\``)
    lines.push('')
    lines.push(`export const ${spec.threeTierExports.serverChain} = \`${chain.serverChainPem}\``)
    lines.push('')
    lines.push(`export const ${spec.threeTierExports.clientKey} = \`${chain.clientKeyPem}\``)
    lines.push('')
    lines.push(`export const ${spec.threeTierExports.clientChain} = \`${chain.clientChainPem}\``)
    lines.push('')
  }

  return lines.join('\n')
}

function parseExportsMap(filePath: string): Map<string, string> {
  const src = fs.readFileSync(filePath, 'utf-8')
  const found = new Map<string, string>()
  for (const m of src.matchAll(/export const (\w+)\s*=\s*`(-----BEGIN [^`]+-----)\s*`/g)) {
    found.set(m[1], m[2].trim())
  }
  return found
}

function splitPemCerts(bundle: string): string[] {
  return (
    bundle
      .match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g)
      ?.map((s) => s.trim()) ?? []
  )
}

function loadExisting2TierChains(): GeneratedChain[] {
  const found = parseExportsMap(TARGET_TS)
  const readConst = (name: string): string => {
    const val = found.get(name)
    if (!val) throw new Error(`Missing export ${name} in ${TARGET_TS}`)
    return val
  }
  return CERT_CHAIN_SPECS.map((spec) => ({
    spec,
    rootCaPem: readConst(spec.exports.rootCa),
    serverKeyPem: readConst(spec.exports.serverKey),
    serverCertPem: readConst(spec.exports.serverCert),
    clientKeyPem: readConst(spec.exports.clientKey),
    clientCertPem: readConst(spec.exports.clientCert),
  }))
}

function loadExisting3TierChains(): Generated3TierChain[] {
  const found = parseExportsMap(TARGET_3TIER_TS)
  const readConst = (name: string): string => {
    const val = found.get(name)
    if (!val) throw new Error(`Missing export ${name} in ${TARGET_3TIER_TS}`)
    return val
  }
  return CERT_CHAIN_SPECS.map((spec) => {
    const serverChainPem = readConst(spec.threeTierExports.serverChain)
    const clientChainPem = readConst(spec.threeTierExports.clientChain)
    const serverCerts = splitPemCerts(serverChainPem)
    const clientCerts = splitPemCerts(clientChainPem)
    const intermediateCaPem = readConst(spec.threeTierExports.intermediateCa)
    if (serverCerts.length !== 2 || clientCerts.length !== 2) {
      throw new Error(
        `${spec.label} 3-tier chain export must contain exactly 2 PEM certificates (Leaf + Intermediate CA)`
      )
    }
    if (serverCerts[1] !== intermediateCaPem || clientCerts[1] !== intermediateCaPem) {
      throw new Error(`${spec.label} 3-tier chain second cert does not match intermediateCa export`)
    }
    return {
      spec,
      rootCaPem: readConst(spec.threeTierExports.rootCa),
      intermediateCaPem,
      serverKeyPem: readConst(spec.threeTierExports.serverKey),
      serverLeafPem: serverCerts[0],
      serverChainPem,
      clientKeyPem: readConst(spec.threeTierExports.clientKey),
      clientLeafPem: clientCerts[0],
      clientChainPem,
    }
  })
}

function emitLocalCertFiles(
  twoTier: readonly GeneratedChain[],
  threeTier: readonly Generated3TierChain[]
): void {
  for (const chain of twoTier) {
    const dir = path.join(CERTS_DIR, '2-tier', chain.spec.slug)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'root.crt'), chain.rootCaPem + '\n')
    fs.writeFileSync(path.join(dir, 'server.key'), chain.serverKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'server.crt'), chain.serverCertPem + '\n')
    fs.writeFileSync(path.join(dir, 'client.key'), chain.clientKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'client.crt'), chain.clientCertPem + '\n')
  }
  for (const chain of threeTier) {
    const dir = path.join(CERTS_DIR, '3-tier', chain.spec.slug)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'root.crt'), chain.rootCaPem + '\n')
    fs.writeFileSync(path.join(dir, 'intermediate.crt'), chain.intermediateCaPem + '\n')
    fs.writeFileSync(path.join(dir, 'server.key'), chain.serverKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'server-chain.crt'), chain.serverChainPem + '\n')
    fs.writeFileSync(path.join(dir, 'client.key'), chain.clientKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'client-chain.crt'), chain.clientChainPem + '\n')
  }
}

function main(): void {
  const args = new Set(process.argv.slice(2))
  const checkOnly = args.has('--check')
  const emitDir = args.has('--emit-certs-dir')
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pqc-tls-certs-'))

  try {
    const opensslVer = openssl(['version']).trim().split('\n')[0]
    if (checkOnly) {
      const twoTier = loadExisting2TierChains()
      const threeTier = loadExisting3TierChains()
      for (const chain of twoTier) validateChainFormat(chain, workDir)
      for (const chain of threeTier) validate3TierChainFormat(chain, workDir)
      console.log(
        `Verified all ${twoTier.length} 2-tier chains (${twoTier.length * 3} certs) and ${threeTier.length} 3-tier chains (${threeTier.length * 4} certs) with ${opensslVer}.`
      )
      return
    }

    const twoTierChains: GeneratedChain[] = []
    const threeTierChains: Generated3TierChain[] = []

    for (const spec of CERT_CHAIN_SPECS) {
      let accepted2: GeneratedChain | null = null
      for (let attempt = 1; attempt <= 20; attempt++) {
        const candidate = generateOneChain(spec, workDir)
        validateChainFormat(candidate, workDir)
        const lintScratch = fs.mkdtempSync(path.join(workDir, 'lint2-'))
        if (
          !pemsHaveFormatLintFinding(
            [
              candidate.rootCaPem,
              candidate.serverKeyPem,
              candidate.serverCertPem,
              candidate.clientKeyPem,
              candidate.clientCertPem,
            ],
            lintScratch
          )
        ) {
          accepted2 = candidate
          break
        }
      }
      if (!accepted2) {
        throw new Error(`Could not generate formatLint-clean 2-tier PEM for ${spec.label}`)
      }
      twoTierChains.push(accepted2)

      let accepted3: Generated3TierChain | null = null
      for (let attempt = 1; attempt <= 25; attempt++) {
        const candidate = generateOne3TierChain(spec, workDir)
        validate3TierChainFormat(candidate, workDir)
        const lintScratch = fs.mkdtempSync(path.join(workDir, 'lint3-'))
        if (
          !pemsHaveFormatLintFinding(
            [
              candidate.rootCaPem,
              candidate.intermediateCaPem,
              candidate.serverKeyPem,
              candidate.serverChainPem,
              candidate.clientKeyPem,
              candidate.clientChainPem,
            ],
            lintScratch
          )
        ) {
          accepted3 = candidate
          break
        }
      }
      if (!accepted3) {
        throw new Error(`Could not generate formatLint-clean 3-tier PEM for ${spec.label}`)
      }
      threeTierChains.push(accepted3)
      console.log(`Generated & verified 2-tier + 3-tier ${spec.label} chains (${spec.tlsScheme})`)
    }

    fs.writeFileSync(TARGET_TS, render2TierTypeScript(twoTierChains, opensslVer))
    fs.writeFileSync(TARGET_3TIER_TS, render3TierTypeScript(threeTierChains, opensslVer))
    if (emitDir) {
      emitLocalCertFiles(twoTierChains, threeTierChains)
      console.log(`Wrote local gitignored PEM files under ${CERTS_DIR}/`)
    }
    console.log(`Updated ${TARGET_TS} and ${TARGET_3TIER_TS}`)
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true })
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(REPO_ROOT, 'scripts/ci/generate-tls-default-certificates.ts')

if (isDirectRun) {
  main()
}

#!/usr/bin/env tsx
// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Reproducible generator and strict X.509 v3 format validator for the bundled
 * TLS 1.3 simulator sample certificates (`defaultCertificates.ts`).
 *
 * Generates 9 self-contained Root CA + Server + Client chains (10-year validity,
 * RFC 5280 X.509 v3 extensions, SANs, KU/EKU, SKI/AKI) with OpenSSL 3.5+/3.6+:
 *   - RSA-2048, RSA-3072, RSA-4096
 *   - ECDSA P-256, ECDSA P-384
 *   - Ed25519
 *   - ML-DSA-44, ML-DSA-65, ML-DSA-87
 *
 * Usage:
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts           # regenerate defaultCertificates.ts
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts --emit-certs-dir
 *   npx tsx scripts/ci/generate-tls-default-certificates.ts --check   # verify existing defaultCertificates.ts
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
  tlsScheme: string
  exports: {
    rootCa: string
    serverKey: string
    serverCert: string
    clientKey: string
    clientCert: string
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
  },
]

const VALIDITY_DAYS = 3650
const MIN_REMAINING_DAYS = 365
const REPO_ROOT = path.resolve(process.cwd())
const TARGET_TS = path.join(
  REPO_ROOT,
  'src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates.ts'
)
const CERTS_DIR = path.join(REPO_ROOT, 'certs')

interface GeneratedChain {
  spec: CertChainSpec
  rootCaPem: string
  serverKeyPem: string
  serverCertPem: string
  clientKeyPem: string
  clientCertPem: string
}

function openssl(args: string[], input?: string): string {
  return execFileSync('openssl', args, {
    encoding: 'utf-8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  })
}

function generateOneChain(spec: CertChainSpec, workDir: string): GeneratedChain {
  const dir = fs.mkdtempSync(path.join(workDir, `${spec.slug}-`))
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

  // 1. Root CA key + self-signed X.509 v3 Root CA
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

  // 2. Server key + CSR + X.509 v3 leaf certificate
  fs.writeFileSync(
    serverExt,
    [
      'basicConstraints=critical,CA:FALSE',
      'keyUsage=critical,digitalSignature',
      'extendedKeyUsage=serverAuth',
      'subjectAltName=DNS:localhost,IP:127.0.0.1',
      'subjectKeyIdentifier=hash',
      'authorityKeyIdentifier=keyid,issuer',
      '',
    ].join('\n')
  )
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

  // 3. Client key + CSR + X.509 v3 leaf certificate
  fs.writeFileSync(
    clientExt,
    [
      'basicConstraints=critical,CA:FALSE',
      'keyUsage=critical,digitalSignature',
      'extendedKeyUsage=clientAuth',
      'subjectAltName=DNS:client.localhost,URI:spiffe://pqc-demo.example/client',
      'subjectKeyIdentifier=hash',
      'authorityKeyIdentifier=keyid,issuer',
      '',
    ].join('\n')
  )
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

function chainHasFormatLintFinding(chain: GeneratedChain, scratchRoot: string): boolean {
  const sampleFile = path.join(scratchRoot, 'src', 'sampleCertCheck.ts')
  fs.mkdirSync(path.dirname(sampleFile), { recursive: true })
  fs.writeFileSync(
    sampleFile,
    [
      `export const A = \`${chain.rootCaPem}\``,
      `export const B = \`${chain.serverKeyPem}\``,
      `export const C = \`${chain.serverCertPem}\``,
      `export const D = \`${chain.clientKeyPem}\``,
      `export const E = \`${chain.clientCertPem}\``,
    ].join('\n')
  )
  return scanSource({ root: scratchRoot }).length > 0
}

export function validateChainFormat(chain: GeneratedChain, workDir: string): void {
  const dir = fs.mkdtempSync(path.join(workDir, `verify-${chain.spec.slug}-`))
  const rootPath = path.join(dir, 'root.crt')
  const serverCrtPath = path.join(dir, 'server.crt')
  const serverKeyPath = path.join(dir, 'server.key')
  const clientCrtPath = path.join(dir, 'client.crt')
  const clientKeyPath = path.join(dir, 'client.key')
  const msgPath = path.join(dir, 'msg.bin')
  const sigPath = path.join(dir, 'msg.sig')
  const pubPath = path.join(dir, 'leaf.pub')

  fs.writeFileSync(rootPath, chain.rootCaPem + '\n')
  fs.writeFileSync(serverCrtPath, chain.serverCertPem + '\n')
  fs.writeFileSync(serverKeyPath, chain.serverKeyPem + '\n')
  fs.writeFileSync(clientCrtPath, chain.clientCertPem + '\n')
  fs.writeFileSync(clientKeyPath, chain.clientKeyPem + '\n')
  fs.writeFileSync(msgPath, 'pqctoday-tls13-cert-key-match-probe\n')

  // 1. Strict RFC 5280 chain, purpose, and hostname checks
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
    throw new Error(`${chain.spec.label} server verify failed: ${serverVerify}`)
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
    throw new Error(`${chain.spec.label} client verify failed: ${clientVerify}`)
  }

  // 2. X.509 v3 structure, extensions, algorithm, and expiry window checks
  const now = Date.now()
  const minExpiry = now + MIN_REMAINING_DAYS * 86_400_000
  for (const [role, certPath] of [
    ['root', rootPath],
    ['server', serverCrtPath],
    ['client', clientCrtPath],
  ] as const) {
    const text = openssl(['x509', '-in', certPath, '-noout', '-text', '-dates'])
    if (!text.includes('Version: 3 (0x2)')) {
      throw new Error(`${chain.spec.label} ${role} is not X.509 v3`)
    }
    if (!text.includes(`Public Key Algorithm: ${chain.spec.expectedPubAlg}`)) {
      throw new Error(
        `${chain.spec.label} ${role} wrong Public Key Algorithm (expected ${chain.spec.expectedPubAlg})`
      )
    }
    if (chain.spec.expectedBits && !text.includes(`Public-Key: (${chain.spec.expectedBits})`)) {
      throw new Error(
        `${chain.spec.label} ${role} wrong key size (expected ${chain.spec.expectedBits})`
      )
    }
    if (role === 'root') {
      if (!text.includes('CA:TRUE') || !text.includes('Certificate Sign')) {
        throw new Error(`${chain.spec.label} root missing CA:TRUE or keyCertSign`)
      }
    } else {
      if (!text.includes('CA:FALSE') || !text.includes('Digital Signature')) {
        throw new Error(`${chain.spec.label} ${role} missing CA:FALSE or digitalSignature`)
      }
      const expectedEku =
        role === 'server' ? 'TLS Web Server Authentication' : 'TLS Web Client Authentication'
      if (!text.includes(expectedEku)) {
        throw new Error(`${chain.spec.label} ${role} missing EKU ${expectedEku}`)
      }
      if (role === 'server' && !text.includes('DNS:localhost')) {
        throw new Error(`${chain.spec.label} server missing SAN DNS:localhost`)
      }
    }

    const notBeforeMatch = text.match(/notBefore=(.+)/)
    const notAfterMatch = text.match(/notAfter=(.+)/)
    if (!notBeforeMatch || !notAfterMatch) {
      throw new Error(`${chain.spec.label} ${role} missing validity dates`)
    }
    const notBefore = Date.parse(notBeforeMatch[1].trim())
    const notAfter = Date.parse(notAfterMatch[1].trim())
    if (Number.isNaN(notBefore) || Number.isNaN(notAfter)) {
      throw new Error(`${chain.spec.label} ${role} unparseable validity dates`)
    }
    if (notBefore > now + 60_000) {
      throw new Error(`${chain.spec.label} ${role} notBefore is in the future`)
    }
    if (notAfter < minExpiry) {
      throw new Error(
        `${chain.spec.label} ${role} expires too soon (${notAfterMatch[1].trim()}); require >= ${MIN_REMAINING_DAYS} days`
      )
    }
  }

  // 3. Cryptographic private-key <-> certificate public-key proof for server & client
  for (const [role, crtPath, keyPath] of [
    ['server', serverCrtPath, serverKeyPath],
    ['client', clientCrtPath, clientKeyPath],
  ] as const) {
    const pubPem = openssl(['x509', '-in', crtPath, '-noout', '-pubkey'])
    fs.writeFileSync(pubPath, pubPem)
    openssl(['pkeyutl', '-sign', '-inkey', keyPath, '-rawin', '-in', msgPath, '-out', sigPath])
    const verified = openssl([
      'pkeyutl',
      '-verify',
      '-pubin',
      '-inkey',
      pubPath,
      '-rawin',
      '-in',
      msgPath,
      '-sigfile',
      sigPath,
    ])
    if (!verified.includes('Signature Verified Successfully')) {
      throw new Error(`${chain.spec.label} ${role} keypair sign/verify failed: ${verified}`)
    }
  }
}

function renderTypeScript(chains: readonly GeneratedChain[], opensslVer: string): string {
  const today = new Date().toISOString().slice(0, 10)
  const lines: string[] = [
    '// SPDX-License-Identifier: AGPL-3.0-only',
    `// Default TLS 1.3 Sample Certificates — Generated ${today} with ${opensslVer}`,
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

function loadExistingChains(): GeneratedChain[] {
  const src = fs.readFileSync(TARGET_TS, 'utf-8')
  const found = new Map<string, string>()
  for (const m of src.matchAll(/export const (\w+)\s*=\s*`(-----BEGIN [^`]+-----)\s*`/g)) {
    found.set(m[1], m[2].trim())
  }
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

function emitLocalCertFiles(chains: readonly GeneratedChain[]): void {
  for (const chain of chains) {
    const dir = path.join(CERTS_DIR, chain.spec.slug)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'root.crt'), chain.rootCaPem + '\n')
    fs.writeFileSync(path.join(dir, 'server.key'), chain.serverKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'server.crt'), chain.serverCertPem + '\n')
    fs.writeFileSync(path.join(dir, 'client.key'), chain.clientKeyPem + '\n')
    fs.writeFileSync(path.join(dir, 'client.crt'), chain.clientCertPem + '\n')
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
      const chains = loadExistingChains()
      for (const chain of chains) {
        validateChainFormat(chain, workDir)
      }
      console.log(
        `Verified all ${chains.length} TLS 1.3 sample certificate chains (${chains.length * 3} certificates, ${chains.length * 2} private keys) with ${opensslVer}.`
      )
      return
    }

    const chains: GeneratedChain[] = []
    for (const spec of CERT_CHAIN_SPECS) {
      let attempt = 0
      let accepted: GeneratedChain | null = null
      while (attempt < 15) {
        attempt++
        const candidate = generateOneChain(spec, workDir)
        validateChainFormat(candidate, workDir)
        const lintScratch = fs.mkdtempSync(path.join(workDir, 'lint-'))
        if (!chainHasFormatLintFinding(candidate, lintScratch)) {
          accepted = candidate
          break
        }
      }
      if (!accepted) {
        throw new Error(`Could not generate formatLint-clean PEM for ${spec.label} in 15 attempts`)
      }
      chains.push(accepted)
      console.log(`Generated & verified ${spec.label} chain (${spec.tlsScheme})`)
    }

    fs.writeFileSync(TARGET_TS, renderTypeScript(chains, opensslVer))
    if (emitDir) {
      emitLocalCertFiles(chains)
      console.log(`Wrote local gitignored PEM files under ${CERTS_DIR}/`)
    }
    console.log(`Updated ${TARGET_TS}`)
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

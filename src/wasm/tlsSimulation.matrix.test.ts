// SPDX-License-Identifier: AGPL-3.0-only
// @vitest-environment node
//
// TLS 1.3 simulation combination matrix — runs the SHIPPED public/wasm/openssl.wasm
// through execute_tls_simulation (the same entry point the workshop UI calls) and
// asserts on the trace: negotiated cipher suite, key-exchange group, signature
// algorithm, mutual TLS, X.509 v3 certificate format, expired-cert rejection,
// keylog secrets (the "Derived Session Secrets" panel), and the per-message handshake log.
import 'reflect-metadata'
import { describe, it, expect, beforeAll } from 'vitest'
import { createRequire } from 'module'
import path from 'path'
import fs from 'fs'
import os from 'os'
import { AsnConvert } from '@peculiar/asn1-schema'
import { Certificate } from '@peculiar/asn1-x509'
import {
  DEFAULT_SERVER_CERT,
  DEFAULT_SERVER_KEY,
  DEFAULT_ROOT_CA,
} from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates'
import { SAMPLE_IDENTITIES } from '@/components/PKILearning/modules/TLSBasics/utils/sampleTrust'
import * as ExpiredDefaultCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates-expired'
import * as ExpiredLegacyRsaCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates_RSA-expired'

interface TraceEvent {
  side: string
  event: string
  details: string
}
interface SimResult {
  trace: TraceEvent[]
  status: string
  error?: string
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let mod: any
let exec: (c: string, s: string, cmd: string) => string

const WASM_DIR = path.join(process.cwd(), 'public', 'wasm')

interface SimOptions {
  clientGroups: string
  serverGroups: string
  ciphers?: string
  sigAlgs?: string
  cert?: { crt: string; key: string; ca: string }
  mtlsClient?: { crt: string; key: string; serverCa: string }
}

function makeConf(
  groups: string,
  opts: { ciphers?: string; sigAlgs?: string; caFile?: string; verifyPeer?: boolean } = {}
): string {
  return [
    'openssl_conf = default_conf',
    '',
    '[ default_conf ]',
    'ssl_conf = ssl_sect',
    '',
    '[ ssl_sect ]',
    'system_default = system_default_sect',
    '',
    '[ system_default_sect ]',
    ...(opts.ciphers ? [`Ciphersuites = ${opts.ciphers}`] : []),
    `Groups = ${groups}`,
    ...(opts.sigAlgs ? [`SignatureAlgorithms = ${opts.sigAlgs}`] : []),
    'MinProtocol = TLSv1.3',
    'MaxProtocol = TLSv1.3',
    ...(opts.verifyPeer ? ['VerifyMode = Peer,Request'] : []),
    ...(opts.caFile ? [`VerifyCAFile = ${opts.caFile}`] : []),
    '',
  ].join('\n')
}

function unlinkIfPresent(p: string) {
  try {
    mod.FS.unlink(p)
  } catch {
    /* file was not written in prior run */
  }
}

function runSim(opts: SimOptions): SimResult {
  const cert = opts.cert ?? {
    crt: DEFAULT_SERVER_CERT,
    key: DEFAULT_SERVER_KEY,
    ca: DEFAULT_ROOT_CA,
  }
  const write = (p: string, c: string) => mod.FS.writeFile(p, c)
  for (const stale of ['/ssl/client.crt', '/ssl/client.key', '/ssl/server-ca.crt']) {
    unlinkIfPresent(stale)
  }
  write(
    '/ssl/client.cnf',
    makeConf(opts.clientGroups, {
      ciphers: opts.ciphers,
      sigAlgs: opts.sigAlgs,
      caFile: '/ssl/client-ca.crt',
    })
  )
  write(
    '/ssl/server.cnf',
    makeConf(opts.serverGroups, {
      ciphers: opts.ciphers,
      sigAlgs: opts.sigAlgs,
      verifyPeer: !!opts.mtlsClient,
      caFile: opts.mtlsClient ? '/ssl/server-ca.crt' : undefined,
    })
  )
  write('/ssl/server.crt', cert.crt.trim() + '\n')
  write('/ssl/server.key', cert.key.trim() + '\n')
  write('/ssl/client-ca.crt', cert.ca.trim() + '\n')
  if (opts.mtlsClient) {
    write('/ssl/client.crt', opts.mtlsClient.crt.trim() + '\n')
    write('/ssl/client.key', opts.mtlsClient.key.trim() + '\n')
    write('/ssl/server-ca.crt', opts.mtlsClient.serverCa.trim() + '\n')
  }
  write('/ssl/commands.txt', 'CLIENT_SEND: ping\nSERVER_SEND: pong\nCLIENT_DISCONNECT\n')
  return JSON.parse(exec('/ssl/client.cnf', '/ssl/server.cnf', '/ssl/commands.txt')) as SimResult
}

const find = (r: SimResult, event: string) => r.trace.filter((e) => e.event === event)
const detail = (r: SimResult, event: string) => find(r, event)[0]?.details ?? ''
const handshakeMsgs = (r: SimResult) => find(r, 'handshake_msg').map((e) => e.details.split(' ')[0])

function parsePemCert(pem: string): Certificate {
  const base64 = pem.replace(/-----(BEGIN|END) CERTIFICATE-----|\s/g, '')
  const der = Buffer.from(base64, 'base64')
  return AsnConvert.parse(der, Certificate)
}

function splitPemChain(chainPem: string): string[] {
  return chainPem.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) ?? []
}

beforeAll(async () => {
  // The repo's package.json declares "type": "module", which makes node treat
  // public/wasm/openssl.js as ESM and the Emscripten UMD export never fires.
  // Copy the glue as .cjs (forcing CommonJS) next to the .wasm in a temp dir.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tls-sim-wasm-'))
  fs.copyFileSync(path.join(WASM_DIR, 'openssl.js'), path.join(tmp, 'openssl.cjs'))
  fs.copyFileSync(path.join(WASM_DIR, 'openssl.wasm'), path.join(tmp, 'openssl.wasm'))
  const require = createRequire(import.meta.url)
  const factory = require(path.join(tmp, 'openssl.cjs'))
  mod = await factory({ print: () => {}, printErr: () => {} })
  try {
    mod.FS.mkdir('/ssl')
  } catch {
    /* already exists on re-init */
  }
  exec = mod.cwrap('execute_tls_simulation', 'string', ['string', 'string', 'string'])
}, 60_000)

// ── Key exchange groups ──────────────────────────────────────────────────────
const GROUPS: { config: string; negotiated: string; kind: string }[] = [
  { config: 'X25519', negotiated: 'x25519', kind: 'classical' },
  { config: 'P-256', negotiated: 'secp256r1', kind: 'classical' },
  { config: 'P-384', negotiated: 'secp384r1', kind: 'classical' },
  { config: 'P-521', negotiated: 'secp521r1', kind: 'classical' },
  { config: 'MLKEM512', negotiated: 'MLKEM512', kind: 'pqc' },
  { config: 'MLKEM768', negotiated: 'MLKEM768', kind: 'pqc' },
  { config: 'MLKEM1024', negotiated: 'MLKEM1024', kind: 'pqc' },
  { config: 'X25519MLKEM768', negotiated: 'X25519MLKEM768', kind: 'hybrid' },
  { config: 'SecP256r1MLKEM768', negotiated: 'SecP256r1MLKEM768', kind: 'hybrid' },
  { config: 'SecP384r1MLKEM1024', negotiated: 'SecP384r1MLKEM1024', kind: 'hybrid' },
]

describe('key exchange group matrix', () => {
  it.each(GROUPS)('$kind $config negotiates $negotiated', ({ config, negotiated }) => {
    const r = runSim({ clientGroups: config, serverGroups: config })
    expect(r.status).toBe('success')
    expect(detail(r, 'key_exchange')).toBe(`Key Exchange: ${negotiated}`)
    expect(find(r, 'error')).toHaveLength(0)
    expect(detail(r, 'round_trips')).toBe('1')
  })
})

// ── Cipher suites ────────────────────────────────────────────────────────────
const CIPHER_SUITES = [
  'TLS_AES_256_GCM_SHA384',
  'TLS_AES_128_GCM_SHA256',
  'TLS_CHACHA20_POLY1305_SHA256',
  'TLS_AES_128_CCM_SHA256',
]

describe('cipher suite matrix', () => {
  it.each(CIPHER_SUITES.map((c) => ({ cipher: c })))('negotiates $cipher', ({ cipher }) => {
    const r = runSim({
      clientGroups: 'X25519MLKEM768',
      serverGroups: 'X25519MLKEM768',
      ciphers: cipher,
    })
    expect(r.status).toBe('success')
    expect(detail(r, 'established')).toBe(`Negotiated: ${cipher}`)
  })

  it('TLS_AES_128_CCM_8_SHA256 fails loudly at the default security level', () => {
    const r = runSim({
      clientGroups: 'X25519',
      serverGroups: 'X25519',
      ciphers: 'TLS_AES_128_CCM_8_SHA256',
    })
    expect(r.status).toBe('failed')
    const errors = find(r, 'error').map((e) => e.details)
    expect(errors.some((d) => d.includes('no ciphers available'))).toBe(true)
  })
})

// ── Renewed certificate & signature matrix (all 11 types & sizes, 3-tier + 2-tier) ─
const DEFAULT_SIG_LIST =
  'mldsa44:mldsa65:mldsa87:ecdsa_secp256r1_sha256:ecdsa_secp384r1_sha384:ecdsa_secp521r1_sha512:ed25519:rsa_pss_rsae_sha256:rsa_pss_pss_sha256'

describe('certificate signature matrix (all 11 types and sizes in 3-tier and 2-tier chains)', () => {
  it('covers all 11 bundled identities including RSA-PSS 2048 and ECDSA P-521', () => {
    expect(SAMPLE_IDENTITIES).toHaveLength(11)
  })

  it.each(SAMPLE_IDENTITIES)(
    '$identityLabel 3-tier chain (Root -> Intermediate -> Leaf) sends 2 wire certs and verifies all 3 levels',
    (preset) => {
      const r = runSim({
        clientGroups: 'X25519MLKEM768',
        serverGroups: 'X25519MLKEM768',
        sigAlgs: DEFAULT_SIG_LIST,
        cert: {
          crt: preset.threeTier.serverChain,
          key: preset.threeTier.serverKey,
          ca: preset.threeTier.rootCa,
        },
      })
      expect(r.status).toBe('success')
      expect(find(r, 'error')).toHaveLength(0)
      expect(detail(r, 'signature_algorithm')).toBe(`Peer Signature Algorithm: ${preset.tlsScheme}`)

      // Server sends Leaf + Intermediate CA (2 certs) in the TLS 1.3 Certificate message
      const sentMsgs = find(r, 'handshake_msg').map((e) => e.details)
      expect(
        sentMsgs.some((d) => d.includes('Certificate sent (2 certs: Leaf + Intermediate CA,'))
      ).toBe(true)
      const chainSent = find(r, 'cert_chain_sent').map((e) => e.details)
      expect(chainSent.some((d) => d.includes('[Level 0 / Leaf]'))).toBe(true)
      expect(chainSent.some((d) => d.includes('[Level 1 / Intermediate CA]'))).toBe(true)

      // Client verifies all 3 levels: depth 2 (Root CA), depth 1 (Intermediate CA), depth 0 (Leaf)
      const verified = find(r, 'cert_chain_verify')
        .filter((e) => e.side === 'client')
        .map((e) => e.details)
      expect(
        verified.some(
          (d) =>
            d.includes('Chain verify [level 1 of 3 | depth 2 - Root CA (Trust Store)]:') &&
            d.endsWith('-> OK')
        )
      ).toBe(true)
      expect(
        verified.some(
          (d) =>
            d.includes('Chain verify [level 2 of 3 | depth 1 - Intermediate CA (Wire)]:') &&
            d.endsWith('-> OK')
        )
      ).toBe(true)
      expect(
        verified.some(
          (d) =>
            d.includes('Chain verify [level 3 of 3 | depth 0 - Leaf (Wire)]:') &&
            d.endsWith('-> OK')
        )
      ).toBe(true)
    }
  )

  it.each(SAMPLE_IDENTITIES)(
    '$identityLabel 3-tier mutual TLS (mTLS) verifies all 3 levels on both client and server',
    (preset) => {
      const r = runSim({
        clientGroups: 'X25519MLKEM768',
        serverGroups: 'X25519MLKEM768',
        sigAlgs: DEFAULT_SIG_LIST,
        cert: {
          crt: preset.threeTier.serverChain,
          key: preset.threeTier.serverKey,
          ca: preset.threeTier.rootCa,
        },
        mtlsClient: {
          crt: preset.threeTier.clientChain,
          key: preset.threeTier.clientKey,
          serverCa: preset.threeTier.rootCa,
        },
      })
      expect(r.status).toBe('success')
      expect(find(r, 'error')).toHaveLength(0)
      for (const side of ['client', 'server']) {
        const verified = find(r, 'cert_chain_verify')
          .filter((e) => e.side === side)
          .map((e) => e.details)
        expect(
          verified.some(
            (d) =>
              d.includes('Chain verify [level 1 of 3 | depth 2 - Root CA (Trust Store)]:') &&
              d.endsWith('-> OK')
          )
        ).toBe(true)
        expect(
          verified.some(
            (d) =>
              d.includes('Chain verify [level 2 of 3 | depth 1 - Intermediate CA (Wire)]:') &&
              d.endsWith('-> OK')
          )
        ).toBe(true)
        expect(
          verified.some(
            (d) =>
              d.includes('Chain verify [level 3 of 3 | depth 0 - Leaf (Wire)]:') &&
              d.endsWith('-> OK')
          )
        ).toBe(true)
      }
    }
  )

  it('rejects a 3-tier leaf certificate when the intermediate CA is omitted from the wire chain', () => {
    const preset = SAMPLE_IDENTITIES[0]
    const [leafOnly] = splitPemChain(preset.threeTier.serverChain)
    expect(leafOnly).toBeTruthy()
    const r = runSim({
      clientGroups: 'X25519MLKEM768',
      serverGroups: 'X25519MLKEM768',
      sigAlgs: DEFAULT_SIG_LIST,
      cert: {
        crt: leafOnly,
        key: preset.threeTier.serverKey,
        ca: preset.threeTier.rootCa,
      },
    })
    expect(r.status).toBe('failed')
    const allDetails = r.trace.map((e) => e.details).join('\n')
    expect(allDetails).toMatch(/unable to get local issuer certificate/i)
  })

  it.each(SAMPLE_IDENTITIES)(
    '$identityLabel 2-tier server cert negotiates $tlsScheme in TLS 1.3',
    (preset) => {
      const r = runSim({
        clientGroups: 'X25519MLKEM768',
        serverGroups: 'X25519MLKEM768',
        sigAlgs: DEFAULT_SIG_LIST,
        cert: { crt: preset.serverCert, key: preset.serverKey, ca: preset.rootCa },
      })
      expect(r.status).toBe('success')
      expect(find(r, 'error')).toHaveLength(0)
      expect(detail(r, 'signature_algorithm')).toBe(`Peer Signature Algorithm: ${preset.tlsScheme}`)
      const received = find(r, 'message_received').map((e) => e.details)
      expect(received.some((d) => d.includes('ping'))).toBe(true)
      expect(received.some((d) => d.includes('pong'))).toBe(true)
    }
  )

  it.each(SAMPLE_IDENTITIES)(
    '$identityLabel 2-tier mutual TLS (mTLS) authenticates both server and client',
    (preset) => {
      const r = runSim({
        clientGroups: 'X25519MLKEM768',
        serverGroups: 'X25519MLKEM768',
        sigAlgs: DEFAULT_SIG_LIST,
        cert: { crt: preset.serverCert, key: preset.serverKey, ca: preset.rootCa },
        mtlsClient: {
          crt: preset.clientCert,
          key: preset.clientKey,
          serverCa: preset.rootCa,
        },
      })
      expect(r.status).toBe('success')
      expect(find(r, 'error')).toHaveLength(0)
      const msgs = handshakeMsgs(r)
      expect(msgs).toContain('CertificateRequest')
      expect(msgs.filter((m) => m === 'Certificate').length).toBeGreaterThanOrEqual(2)
      expect(msgs.filter((m) => m === 'CertificateVerify').length).toBeGreaterThanOrEqual(2)
    }
  )

  it('supports mixed-algorithm 3-tier mTLS (ML-DSA-65 server + ECDSA P-521 client)', () => {
    const mldsa65 = SAMPLE_IDENTITIES.find((p) => p.id === 'mldsa65')!
    const p521 = SAMPLE_IDENTITIES.find((p) => p.id === 'ecdsa-p521')!
    const r = runSim({
      clientGroups: 'SecP384r1MLKEM1024',
      serverGroups: 'SecP384r1MLKEM1024',
      sigAlgs: DEFAULT_SIG_LIST,
      cert: {
        crt: mldsa65.threeTier.serverChain,
        key: mldsa65.threeTier.serverKey,
        ca: mldsa65.threeTier.rootCa,
      },
      mtlsClient: {
        crt: p521.threeTier.clientChain,
        key: p521.threeTier.clientKey,
        serverCa: p521.threeTier.rootCa,
      },
    })
    expect(r.status).toBe('success')
    expect(find(r, 'error')).toHaveLength(0)
  })
})

// ── X.509 v3 format & validity invariants + archived -expired negative checks ─
describe('X.509 v3 format, expiry window, and archived -expired rejection', () => {
  const MIN_NOT_AFTER_MS = Date.UTC(2036, 11, 1) // >= Dec 2036 (10-year window)

  it.each(SAMPLE_IDENTITIES)(
    '$identityLabel root, server, and client certificates are valid X.509 v3 with extensions and 10-year validity',
    (preset) => {
      for (const [role, pem] of [
        ['root', preset.rootCa],
        ['server', preset.serverCert],
        ['client', preset.clientCert],
        ['3tier-root', preset.threeTier.rootCa],
        ['3tier-intermediate', preset.threeTier.intermediateCa],
        ['3tier-server-leaf', splitPemChain(preset.threeTier.serverChain)[0]],
        ['3tier-client-leaf', splitPemChain(preset.threeTier.clientChain)[0]],
      ] as const) {
        const parsed = parsePemCert(pem)
        const tbs = parsed.tbsCertificate
        // X.509 v3 is encoded as integer 2 (v1=0, v2=1, v3=2)
        expect(tbs.version, `${preset.identityLabel} ${role} version`).toBe(2)
        const notBefore = tbs.validity.notBefore.getTime().getTime()
        const notAfter = tbs.validity.notAfter.getTime().getTime()
        expect(notBefore).toBeLessThanOrEqual(Date.now() + 60_000)
        expect(notAfter).toBeGreaterThanOrEqual(MIN_NOT_AFTER_MS)

        const extOids = new Set((tbs.extensions ?? []).map((e) => e.extnID))
        // Basic Constraints (2.5.29.19), Key Usage (2.5.29.15), SKI (2.5.29.14), AKI (2.5.29.35)
        expect(extOids.has('2.5.29.19'), `${preset.identityLabel} ${role} basicConstraints`).toBe(
          true
        )
        expect(extOids.has('2.5.29.15'), `${preset.identityLabel} ${role} keyUsage`).toBe(true)
        expect(extOids.has('2.5.29.14'), `${preset.identityLabel} ${role} SKI`).toBe(true)
        expect(extOids.has('2.5.29.35'), `${preset.identityLabel} ${role} AKI`).toBe(true)
        if (!role.endsWith('root') && !role.endsWith('intermediate')) {
          // Extended Key Usage (2.5.29.37) and Subject Alternative Name (2.5.29.17)
          expect(extOids.has('2.5.29.37'), `${preset.identityLabel} ${role} EKU`).toBe(true)
          expect(extOids.has('2.5.29.17'), `${preset.identityLabel} ${role} SAN`).toBe(true)
        }
      }
    }
  )

  it.each([
    {
      name: 'archived RSA-2048 (defaultCertificates-expired.ts)',
      crt: ExpiredDefaultCerts.DEFAULT_SERVER_CERT,
      key: ExpiredDefaultCerts.DEFAULT_SERVER_KEY,
      ca: ExpiredDefaultCerts.DEFAULT_ROOT_CA,
    },
    {
      name: 'archived ML-DSA-44 (defaultCertificates-expired.ts)',
      crt: ExpiredDefaultCerts.DEFAULT_MLDSA_SERVER_CERT,
      key: ExpiredDefaultCerts.DEFAULT_MLDSA_SERVER_KEY,
      ca: ExpiredDefaultCerts.DEFAULT_MLDSA_ROOT_CA,
    },
  ])('rejects $name with certificate expiry error in OpenSSL WASM', ({ crt, key, ca }) => {
    const r = runSim({
      clientGroups: 'X25519MLKEM768',
      serverGroups: 'X25519MLKEM768',
      sigAlgs: DEFAULT_SIG_LIST,
      cert: { crt, key, ca },
    })
    expect(r.status).toBe('failed')
    const allDetails = r.trace.map((e) => e.details).join('\n')
    expect(allDetails).toMatch(/expired/i)
  })

  it('confirms archived defaultCertificates_RSA-expired.ts is both expired and rejects handshake', () => {
    const parsed = parsePemCert(ExpiredLegacyRsaCerts.DEFAULT_SERVER_CERT)
    expect(parsed.tbsCertificate.validity.notAfter.getTime().getTime()).toBeLessThan(Date.now())
    const r = runSim({
      clientGroups: 'X25519MLKEM768',
      serverGroups: 'X25519MLKEM768',
      sigAlgs: DEFAULT_SIG_LIST,
      cert: {
        crt: ExpiredLegacyRsaCerts.DEFAULT_SERVER_CERT,
        key: ExpiredLegacyRsaCerts.DEFAULT_SERVER_KEY,
        ca: ExpiredLegacyRsaCerts.DEFAULT_ROOT_CA,
      },
    })
    expect(r.status).toBe('failed')
  })
})

// ── Log completeness (what the workshop panels consume) ─────────────────────
describe('trace log completeness', () => {
  it('emits the full handshake message sequence and keylog secrets', () => {
    const r = runSim({ clientGroups: 'MLKEM768', serverGroups: 'MLKEM768' })
    const msgs = handshakeMsgs(r)
    for (const expected of [
      'ClientHello',
      'ServerHello',
      'EncryptedExtensions',
      'Certificate',
      'CertificateVerify',
      'Finished',
      'NewSessionTicket',
    ]) {
      expect(msgs, `missing ${expected} in handshake_msg trace`).toContain(expected)
    }

    const keylogs = find(r, 'keylog')
    for (const side of ['client', 'server']) {
      const labels = keylogs.filter((e) => e.side === side).map((e) => e.details.split(' ')[0])
      expect(labels).toContain('CLIENT_HANDSHAKE_TRAFFIC_SECRET')
      expect(labels).toContain('SERVER_HANDSHAKE_TRAFFIC_SECRET')
      expect(labels).toContain('CLIENT_TRAFFIC_SECRET_0')
      expect(labels).toContain('SERVER_TRAFFIC_SECRET_0')
    }

    const received = find(r, 'message_received').map((e) => e.details)
    expect(received.some((d) => d.includes('ping'))).toBe(true)
    expect(received.some((d) => d.includes('pong'))).toBe(true)

    // Exact BIO wire byte accounting: NewSessionTicket bytes are separated into `tickets`
    // and never inflate `app` (application data for 'ping' + 'pong' is 2 TLS records = 52 B wire).
    const metricsStr = detail(r, 'byte_metrics')
    const match = metricsStr.match(
      /handshake=(\d+)\s+tickets=(\d+)\s+app=(\d+)\s+app_plain=(\d+)\s+total=(\d+)/
    )
    expect(match, `missing or malformed byte_metrics: ${metricsStr}`).not.toBeNull()
    const handshake = Number(match![1])
    const tickets = Number(match![2])
    const app = Number(match![3])
    const appPlain = Number(match![4])
    const total = Number(match![5])
    expect(handshake).toBeGreaterThan(2000)
    expect(tickets).toBeGreaterThan(200)
    expect(appPlain).toBe(8) // 'ping' (4 B) + 'pong' (4 B)
    expect(app).toBeGreaterThan(appPlain)
    expect(app).toBeLessThan(120) // 2 small TLS 1.3 AEAD records, never ~600 B of tickets
    expect(handshake + tickets + app).toBe(total)
  })
})

// ── HelloRetryRequest ────────────────────────────────────────────────────────
describe('HelloRetryRequest', () => {
  it('detects HRR and reports 2-RTT when the server rejects the offered key share', () => {
    const r = runSim({ clientGroups: 'P-256:X25519', serverGroups: 'X25519' })
    expect(r.status).toBe('success')
    expect(find(r, 'hello_retry').length).toBeGreaterThan(0)
    expect(detail(r, 'round_trips')).toBe('2')
    expect(detail(r, 'key_exchange')).toBe('Key Exchange: x25519')
  })

  it('Learn exercise 7: classical key share first, hybrid-only server → HRR to X25519MLKEM768', () => {
    const r = runSim({ clientGroups: 'X25519:X25519MLKEM768', serverGroups: 'X25519MLKEM768' })
    expect(r.status).toBe('success')
    expect(find(r, 'hello_retry').length).toBeGreaterThan(0)
    expect(detail(r, 'round_trips')).toBe('2')
    expect(detail(r, 'key_exchange')).toBe('Key Exchange: X25519MLKEM768')
  })

  it.each([
    { clientGroups: 'MLKEM1024', serverGroups: 'X25519MLKEM768' },
    { clientGroups: 'P-384', serverGroups: 'X25519' },
  ])(
    'no common group ($clientGroups vs $serverGroups) → handshake_failure, no HRR',
    ({ clientGroups, serverGroups }) => {
      const r = runSim({ clientGroups, serverGroups })
      expect(r.status).not.toBe('success')
      expect(find(r, 'hello_retry')).toHaveLength(0)
      expect(find(r, 'alert').some((e) => e.details.includes('handshake failure'))).toBe(true)
      expect(find(r, 'error').some((e) => e.details.includes('no suitable key share'))).toBe(true)
    }
  )
})

// ── Misconfiguration is loud, not silent ─────────────────────────────────────
describe('invalid group names', () => {
  it('logs a visible error and falls back to OpenSSL defaults', () => {
    const r = runSim({ clientGroups: 'ML-KEM-768', serverGroups: 'X25519MLKEM768:X25519' })
    expect(r.status).toBe('success')
    const errors = find(r, 'error').map((e) => e.details)
    expect(errors.some((d) => d.includes("Failed to set Groups 'ML-KEM-768'"))).toBe(true)
    expect(detail(r, 'key_exchange')).toBe('Key Exchange: X25519MLKEM768')
  })
})

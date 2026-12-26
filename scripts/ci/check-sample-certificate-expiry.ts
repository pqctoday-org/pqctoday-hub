#!/usr/bin/env tsx
// SPDX-License-Identifier: AGPL-3.0-only
/**
 * check-sample-certificate-expiry.ts — Repo-wide X.509 sample certificate expiry guard.
 *
 * Scans tracked static sample certificates across `src/`, `pki/`, and `public/lms-sample/`:
 *   - PEM certificates (`-----BEGIN CERTIFICATE----- ... -----END CERTIFICATE-----`)
 *   - DER-hex certificates (`LESSON_CERTS_DER_HEX`, `WP3_DEMO_CERT_DER_HEX`)
 *   - Historical TLS packet captures (`tlsMeasuredSamples.json`), asserting every captured
 *     certificate was valid at `capturedAt` (`notBefore <= capturedAt <= notAfter`)
 *   - Intentional negative-test expired archives (`*-expired.ts`), asserting they are expired
 *
 * Fails if any active (non-archived, non-historical-capture, non-test) sample certificate
 * has fewer than 365 days of remaining validity.
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { AsnConvert } from '@peculiar/asn1-schema'
import { Certificate } from '@peculiar/asn1-x509'

export const MIN_REMAINING_DAYS = 365
const DAY_MS = 86_400_000

const EXPIRED_ARCHIVE_FILES = new Set([
  'src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates-expired.ts',
  'src/components/PKILearning/modules/TLSBasics/utils/defaultCertificates_RSA-expired.ts',
])

const HISTORICAL_TLS_CAPTURE_FILE =
  'src/components/PKILearning/common/protocolHandshakes/tlsMeasuredSamples.json'

const DER_HEX_FILES = [
  'src/wasm/kmip/wp3DemoCertificate.ts',
  'src/components/Playground/hsm/learn/certDiscovery/lessonCerts.ts',
]

const PINNED_INTEROP_VECTOR_FILES = new Set([
  'src/components/PKILearning/modules/HybridCrypto/data/ietfTestVectors.ts',
  'src/components/PKILearning/modules/HybridCrypto/data/externalVectors.ts',
])

export interface CertCheckRecord {
  file: string
  index: number
  kind: 'active' | 'expired-archive' | 'historical-capture' | 'pinned-interop-vector'
  version: number
  notBefore: string
  notAfter: string
  remainingDays: number
}

export interface CertExpiryProblem {
  file: string
  index: number
  message: string
}

function parseDerCert(der: Uint8Array): {
  version: number
  notBeforeMs: number
  notAfterMs: number
} {
  const cert = AsnConvert.parse(der, Certificate)
  const tbs = cert.tbsCertificate
  return {
    version: tbs.version,
    notBeforeMs: tbs.validity.notBefore.getTime().getTime(),
    notAfterMs: tbs.validity.notAfter.getTime().getTime(),
  }
}

function extractDerCertsFromTlsCertMessage(handshakeMsg: Uint8Array): Uint8Array[] {
  // TLS 1.3 Certificate message: type(1)=11, len(3), ctx_len(1), ctx, list_len(3), entries...
  if (handshakeMsg.length < 8 || handshakeMsg[0] !== 11) return []
  let pos = 4
  const ctxLen = handshakeMsg[pos]
  pos += 1 + ctxLen
  if (pos + 3 > handshakeMsg.length) return []
  const listLen = (handshakeMsg[pos] << 16) | (handshakeMsg[pos + 1] << 8) | handshakeMsg[pos + 2]
  pos += 3
  const end = Math.min(handshakeMsg.length, pos + listLen)
  const certs: Uint8Array[] = []
  while (pos + 3 <= end) {
    const certLen = (handshakeMsg[pos] << 16) | (handshakeMsg[pos + 1] << 8) | handshakeMsg[pos + 2]
    pos += 3
    if (pos + certLen > end) break
    certs.push(handshakeMsg.subarray(pos, pos + certLen))
    pos += certLen
    if (pos + 2 > end) break
    const extLen = (handshakeMsg[pos] << 8) | handshakeMsg[pos + 1]
    pos += 2 + extLen
  }
  return certs
}

function listCandidateFiles(repoRoot: string): string[] {
  const out = execFileSync('git', ['-C', repoRoot, 'ls-files', 'src', 'pki', 'public/lms-sample'], {
    encoding: 'utf-8',
  })
  return out
    .split('\n')
    .map((s) => s.trim())
    .filter((f) => {
      if (!f) return false
      // Unit/local test files often mint or embed synthetic expired/short-lived test fixtures
      if (/\.test\.[tj]sx?$/.test(f) || /\.spec\.[tj]sx?$/.test(f)) return false
      return /\.(ts|tsx|json|pem|crt)$/.test(f)
    })
}

export function scanSampleCertificates(
  repoRoot: string = process.cwd(),
  nowMs: number = Date.now(),
  minRemainingDays: number = MIN_REMAINING_DAYS
): { records: CertCheckRecord[]; problems: CertExpiryProblem[] } {
  const records: CertCheckRecord[] = []
  const problems: CertExpiryProblem[] = []
  const files = listCandidateFiles(repoRoot)

  for (const rel of files) {
    const abs = path.join(repoRoot, rel)
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue
    const text = fs.readFileSync(abs, 'utf-8')

    // 1. Historical TLS wire packet capture
    if (rel === HISTORICAL_TLS_CAPTURE_FILE) {
      const parsed = JSON.parse(text) as {
        capturedAt?: string
        profiles?: { name: string; messages?: { name: string; base64: string }[] }[]
      }
      if (!parsed.capturedAt) {
        problems.push({
          file: rel,
          index: 0,
          message: 'Missing required capturedAt ISO timestamp on historical TLS packet capture',
        })
        continue
      }
      const capturedMs = Date.parse(parsed.capturedAt)
      if (Number.isNaN(capturedMs)) {
        problems.push({
          file: rel,
          index: 0,
          message: `Invalid capturedAt timestamp: ${parsed.capturedAt}`,
        })
        continue
      }
      let idx = 0
      for (const profile of parsed.profiles ?? []) {
        const certMsg = profile.messages?.find((m) => m.name === 'Certificate')
        if (!certMsg) continue
        const raw = Buffer.from(certMsg.base64, 'base64')
        const ders = extractDerCertsFromTlsCertMessage(raw)
        for (const der of ders) {
          idx++
          const info = parseDerCert(der)
          const remainingDays = Math.floor((info.notAfterMs - nowMs) / DAY_MS)
          records.push({
            file: rel,
            index: idx,
            kind: 'historical-capture',
            version: info.version,
            notBefore: new Date(info.notBeforeMs).toISOString(),
            notAfter: new Date(info.notAfterMs).toISOString(),
            remainingDays,
          })
          if (capturedMs < info.notBeforeMs || capturedMs > info.notAfterMs) {
            problems.push({
              file: rel,
              index: idx,
              message: `Captured cert #${idx} (${profile.name}) was not valid at capturedAt=${parsed.capturedAt}`,
            })
          }
        }
      }
      continue
    }

    // 2. PEM blocks (both multi-line and JSON \n-escaped PEM strings)
    const normalized = rel.endsWith('.json') ? text.replace(/\\n/g, '\n') : text
    const pemMatches =
      normalized.match(/-----BEGIN CERTIFICATE-----[A-Za-z0-9+/=\s]+?-----END CERTIFICATE-----/g) ??
      []

    const isExpiredArchive = EXPIRED_ARCHIVE_FILES.has(rel)
    let idx = 0
    let archiveHasExpiredCert = false
    for (const block of pemMatches) {
      const b64 = block.replace(/-----(BEGIN|END) CERTIFICATE-----|\s/g, '')
      // Skip tiny synthetic placeholder strings in code comments or parser error demos
      if (b64.length < 100) continue
      idx++
      try {
        const der = Buffer.from(b64, 'base64')
        const info = parseDerCert(der)
        const remainingDays = Math.floor((info.notAfterMs - nowMs) / DAY_MS)
        records.push({
          file: rel,
          index: idx,
          kind: isExpiredArchive ? 'expired-archive' : 'active',
          version: info.version,
          notBefore: new Date(info.notBeforeMs).toISOString(),
          notAfter: new Date(info.notAfterMs).toISOString(),
          remainingDays,
        })
        if (isExpiredArchive) {
          if (info.notAfterMs < nowMs) archiveHasExpiredCert = true
        } else if (remainingDays < minRemainingDays) {
          problems.push({
            file: rel,
            index: idx,
            message: `Active sample certificate #${idx} expires too soon (${remainingDays} days left; minimum ${minRemainingDays}, notAfter=${new Date(info.notAfterMs).toISOString()})`,
          })
        }
      } catch (err) {
        // Legacy corrupted ASN.1 archive is allowed only in *-expired.ts
        if (!isExpiredArchive) {
          problems.push({
            file: rel,
            index: idx,
            message: `Failed to parse X.509 DER in active sample certificate #${idx}: ${err instanceof Error ? err.message : String(err)}`,
          })
        }
      }
    }
    if (isExpiredArchive && idx > 0 && !archiveHasExpiredCert) {
      problems.push({
        file: rel,
        index: 1,
        message: 'Archived -expired file contains no expired certificates',
      })
    }

    // 3. Known DER-hex sample certificate modules
    if (DER_HEX_FILES.includes(rel)) {
      const hexLiterals = [...text.matchAll(/['"]([0-9a-fA-F]{400,})['"]/g)].map((m) => m[1])
      for (const hex of hexLiterals) {
        if (hex.length % 2 !== 0 || !hex.toLowerCase().startsWith('3082')) continue
        idx++
        const der = Buffer.from(hex, 'hex')
        const info = parseDerCert(der)
        const remainingDays = Math.floor((info.notAfterMs - nowMs) / DAY_MS)
        records.push({
          file: rel,
          index: idx,
          kind: 'active',
          version: info.version,
          notBefore: new Date(info.notBeforeMs).toISOString(),
          notAfter: new Date(info.notAfterMs).toISOString(),
          remainingDays,
        })
        if (remainingDays < minRemainingDays) {
          problems.push({
            file: rel,
            index: idx,
            message: `Active DER-hex sample certificate #${idx} expires too soon (${remainingDays} days left; minimum ${minRemainingDays})`,
          })
        }
      }
    }

    // 4. Pinned third-party IETF / Hackathon interoperability DERBase64 vectors
    if (PINNED_INTEROP_VECTOR_FILES.has(rel)) {
      const derBase64Matches = [...text.matchAll(/derBase64:\s*['"]([A-Za-z0-9+/=]{200,})['"]/g)]
      for (const match of derBase64Matches) {
        idx++
        try {
          const der = Buffer.from(match[1], 'base64')
          const info = parseDerCert(der)
          const remainingDays = Math.floor((info.notAfterMs - nowMs) / DAY_MS)
          records.push({
            file: rel,
            index: idx,
            kind: 'pinned-interop-vector',
            version: info.version,
            notBefore: new Date(info.notBeforeMs).toISOString(),
            notAfter: new Date(info.notAfterMs).toISOString(),
            remainingDays,
          })
          if (info.notAfterMs <= info.notBeforeMs) {
            problems.push({
              file: rel,
              index: idx,
              message: `Pinned interop vector #${idx} has invalid validity window (notAfter <= notBefore)`,
            })
          }
        } catch (err) {
          problems.push({
            file: rel,
            index: idx,
            message: `Failed to parse X.509 DER in pinned interop vector #${idx}: ${err instanceof Error ? err.message : String(err)}`,
          })
        }
      }
    }
  }

  return { records, problems }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(process.cwd(), 'scripts/ci/check-sample-certificate-expiry.ts')

if (isDirectRun) {
  const { records, problems } = scanSampleCertificates()
  const activeCount = records.filter((r) => r.kind === 'active').length
  const archiveCount = records.filter((r) => r.kind === 'expired-archive').length
  const captureCount = records.filter((r) => r.kind === 'historical-capture').length
  const interopCount = records.filter((r) => r.kind === 'pinned-interop-vector').length
  if (problems.length > 0) {
    console.error(`Sample certificate expiry check FAILED (${problems.length} problem(s)):`)
    for (const p of problems) {
      console.error(`  - ${p.file} [#${p.index}]: ${p.message}`)
    }
    process.exit(1)
  }
  console.log(
    `Sample certificate expiry check OK: ${activeCount} active (>= ${MIN_REMAINING_DAYS}d remaining), ${captureCount} historical-capture, ${interopCount} pinned-interop-vector, ${archiveCount} expired-archive.`
  )
}

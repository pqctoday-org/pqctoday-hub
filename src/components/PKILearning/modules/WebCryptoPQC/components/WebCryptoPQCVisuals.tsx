// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  ProportionalByteBar,
  type ByteBarRow,
  type DecisionGate,
  type DecisionScenario,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { COOKIE_LIMIT_BYTES, SIZE_ROWS, base64urlLength } from '../data/workshopData'

function buildCookieSizeRows(): ByteBarRow[] {
  return SIZE_ROWS.map((row, idx) => {
    const encodedChars = base64urlLength(row.bytes)
    const overhead = encodedChars - row.bytes
    const exceedsCookie = encodedChars > COOKIE_LIMIT_BYTES
    return {
      id: `webcrypto-size-${idx}`,
      label: `${row.algorithm} · ${row.object}`,
      sublabel: `Raw binary ${formatBytes(row.bytes)} → ${encodedChars.toLocaleString('en-US')} base64url chars`,
      badge: exceedsCookie ? 'Exceeds cookie limit' : 'Fits 1 cookie',
      badgeTone: exceedsCookie ? 'critical' : 'ok',
      segments: [
        {
          id: `webcrypto-size-${idx}-raw`,
          label: 'Raw Binary',
          bytes: row.bytes,
          tone: exceedsCookie ? 'warn' : 'info',
          detail: `FIPS binary size for ${row.algorithm} ${row.object.toLowerCase()}: ${formatBytes(row.bytes)}.`,
        },
        {
          id: `webcrypto-size-${idx}-b64`,
          label: 'Base64url Overhead',
          bytes: overhead,
          tone: exceedsCookie ? 'critical' : 'neutral',
          detail: `Unpadded base64url expansion adds ${formatBytes(overhead)} (33% text overhead) for HTTP headers, cookies, or JSON tokens.`,
        },
      ],
    }
  })
}

function buildRuntimeGateData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const gates: DecisionGate[] = [
    {
      id: 'layer',
      number: 1,
      question: 'Which web layer needs PQC?',
    },
    {
      id: 'native',
      number: 2,
      question: 'Does SubtleCrypto.supports?.() report native support?',
    },
    {
      id: 'fallback',
      number: 3,
      question: 'If using JS fallback, are vectors & package integrity verified?',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'transport-tls',
      label: 'Transport only (TLS 1.3)',
      answers: [
        { gateId: 'layer', answer: 'TLS 1.3 connection', tone: 'info' },
        { gateId: 'native', answer: 'Handled by browser/server TLS', tone: 'neutral' },
        { gateId: 'fallback', answer: 'No app JS crypto needed', tone: 'ok' },
      ],
      verdict: 'Enable X25519MLKEM768 at edge',
      verdictTone: 'ok',
      explanation:
        'RFC 10024 hybrid TLS 1.3 key agreement protects transport traffic without modifying application SubtleCrypto code.',
    },
    {
      id: 'native-subtle',
      label: 'Native SubtleCrypto available',
      answers: [
        { gateId: 'layer', answer: 'App-layer SubtleCrypto', tone: 'info' },
        { gateId: 'native', answer: 'Yes — runtime supports algorithm', tone: 'ok' },
        { gateId: 'fallback', answer: 'Skipped (native path selected)', tone: 'ok' },
      ],
      verdict: 'Use native Web Cryptography API',
      verdictTone: 'ok',
      explanation:
        'Probe each algorithm name at startup via SubtleCrypto.supports?.() rather than inferring capability from user-agent strings.',
    },
    {
      id: 'verified-fallback',
      label: 'Verified JS fallback',
      answers: [
        { gateId: 'layer', answer: 'App-layer SubtleCrypto', tone: 'info' },
        { gateId: 'native', answer: 'No — missing in current runtime', tone: 'warn' },
        {
          gateId: 'fallback',
          answer: 'Yes — ACVP + Wycheproof + lockfile/signatures',
          tone: 'ok',
        },
      ],
      verdict: 'Load pinned JS fallback',
      verdictTone: 'info',
      explanation:
        'Only load a JavaScript fallback when native support is absent, pinned with lockfile hashes, npm audit signatures, and verified byte for byte against NIST ACVP and Wycheproof vectors.',
    },
    {
      id: 'unverified-fallback',
      label: 'Unverified JS fallback',
      answers: [
        { gateId: 'layer', answer: 'App-layer SubtleCrypto', tone: 'info' },
        { gateId: 'native', answer: 'No — missing in current runtime', tone: 'warn' },
        {
          gateId: 'fallback',
          answer: 'No — round-trip self-test only',
          tone: 'critical',
        },
      ],
      verdict: 'Hold release until verified',
      verdictTone: 'critical',
      explanation:
        'Decrypting or verifying your own library output only proves internal consistency, not conformance to FIPS 203, FIPS 204, or FIPS 205.',
    },
  ]

  return { gates, scenarios }
}

export const WebCryptoCookieSizeVisual: FC = () => {
  const rows = useMemo(() => buildCookieSizeRows(), [])
  return (
    <ProportionalByteBar
      title="PQC Object Sizes (Raw Binary + Base64url) vs Cookie Ceiling"
      description="Compares FIPS binary sizes and unpadded base64url text lengths for ML-KEM-768, ML-DSA-65, and SLH-DSA-SHAKE-128f against the RFC 6265 per-cookie ceiling."
      rows={rows}
      unit="B"
      referenceLine={{
        value: COOKIE_LIMIT_BYTES,
        label: 'RFC 6265 per-cookie ceiling',
      }}
      note="Base64url encoding expands binary objects by one third. ML-DSA-65 and SLH-DSA-SHAKE-128f signatures exceed a single cookie before adding cookie names, attributes, or JWT headers."
      source="WebCryptoPQC workshopData (FIPS 203, FIPS 204, FIPS 205, RFC 6265)"
    />
  )
}

export const WebCryptoRuntimeGateVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildRuntimeGateData(), [])
  return (
    <DecisionGateTree
      title="Native-First Web Cryptography Decision Flow"
      description="Trace how a web application separates TLS transport from SubtleCrypto, probes native runtime support, and gates JavaScript fallbacks on published test vectors and package integrity."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace a runtime path"
      note="Modern Algorithms in the Web Cryptography API is a WICG Draft Report, not a W3C Standard. Detect each algorithm at run time and re-verify fallback vectors on every package upgrade."
      source="WICG Modern Algorithms draft, NIST ACVP, and Project Wycheproof"
    />
  )
}

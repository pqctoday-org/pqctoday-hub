// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ClaimScopeLadder,
  ProportionalByteBar,
  type ByteBarRow,
  type ClaimLadderRung,
} from '@/components/grammar/infographics'
import { getAlgorithm } from '@/data/algorithmProperties'
import { BENCHMARK_DATA } from '../data/testingConstants'

const EVIDENCE_RUNGS: ClaimLadderRung[] = [
  {
    id: 'rung-passive-tap',
    rungNumber: 1,
    label: 'Passive Network Tap / SPAN Discovery',
    badge: 'Observed wire traffic',
    tone: 'info',
    proves:
      'Which protocol versions and key-exchange groups (such as 0x11EC X25519MLKEM768) are actually negotiated on mirrored links without injecting packets, including sensitive OT/ICS segments.',
    doesNotProve:
      'Whether an endpoint can support hybrid PQC if offered, or which certificate algorithms are sent inside encrypted TLS 1.3 Certificate messages.',
    checkHow:
      'Capture a handshake on a mirrored link with tcpdump or Wireshark and read the ServerHello key_share extension (not just the ClientHello offer).',
  },
  {
    id: 'rung-active-probe',
    rungNumber: 2,
    label: 'Active Endpoint Handshake Probe',
    badge: 'Endpoint capability',
    tone: 'info',
    proves:
      'That a reachable listener accepts a specific offered PQC or hybrid group and returns a specific certificate chain on that port.',
    doesNotProve:
      'That real clients negotiate hybrid PQC in production, that backend hops behind a proxy use PQC, or that the underlying cryptographic implementation is validated.',
    checkHow:
      'Run pqcscan or openssl s_client (3.5 or later) with -groups X25519MLKEM768 against a staging host, then compare with a default client offer.',
  },
  {
    id: 'rung-tvla',
    rungNumber: 3,
    label: 'TVLA Side-Channel Leakage Assessment',
    badge: 'Physical leakage test',
    tone: 'warn',
    proves:
      'Whether fixed-vs-random or targeted specific power/EM traces show statistically significant data-dependent leakage (|t| > 4.5) in stages such as NTT, sampling, or re-encryption.',
    doesNotProve:
      'Complete side-channel immunity (higher-order or single-trace attacks can still succeed) or CMVP FIPS 140-3 approval (NIST SP 800-140F §6.2 defines no approved non-invasive test metric yet).',
    checkHow:
      'Combine non-specific fixed-vs-random tests with specific tests on secret-handling stages and verify whether |t| > 4.5 reproduces at the same sample point across two independent trace sets.',
  },
  {
    id: 'rung-acvp-cavp-cmvp',
    rungNumber: 4,
    label: 'ACVP Vector Disposition → CAVP Algorithm Cert → CMVP FIPS 140-3 Module Cert',
    badge: 'Formal validation chain',
    tone: 'ok',
    proves:
      'Functional correctness of an algorithm implementation against NIST ACVTS vectors (CAVP algorithm certificate), and — once the full module completes CMVP evaluation — a validated FIPS 140-3 cryptographic module boundary.',
    doesNotProve:
      'An ACVP vector pass alone is not a validation certificate, and a CAVP algorithm certificate is not a CMVP module certificate. ACVP sub-specifications also omit zeroization, DRBG strength, and malformed-length checks.',
    checkHow:
      'Look up both the CAVP algorithm certificate and the CMVP FIPS 140-3 module certificate on NIST CSRC, confirming exact module version, operating environment, and approved algorithm list.',
  },
]

const classicalChBytes = BENCHMARK_DATA.classical.lan.clientHelloBytes
const purePqcChBytes = BENCHMARK_DATA['pure-pqc'].lan.clientHelloBytes
const hybridChBytes = BENCHMARK_DATA.hybrid.lan.clientHelloBytes

const X25519_SHARE_BYTES = 32
const MLKEM768_SHARE_BYTES = getAlgorithm('ML-KEM-768').publicKeyBytes
const baseClientHelloBytes = classicalChBytes - X25519_SHARE_BYTES

const CLIENT_HELLO_ROWS: ByteBarRow[] = [
  {
    id: 'ch-classical',
    label: `Classical ClientHello (${classicalChBytes.toLocaleString('en-US')} B)`,
    sublabel: 'X25519 key share — fits comfortably inside one Ethernet TCP segment',
    badge: 'Single segment',
    badgeTone: 'ok',
    segments: [
      {
        id: 'ch-classical-base',
        label: 'TLS 1.3 ClientHello Framing & Extensions',
        bytes: baseClientHelloBytes,
        tone: 'neutral',
        detail: `Modeled baseline ClientHello framing and extensions (${baseClientHelloBytes} B) before key_share payload.`,
      },
      {
        id: 'ch-classical-x25519',
        label: 'X25519 key_share',
        bytes: X25519_SHARE_BYTES,
        tone: 'info',
        detail: '32-byte X25519 ephemeral public share.',
      },
    ],
  },
  {
    id: 'ch-pure-pqc',
    label: `Pure ML-KEM-768 ClientHello (${purePqcChBytes.toLocaleString('en-US')} B)`,
    sublabel: 'Exceeds 1,460 B TCP MSS by 12 B — splits across two TCP segments',
    badge: '2 TCP segments',
    badgeTone: 'warn',
    segments: [
      {
        id: 'ch-pure-base',
        label: 'TLS 1.3 ClientHello Framing & Extensions',
        bytes: purePqcChBytes - MLKEM768_SHARE_BYTES,
        tone: 'neutral',
        detail: `Modeled baseline ClientHello framing (${purePqcChBytes - MLKEM768_SHARE_BYTES} B).`,
      },
      {
        id: 'ch-pure-mlkem',
        label: 'ML-KEM-768 key_share',
        bytes: MLKEM768_SHARE_BYTES,
        tone: 'warn',
        detail: '1,184-byte ML-KEM-768 encapsulation key (FIPS 203).',
      },
    ],
  },
  {
    id: 'ch-hybrid',
    label: `Hybrid X25519MLKEM768 ClientHello (${hybridChBytes.toLocaleString('en-US')} B)`,
    sublabel: 'Exceeds 1,460 B TCP MSS by 44 B — tests middlebox TCP reassembly',
    badge: '2 TCP segments',
    badgeTone: 'critical',
    segments: [
      {
        id: 'ch-hybrid-base',
        label: 'TLS 1.3 ClientHello Framing & Extensions',
        bytes: hybridChBytes - MLKEM768_SHARE_BYTES - X25519_SHARE_BYTES,
        tone: 'neutral',
        detail: `Modeled baseline ClientHello framing (${hybridChBytes - MLKEM768_SHARE_BYTES - X25519_SHARE_BYTES} B).`,
      },
      {
        id: 'ch-hybrid-x25519',
        label: 'X25519 share',
        bytes: X25519_SHARE_BYTES,
        tone: 'info',
        detail: '32-byte X25519 component of the concatenated hybrid key share (RFC 10024 §4.1).',
      },
      {
        id: 'ch-hybrid-mlkem',
        label: 'ML-KEM-768 share',
        bytes: MLKEM768_SHARE_BYTES,
        tone: 'critical',
        detail: '1,184-byte ML-KEM-768 component of the 1,216-byte X25519MLKEM768 key share.',
      },
    ],
  },
]

export const TestingEvidenceLadderVisual: FC = () => (
  <ClaimScopeLadder
    title="PQC Testing & Validation Evidence Ladder"
    description="Contrast what each testing and validation tier establishes — and what it does not prove — from passive wire discovery to CMVP FIPS 140-3 module certification."
    rungs={EVIDENCE_RUNGS}
    defaultSelectedId="rung-acvp-cavp-cmvp"
    note="Use lower rungs for operational visibility and defect detection, and higher rungs for formal assurance claims. Never equate a passive tap, active probe, or ACVP vector pass with a FIPS 140-3 module certificate."
    source="NIST ACVP / CAVP / CMVP, SP 800-140F §6.2, and Applied Quantum PQC Migration Framework §7"
  />
)

export const ClientHelloMssByteBar: FC = () => (
  <ProportionalByteBar
    title="TLS 1.3 ClientHello Size vs 1,460 B Ethernet TCP MSS"
    description="Shows why adding a 1,184 B ML-KEM-768 key share pushes a modeled TLS 1.3 ClientHello past a single 1,460 B Ethernet TCP segment."
    rows={CLIENT_HELLO_ROWS}
    unit="B"
    referenceLine={{
      value: 1460,
      label: 'Ethernet TCP MSS ceiling',
    }}
    note="Values come from this module’s modeled BENCHMARK_DATA baseline (320 B classical ClientHello with 32 B X25519 share replaced by 1,184 B ML-KEM-768 or 1,216 B X25519MLKEM768 per RFC 10024 §4.1). Still well within RFC 6928’s 10-segment initial window, but middleboxes must reassemble a two-segment ClientHello (RFC 9846)."
    source="PQCTestingValidation BENCHMARK_DATA & RFC 10024 §4.1"
  />
)

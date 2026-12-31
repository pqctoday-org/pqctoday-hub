// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type TrustBoundaryVariant,
} from '@/components/grammar/infographics'
import { TERMINATION_PATTERNS } from '../data/gatewayData'
import {
  MEASURED_HANDSHAKE_FACTS,
  formatBytes,
} from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'

const TERMINATION_VARIANTS: TrustBoundaryVariant[] = TERMINATION_PATTERNS.map((pattern) => {
  const clientStep = pattern.steps[0]
  const gatewayStep = pattern.steps[1]
  const backendStep = pattern.steps[2]

  return {
    id: pattern.id,
    label: pattern.name,
    summary: `${pattern.description} TLS sessions: ${pattern.tlsSessions} · Certificates: ${pattern.certsRequired} · Measured 7-message total: ${formatBytes(pattern.handshakeBytes.classical)} B classical / ${formatBytes(pattern.handshakeBytes.pqcHybrid)} B hybrid.`,
    zones: [
      {
        id: `${pattern.id}-client`,
        label: 'Client Edge',
        sublabel: 'Browser or API client initiating TLS 1.3',
        kind: 'external',
        nodes: [
          {
            id: `${pattern.id}-client-node`,
            label: 'Client TLS Endpoint',
            sublabel: clientStep?.algorithm ?? 'TLS 1.3',
            badge: 'Initiator',
            tone: 'info',
            detail:
              'Offers hybrid X25519MLKEM768 alongside classical groups when supported by the client stack.',
            risk: 'Older clients fall back to classical key exchange unless policy blocks legacy groups.',
          },
        ],
      },
      {
        id: `${pattern.id}-gateway`,
        label: 'Web Gateway (CDN / WAF / LB)',
        sublabel: gatewayStep?.label ?? pattern.name,
        badge: pattern.wafCanInspect ? 'WAF inspection' : 'No WAF inspection',
        kind: pattern.gatewayHoldsKey ? 'boundary' : 'untrusted',
        nodes: [
          {
            id: `${pattern.id}-gw-role`,
            label: pattern.gatewayHoldsKey
              ? 'TLS Termination & Policy Engine'
              : 'L4 Encrypted Forwarder',
            sublabel: `Gateway holds key: ${pattern.gatewayHoldsKey ? 'Yes' : 'No'} · Certs: ${pattern.certsRequired}`,
            badge: pattern.wafCanInspect ? 'Plaintext in gateway' : 'Opaque payload',
            tone: pattern.wafCanInspect ? 'ok' : 'warn',
            detail: pattern.description,
            risk: pattern.gatewayHoldsKey
              ? 'Gateway private keys and decrypted payload live at the edge; each terminated TLS leg must be upgraded and verified separately.'
              : 'Gateway cannot inspect HTTP payloads for WAF/IDS rules; quantum safety depends entirely on what the client and backend negotiate end to end.',
          },
        ],
      },
      {
        id: `${pattern.id}-backend`,
        label: 'Origin / Backend Tier',
        sublabel: backendStep?.label ?? 'Backend service',
        badge: backendStep?.encrypted ? 'TLS protected' : 'Unencrypted leg',
        kind: backendStep?.encrypted ? 'protected' : 'untrusted',
        nodes: [
          {
            id: `${pattern.id}-backend-node`,
            label: backendStep?.encrypted ? 'Backend TLS Listener' : 'Backend Plaintext Listener',
            sublabel: backendStep?.algorithm ?? 'Backend protocol',
            badge: backendStep?.encrypted ? 'Encrypted' : 'Plaintext',
            tone: backendStep?.encrypted ? 'ok' : 'critical',
            detail:
              pattern.id === 'split-tls'
                ? 'Terminates a separate TLS session using an internal CA, allowing private ML-DSA certificates on the origin leg before public browsers accept them.'
                : pattern.id === 're-encrypt'
                  ? 'Terminates a second independent TLS session from the gateway; verify its negotiated key-exchange group separately.'
                  : pattern.id === 'passthrough'
                    ? 'Terminates the client’s end-to-end TLS session directly; backend upgrade controls PQC adoption.'
                    : 'Receives decrypted traffic from the gateway over the internal network segment.',
            risk: backendStep?.encrypted
              ? 'If backend TLS stays classical, internal network hops remain exposed to HNDL.'
              : 'Plaintext internal traffic is exposed to any lateral observer on the backend network.',
          },
        ],
      },
    ],
    flows: [
      {
        id: `${pattern.id}-leg-1`,
        fromLabel: 'Client',
        toLabel: 'Gateway',
        label: `${clientStep?.algorithm ?? 'TLS 1.3'} (${pattern.gatewayHoldsKey ? 'terminates' : 'passes through'})`,
        tone: 'ok',
      },
      {
        id: `${pattern.id}-leg-2`,
        fromLabel: 'Gateway',
        toLabel: 'Backend',
        label: backendStep?.algorithm ?? 'Backend',
        tone: backendStep?.encrypted ? 'info' : 'warn',
      },
    ],
  }
})

function buildHandshakeRow(
  id: string,
  label: string,
  sublabel: string,
  badge: string,
  badgeTone: 'ok' | 'warn' | 'critical',
  profile: typeof MEASURED_HANDSHAKE_FACTS.classical
): ByteBarRow {
  const remainingBytes =
    profile.totalBytes -
    profile.clientHelloBytes -
    profile.serverHelloBytes -
    profile.certificateMessageBytes

  return {
    id,
    label,
    sublabel,
    badge,
    badgeTone,
    segments: [
      {
        id: `${id}-ch`,
        label: 'ClientHello',
        bytes: profile.clientHelloBytes,
        tone: 'info',
        detail: `ClientHello handshake message (${formatBytes(profile.clientHelloBytes)} B) carrying the offered key_share extension.`,
      },
      {
        id: `${id}-sh`,
        label: 'ServerHello',
        bytes: profile.serverHelloBytes,
        tone: 'ok',
        detail: `ServerHello handshake message (${formatBytes(profile.serverHelloBytes)} B) carrying the selected key_share ciphertext or public share.`,
      },
      {
        id: `${id}-cert`,
        label: 'Certificate',
        bytes: profile.certificateMessageBytes,
        tone: badgeTone === 'critical' ? 'critical' : 'warn',
        detail: `Two-certificate chain (leaf plus intermediate, root omitted): ${formatBytes(profile.certificateMessageBytes)} B.`,
      },
      {
        id: `${id}-rest`,
        label: 'Remaining Handshake Messages',
        bytes: remainingBytes,
        tone: 'neutral',
        detail: `EncryptedExtensions, CertificateVerify, and client/server Finished messages combined (${formatBytes(remainingBytes)} B).`,
      },
    ],
  }
}

const HANDSHAKE_ROWS: ByteBarRow[] = [
  buildHandshakeRow(
    'gw-classical',
    'Classical (X25519 + RSA-2048)',
    'Baseline TLS 1.3 full handshake with 2-certificate RSA chain',
    'Baseline',
    'ok',
    MEASURED_HANDSHAKE_FACTS.classical
  ),
  buildHandshakeRow(
    'gw-hybrid',
    'Hybrid (X25519MLKEM768 + RSA-2048)',
    'Hybrid key exchange with classical RSA-2048 authentication',
    'Hybrid KEX',
    'warn',
    MEASURED_HANDSHAKE_FACTS.hybrid
  ),
  buildHandshakeRow(
    'gw-pqc',
    'Pure PQC (ML-KEM-768 + ML-DSA-65)',
    'Post-quantum key exchange and 2-certificate ML-DSA-65 chain',
    'Pure PQC',
    'critical',
    MEASURED_HANDSHAKE_FACTS.pqc
  ),
]

export const WebGatewayTerminationMapVisual: FC = () => (
  <TrustBoundaryMap
    title="Web Gateway TLS Termination & Inspection Boundaries"
    description="Switch across the four gateway termination patterns to compare key custody, WAF inspection visibility, certificate counts, and backend protection."
    variants={TERMINATION_VARIANTS}
    variantLabel="Termination pattern"
    note="Handshake totals reflect measured seven-message captures multiplied by the TLS sessions shown in each pattern. Sizes only; no handshake time was measured."
    source={`WebGatewayPQC module data (TERMINATION_PATTERNS) & ${MEASURED_HANDSHAKE_FACTS.runtime} captures (${MEASURED_HANDSHAKE_FACTS.measuredOn})`}
  />
)

export const WebGatewayHandshakeByteBar: FC = () => (
  <ProportionalByteBar
    title="Handshake Size Comparison (Full TLS 1.3, 2-cert chain)"
    description="Proportional breakdown of seven TLS 1.3 handshake-layer messages (headers included; record/TCP/IP framing excluded) across Classical, Hybrid, and Pure PQC captures."
    rows={HANDSHAKE_ROWS}
    unit="B"
    note={`Retained ${MEASURED_HANDSHAKE_FACTS.runtime} captures (${MEASURED_HANDSHAKE_FACTS.measuredOn}): seven handshake-layer messages, leaf plus intermediate (root omitted); record/TCP/IP framing excluded. Modeled certificate alternatives are compared separately in the workshop. Click any segment to inspect its byte share.`}
    source="MEASURED_HANDSHAKE_FACTS (Hub sample capture)"
  />
)

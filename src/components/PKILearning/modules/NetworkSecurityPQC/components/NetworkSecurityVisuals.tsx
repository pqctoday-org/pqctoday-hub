// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type TrustBoundaryVariant,
} from '@/components/grammar/infographics'
import {
  MEASURED_HANDSHAKE_FACTS,
  formatBytes,
} from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'
import { IDS_RULE_CATEGORIES } from '../data/networkConstants'
import { calculateTelemetryImpact } from '../utils/telemetryMath'

const classicalCh = MEASURED_HANDSHAKE_FACTS.classical.clientHelloBytes
const hybridCh = MEASURED_HANDSHAKE_FACTS.hybrid.clientHelloBytes

const hybridKemRule = IDS_RULE_CATEGORIES.find((r) => r.id === 'hybrid-kem-detection')
const certSizeRule = IDS_RULE_CATEGORIES.find((r) => r.id === 'cert-size-anomaly')
const downgradeRule = IDS_RULE_CATEGORIES.find((r) => r.id === 'downgrade-attack')

const INSPECTION_VARIANTS: TrustBoundaryVariant[] = [
  {
    id: 'full-interception-proxy',
    label: 'Full TLS Interception Proxy (Two Independent TLS Sessions)',
    summary:
      'The NGFW/proxy terminates the client TLS session, inspects decrypted traffic and certificates, and opens a second independent TLS session to the upstream server.',
    zones: [
      {
        id: 'proxy-client',
        label: 'Client Segment',
        sublabel: 'Cleartext ClientHello on the wire',
        kind: 'external',
        nodes: [
          {
            id: 'proxy-client-ch',
            label: 'TLS 1.3 ClientHello',
            sublabel: `${formatBytes(classicalCh)} B classical → ${formatBytes(hybridCh)} B with 0x11EC X25519MLKEM768`,
            badge: 'Cleartext',
            tone: 'info',
            detail:
              'ClientHello travels unencrypted before key agreement. Adding the 1,216 B X25519MLKEM768 key_share expands the message from 159 B to 1,337 B in the Hub capture.',
            risk: 'Inline middleboxes with small ClientHello parsing buffers may drop or bypass hybrid handshakes.',
          },
        ],
      },
      {
        id: 'proxy-ngfw',
        label: 'TLS-Inspecting Proxy / NGFW',
        sublabel: 'Decrypts leg 1, inspects Certificate chain, re-encrypts leg 2',
        badge: 'Two TLS sessions',
        kind: 'boundary',
        nodes: [
          {
            id: 'proxy-decrypt-inspect',
            label: 'Decrypted Inspection Pipeline',
            sublabel: certSizeRule?.name ?? 'Certificate Size Threshold Anomalies',
            badge: 'Sees Certificates',
            tone: 'ok',
            detail:
              'Because the proxy terminates TLS, IDS/DPI rules can inspect decrypted Certificate chains, ML-DSA OIDs, and HTTP payloads.',
            risk: 'Double-handshake overhead and PQC certificate chain re-signing stress appliances lacking ML-KEM/ML-DSA hardware offload.',
          },
          {
            id: 'proxy-downgrade-risk',
            label: 'Silent Classical Downgrade Risk',
            sublabel: downgradeRule?.name ?? 'PQC Downgrade Attack Detection',
            badge: 'Verify both legs',
            tone: 'critical',
            detail:
              'If the proxy lacks X25519MLKEM768 support on either the client-facing or server-facing session, that leg quietly negotiates classical X25519 even when both endpoints support hybrid.',
            risk: 'Check the negotiated key-exchange group independently on both legs rather than assuming end-to-end hybrid protection.',
          },
        ],
      },
      {
        id: 'proxy-upstream',
        label: 'Upstream Destination Server',
        sublabel: 'Independent server-facing TLS session',
        kind: 'protected',
        nodes: [
          {
            id: 'proxy-server-leg',
            label: 'Server-Facing TLS Handshake',
            sublabel: 'Separately negotiated key_share & Certificate chain',
            badge: 'Leg 2',
            tone: 'info',
            detail:
              'The upstream server negotiates only with the proxy. Its Certificate message is encrypted in TLS 1.3 and decrypted at the proxy.',
            risk: 'An upgraded client-facing leg does not protect the proxy-to-origin leg unless upstream hybrid groups are enabled.',
          },
        ],
      },
    ],
    flows: [
      {
        id: 'proxy-flow-1',
        fromLabel: 'Client',
        toLabel: 'Inspecting Proxy',
        label: `TLS Leg 1 (ClientHello ${formatBytes(hybridCh)} B cleartext; Cert encrypted)`,
        tone: 'info',
      },
      {
        id: 'proxy-flow-2',
        fromLabel: 'Inspecting Proxy',
        toLabel: 'Upstream Server',
        label: 'TLS Leg 2 (independent group negotiation; check for silent classical downgrade)',
        tone: 'warn',
      },
    ],
  },
  {
    id: 'passive-tap-ids',
    label: 'Passive Network Tap / Non-Decrypting IDS',
    summary:
      'A passive SPAN/tap observes a single end-to-end TLS 1.3 session without terminating it: ClientHello and ServerHello groups are visible, while Certificate chains remain encrypted.',
    zones: [
      {
        id: 'tap-client',
        label: 'Client Segment',
        sublabel: 'Single end-to-end TLS 1.3 session',
        kind: 'external',
        nodes: [
          {
            id: 'tap-client-ch',
            label: 'TLS 1.3 ClientHello',
            sublabel: `${formatBytes(classicalCh)} B classical → ${formatBytes(hybridCh)} B with 0x11EC X25519MLKEM768`,
            badge: 'Visible on wire',
            tone: 'info',
            detail:
              'Offered supported_groups and key_share extensions are visible in cleartext to passive sensors.',
          },
        ],
      },
      {
        id: 'tap-sensor',
        label: 'Passive Network Tap / Non-Decrypting IDS',
        sublabel: 'Read-only visibility from mirrored traffic',
        badge: 'No decryption',
        kind: 'boundary',
        nodes: [
          {
            id: 'tap-kem-rule',
            label: hybridKemRule?.name ?? 'Hybrid KEM Handshake Detection',
            sublabel: 'Reads ServerHello key_share 0x11EC (X25519MLKEM768)',
            badge: 'Visible',
            tone: 'ok',
            detail:
              'Passive sensors can inventory offered and chosen hybrid key-exchange groups from ClientHello and ServerHello without breaking end-to-end encryption.',
          },
          {
            id: 'tap-encrypted-cert',
            label: 'Encrypted Certificate Chain',
            sublabel: 'Opaque after TLS 1.3 ServerHello',
            badge: 'Not visible',
            tone: 'warn',
            detail:
              'TLS 1.3 encrypts EncryptedExtensions, Certificate, and CertificateVerify. Certificate-size anomaly rules and ML-DSA OID checks cannot inspect these packets passively.',
            risk: 'Rely on server/endpoint logs or decrypted proxy telemetry for certificate algorithm inventory.',
          },
        ],
      },
      {
        id: 'tap-server',
        label: 'Destination Server',
        sublabel: 'Terminates end-to-end TLS directly',
        kind: 'protected',
        nodes: [
          {
            id: 'tap-server-sh',
            label: 'End-to-End ServerHello & Certificate',
            sublabel: 'No proxy re-encryption or silent proxy downgrade',
            badge: 'Single session',
            tone: 'ok',
            detail:
              'Client and server negotiate directly. Editing ClientHello in transit breaks the TLS 1.3 Finished transcript check rather than silently downgrading.',
          },
        ],
      },
    ],
    flows: [
      {
        id: 'tap-flow-wire',
        fromLabel: 'Client',
        toLabel: 'Destination Server',
        label:
          'Single end-to-end TLS 1.3 session (ClientHello/ServerHello cleartext; Certificate encrypted)',
        tone: 'ok',
      },
      {
        id: 'tap-flow-mirror',
        fromLabel: 'Network Link',
        toLabel: 'Passive Tap / IDS',
        label: 'Mirrored copy (sees 0x11EC key_share; blind to Certificate chain)',
        tone: 'warn',
      },
    ],
  },
]

function buildServerFlightRow(
  id: string,
  label: string,
  profile: typeof MEASURED_HANDSHAKE_FACTS.classical
): ByteBarRow {
  const impact = calculateTelemetryImpact(profile.serverFlightBytes, 1440, 10)
  const otherServerBytes =
    profile.serverFlightBytes - profile.serverHelloBytes - profile.certificateMessageBytes

  const badge = impact.requiresExtraRTT
    ? `${impact.requiredSegments} segments (+${impact.rttPenalty} extra RTT)`
    : `${impact.requiredSegments} segments (fits initcwnd)`

  return {
    id,
    label,
    sublabel: `Server-to-client flight: ${formatBytes(profile.serverFlightBytes)} B (${impact.totalFlights} TCP flight${impact.totalFlights > 1 ? 's' : ''} at 1,440 B MSS)`,
    badge,
    badgeTone: impact.requiresExtraRTT ? 'critical' : 'ok',
    segments: [
      {
        id: `${id}-sh`,
        label: 'ServerHello',
        bytes: profile.serverHelloBytes,
        tone: 'info',
        detail: `ServerHello message (${formatBytes(profile.serverHelloBytes)} B) carrying the negotiated key_share.`,
      },
      {
        id: `${id}-cert`,
        label: 'Certificate',
        bytes: profile.certificateMessageBytes,
        tone: impact.requiresExtraRTT ? 'critical' : 'warn',
        detail: `Server Certificate chain (${formatBytes(profile.certificateMessageBytes)} B, 2-cert chain).`,
      },
      {
        id: `${id}-other`,
        label: 'EncryptedExtensions + CertificateVerify + Finished',
        bytes: otherServerBytes,
        tone: 'neutral',
        detail: `Remaining server-to-client handshake messages (${formatBytes(otherServerBytes)} B).`,
      },
    ],
  }
}

const SERVER_FLIGHT_ROWS: ByteBarRow[] = [
  buildServerFlightRow(
    'net-classical',
    'Classical Server Flight (X25519 + RSA-2048)',
    MEASURED_HANDSHAKE_FACTS.classical
  ),
  buildServerFlightRow(
    'net-hybrid',
    'Hybrid Server Flight (X25519MLKEM768 + RSA-2048)',
    MEASURED_HANDSHAKE_FACTS.hybrid
  ),
  buildServerFlightRow(
    'net-pqc',
    'Pure PQC Server Flight (ML-KEM-768 + ML-DSA-65)',
    MEASURED_HANDSHAKE_FACTS.pqc
  ),
]

export const NetworkInspectionBoundaryVisual: FC = () => (
  <TrustBoundaryMap
    title="TLS Inspection Proxy vs Passive Network Tap Visibility"
    description="Compare what an inline decrypting proxy sees (and its silent downgrade risk across two TLS sessions) against a passive non-decrypting tap."
    variants={INSPECTION_VARIANTS}
    variantLabel="Inspection architecture"
    note="ClientHello sizes come from the Hub OpenSSL 3.6.3 capture (159 B classical vs 1,337 B hybrid X25519MLKEM768). Sizes only; no inspection latency was measured."
    source="MEASURED_HANDSHAKE_FACTS & NetworkSecurityPQC IDS_RULE_CATEGORIES"
  />
)

export const NetworkServerFlightByteBar: FC = () => (
  <ProportionalByteBar
    title="TLS 1.3 Server Flight vs 10-Segment TCP Initial Congestion Window"
    description="Compares captured server-to-client handshake flights against a 10-segment TCP initcwnd (14,400 B at 1,440 B MSS) using the module telemetry model."
    rows={SERVER_FLIGHT_ROWS}
    unit="B"
    referenceLine={{
      value: 14400,
      label: '10-segment TCP initcwnd (1,440 B MSS)',
    }}
    note="Payload bytes come from the retained OpenSSL 3.6.3 capture (handshake-layer bytes only, excluding TLS record and TCP/IP headers). Segment counts and extra-RTT flags use calculateTelemetryImpact(serverFlightBytes, 1440, 10); no network delay was measured."
    source="MEASURED_HANDSHAKE_FACTS & telemetryMath.calculateTelemetryImpact"
  />
)

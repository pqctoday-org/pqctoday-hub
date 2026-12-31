// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ProportionalByteBar,
  TrustBoundaryMap,
  type ByteBarRow,
  type ByteBarSegment,
  type TrustBoundaryCrossing,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import type { ChipTone } from '@/components/grammar/chipRegistry'
import {
  ALGORITHM_SIZES,
  getSizeBreakdown,
  MTC_LANDMARK_PROOF_BYTES,
  MTC_LANDMARK_SUBTREE_CERTS,
  MTC_STANDALONE_PROOF_BYTES,
  MTC_STANDALONE_SUBTREE_CERTS,
} from '../data/mtcConstants'

const mlDsa44 = ALGORITHM_SIZES.find((a) => a.shortName === 'ML-DSA-44')
if (!mlDsa44) {
  throw new Error('Missing ML-DSA-44 entry in ALGORITHM_SIZES')
}

const breakdown = getSizeBreakdown(mlDsa44)

function toneForComponent(name: string): ChipTone {
  if (/public key/i.test(name)) return 'info'
  if (/CertificateVerify/i.test(name)) return 'ok'
  if (/cosignature|certificate signature/i.test(name)) return 'warn'
  if (/Inclusion proof/i.test(name)) return 'medium'
  return 'mute'
}

function mapParts(parts: { component: string; bytes: number }[], prefix: string): ByteBarSegment[] {
  return parts.map((p, idx) => ({
    id: `${prefix}-${idx}`,
    label: p.component,
    bytes: p.bytes,
    tone: toneForComponent(p.component),
    detail: `${p.component}: ${p.bytes.toLocaleString('en-US')} B in the ML-DSA-44 authentication-component model.`,
  }))
}

const MTC_SIZE_ROWS: ByteBarRow[] = [
  {
    id: 'traditional-x509',
    label: 'Traditional X.509 Chain',
    sublabel: 'Leaf + intermediate certificates, CertificateVerify, 2 SCTs, and 2 × 200 B metadata',
    badge: 'Baseline',
    badgeTone: 'critical',
    segments: mapParts(breakdown.traditional, 'trad'),
  },
  {
    id: 'standalone-mtc',
    label: 'Standalone MTC',
    sublabel: `Subtree of ~${MTC_STANDALONE_SUBTREE_CERTS.toLocaleString('en-US')} certs (${MTC_STANDALONE_PROOF_BYTES} B proof) + minimum 1 CA cosignature + server key & CertificateVerify`,
    badge: `${breakdown.reductionPercent}% smaller`,
    badgeTone: 'warn',
    segments: mapParts(breakdown.mtc, 'standalone'),
  },
  {
    id: 'landmark-mtc',
    label: 'Landmark-relative MTC',
    sublabel: `Pre-synced subtree of ~${MTC_LANDMARK_SUBTREE_CERTS.toLocaleString('en-US')} certs (${MTC_LANDMARK_PROOF_BYTES} B proof, no cert cosignatures) + server key & CertificateVerify`,
    badge: `${breakdown.landmarkReductionPercent}% smaller`,
    badgeTone: 'ok',
    segments: mapParts(breakdown.mtcLandmark, 'landmark'),
  },
]

export const MtcHandshakeSizeVisual: FC = () => (
  <ProportionalByteBar
    title="ML-DSA-44 TLS Authentication Component Model: Traditional X.509 vs MTC"
    description="Click any component segment to compare what remains in every handshake (server public key and TLS CertificateVerify) against the certificate signatures MTC replaces with Merkle proofs."
    rows={MTC_SIZE_ROWS}
    unit="B"
    note="Authored authentication-component model using raw ML-DSA-44 key and signature sizes, fixed 200 B metadata per certificate, and 2 × 119 B SCTs for traditional X.509 — not full TLS wire bytes. The TLS CertificateVerify signature remains in all three modes."
    source="draft-ietf-plants-merkle-tree-certs-09 §6.3–§6.5, FIPS 204"
  />
)

const MTC_ZONES: TrustBoundaryZone[] = [
  {
    id: 'ca-log',
    label: 'CA & Append-Only Issuance Log',
    sublabel: 'Only the CA appends entries; certification happens by logging',
    badge: 'Single writer',
    kind: 'protected',
    nodes: [
      {
        id: 'issuance-log',
        label: 'Append-Only Issuance Log',
        sublabel: 'Leaves H(0x00 || entry); internal nodes H(0x01 || left || right)',
        badge: 'RFC 9162 hashing',
        tone: 'ok',
        detail:
          'Stores a hash of each subject public key rather than the full PQC key, keeping log storage compact while domain-separating leaf and node hashes.',
        risk: 'A single CA could attempt a split-view log unless external cosigners enforce append-only consistency.',
      },
      {
        id: 'subtree-signer',
        label: 'Checkpoint & Subtree Signer',
        sublabel: 'Signs batch checkpoints and [start, end) subtrees',
        badge: 'Batch PQC sigs',
        tone: 'info',
        detail:
          'Produces a handful of signatures covering thousands or millions of certificates instead of one CA signature per certificate.',
        risk: 'Compromise of the CA signing key still allows signing rogue log entries; monitors must inspect logged entries.',
      },
    ],
  },
  {
    id: 'cosigners-monitors',
    label: 'Independent Mirroring Cosigners & Monitors',
    sublabel: 'Verify append-only growth and audit logged certificates',
    badge: 'Split-view defense',
    kind: 'boundary',
    nodes: [
      {
        id: 'cosigner',
        label: 'Mirroring Cosigner',
        sublabel: 'Checks log consistency before cosigning checkpoints and subtrees',
        badge: 'Policy-required',
        tone: 'info',
        detail:
          'Relying parties require signatures from their configured cosigner set before trusting a subtree or landmark.',
        risk: 'Cosigners prove append-only consistency, not that every logged domain validation was honest.',
      },
      {
        id: 'monitor',
        label: 'Log Monitor',
        sublabel: 'Audits published log entries for unauthorized issuance',
        badge: 'Detective control',
        tone: 'warn',
        detail:
          'Watches the mirrored log for unexpected certificates issued for monitored domains, including classical fallback certificates.',
        risk: 'Misissuance goes unnoticed unless an organization or third party actively monitors the log.',
      },
    ],
  },
  {
    id: 'tls-endpoints',
    label: 'TLS Server & Relying Party',
    sublabel: 'Authenticates leaf inclusion by pure hash recomputation',
    badge: 'Handshake endpoints',
    kind: 'external',
    nodes: [
      {
        id: 'tls-server',
        label: 'TLS Server',
        sublabel: 'Serves leaf + inclusion proof + TLS CertificateVerify signature',
        badge: 'Dual cert ready',
        tone: 'info',
        detail:
          'Keeps a standalone MTC alongside any landmark-relative MTC so clients without fresh landmarks can still validate the connection.',
        risk: 'Serving only a landmark-relative certificate breaks clients whose landmark cache is stale or offline.',
      },
      {
        id: 'relying-party',
        label: 'Relying Party (Browser / Client)',
        sublabel: 'Recomputes root hash from leaf + sibling hashes and checks CertificateVerify',
        badge: 'Hash verify',
        tone: 'ok',
        detail:
          'Validates the recomputed subtree root against either a pre-synced trusted landmark or required cosigner signatures, then verifies the server CertificateVerify signature.',
        risk: 'Landmark-relative mode requires periodic background landmark sync; offline devices rely on standalone certificates.',
      },
    ],
  },
]

const MTC_CROSSINGS: TrustBoundaryCrossing[] = [
  {
    id: 'ca-to-cosigner',
    from: 'ca-log',
    to: 'cosigners-monitors',
    label: 'Checkpoints & subtrees for consistency check',
    tone: 'info',
  },
  {
    id: 'ca-to-server',
    from: 'ca-log',
    to: 'tls-endpoints',
    label: `Leaf + ${MTC_STANDALONE_PROOF_BYTES} B / ${MTC_LANDMARK_PROOF_BYTES} B inclusion proof`,
    tone: 'ok',
  },
  {
    id: 'cosigner-to-client',
    from: 'cosigners-monitors',
    to: 'tls-endpoints',
    label: 'Cosigned subtrees & periodic landmarks',
    tone: 'warn',
  },
]

export const MtcTrustBoundaryVisual: FC = () => (
  <TrustBoundaryMap
    title="Merkle Tree Certificate Issuance, Cosigning, and Verification Boundaries"
    description="Click any component to inspect what each role guarantees and what residual risk remains across the CA log, cosigners, and TLS endpoints."
    zones={MTC_ZONES}
    crossings={MTC_CROSSINGS}
    source="draft-ietf-plants-merkle-tree-certs-09 §2.1, §6.2–§6.5"
  />
)

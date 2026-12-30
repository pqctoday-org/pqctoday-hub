// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProportionalByteBar } from '@/components/grammar'
import { ALGORITHM_SIZES, MTC_LANDMARK_PROOF_BYTES } from '../../MerkleTreeCerts/data/mtcConstants'

const mldsa44 = ALGORITHM_SIZES.find((a) => a.shortName === 'ML-DSA-44')!
const mldsa65 = ALGORITHM_SIZES.find((a) => a.shortName === 'ML-DSA-65')!
const ecdsa = ALGORITHM_SIZES.find((a) => a.shortName === 'ECDSA')!

export const MtcChainByteBudgetVisual: FC = () => (
  <ProportionalByteBar
    title="Traditional X.509 ML-DSA Chain vs Landmark Merkle Tree Certificate"
    description="Byte comparison of cryptographic keys, signatures, and inclusion proofs sent per full TLS 1.3 handshake (leaf + one intermediate; root pre-trusted, no SCTs or ASN.1 metadata). Click any segment to inspect."
    unit="B"
    rows={[
      {
        id: 'ecdsa-trad',
        label: 'ECDSA P-256 (Classical)',
        badge: 'Baseline',
        badgeTone: 'neutral',
        segments: [
          {
            id: 'ecdsa-pk',
            label: '2 Public Keys',
            bytes: ecdsa.publicKeyBytes * 2,
            tone: 'info',
            detail: `Leaf + intermediate ECDSA P-256 public keys (2 × ${ecdsa.publicKeyBytes} B).`,
          },
          {
            id: 'ecdsa-sig',
            label: '3 Signatures',
            bytes: ecdsa.signatureBytes * 3,
            tone: 'ok',
            detail: `Intermediate cert + leaf cert + CertificateVerify raw signatures (3 × ${ecdsa.signatureBytes} B; ASN.1 DER is 70–72 B each).`,
          },
        ],
      },
      {
        id: 'mldsa44-trad',
        label: 'ML-DSA-44 Traditional Chain',
        badge: '3 sigs + 2 PKs',
        badgeTone: 'warn',
        segments: [
          {
            id: 'mldsa44-pk',
            label: '2 Public Keys',
            bytes: mldsa44.publicKeyBytes * 2,
            tone: 'info',
            detail: `Leaf + intermediate ML-DSA-44 public keys (2 × ${mldsa44.publicKeyBytes.toLocaleString()} B).`,
          },
          {
            id: 'mldsa44-cert-sigs',
            label: '2 Cert Signatures',
            bytes: mldsa44.signatureBytes * 2,
            tone: 'high',
            detail: `Intermediate + leaf certificate signatures (2 × ${mldsa44.signatureBytes.toLocaleString()} B).`,
          },
          {
            id: 'mldsa44-cv',
            label: 'CertificateVerify',
            bytes: mldsa44.signatureBytes,
            tone: 'warn',
            detail: `Handshake CertificateVerify signature (${mldsa44.signatureBytes.toLocaleString()} B).`,
          },
        ],
      },
      {
        id: 'mldsa44-mtc',
        label: 'ML-DSA-44 Landmark MTC',
        badge: '−55% auth bytes',
        badgeTone: 'ok',
        segments: [
          {
            id: 'mtc-pk',
            label: 'Leaf Public Key',
            bytes: mldsa44.publicKeyBytes,
            tone: 'info',
            detail: `Single leaf ML-DSA-44 public key (${mldsa44.publicKeyBytes.toLocaleString()} B); intermediate key is omitted.`,
          },
          {
            id: 'mtc-cv',
            label: 'CertificateVerify',
            bytes: mldsa44.signatureBytes,
            tone: 'warn',
            detail: `Handshake CertificateVerify signature (${mldsa44.signatureBytes.toLocaleString()} B) is still sent every handshake.`,
          },
          {
            id: 'mtc-proof',
            label: 'Inclusion Proof',
            bytes: MTC_LANDMARK_PROOF_BYTES,
            tone: 'ok',
            detail: `23 SHA-256 sibling hashes (${MTC_LANDMARK_PROOF_BYTES} B) replacing both CA certificate signatures for clients synced to the hourly landmark subtree.`,
          },
        ],
      },
      {
        id: 'mldsa65-trad',
        label: 'ML-DSA-65 Traditional Chain',
        badge: 'NIST L3',
        badgeTone: 'critical',
        segments: [
          {
            id: 'mldsa65-pk',
            label: '2 Public Keys',
            bytes: mldsa65.publicKeyBytes * 2,
            tone: 'info',
            detail: `Leaf + intermediate ML-DSA-65 public keys (2 × ${mldsa65.publicKeyBytes.toLocaleString()} B).`,
          },
          {
            id: 'mldsa65-sigs',
            label: '3 Signatures',
            bytes: mldsa65.signatureBytes * 3,
            tone: 'critical',
            detail: `Intermediate cert + leaf cert + CertificateVerify signatures (3 × ${mldsa65.signatureBytes.toLocaleString()} B).`,
          },
        ],
      },
    ]}
    note="Landmark-relative MTCs require clients that periodically sync trusted-subtree landmarks. Standalone MTCs add CA/cosigner signatures; see the Workshop MTC Comparison for full SCT + metadata totals."
    source="FIPS 204 Table 2, draft-ietf-plants-merkle-tree-certs-09 §6.5"
  />
)

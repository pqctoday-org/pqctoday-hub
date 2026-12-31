// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProportionalByteBar } from '@/components/grammar'

export const TlsHttpsAuthBudgetVisual: FC = () => (
  <ProportionalByteBar
    title="TLS 1.3 Authentication Byte Budget: Classical vs ML-DSA vs Merkle Tree Certs"
    description="Click any segment to see why a full ML-DSA-44 2-certificate chain + CertificateVerify totals 9,884 B of keys and signatures, why RFC 8879 compression barely shrinks high-entropy PQC bytes, and how Merkle Tree Certificates eliminate intermediate CA signatures."
    referenceLine={{ value: 1500, label: 'Single Ethernet MTU' }}
    rows={[
      {
        id: 'ecdsa',
        label: 'Classical ECDSA P-256 (Leaf + 1 Intermediate)',
        badge: 'Baseline',
        badgeTone: 'mute',
        segments: [
          {
            id: 'ec-pks',
            label: '2 × Public keys',
            bytes: 130,
            tone: 'info',
            detail: 'Two uncompressed P-256 public keys (~65 B each).',
          },
          {
            id: 'ec-sigs',
            label: '2 × Cert sigs + CertVerify',
            bytes: 216,
            tone: 'ok',
            detail: 'Three ASN.1 DER ECDSA P-256 signatures (~72 B each).',
          },
        ],
      },
      {
        id: 'mldsa44',
        label: 'Full ML-DSA-44 Chain (Leaf + 1 Intermediate)',
        badge: '~9.7 KiB auth data',
        badgeTone: 'high',
        sublabel: 'High-entropy lattice keys and signatures compress poorly under RFC 8879.',
        segments: [
          {
            id: 'ml-pks',
            label: '2 × ML-DSA-44 public keys',
            bytes: 2624,
            tone: 'info',
            detail: 'Leaf + intermediate ML-DSA-44 public keys (1,312 B each, FIPS 204 Table 2).',
          },
          {
            id: 'ml-cert-sigs',
            label: '2 × CA certificate signatures',
            bytes: 4840,
            tone: 'warn',
            detail: 'Two ML-DSA-44 certificate signatures (2,420 B each).',
          },
          {
            id: 'ml-cv',
            label: 'CertificateVerify signature',
            bytes: 2420,
            tone: 'high',
            detail: 'Server handshake transcript signature in ML-DSA-44 (2,420 B).',
          },
        ],
      },
      {
        id: 'mtc',
        label: 'Merkle Tree Certificate (Leaf + 16-Hash Inclusion Proof)',
        badge: 'No CA chain sigs',
        badgeTone: 'ok',
        sublabel:
          'Replaces intermediate cert + CA signatures with a log2(N) SHA-256 inclusion path.',
        segments: [
          {
            id: 'mtc-pk',
            label: 'Leaf ML-DSA-44 public key',
            bytes: 1312,
            tone: 'info',
            detail: 'Only the server leaf public key is transmitted (1,312 B).',
          },
          {
            id: 'mtc-proof',
            label: 'Merkle inclusion proof (16 × 32 B)',
            bytes: 512,
            tone: 'ok',
            detail:
              '16 SHA-256 sibling hashes prove inclusion in a pre-distributed landmark tree head.',
          },
          {
            id: 'mtc-cv',
            label: 'CertificateVerify signature',
            bytes: 2420,
            tone: 'medium',
            detail: 'Handshake proof still uses one ML-DSA-44 signature (2,420 B).',
          },
        ],
      },
    ]}
    note="Counts cover raw public keys, signatures, and Merkle hashes only (excluding X.509 ASN.1 metadata and TLS record framing)."
    source="FIPS 204 Table 2, RFC 8879, IETF PLANTS / Merkle Tree Certificates drafts"
  />
)

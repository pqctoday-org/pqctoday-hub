// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const HndlVsHnflDiagram: FC = () => (
  <TrustBoundaryMap
    title="Two Separate Quantum Threats: HNDL vs HNFL"
    description="Switch between confidentiality (Harvest Now, Decrypt Later) and authenticity/integrity (Harvest Now, Forge Later). Click any stage to inspect what the attacker needs and which control stops it."
    variantLabel="Threat model"
    variants={[
      {
        id: 'hndl',
        label: 'HNDL (Confidentiality)',
        summary:
          'Targets recorded encrypted traffic today. Urgent now for any data whose secrecy must outlast a future CRQC.',
        zones: [
          {
            id: 'today',
            label: '1. Today (Capture)',
            sublabel: 'Passive collection on network',
            kind: 'untrusted',
            nodes: [
              {
                id: 'capture',
                label: 'Record Encrypted Session',
                badge: 'Happening possible now',
                tone: 'critical',
                sublabel: 'TLS, VPN, or wrapped backup',
                detail:
                  'Adversary records ciphertext where RSA or ECDH established the session key and bulk data uses AES.',
                risk: 'Deletion of your own copy later does not erase ciphertext already harvested in transit.',
              },
            ],
          },
          {
            id: 'later-crqc',
            label: '2. Later (CRQC Arrival)',
            sublabel: "Shor's algorithm breaks key exchange",
            kind: 'boundary',
            nodes: [
              {
                id: 'unwrap',
                label: 'Recover Recorded Session Key',
                badge: 'Retroactive break',
                tone: 'high',
                sublabel: 'Breaks RSA / ECDH exchange',
                detail:
                  'Once a fault-tolerant CRQC breaks the recorded public-key exchange, it recovers the symmetric session key and decrypts the archived payload.',
              },
            ],
          },
          {
            id: 'defense',
            label: '3. Control Today',
            sublabel: 'Migrate key establishment first',
            kind: 'protected',
            nodes: [
              {
                id: 'mlkem',
                label: 'Hybrid or Pure ML-KEM (FIPS 203)',
                badge: 'Protects new sessions',
                tone: 'ok',
                sublabel: 'e.g. X25519MLKEM768 in TLS 1.3',
                detail:
                  'Deploying ML-KEM key establishment prevents future decryption of newly captured traffic.',
              },
            ],
          },
        ],
      },
      {
        id: 'hnfl',
        label: 'HNFL (Signatures & Trust)',
        summary:
          'Targets authenticity and integrity. Needs nothing captured today because public keys are already public; long-lived signing keys and archived-signature evidence are separate questions.',
        zones: [
          {
            id: 'today-pub',
            label: '1. Today (Public Key Known)',
            sublabel: 'No secret ciphertext needed',
            kind: 'untrusted',
            nodes: [
              {
                id: 'pubkey',
                label: 'Public Verification Key in Trust Store',
                badge: 'Already public',
                tone: 'warn',
                sublabel: 'Root CAs, firmware & code-signing keys',
                detail:
                  'Unlike HNDL, a signature attacker does not need to record private traffic today—public keys are distributed widely in certificates and firmware.',
              },
            ],
          },
          {
            id: 'later-forge',
            label: '2. Later (CRQC Arrival)',
            sublabel: 'Derive private signing key',
            kind: 'boundary',
            nodes: [
              {
                id: 'forge',
                label: 'Forge New Artifacts as Signer',
                badge: 'Impersonation',
                tone: 'critical',
                sublabel: 'Rogue certs, updates, documents',
                detail:
                  'Any classical signing key still trusted when a CRQC exists can be used to sign new malicious firmware, certificates, or documents.',
                risk: 'Old archived signatures are a separate question: they stay verifiable only if trusted timestamps (RFC 3161 / RFC 4998) were preserved and renewed.',
              },
            ],
          },
          {
            id: 'sig-defense',
            label: '3. Controls Before CRQC',
            sublabel: 'Migrate trust anchors & evidence',
            kind: 'protected',
            nodes: [
              {
                id: 'mldsa',
                label: 'ML-DSA (FIPS 204) / SLH-DSA (FIPS 205)',
                badge: 'Signing migration',
                tone: 'ok',
                sublabel: 'Plus renewed timestamp archives',
                detail:
                  'Move long-lived PKI hierarchies, firmware roots, and code-signing keys to PQC signatures before a CRQC arrives, and maintain RFC 3161/4998 evidence for archived records.',
              },
            ],
          },
        ],
      },
    ]}
    source="FIPS 203, FIPS 204, FIPS 205, RFC 3161, RFC 4998"
  />
)

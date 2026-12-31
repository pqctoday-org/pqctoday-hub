// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ClaimScopeLadder } from '@/components/grammar'

export const VerificationVisibilityLadder: FC = () => (
  <ClaimScopeLadder
    title="TLS 1.3 Migration Verification Visibility Ladder"
    description="A system is migrated when its observed behavior shows it, not when a ticket says so. Click each evidence rung to see what it proves and what remains unverified."
    rungs={[
      {
        id: 'ticket',
        rank: 'Rung 1',
        label: 'Change Ticket / Vendor Claim',
        badge: 'Assertion only',
        tone: 'critical',
        proves:
          'A change was scheduled or a vendor stated PQC support in release notes or a Hub sample export.',
        doesNotProve:
          'Does not establish that the production endpoint negotiates PQC, rejects classical fallback, or runs a validated module.',
      },
      {
        id: 'pcap',
        rank: 'Rung 2',
        label: 'Passive TLS 1.3 Network Capture (PCAP)',
        badge: 'KEX group only',
        tone: 'warn',
        proves:
          'Reveals the negotiated TLS 1.3 key-exchange group (for example X25519MLKEM768) in plaintext ClientHello/ServerHello.',
        doesNotProve:
          'TLS 1.3 encrypts server Certificate and CertificateVerify messages, so passive capture cannot verify certificate or handshake signatures.',
      },
      {
        id: 'active-probe',
        rank: 'Rung 3',
        label: 'Active Probe + Negative Fallback Test',
        badge: 'Negotiation + refusal',
        tone: 'info',
        proves:
          'Confirms the server negotiates the target hybrid or PQC group AND refuses classical-only TLS 1.3 groups and TLS 1.2 fallback.',
        doesNotProve:
          'Alone does not confirm every backend peer, internal client, or module FIPS 140-3 certificate status.',
      },
      {
        id: 'client-log-cmvp',
        rank: 'Rung 4',
        label: 'Client Handshake Log + Active CMVP Check',
        badge: 'Full observed closure',
        tone: 'ok',
        proves:
          'Verifies both key exchange and encrypted Certificate/CertificateVerify signatures from client logs alongside active CMVP certificate, version, and operational environment.',
        doesNotProve:
          'Point-in-time closure still requires standing SOC drift detection and CBOM monitoring to prevent regressions.',
      },
    ]}
    note="Use your own scanner, capture tool, and CMVP lookup for production evidence; Hub sample exports are educational only."
    source="NIST CSWP 48 (draft), NIST IR 8547 (final, Oct 2026), RFC 8446 TLS 1.3 handshake encryption"
  />
)

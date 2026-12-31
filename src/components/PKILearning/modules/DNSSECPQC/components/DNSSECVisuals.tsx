// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ClaimScopeLadder,
  ProportionalByteBar,
  type ByteBarRow,
  type ClaimLadderRung,
} from '@/components/grammar/infographics'
import { getAlgorithm } from '@/data/algorithmProperties'
import { DNS_UDP_LIMIT_BYTES } from '../data/dnssecConstants'

const ecdsa = getAlgorithm('ECDSA P-256')
const rsa = getAlgorithm('RSA-2048')
const mldsa44 = getAlgorithm('ML-DSA-44')
const slh128s = getAlgorithm('SLH-DSA-SHA2-128s')

const DNSSEC_SIZE_ROWS: ByteBarRow[] = [
  {
    id: 'ecdsa-p256',
    label: 'ECDSA P-256',
    sublabel: 'Classical RFC 6605 baseline · quantum-vulnerable',
    badge: 'Fits UDP',
    badgeTone: 'ok',
    segments: [
      {
        id: 'ecdsa-sig',
        label: 'RRSIG signature',
        bytes: ecdsa.signatureOrCiphertextBytes,
        tone: 'ok',
        detail:
          'One of the compact classical DNSSEC options in wide deployment; fits comfortably below the 1,232 B UDP payload limit alongside DNS headers and answer records.',
      },
    ],
  },
  {
    id: 'rsa-2048',
    label: 'RSA-2048',
    sublabel: 'Classical DNSSEC baseline · quantum-vulnerable',
    badge: 'Fits UDP',
    badgeTone: 'ok',
    segments: [
      {
        id: 'rsa-sig',
        label: 'RRSIG signature',
        bytes: rsa.signatureOrCiphertextBytes,
        tone: 'info',
        detail:
          'Commonly deployed classical DNSSEC signature; fits inside a single 1,232 B UDP datagram for typical responses.',
      },
    ],
  },
  {
    id: 'mldsa44-rrsig',
    label: 'ML-DSA-44 RRSIG',
    sublabel: 'IANA algorithm 18 (MLDSA44) · draft-westerbaan-dnssec-mldsa-05',
    badge: 'Exceeds UDP limit',
    badgeTone: 'warn',
    segments: [
      {
        id: 'mldsa44-sig',
        label: 'RRSIG signature',
        bytes: mldsa44.signatureOrCiphertextBytes,
        tone: 'warn',
        detail: `A single ${mldsa44.signatureOrCiphertextBytes.toLocaleString('en-US')} B ML-DSA-44 RRSIG exceeds the ${DNS_UDP_LIMIT_BYTES.toLocaleString('en-US')} B conservative UDP ceiling (and the 1,400 B RFC 9715 upper recommendation), prompting TC=1 truncation and TCP retry.`,
      },
    ],
  },
  {
    id: 'mldsa44-dnskey-rrsig',
    label: 'ML-DSA-44 DNSKEY + RRSIG',
    sublabel: 'Zone key query response carrying both public key and self-signature',
    badge: 'TCP required',
    badgeTone: 'high',
    segments: [
      {
        id: 'mldsa44-pk',
        label: 'DNSKEY public key',
        bytes: mldsa44.publicKeyBytes,
        tone: 'info',
        detail: `${mldsa44.publicKeyBytes.toLocaleString('en-US')} B ML-DSA-44 public key carried in the DNSKEY RRset (before any co-published classical keys during transition).`,
      },
      {
        id: 'mldsa44-dnskey-sig',
        label: 'RRSIG signature',
        bytes: mldsa44.signatureOrCiphertextBytes,
        tone: 'high',
        detail: `${mldsa44.signatureOrCiphertextBytes.toLocaleString('en-US')} B RRSIG authenticating the DNSKEY RRset, pushing the response well over UDP limits.`,
      },
    ],
  },
  {
    id: 'slh-dsa-128s',
    label: 'SLH-DSA-SHA2-128s RRSIG',
    sublabel: 'Raw stateless hash-based signature (without Merkle Tree Ladder amortization)',
    badge: 'Raw sig · TCP',
    badgeTone: 'critical',
    segments: [
      {
        id: 'slh-sig',
        label: 'RRSIG signature',
        bytes: slh128s.signatureOrCiphertextBytes,
        tone: 'critical',
        detail: `A raw ${slh128s.signatureOrCiphertextBytes.toLocaleString('en-US')} B SLH-DSA-SHA2-128s signature is over 6× the conservative UDP limit; Merkle Tree Ladder proposals aim to amortize this cost across queries but remain individual drafts.`,
      },
    ],
  },
]

export const DnssecSignatureSizeVisual: FC = () => (
  <ProportionalByteBar
    title="DNSSEC Cryptographic Payload Sizes vs Conservative UDP Ceiling"
    description="Click any bar segment to compare classical and post-quantum DNSSEC signature/key sizes against the 1,232 B UDP payload limit."
    rows={DNSSEC_SIZE_ROWS}
    unit="B"
    referenceLine={{
      value: DNS_UDP_LIMIT_BYTES,
      label: 'Conservative DNS UDP ceiling',
    }}
    note="Raw cryptographic key and signature bytes only; responses exceeding the 1,232 B conservative ceiling set TC=1 → TCP retry. Complete DNS replies also include wire headers, owner names, RRsets, and any classical transition records. RFC 9715 recommends up to 1,400 B for UDP."
    source="FIPS 204, FIPS 205, RFC 6605, RFC 9715, draft-westerbaan-dnssec-mldsa-05"
  />
)

const DNSSEC_READINESS_RUNGS: ClaimLadderRung[] = [
  {
    id: 'resolver-validation',
    rungNumber: 1,
    label: '1.1.1.1 Resolver Validation',
    badge: 'Pilot live',
    tone: 'ok',
    proves:
      'A production public resolver (Cloudflare 1.1.1.1) validates ML-DSA-44 (algorithm 18) RRSIG records by default against signed test zones such as valid.mldsa44.dnstest.dev.',
    doesNotProve:
      'Does not establish that production zones, TLD registries, registrars, or the DNS root are signed with a post-quantum algorithm.',
    checkHow:
      'Query valid.mldsa44.dnstest.dev with delv +vtrace or dig +dnssec against a validating resolver and inspect the returned algorithm number (18).',
  },
  {
    id: 'authoritative-signing',
    rungNumber: 2,
    label: 'Authoritative Zone Signing',
    badge: 'Vendor roadmap',
    tone: 'info',
    proves:
      'An authoritative DNS provider can generate, rotate, and serve ML-DSA-44 DNSKEY and RRSIG records with proper TC=1 TCP fallback handling.',
    doesNotProve:
      'Does not by itself establish a validated chain of trust from the parent TLD unless the registrar and registry also accept algorithm-18 DS records.',
    checkHow:
      'Check authoritative DNS server release notes and test dig +dnssec +bufsize=1232 +ignore against a staging zone to verify TC=1 and TCP retry behavior.',
  },
  {
    id: 'registrar-tld-ds',
    rungNumber: 3,
    label: 'Registrar & TLD DS Delegation',
    badge: 'Ecosystem gap',
    tone: 'warn',
    proves:
      'Registrars and parent TLD registries accept and publish algorithm-18 DS records so validating resolvers can link a child zone into the DNSSEC hierarchy.',
    doesNotProve:
      'Does not protect the upper chain against a quantum adversary while the DNS root and parent TLD zones still sign with classical RSA or ECDSA.',
    checkHow:
      'Run dig +short DS on your zone and confirm with your registrar whether EPP/API workflows accept DNSSEC algorithm number 18.',
  },
  {
    id: 'root-ksk-anchor',
    rungNumber: 4,
    label: 'Post-Quantum DNS Root KSK Anchor',
    badge: 'No date set',
    tone: 'critical',
    proves:
      'End-to-end post-quantum DNSSEC authenticity from the root trust anchor through every delegation down to leaf zones, closing downgrade paths across the full chain.',
    doesNotProve:
      'Not scheduled by any single vendor roadmap; ICANN is reassessing its separate classical ECDSA root algorithm rollover proposal and has set no date for a post-quantum root KSK.',
    checkHow:
      'Track official ICANN/IANA Root Zone KSK announcements and IANA DNSSEC algorithm status directly rather than relying on individual vendor target dates.',
  },
]

export const DnssecReadinessLadderVisual: FC = () => (
  <ClaimScopeLadder
    title="Post-Quantum DNSSEC Readiness Scope: What Each Milestone Establishes"
    description="Select each rung to distinguish resolver validation pilots from full end-to-end post-quantum DNSSEC trust from the root anchor down."
    rungs={DNSSEC_READINESS_RUNGS}
    defaultSelectedId="resolver-validation"
    source="Cloudflare 1.1.1.1 ML-DSA-44 pilot (10 Sep 2026), ICANN Root KSK reassessment (21 Dec 2026), IANA DNSSEC Algorithm Numbers"
  />
)

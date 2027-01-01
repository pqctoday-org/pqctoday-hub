// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { AACS_EDITION, CI_PLUS_EDITION, LADDER_RUNGS, NIST_TRANSITION } from '../data/ladderData'
import { EDITIONS } from '../data/editionData'
import { C2PA_ALLOWED, C2PA_EDITION } from '../data/provenanceData'
import { RFC_10024 } from '../data/streamingData'
import { LINKS } from '../data/leverData'

function buildMediaDrmZones(): TrustBoundaryZone[] {
  const aacsPublicRungs = LADDER_RUNGS.filter((r) => r.scheme === 'AACS' && r.kind === 'public-key')
  const ciPlusPublicRungs = LADDER_RUNGS.filter(
    (r) => r.scheme === 'CI Plus' && r.kind === 'public-key'
  )
  const mlDsaAllowed = C2PA_ALLOWED.filter((a) => a.family === 'ML-DSA').map((a) => a.label)

  return [
    {
      id: 'media-aacs',
      label: 'Disc Key Ladder — AACS Rev 0.953',
      sublabel: 'Symmetric AES-128 key tree with ECDSA (SHA-1) MKB & Bus Key exchange',
      badge: '2 key tiers',
      kind: 'boundary',
      nodes: [
        {
          id: 'media-aacs-sym',
          label: 'Device Key Tree & Media Key (AES-128)',
          sublabel: '128-bit Device Keys → AES-G3 Processing Keys → Subset-Difference MKB',
          badge: 'Symmetric',
          tone: 'ok',
          detail:
            'The Device Key tree, Processing Keys, and Media Key are built on AES-128 (NIST IR 8547 Table 6 Category 1).',
          risk: 'Compromised Device Keys are revoked by issuing an updated Media Key Block from AACS LA.',
        },
        {
          id: 'media-aacs-pk',
          label: `Public-Key Rungs (${aacsPublicRungs.length} rungs)`,
          sublabel: 'ECDSA (160-bit curve, SHA-1) MKB signature & Bus Key exchange',
          badge: 'Tables 2 & 4',
          tone: 'critical',
          detail: `${AACS_EDITION} signs the Media Key Block and drive/host Bus Key exchange with ECDSA over a 160-bit curve with SHA-1.`,
          risk: '160-bit ECDSA is already below NIST SP 800-57’s 112-bit classical floor, and edition Rev 0.953 does not mention quantum computing.',
        },
      ],
    },
    {
      id: 'media-ciplus',
      label: 'Broadcast CAM-to-Host — CI Plus v1.3.2',
      sublabel: 'Plug-in CICAM to TV/STB host content control',
      badge: '2 link layers',
      kind: 'boundary',
      nodes: [
        {
          id: 'media-ciplus-pk',
          label: `Authentication & DH (${ciPlusPublicRungs.length} public-key rungs)`,
          sublabel: 'RSASSA-PSS (2048-bit RSA, SHA-1 certs) + 2048-bit Diffie-Hellman',
          badge: 'Tables 2 & 4',
          tone: 'critical',
          detail: `${CI_PLUS_EDITION} uses 2048-bit RSA with SHA-1 for certificate signatures (SHA-256 for derived values) and 2048-bit DH key negotiation.`,
          risk: 'Both RSA and finite-field DH appear in NIST IR 8547 Tables 2 and 4; Host Revocation (SOCRL) is per Service Operator.',
        },
        {
          id: 'media-ciplus-scram',
          label: 'Content Scramblers (DES-56-ECB / AES-128-CBC)',
          sublabel:
            'DES-56-ECB mandatory in 2015 spec; AES-128-CBC optional for CICAM / mandatory for HD hosts',
          badge: 'Spec ≠ advice',
          tone: 'warn',
          detail:
            'Compliance with the 2015 edition required DES-56-ECB support, though NIST withdrew DES in 2005 for classical weakness.',
          risk: 'Check the product’s current CI Plus edition and whether DES-56 can be disabled.',
        },
      ],
    },
    {
      id: 'media-streaming',
      label: 'Streaming Transport vs Internal DRM — RFC 10024 & ECP v1.4',
      sublabel: 'Separate transport key agreement from internal DRM license cryptography',
      badge: '2 streaming layers',
      kind: 'external',
      nodes: [
        {
          id: 'media-tls-10024',
          label: 'TLS 1.3 Hybrid Transport (RFC 10024)',
          sublabel: RFC_10024.mechanisms.join(', '),
          badge: 'Standards Track',
          tone: 'ok',
          detail: RFC_10024.summary,
          risk: 'Protects the transport channel only; internal DRM license encryption and device credentials are a separate layer.',
        },
        {
          id: 'media-ecp-drm',
          label: 'Internal DRM Licenses & MovieLabs ECP v1.4',
          sublabel: 'ECP asks for hardware root, revocation, watermarking & AES-128+',
          badge: 'Separate layer',
          tone: 'warn',
          detail:
            'ECP asks that operators be able to restrict content when devices stop receiving security updates; Microsoft documents PlayReady P-256 ElGamal/ECDSA, and a 2023 survey notes classical RSA/ECC across Widevine, FairPlay, and PlayReady.',
          risk: 'ECP v1.4 does not mention quantum computing, and each studio decides which practices it adopts.',
        },
      ],
    },
    {
      id: 'media-c2pa',
      label: 'Content Provenance — C2PA v2.5',
      sublabel: `${C2PA_EDITION} (October 2026) COSE_Sign1 claim signatures`,
      badge: '2 provenance rules',
      kind: 'protected',
      nodes: [
        {
          id: 'media-c2pa-allowed',
          label: `Allowed Signatures (${C2PA_ALLOWED.length} entries)`,
          sublabel: `${mlDsaAllowed.join(', ')} + ECDSA, RSASSA-PSS, EdDSA (Ed25519 only)`,
          badge: 'ML-DSA allowed',
          tone: 'ok',
          detail:
            'Version 2.5 adds ML-DSA-44, ML-DSA-65, and ML-DSA-87 (RFC 9964 COSE IDs -48, -49, -50) while allowing Ed25519 only for EdDSA.',
          risk: 'The deprecated list is empty and C2PA 2.5 sets no classical deprecation date.',
        },
        {
          id: 'media-c2pa-chain',
          label: 'Off-List Algorithms & Full Trust Chain',
          sublabel: 'SLH-DSA not on 2.5 list · C2PA Trust List, TSA sigTst2 & OCSP',
          badge: 'Chain scope',
          tone: 'info',
          detail:
            'SLH-DSA (FIPS 205) is not on the C2PA 2.5 allowed list (its COSE draft is not yet an RFC), and SHA-3 is omitted.',
          risk: 'Allowing ML-DSA in claim signatures still requires PQC-capable signer certificates, TSA trust lists, and OCSP revocation.',
        },
      ],
    },
  ]
}

function buildMediaEditionRungs(): ClaimLadderRung[] {
  const silentNames = EDITIONS.filter((e) => !e.mentionsQuantum)
    .map((e) => e.name)
    .join(', ')

  return [
    {
      id: 'media-rung-silent',
      rungNumber: 1,
      label: 'Document Silence on Quantum',
      badge: `${EDITIONS.filter((e) => !e.mentionsQuantum).length} silent editions`,
      tone: 'mute',
      proves: `The held editions of ${silentNames} contain no mention of quantum computing.`,
      doesNotProve:
        'Does not prove whether any licensor, studio, or standards body has a private migration plan or newer unexamined edition.',
      checkHow:
        'Record the exact specification edition and date you read before stating what it does or does not cover.',
    },
    {
      id: 'media-rung-compliance',
      rungNumber: 2,
      label: 'Specification Compliance ≠ Deployment Advice (DES-56 & SHA-1)',
      badge: 'Legacy baseline',
      tone: 'warn',
      proves:
        'CI Plus v1.3.2 mandated DES-56-ECB and SHA-1 certificate signatures, and AACS Rev 0.953 specified 160-bit ECDSA with SHA-1 for compliant devices of that era.',
      doesNotProve:
        'Does not recommend deploying DES-56 (withdrawn by NIST in 2005) or SHA-1 (disallowed in FIPS modules after 2030) in new systems.',
      checkHow:
        'Ask the vendor which newer specification edition the product implements and whether DES-56 and SHA-1 can be disabled.',
    },
    {
      id: 'media-rung-c2pa',
      rungNumber: 3,
      label: 'Post-Quantum Option Without Deprecation Date (C2PA v2.5)',
      badge: 'Opt-in PQC',
      tone: 'info',
      proves:
        'C2PA Technical Specification v2.5 adds ML-DSA-44, ML-DSA-65, and ML-DSA-87 to the allowed list for new claim signatures (with Ed25519 only for EdDSA, and SLH-DSA off the list).',
      doesNotProve:
        'Does not deprecate classical signatures or guarantee that every tool, TSA, and trust list already verifies ML-DSA manifests.',
      checkHow:
        'Inspect a signed manifest with c2patool to confirm the actual signing algorithm, TSA timestamp, and trust-list anchor.',
    },
    {
      id: 'media-rung-nist',
      rungNumber: 4,
      label: 'Cross-Reading Against NIST IR 8547 (NIST Federal Scope Only)',
      badge: 'Lesson cross-read',
      tone: 'ok',
      proves: `${NIST_TRANSITION.summary} Maps ${LINKS.length} media links to NIST IR 8547 Tables 2, 3, and 4.`,
      doesNotProve: NIST_TRANSITION.scope,
      checkHow:
        'Distinguish NIST’s federal transition schedule from the licensing and governance levers held by AACS LA, CI Plus, studios, and C2PA.',
    },
  ]
}

export const MediaDrmBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildMediaDrmZones(), [])
  return (
    <TrustBoundaryMap
      title="Media DRM, Streaming Transport & C2PA Provenance Boundaries"
      description={`Maps the cryptographic primitives and change levers across ${LINKS.length} media links: AACS, CI Plus, streaming TLS/DRM, and C2PA v2.5.`}
      zones={zones}
      crossings={[
        {
          id: 'media-cross-stream',
          from: 'media-streaming',
          to: 'media-c2pa',
          label:
            'RFC 10024 protects delivery transport; C2PA v2.5 signs asset provenance separately',
          tone: 'info',
        },
        {
          id: 'media-cross-disc',
          from: 'media-aacs',
          to: 'media-ciplus',
          label: 'Both legacy specs pair symmetric content ciphers with classical public-key rungs',
          tone: 'warn',
        },
      ]}
      note={`Each zone reflects the specific edition read (${EDITIONS.length} editions in EDITIONS, ${LADDER_RUNGS.length} key-ladder rungs). ECP asks for operator and certification controls; individual studios set deployment requirements.`}
      source="MediaDrmPQC LADDER_RUNGS, EDITIONS, C2PA_ALLOWED, RFC_10024 & LINKS"
    />
  )
}

export const MediaEditionClaimLadderVisual: FC = () => {
  const rungs = useMemo(() => buildMediaEditionRungs(), [])
  return (
    <ClaimScopeLadder
      title="Media Specification Evidence & NIST IR 8547 Cross-Reading Ladder"
      description="Separates silent legacy editions, outdated mandatory ciphers, opt-in C2PA v2.5 ML-DSA support, and NIST IR 8547’s federal-only schedule."
      rungs={rungs}
      defaultSelectedId="media-rung-nist"
      note={NIST_TRANSITION.scope}
      source={`MediaDrmPQC EDITIONS (${EDITIONS.length} editions) & NIST_TRANSITION`}
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { FIVE_G_CONSTANTS } from '../constants'

function buildFiveGKeyBoundary(): {
  zones: TrustBoundaryZone[]
  suciStepCount: number
  authStepCount: number
  provStepCount: number
} {
  const suciStepCount = FIVE_G_CONSTANTS.SUCI_STEPS_A.length
  const authStepCount = FIVE_G_CONSTANTS.AUTH_STEPS.length
  const provStepCount = FIVE_G_CONSTANTS.PROVISIONING_STEPS.length

  const ueNodes: TrustBoundaryNode[] = [
    {
      id: 'fg-ue-usim',
      label: 'USIM Secure Element',
      sublabel: 'Holds subscriber key K, OPc & EF_SUCI_Calc_Info; runs MILENAGE / TUAK (f1–f5)',
      badge: 'Operator decides',
      tone: 'ok',
      detail:
        'Stores K, OPc, and the provisioned Home Network Public Key. When the USIM indication selects USIM-based SUCI calculation, the USIM computes SUCI without exposing the key or scheme parameters to the ME.',
      risk: '5G-AKA authentication functions (f1–f5) use symmetric primitives (AES-128 in MILENAGE or Keccak in TUAK) that Shor’s algorithm does not break.',
    },
    {
      id: 'fg-ue-me',
      label: 'Phone / Mobile Equipment (ME)',
      sublabel:
        'Derives RES* from f2 (RES) and keys CK/IK → KAUSF → KSEAF → KAMF → KNASint/KNASenc & KgNB',
      badge: 'ME fallback',
      tone: 'info',
      detail:
        'Calculates SUCI when the operator configures ME calculation or when the USIM indication is absent. Uses the null-scheme (0x0, no privacy) only for unauthenticated emergency sessions, home-network configuration, or missing Home Network Public Key.',
      risk: 'Confirm the active protection scheme identifier in captured registration messages rather than assuming every SUCI is concealed.',
    },
  ]

  const radioNodes: TrustBoundaryNode[] = [
    {
      id: 'fg-air-suci',
      label: 'Over-the-Air SUCI (Profile A / Profile B)',
      sublabel:
        'Profile A: X25519 (32 B raw) · Profile B: P-256 (33 B compressed); MCC/MNC & Routing Indicator stay cleartext',
      badge: 'HNDL target',
      tone: 'critical',
      detail:
        'ECIES conceals only the subscriber MSIN via AES-128-CTR + 8 B HMAC-SHA-256 tag. The Home Network Identifier (MCC, MNC) and Routing Indicator remain readable over the air for routing.',
      risk: 'Both Profile A (X25519) and Profile B (P-256) rely on classical ECDH, creating HNDL subscriber-identity exposure if the SUCI is recorded.',
    },
    {
      id: 'fg-air-serving',
      label: 'Serving Network (SEAF / AMF / gNB)',
      sublabel: 'Checks HRES* against HXRES*; derives KSEAF → KAMF → KNAS & KgNB',
      badge: 'Symmetric air',
      tone: 'ok',
      detail:
        'The serving network verifies HRES* locally and anchors symmetric NAS and radio keys (128-NEA ciphering, 128-NIA integrity).',
      risk: 'Air-interface 128-NEA/128-NIA ciphering and integrity algorithms are symmetric and have no public-key exchange broken by Shor’s algorithm.',
    },
    {
      id: 'fg-air-profile-c',
      label: 'Proposed Profile C Envelope (Research / Demo)',
      sublabel: 'ML-KEM-768 (1,184 B pk / 1,088 B ct) · PSC1 sample: 1,116 B pure / 1,148 B hybrid',
      badge: 'Not in TS 33.501',
      tone: 'warn',
      detail:
        'TS 33.501 reserves proprietary scheme IDs 0xC–0xF capped at 3,000 octets plus input length. The playground’s Profile C and PSC1 envelope are educational samples, not adopted 3GPP profiles.',
      risk: 'Do not deploy experimental combiners in production; wait for finalized 3GPP Rel-20 normative SUCI profiles.',
    },
  ]

  const homeNodes: TrustBoundaryNode[] = [
    {
      id: 'fg-hn-sidf',
      label: 'UDM / SIDF Deconcealment',
      sublabel: `Holds long-lived Home Network Private Key (${suciStepCount} SUCI flow steps)`,
      badge: 'Static HN key',
      tone: 'critical',
      detail:
        'Re-derives Z with the Home Network Private Key, verifies the truncated 8 B MAC tag before decrypting, and recovers SUPI.',
      risk: 'Because the UE’s ephemeral key pairs with a long-lived Home Network Private Key, later compromise of that private key (or breaking ECDH with a CRQC) recovers recorded SUCIs.',
    },
    {
      id: 'fg-hn-ausf',
      label: 'AUSF / ARPF Mutual Auth',
      sublabel: `Derives XRES* & KAUSF; verifies received RES* (${authStepCount} workshop steps)`,
      badge: 'Home check',
      tone: 'ok',
      detail:
        'The home network computes expected response XRES* and confirms the subscriber’s RES* after SEAF checks pass, preventing replay of earlier challenges.',
      risk: 'Symmetric MILENAGE/TUAK mutual authentication resists Shor’s algorithm; focus PQC upgrades on asymmetric concealment and transport.',
    },
    {
      id: 'fg-hn-prov',
      label: 'SIM Provisioning & Batch Transport',
      sublabel: `${provStepCount} illustrative steps: K & OPc generation, USIM write, transport & import`,
      badge: 'TLS/SFTP HNDL',
      tone: 'warn',
      detail:
        'AES record encryption protects key files symmetrically, but GSMA PQ.03 notes that operator-to-UICC-vendor delivery commonly runs over TLS or SFTP links.',
      risk: 'Classical TLS/SFTP key exchange and master-key transfers between operator and SIM vendor face HNDL exposure until upgraded to PQC key exchange.',
    },
  ]

  const zones: TrustBoundaryZone[] = [
    {
      id: 'fg-zone-ue',
      label: 'UE Boundary (USIM & Phone ME)',
      sublabel:
        'Operator USIM flag decides whether USIM or ME computes SUCI; symmetric 5G-AKA core',
      badge: `${ueNodes.length} components`,
      kind: 'protected',
      nodes: ueNodes,
    },
    {
      id: 'fg-zone-air',
      label: 'Radio Air Interface & Serving Network',
      sublabel: 'SUCI over-the-air concealment vs symmetric CK/IK → KAUSF → KSEAF → KAMF hierarchy',
      badge: `${radioNodes.length} surfaces`,
      kind: 'external',
      nodes: radioNodes,
    },
    {
      id: 'fg-zone-home',
      label: 'Home Network (SIDF / AUSF) & Provisioning',
      sublabel: 'Long-lived SIDF deconcealment key, AUSF XRES* check & vendor key-batch transport',
      badge: `${homeNodes.length} components`,
      kind: 'boundary',
      nodes: homeNodes,
    },
  ]

  return { zones, suciStepCount, authStepCount, provStepCount }
}

function buildFiveGPqcReadinessLadder(): {
  rungs: ClaimLadderRung[]
  profileCStepCount: number
} {
  const profileCStepCount = FIVE_G_CONSTANTS.SUCI_STEPS_C.length

  const rungs: ClaimLadderRung[] = [
    {
      id: 'fg-rung-ts33501',
      rungNumber: 1,
      label: 'Adopted 3GPP TS 33.501 (Rel-19 V19.7.0 / Rel-20 V20.3.0)',
      badge: 'Normative standard',
      tone: 'ok',
      proves:
        'Defines null-scheme (0x0), ECIES Profile A (X25519, 32 B), ECIES Profile B (P-256, 33 B compressed), and operator-proprietary scheme IDs 0xC–0xF up to 3,000 octets plus input.',
      doesNotProve:
        'Contains no adopted normative post-quantum SUCI profile in either Release 19 V19.7.0 or Release 20 V20.3.0.',
      checkHow:
        '3GPP TS 33.501 Annex C protection-scheme table and captured registration message scheme IDs.',
    },
    {
      id: 'fg-rung-tr33703',
      rungNumber: 2,
      label: '3GPP TR 33.703 Study (V20.1.0) & Rel-20 Work Item',
      badge: 'Active 3GPP study',
      tone: 'info',
      proves:
        'Concludes 3GPP should add at least one post-quantum-only and at least one hybrid SUCI profile, tracked by the Release 20 “Post-quantum Cryptography Migration for SUCI” work item through 3 March 2027.',
      doesNotProve:
        'A study conclusion is not a finalized specification or implementable wire profile; algorithm parameters and KDF bindings remain to be specified.',
      checkHow: '3GPP TR 33.703 V20.1.0 (September 2026) and Rel-20 work-item status record.',
    },
    {
      id: 'fg-rung-academic',
      rungNumber: 3,
      label: 'Academic Research Proposal (Khan, Purification & Chang, 2025)',
      badge: 'Research paper',
      tone: 'warn',
      proves:
        'Demonstrates a research design (“Profile C”) replacing ECIES ECDH with ML-KEM (Kyber-512) for subscriber-identity concealment.',
      doesNotProve:
        'Does not establish 3GPP standardization, standardized KDF/test vectors, or hybrid combiner security proofs.',
      checkHow: 'Published paper (Information 2025, 16, 617) proposing KEM-based SUCI concealment.',
    },
    {
      id: 'fg-rung-playground',
      rungNumber: 4,
      label: `Hub Playground Educational Construction (${profileCStepCount} steps)`,
      badge: 'Teaching sample',
      tone: 'neutral',
      proves:
        'Demonstrates the end-to-end SoftHSMv3 data flow of ML-KEM-768 and a sample PSC1 envelope (1,116 B pure / 1,148 B hybrid) in the browser.',
      doesNotProve:
        'Uses a simplified SHA-256(Z_ecdh ‖ Z_kem) combiner that has no security analysis and is not evidence that Z stays secret if one component fails; NIST SP 800-227 §4.6.3 notes that hashing only two shared secrets does not preserve IND-CCA security whatever the KDF.',
      checkHow:
        'NIST SP 800-227 §4.6.3 guidance recommending combiners that bind ciphertexts, public keys, and domain separators.',
    },
  ]

  return { rungs, profileCStepCount }
}

export const FiveGKeyBoundaryVisual: FC = () => {
  const { zones, suciStepCount, authStepCount, provStepCount } = useMemo(
    () => buildFiveGKeyBoundary(),
    []
  )
  return (
    <TrustBoundaryMap
      title="5G UE, Air Interface & Home Network Cryptographic Boundaries"
      description="Maps SUCI concealment (asymmetric ECDH HNDL exposure) against symmetric 5G-AKA key derivation (CK/IK → KAUSF → KSEAF → KAMF → KNAS/KgNB) and SIM provisioning transport."
      zones={zones}
      crossings={[
        {
          id: 'fg-cross-suci',
          from: 'fg-zone-ue',
          to: 'fg-zone-air',
          label:
            'SUCI over the air (Profile A 32 B X25519 / Profile B 33 B P-256; MCC/MNC readable)',
          tone: 'critical',
        },
        {
          id: 'fg-cross-sidf',
          from: 'fg-zone-air',
          to: 'fg-zone-home',
          label: 'SIDF deconceals SUCI; AUSF verifies RES* against XRES* and anchors KAUSF',
          tone: 'info',
        },
        {
          id: 'fg-cross-prov',
          from: 'fg-zone-home',
          to: 'fg-zone-ue',
          label: 'Factory SIM personalization & operator-vendor TLS/SFTP key batch transport',
          tone: 'warn',
        },
      ]}
      note={`Maps all three workshop flows in FIVE_G_CONSTANTS: SUCI (${suciStepCount} steps), 5G-AKA (${authStepCount} steps), and SIM provisioning (${provStepCount} illustrative steps).`}
      source={`FiveG FIVE_G_CONSTANTS (SUCI ${suciStepCount}, Auth ${authStepCount}, Provisioning ${provStepCount})`}
    />
  )
}

export const FiveGPqcReadinessLadderVisual: FC = () => {
  const { rungs, profileCStepCount } = useMemo(() => buildFiveGPqcReadinessLadder(), [])
  return (
    <ClaimScopeLadder
      title="5G Post-Quantum SUCI Standards vs Research & Demo Ladder"
      description="Separates adopted 3GPP TS 33.501 profiles from active Release 20 study work, academic proposals, and this playground’s educational Profile C construction."
      rungs={rungs}
      note={`Profile C (${profileCStepCount} workshop steps) is a teaching sample built for this playground — verify the current 3GPP TS 33.501 version record before deployment planning.`}
      source="3GPP TS 33.501, TR 33.703 (V20.1.0), NIST SP 800-227 §4.6.3 & FIVE_G_CONSTANTS"
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import {
  COMPARED_LMS,
  COMPARED_XMSS,
  bytesLabel,
  lmsPublicKeyBytes,
  lmsSignatureBytes,
  xmssPublicKeyBytes,
  xmssSignatureBytes,
} from '../data/signatureSizes'
import { HSS_FRAMING_BYTES } from '../data/statefulSigsConstants'

function buildStatefulSignerZones(): TrustBoundaryZone[] {
  const lms192Pk = lmsPublicKeyBytes(COMPARED_LMS.m)
  const lms256Pk = lmsPublicKeyBytes(32)
  const hss256Pk = lms256Pk + HSS_FRAMING_BYTES
  const lms192Sig = lmsSignatureBytes(
    COMPARED_LMS.n,
    COMPARED_LMS.p,
    COMPARED_LMS.m,
    COMPARED_LMS.h
  )
  const xmss192Pk = xmssPublicKeyBytes(COMPARED_XMSS.n)
  const xmss192Sig = xmssSignatureBytes(COMPARED_XMSS.n, COMPARED_XMSS.len, COMPARED_XMSS.h)

  const signerNodes: TrustBoundaryNode[] = [
    {
      id: 'ss-ots-leaves',
      label: 'Non-Exportable OTS Leaf Keys & Internal Entropy',
      sublabel: 'SP 800-208 §8.1 & IG C.N: no key export, no backup import, no internal cloning',
      badge: 'One-time use',
      tone: 'critical',
      detail:
        'Each Merkle leaf is a one-time signature (LM-OTS or WOTS+) key pair bound to a unique leaf index. Reusing a leaf reveals extra hash-chain values across signatures, breaking the one-time guarantee and compromising the key.',
      risk: 'VM snapshots, backup restores, or cloned HSM images that roll back the leaf index violate SP 800-208 §8.1 and IG C.N Resolution 3/7.',
    },
    {
      id: 'ss-nvram-counter',
      label: 'Atomic NVRAM Monotonic Leaf Counter',
      sublabel: 'Updated in non-volatile memory BEFORE releasing any signature (IG C.N Res. 12)',
      badge: 'Persist first',
      tone: 'warn',
      detail:
        'The hardware module must advance and persist the leaf index (or reserve a batch range) in non-volatile memory before exporting the signature or accepting the next sign call.',
      risk: 'If a module crashes before committing state or restores an older counter, the next signature reuses a spent OTS leaf.',
    },
  ]

  const verifierNodes: TrustBoundaryNode[] = [
    {
      id: 'ss-root-pk',
      label: 'Compact Merkle Root Public Key (Stateless)',
      sublabel: `Bare LMS: ${bytesLabel(lms192Pk)} (SHA-256/192) / ${bytesLabel(lms256Pk)} (SHA-256); +${HSS_FRAMING_BYTES} B HSS framing = ${bytesLabel(hss256Pk)} in PKCS#11`,
      badge: 'No verifier state',
      tone: 'ok',
      detail: `Verifiers store only the compact root public key — ${bytesLabel(lms192Pk)} for SHA-256/192 or ${bytesLabel(lms256Pk)} for SHA-256 (${bytesLabel(hss256Pk)} with ${HSS_FRAMING_BYTES} B PKCS#11 HSS level-count framing), and ${bytesLabel(xmss192Pk)} for ${COMPARED_XMSS.name}.`,
      risk: 'Keep bare RFC 8554 sizes distinct from PKCS#11 HSS-wrapped outputs (+4 B framing on both public key and signature).',
    },
    {
      id: 'ss-auth-path',
      label: 'OTS Signature + Sibling Authentication Path',
      sublabel: `${COMPARED_LMS.name}: ${bytesLabel(lms192Sig)} · ${COMPARED_XMSS.name}: ${bytesLabel(xmss192Sig)}`,
      badge: 'Hash recompute',
      tone: 'info',
      detail:
        'Each signature carries the leaf index, OTS chain outputs, and sibling hashes from the leaf to the root. The verifier hashes upward to confirm the computed root matches the trusted public key.',
      risk: 'Stateless verification cannot detect on its own if a compromised signer later reuses a leaf unless signatures are logged and monitored.',
    },
  ]

  return [
    {
      id: 'ss-hardware-signer',
      label: 'FIPS 140-3 L3+ Hardware Signer Boundary',
      sublabel: 'SP 800-208 §8.1 / IG C.N: hardware state isolation, no backup import or cloning',
      badge: `${signerNodes.length} stateful controls`,
      kind: 'protected',
      nodes: signerNodes,
    },
    {
      id: 'ss-stateless-verifier',
      label: 'Stateless Verifier Boundary',
      sublabel: 'Pure hash verification against compact Merkle root public key (SP 800-208 §8.2)',
      badge: `${verifierNodes.length} verify artifacts`,
      kind: 'external',
      nodes: verifierNodes,
    },
  ]
}

function buildStatefulEvidenceRungs(): ClaimLadderRung[] {
  return [
    {
      id: 'ss-rung-acvp',
      rungNumber: 1,
      label: 'CAVP ACVP LMS Algorithm Functional Tests (AFT)',
      badge: 'LMS only today',
      tone: 'info',
      proves:
        'Correctness of LMS keyGen, sigGen, and sigVer (plus prerequisite hash/XOF algorithms) against ACVP test vectors with matching M = N hash parameters.',
      doesNotProve:
        'ACVP explicitly does not test private-key non-exportability or inability to reuse OTS leaf pairs; no ACVP specification is published yet for XMSS, XMSS^MT, or HSS.',
      checkHow:
        'Check NIST CAVP certificates for the exact LMS/LM-OTS parameter modes and prerequisite SHA-256 or SHAKE algorithms.',
    },
    {
      id: 'ss-rung-casts',
      rungNumber: 2,
      label: 'Pre-Operational CASTs & Key-ID PCT (IG 10.3.A)',
      badge: 'Module self-tests',
      tone: 'info',
      proves:
        'Cryptographic Algorithm Self-Tests run before first operational use (exercising a supported tree height and required hash functions) and Pairwise Consistency Tests confirm shared key IDs (I for LMS, SEED for XMSS).',
      doesNotProve:
        'Self-tests confirm functional integrity on startup, not physical tamper resistance or crash-safe monotonic state updates.',
      checkHow:
        'Verify the module Security Policy lists LMS/HSS or XMSS CASTs and key-identifier PCTs per FIPS 140-3 IG 10.3.A.',
    },
    {
      id: 'ss-rung-lab-state',
      rungNumber: 3,
      label: 'Accredited Lab State & Physical Testing (SP 800-208 §8.1 / IG C.N)',
      badge: 'Hardware L3+ test',
      tone: 'warn',
      proves:
        'Accredited lab hands-on testing (not paperwork alone) verifying FIPS 140-3 Level 3+ physical security, non-modifiable/limited OE, no key export/backup import/cloning, and NVRAM leaf-index update before signature release.',
      doesNotProve:
        'Does not apply to software or hybrid software modules (excluded by IG C.N Res. 9), and does not cover components outside the module boundary.',
      checkHow:
        'Review the CMVP FIPS 140-3 Level 3+ certificate, module type (hardware / firmware / hybrid firmware), and SP 800-208 §8.1 conformance statements.',
    },
    {
      id: 'ss-rung-cnsa-split',
      rungNumber: 4,
      label: 'CNSA 2.0 NSS Signer vs Verifier Split',
      badge: 'Single-tree only',
      tone: 'ok',
      proves:
        'Applies NSA CNSA 2.0 FAQ v2.2 rules: single-tree LMS (SHA-256/192 recommended) or XMSS only (no HSS/XMSS^MT, no SLH-DSA); CAVP suffices for verify-only code, while NSS signers require CMVP-validated SP 800-208 hardware with no waivers.',
      doesNotProve:
        'Having one hardware module does not give availability after hardware failure — NSS deployments must provision multiple independent single-tree public keys on separate modules.',
      checkHow:
        'Confirm whether your product is verify-only (CAVP) or an NSS signer (CMVP hardware), and verify verifiers trust backup single-tree root keys.',
    },
  ]
}

export const StatefulSignerBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildStatefulSignerZones(), [])
  return (
    <TrustBoundaryMap
      title="Stateful Hash-Based Signing vs Stateless Verification Boundaries"
      description="Contrasts the strict hardware state controls required on the SP 800-208 signer (non-exportable OTS leaves + atomic NVRAM counter) with the stateless hash-only verifier."
      zones={zones}
      crossings={[
        {
          id: 'ss-cross-root',
          from: 'ss-hardware-signer',
          to: 'ss-stateless-verifier',
          label:
            'Publish Merkle root public key (48 B SHA-256/192 or 56 B SHA-256; +4 B HSS framing)',
          tone: 'ok',
        },
        {
          id: 'ss-cross-sig',
          from: 'ss-hardware-signer',
          to: 'ss-stateless-verifier',
          label: 'Release OTS signature + auth path ONLY after NVRAM leaf index advances',
          tone: 'warn',
        },
      ]}
      note="Computed from RFC 8554 / RFC 8391 / NIST SP 800-208 byte layouts. Bare LMS public keys are 48 B (SHA-256/192) or 56 B (SHA-256); PKCS#11 HSS adds 4 B framing (60 B for SHA-256)."
      source="RFC 8554, RFC 8391, NIST SP 800-208 §§4, 8.1–8.2, FIPS 140-3 IG C.N"
    />
  )
}

export const StatefulLabEvidenceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildStatefulEvidenceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Stateful HBS Validation & CNSA 2.0 Assurance Ladder"
      description="Separates ACVP functional tests and pre-op CASTs from accredited lab state-management testing (SP 800-208 §8.1 / IG C.N) and the CNSA 2.0 signer/verifier split."
      rungs={rungs}
      defaultSelectedId="ss-rung-lab-state"
      note="ACVP cannot verify non-exportability or OTS non-reuse; only accredited lab testing under SP 800-208 §8.1 and IG C.N checks hardware state safety."
      source="NIST ACVP LMS, FIPS 140-3 IG 10.3.A & C.N, NIST SP 800-208 §8.1, NSA CNSA 2.0 FAQ v2.2"
    />
  )
}

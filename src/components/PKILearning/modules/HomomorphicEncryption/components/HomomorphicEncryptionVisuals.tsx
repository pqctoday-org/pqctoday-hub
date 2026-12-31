// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { FHE_KEYS, FHE_SCHEMES } from '../data/fheData'
import { FHE_STANDARDS } from '../data/fheContextData'
import { MAP_ITEMS } from '../data/fheKeyMap'

function buildFheCustodyZones(): TrustBoundaryZone[] {
  const seedItem = MAP_ITEMS['fhe-seed']
  const skItem = MAP_ITEMS['fhe-sk']
  const pkItem = MAP_ITEMS['fhe-pk']
  const evalItem = MAP_ITEMS['eval-keys']
  const skMeta = FHE_KEYS.find((k) => k.id === 'sk')
  const rotMeta = FHE_KEYS.find((k) => k.id === 'rot')

  const hsmNodes: TrustBoundaryNode[] = [
    {
      id: 'fhe-node-seed-sk',
      label: `${seedItem.label} (32 B) & ${skItem.label}`,
      sublabel: 'Non-extractable 32 B seed regenerates secret key inside HSM boundary',
      badge: 'Secret custody',
      tone: 'critical',
      detail:
        skMeta?.what ??
        'Secret polynomial key derived inside the custodian HSM from a non-extractable 32 B seed.',
      risk: 'Never export the FHE secret key to the compute server; key-rotation keys also reveal the old secret to a holder of the new secret.',
    },
    {
      id: 'fhe-node-controlled-dec',
      label: 'Policy-Enforced Rounded / Flooded Decryption',
      sublabel:
        'HSM checks authorization and applies CKKS rounding or noise flooding before release',
      badge: 'Controlled release',
      tone: 'ok',
      detail:
        'Controlled decryption keeps raw intermediate ciphertexts away from the secret key and limits CKKS precision leakage (Li & Micciancio) via rounding or noise flooding.',
      risk: 'Releasing unrounded CKKS decryptions to untrusted callers can leak the secret key.',
    },
  ]

  const clientNodes: TrustBoundaryNode[] = [
    {
      id: 'fhe-node-client-enc',
      label: `Data Owner Client (${pkItem.label} & Transciphering)`,
      sublabel: 'Sends Kreyvium(data) + FHE(128-bit Kreyvium key) to keep uploads compact',
      badge: 'Plaintext owner',
      tone: 'info',
      detail:
        'The client encrypts inputs under the public key or transciphers with a 128-bit Kreyvium key (avoiding Trivium’s 80-bit key) so uploads stay near plaintext size instead of FHE ciphertext size.',
      risk: 'FHE gives confidentiality against the compute server, not result integrity or plaintext authenticity unless paired with signatures or proofs.',
    },
  ]

  const serverNodes: TrustBoundaryNode[] = [
    {
      id: 'fhe-node-eval-keys',
      label: `Streamed Public ${evalItem.label}`,
      sublabel:
        'Relinearization, rotation (multi-GiB bootstrappable sets) & TFHE bootstrapping keys',
      badge: 'Public · No HSM session',
      tone: 'warn',
      detail: `${rotMeta?.what ?? 'Evaluation and rotation keys allow homomorphic multiplication, slot rotation, and bootstrapping.'} The compute server holds no HSM token session and cannot decrypt.`,
      risk: 'Evaluation keys are public for confidentiality but must be integrity-protected and sized for multi-GiB RAM/bandwidth budgets.',
    },
    {
      id: 'fhe-node-compute',
      label: `Homomorphic Circuit & Transciphering Evaluation (${FHE_SCHEMES.length} ISO 28033 Families)`,
      sublabel: 'Evaluates Kreyvium keystream inside FHE → FHE(data) → encrypted computation',
      badge: 'Blind compute',
      tone: 'info',
      detail:
        'Runs BGV, BFV, CKKS, or TFHE circuits over ciphertexts (including expanding symmetric Kreyvium ciphertexts into FHE ciphertexts) without ever seeing plaintext.',
      risk: 'Compute latency is orders of magnitude slower than plaintext and requires data-oblivious circuits.',
    },
  ]

  return [
    {
      id: 'fhe-hsm-custodian',
      label: 'HSM / Custodian Boundary',
      sublabel: '32 B non-extractable seed, secret key & policy-enforced decryption',
      badge: `${hsmNodes.length} secret controls`,
      kind: 'protected',
      nodes: hsmNodes,
    },
    {
      id: 'fhe-data-owner',
      label: 'Data Owner Client',
      sublabel:
        'Encrypts inputs (direct FHE or Kreyvium transciphering) & receives authorized results',
      badge: `${clientNodes.length} client role`,
      kind: 'boundary',
      nodes: clientNodes,
    },
    {
      id: 'fhe-compute-server',
      label: 'Untrusted FHE Compute Server',
      sublabel: 'Streamed public evaluation/bootstrapping keys; no secret key or token session',
      badge: `${serverNodes.length} compute roles`,
      kind: 'untrusted',
      nodes: serverNodes,
    },
  ]
}

function buildFheStandardsRungs(): ClaimLadderRung[] {
  const isoRow = FHE_STANDARDS.find((s) => s.body.startsWith('ISO/IEC 28033'))
  const fipsRow = FHE_STANDARDS.find((s) => s.body.startsWith('FIPS 140-3'))

  return [
    {
      id: 'fhe-rung-vendor-p11',
      rungNumber: 1,
      label: 'Educational / Vendor-Defined PKCS#11 Mechanisms',
      badge: 'Non-certified',
      tone: 'warn',
      proves:
        'Demonstrates custody separation, seed-based key derivation, and controlled decryption patterns in an educational or vendor-specific HSM interface.',
      doesNotProve:
        'Outside any FIPS 140-3 approved mode, not OASIS-standardized PKCS#11, and not a certified hardware product claim.',
      checkHow:
        'Verify whether any vendor FHE HSM mechanism is proprietary/vendor-defined and keep it outside FIPS approved-mode claims.',
    },
    {
      id: 'fhe-rung-iso-community',
      rungNumber: 2,
      label: 'Community & ISO/IEC 28033-4 Scheme Standards',
      badge: 'Name the part',
      tone: 'info',
      proves: `${isoRow?.status ?? 'ISO/IEC 28033-4 (look-up table evaluation / TFHE) is a published ISO standard, alongside HomomorphicEncryption.org v1.1 and 2024 Security Guidelines parameter tables.'}`,
      doesNotProve:
        'Naming ISO/IEC 28033 does not mean all four parts are published or that NIST/NSA has approved FHE (CNSA 2.0 lists FHE under areas with no generally approved solutions).',
      checkHow:
        'Require the exact ISO/IEC 28033 part number and check post-quantum (not just classical 128-bit) parameter tables.',
    },
    {
      id: 'fhe-rung-fips-wrapper',
      rungNumber: 3,
      label: 'FIPS 140-3 Conventional Wrapper Crypto Only',
      badge: 'Wrapper only',
      tone: 'info',
      proves:
        'Conventional cryptography around an FHE service (TLS, AES, key wrapping, signatures, DRBG — as in CMVP #5175) can run inside a FIPS 140-3 validated module.',
      doesNotProve: `${fipsRow?.status ?? 'No FHE scheme is among FIPS 140-3 approved security functions; never claim FHE itself is FIPS-validated.'}`,
      checkHow:
        'Read the CMVP certificate’s Approved Algorithms list directly and verify that FHE is not misrepresented as an approved security function.',
    },
    {
      id: 'fhe-rung-edpb-scope',
      rungNumber: 4,
      label: 'Data-Protection Scope (EDPB 02/2026 §91)',
      badge: 'Reversible ≠ anonymous',
      tone: 'ok',
      proves:
        'Aligns legal and architectural claims: encryption is reversible by nature and differs from anonymization — data remains personal data where decryption is reasonably likely.',
      doesNotProve:
        'Running computation under FHE does not automatically exempt a dataset from GDPR or remove key-custody, access-control, and output-leakage governance duties.',
      checkHow:
        'Document key custody, who can request decryptions, and output-disclosure controls alongside legal counsel rather than claiming FHE creates anonymous data.',
    },
  ]
}

export const FheCustodyBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildFheCustodyZones(), [])
  return (
    <TrustBoundaryMap
      title="FHE Key Custody, Transciphering & Blind-Compute Boundaries"
      description="Maps where the 32 B non-extractable seed and secret key live (HSM custodian), how the data owner uploads compact Kreyvium-transciphered data, and what the untrusted compute server holds."
      zones={zones}
      crossings={[
        {
          id: 'fhe-cross-eval',
          from: 'fhe-hsm-custodian',
          to: 'fhe-compute-server',
          label: 'Stream public evaluation & bootstrapping keys (never the secret key)',
          tone: 'info',
        },
        {
          id: 'fhe-cross-transcipher',
          from: 'fhe-data-owner',
          to: 'fhe-compute-server',
          label: 'Upload Kreyvium(data) + FHE(Kreyvium key) → server expands into FHE(data)',
          tone: 'ok',
        },
        {
          id: 'fhe-cross-decrypt',
          from: 'fhe-compute-server',
          to: 'fhe-hsm-custodian',
          label: 'Encrypted result returns for policy-enforced rounded/flooded decryption',
          tone: 'warn',
        },
      ]}
      note="Public evaluation/rotation key sets for bootstrappable CKKS can reach multiple GiB; keep the 32 B seed and secret key strictly inside the custodian boundary."
      source="HomomorphicEncryption module data (FHE_KEYS, FHE_SCHEMES, MAP_ITEMS)"
    />
  )
}

export const FheStandardsLadderVisual: FC = () => {
  const rungs = useMemo(() => buildFheStandardsRungs(), [])
  return (
    <ClaimScopeLadder
      title="FHE Standards, FIPS 140-3 & Data-Protection Claim Scope"
      description="Separates vendor-defined educational mechanisms and ISO/IEC 28033-4 scheme standards from FIPS 140-3 wrapper-only validation and EDPB anonymization boundaries."
      rungs={rungs}
      defaultSelectedId="fhe-rung-fips-wrapper"
      note="Never claim FHE itself is FIPS 140-3 validated, CNSA 2.0 approved, or equivalent to anonymization."
      source="ISO/IEC 28033-4:2026, NIST SP 800-140C r2, CMVP #5175, EDPB Draft Guidelines 02/2026 §91"
    />
  )
}

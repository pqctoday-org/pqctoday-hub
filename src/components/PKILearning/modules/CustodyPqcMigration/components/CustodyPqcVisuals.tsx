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
  FIVE_HW_QUESTIONS,
  HW_CLAIM_CARDS,
  PLANNER_COMPONENTS,
  type ControlPlane,
} from '../data/custodyPqcData'

function buildMigrationClockZones(): TrustBoundaryZone[] {
  const buildNodes = (plane: ControlPlane): TrustBoundaryNode[] =>
    PLANNER_COMPONENTS.filter((c) => c.correctPlane === plane).map((c) => ({
      id: `custody-mig-${c.id}`,
      label: c.name,
      sublabel: c.isHndl
        ? `${c.correctPhase} · HNDL transit/storage priority`
        : `Phase ${c.correctPhase}`,
      badge: c.isHndl ? `${c.correctPhase} · HNDL priority` : `Phase ${c.correctPhase}`,
      tone: c.isHndl ? 'critical' : c.correctPhase === 'P1' ? 'ok' : 'info',
      detail: c.why,
    }))

  const platformNodes = buildNodes('platform')
  const accountNodes = buildNodes('account')
  const chainNodes = buildNodes('chain')

  return [
    {
      id: 'clock-platform',
      label: 'Platform-Controlled Clock',
      sublabel: 'Custodian controls directly across Phases P0–P1 and P3–P4',
      badge: `${platformNodes.length} component${platformNodes.length === 1 ? '' : 's'}`,
      kind: 'protected',
      nodes: platformNodes,
    },
    {
      id: 'clock-account',
      label: 'Account-Controlled Clock',
      sublabel: 'Smart-account / verifier pilot surfaces (Phase P2)',
      badge: `${accountNodes.length} component${accountNodes.length === 1 ? '' : 's'}`,
      kind: 'boundary',
      nodes: accountNodes,
    },
    {
      id: 'clock-chain',
      label: 'Chain-Controlled Clock',
      sublabel: 'External L1 consensus & sweep readiness (Phase P2)',
      badge: `${chainNodes.length} component${chainNodes.length === 1 ? '' : 's'}`,
      kind: 'external',
      nodes: chainNodes,
    },
  ]
}

function buildHwWalletClaimRungs(): ClaimLadderRung[] {
  const countByMaturity = (m: string) =>
    HW_CLAIM_CARDS.filter((card) => card.correctMaturity === m).length
  const standardCount = countByMaturity('standard')

  return [
    {
      id: 'hw-rung-research',
      rungNumber: 1,
      label: 'Research / Benchmarks',
      badge: `${countByMaturity('research')} sample cards`,
      tone: 'mute',
      proves:
        'Microcontroller signing timings (such as hash-based benchmarks on wallet MCUs) or proposed seed-to-PQ key derivation constructions (no standard PQ HD path exists yet).',
      doesNotProve:
        'A shipped hardware-wallet feature, chain acceptance, or physical side-channel resistance (ML-KEM side-channel studies do not establish transaction signing security).',
      checkHow:
        FIVE_HW_QUESTIONS[0] ?? 'Check which of the four hardware-wallet layers is covered.',
    },
    {
      id: 'hw-rung-announced',
      rungNumber: 2,
      label: 'Vendor-Announced / Non-FIPS',
      badge: `${countByMaturity('vendor-announced')} sample cards`,
      tone: 'warn',
      proves:
        'A vendor press release or whitepaper announcing a PQ-capable secure element or a vendor-defined scheme (such as a non-FIPS compressed SPHINCS+ variant for EVM smart accounts).',
      doesNotProve:
        'Shipping availability, FIPS 204/205 parameter compliance, or inclusion of the PQ library inside the evaluated CC/CMVP certification scope.',
      checkHow:
        FIVE_HW_QUESTIONS[1] ?? 'Verify exact FIPS parameter sets and evaluated module scope.',
    },
    {
      id: 'hw-rung-part1',
      rungNumber: 3,
      label: 'Shipped Part 1 Device Integrity Only',
      badge: `${countByMaturity('vendor-shipped')} sample card`,
      tone: 'info',
      proves:
        'Bootloader firmware verification (e.g. SLH-DSA hybrid with Ed25519) and hardware attestation certificates (e.g. ML-DSA-44) are shipped for device integrity.',
      doesNotProve:
        'Post-quantum on-chain transaction signing, PQ institutional approval signing, or PQ host-channel / clear-signing payload support.',
      checkHow: FIVE_HW_QUESTIONS[2] ?? 'Confirm whether the PQ path is enforced or optional.',
    },
    {
      id: 'hw-rung-standard',
      rungNumber: 4,
      label: 'Standardized Wire & Payload Budgets (FIPS 204/205)',
      badge: `${standardCount} sample card${standardCount === 1 ? '' : 's'}`,
      tone: 'info',
      proves:
        'Standardized FIPS 204/205 public-key and signature byte sizes over QR, USB, and BLE host channels and clear-signing display parsers can be budgeted deterministically.',
      doesNotProve:
        'Wire-size math and standardized algorithm definitions do not prove that a hardware wallet ships those parsers or that a target chain accepts those signatures.',
      checkHow:
        FIVE_HW_QUESTIONS[3] ??
        'Verify end-to-end host-channel transport, clear signing, and chain acceptance.',
    },
    {
      id: 'hw-rung-full',
      rungNumber: 5,
      label: 'Full Custody Requirement (All 4 Layers + Validation)',
      badge: 'End-to-end target',
      tone: 'ok',
      proves:
        'Device integrity, chain-accepted FIPS transaction/approval signing, documented seed/backup derivation, and host-channel/display clear signing — backed by CAVP + CMVP/CC module scope.',
      doesNotProve:
        'Does not by itself eliminate classical L1 or smart-account residual keys (for example, EIP-7702 legacy EOA keys or ERC-20 permit/ecrecover paths).',
      checkHow:
        FIVE_HW_QUESTIONS[4] ??
        'Verify CAVP algorithm conformance vs full CMVP/CC module certification.',
    },
  ]
}

export const CustodyMigrationSwimlaneVisual: FC = () => {
  const zones = useMemo(() => buildMigrationClockZones(), [])
  return (
    <TrustBoundaryMap
      title="Phased Custody PQC Migration Across Three Control Clocks"
      description={`Maps all ${PLANNER_COMPONENTS.length} custody components across Platform-Controlled, Account-Controlled, and Chain-Controlled clocks from Phase P0 through Phase P4.`}
      zones={zones}
      crossings={[
        {
          id: 'custody-cross-platform-account',
          from: 'clock-platform',
          to: 'clock-account',
          label: 'Custodian P0–P1 infrastructure & HSM readiness feeds P2 smart-account pilots',
          tone: 'info',
        },
        {
          id: 'custody-cross-account-chain',
          from: 'clock-account',
          to: 'clock-chain',
          label: 'Account verifier pilots & P0–P1 key-hygiene inventory prepare L1 sweep migration',
          tone: 'warn',
        },
      ]}
      note="Phases P0 through P4 represent sequential engineering dependencies rather than calendar deadlines. Execute Platform-Controlled HNDL items (Phase P1) immediately without waiting for L1 consensus changes."
      source="CustodyPqcMigration PLANNER_COMPONENTS"
    />
  )
}

export const HardwareWalletClaimLadderVisual: FC = () => {
  const rungs = useMemo(() => buildHwWalletClaimRungs(), [])
  return (
    <ClaimScopeLadder
      title="Hardware Wallet “Quantum-Ready” Claim-Scope Ladder"
      description="Separates microcontroller benchmarks, vendor announcements, Part 1 device integrity, and standardized wire-size budgets from full four-layer custody readiness."
      rungs={rungs}
      defaultSelectedId="hw-rung-part1"
      note={`Always evaluate hardware-wallet PQC claims against all ${FIVE_HW_QUESTIONS.length} verification questions (layer covered, exact FIPS parameters, enforcement, chain acceptance, and CMVP/CC scope).`}
      source={`CustodyPqcMigration HW_CLAIM_CARDS (${HW_CLAIM_CARDS.length} cards) & FIVE_HW_QUESTIONS`}
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  TrustBoundaryMap,
  type DecisionGate,
  type DecisionScenario,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import {
  DERIVATION_PATH_EXPLANATIONS,
  HARDENED_DERIVATION,
  HD_WALLET_FLOW_STEPS,
} from '../utils/cryptoConstants'

function buildAddressExposureTree(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const gates: DecisionGate[] = [
    {
      id: 'encoding',
      number: 1,
      question: 'How does the address encode the public key?',
    },
    {
      id: 'spend-history',
      number: 2,
      question: 'Has the address ever sent a transaction or been reused?',
    },
    {
      id: 'hnfl-posture',
      number: 3,
      question: 'Resulting public-key exposure & HNFL posture',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'direct-pubkey',
      label: 'Direct Public Key (Bitcoin P2PK / Taproot bc1p / Solana)',
      answers: [
        {
          gateId: 'encoding',
          answer: 'Direct key in address (32 B x-only Taproot or 32 B Ed25519 Base58)',
          tone: 'critical',
        },
        {
          gateId: 'spend-history',
          answer: 'Exposed even before first spend',
          tone: 'critical',
        },
        {
          gateId: 'hnfl-posture',
          answer: 'Immediate on-chain public key visibility',
          tone: 'critical',
        },
      ],
      verdict: 'Immediate HNFL exposure',
      verdictTone: 'critical',
      explanation:
        'Bitcoin P2PK, Taproot (bc1p, 32 B x-only secp256k1 key), and Solana (Base58-encoded 32 B Ed25519 key) place the public key directly on-chain as soon as the address receives funds.',
    },
    {
      id: 'hashed-spent',
      label: 'Hashed Key — Spent or Reused (P2PKH / P2WPKH / Ethereum 0x)',
      answers: [
        {
          gateId: 'encoding',
          answer: 'Hashed key (SHA-256 + RIPEMD-160 or Keccak-256 last 20 B)',
          tone: 'info',
        },
        {
          gateId: 'spend-history',
          answer: 'Yes — sent at least one transaction',
          tone: 'warn',
        },
        {
          gateId: 'hnfl-posture',
          answer: 'Public key revealed in scriptSig/witness or via ecrecover',
          tone: 'critical',
        },
      ],
      verdict: 'Permanently revealed on-chain',
      verdictTone: 'warn',
      explanation:
        'Spending from a Bitcoin P2PKH/P2WPKH address or an Ethereum 0x account exposes the elliptic-curve public key permanently in chain history; reusing the address leaves remaining funds behind an exposed key.',
    },
    {
      id: 'hashed-unused',
      label: 'Hashed Key — Unused Receive Address (P2PKH / P2WPKH / Ethereum 0x)',
      answers: [
        {
          gateId: 'encoding',
          answer: 'Hashed key (20 B hash digest)',
          tone: 'ok',
        },
        {
          gateId: 'spend-history',
          answer: 'No — single-use, never spent from',
          tone: 'ok',
        },
        {
          gateId: 'hnfl-posture',
          answer: 'Key stays behind hash until first spend broadcast',
          tone: 'ok',
        },
      ],
      verdict: 'Hidden behind hash until first spend',
      verdictTone: 'ok',
      explanation:
        'Avoiding address reuse keeps the raw public key off-chain until a spending transaction enters the mempool, reducing long-term resting HNFL exposure while awaiting post-quantum migration.',
    },
  ]

  return { gates, scenarios }
}

function buildHdWalletZones(): {
  zones: TrustBoundaryZone[]
  stepCount: number
} {
  const zones: TrustBoundaryZone[] = [
    {
      id: 'hd-master-seed',
      label: 'Offline Master Seed Boundary',
      sublabel: '256-bit entropy → BIP-39 mnemonic → 512-bit PBKDF2 master seed',
      badge: '2 root artifacts',
      kind: 'protected',
      nodes: [
        {
          id: 'hd-entropy-mnemonic',
          label: 'Entropy & BIP-39 Mnemonic',
          sublabel: '256-bit random entropy → 24-word backup phrase',
          badge: 'Offline only',
          tone: 'ok',
          detail:
            'Every account and child key across Bitcoin, Ethereum, and Solana derives deterministically from this single root backup.',
          risk: 'Compromising or destroying the master seed exposes or loses every derived branch simultaneously.',
        },
        {
          id: 'hd-pbkdf2-root',
          label: '512-bit PBKDF2 Seed & Master Key (m)',
          sublabel: 'HMAC-SHA512 stretches mnemonic into root key + chain code',
          badge: 'Root of tree',
          tone: 'ok',
          detail:
            'Symmetric HMAC-SHA512 and PBKDF2 derivation are not broken exponentially by Shor’s algorithm, unlike the elliptic-curve child keys.',
          risk: 'Must remain inside an air-gapped hardware signer or HSM boundary.',
        },
      ],
    },
    {
      id: 'hd-hardened',
      label: 'Hardened Derivation Boundary (i′ ≥ 2³¹)',
      sublabel: 'Uses parent private key in HMAC-SHA512; required for all Solana SLIP-0010 levels',
      badge: '2 hardened controls',
      kind: 'boundary',
      nodes: [
        {
          id: 'hd-hardened-rule',
          label: HARDENED_DERIVATION.label,
          sublabel: 'Account-level isolation on BIP-32 / BIP-44 paths',
          badge: 'Parent privkey required',
          tone: 'info',
          detail: HARDENED_DERIVATION.description,
          risk: 'Cannot derive public keys on a watch-only server without the parent private key.',
        },
        {
          id: 'hd-solana-slip0010',
          label: `Solana SLIP-0010 (${DERIVATION_PATH_EXPLANATIONS.solana.path})`,
          sublabel: 'All segments hardened — Ed25519 supports hardened derivation only',
          badge: 'Ed25519 only',
          tone: 'info',
          detail:
            'SLIP-0010 splits the 64 B HMAC-SHA512 output into a 32 B Ed25519 seed and 32 B chain code at every hardened level.',
          risk: 'Every Solana address still directly exposes its 32 B Ed25519 public key on-chain.',
        },
      ],
    },
    {
      id: 'hd-non-hardened',
      label: 'Non-Hardened xpub Watch-Only Boundary',
      sublabel: 'Parent public key + chain code derive receiving addresses without private keys',
      badge: '2 exposure surfaces',
      kind: 'untrusted',
      nodes: [
        {
          id: 'hd-xpub-branches',
          label: 'Bitcoin & Ethereum Non-Hardened Leaves',
          sublabel: `${DERIVATION_PATH_EXPLANATIONS.bitcoin.path} · ${DERIVATION_PATH_EXPLANATIONS.ethereum.path}`,
          badge: 'Watch-only xpub',
          tone: 'warn',
          detail:
            'Enables generating fresh receiving addresses on online servers using the extended public key (xpub) without exposing signing keys.',
          risk: 'Exposing the xpub reveals all child public keys and balances along that branch.',
        },
        {
          id: 'hd-xprv-recovery',
          label: 'Child Private Key + Parent xpub Chain Code',
          sublabel:
            'Algebraic escalation from one leaked or Shor-recovered child key to parent xprv',
          badge: 'Branch compromise',
          tone: 'critical',
          detail:
            'In BIP-32 non-hardened derivation, combining any single child private key with the parent xpub chain code algebraically recovers the parent extended private key (xprv) and every sibling key.',
          risk: 'A CRQC recovering one exposed child key alongside a leaked xpub compromises the entire non-hardened branch.',
        },
      ],
    },
  ]

  return { zones, stepCount: HD_WALLET_FLOW_STEPS.length }
}

export const ChainAddressExposureTreeVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildAddressExposureTree(), [])
  return (
    <DecisionGateTree
      title="Address Derivation & Public-Key HNFL Exposure"
      description="Trace how Bitcoin, Ethereum, and Solana address pipelines determine whether an elliptic-curve public key is exposed immediately or hidden behind a hash until first spend."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace an address format"
      note="Bitcoin P2PKH hashes twice (SHA-256 → RIPEMD-160 → Base58Check); Ethereum hashes the 64 B uncompressed public key with Keccak-256 (last 20 B, EIP-55); Bitcoin Taproot (bc1p) and Solana Base58 encode a 32 B public key directly."
      source="DigitalAssets cryptoConstants & chain address specifications"
    />
  )
}

export const HdWalletBoundaryVisual: FC = () => {
  const { zones, stepCount } = useMemo(() => buildHdWalletZones(), [])
  return (
    <TrustBoundaryMap
      title="HD Wallet Seed, Hardened Derivation & xpub Risk Boundaries"
      description={`Maps the ${stepCount}-stage HD wallet pipeline across offline master seeds, hardened derivation (i′ ≥ 2³¹), and non-hardened watch-only xpub branches.`}
      zones={zones}
      crossings={[
        {
          id: 'hd-cross-hardened',
          from: 'hd-master-seed',
          to: 'hd-hardened',
          label: 'Hardened HMAC-SHA512 (isolates accounts & required for Solana SLIP-0010)',
          tone: 'ok',
        },
        {
          id: 'hd-cross-xpub',
          from: 'hd-hardened',
          to: 'hd-non-hardened',
          label:
            'Exported xpub enables watch-only addresses but links child key leaks to parent xprv',
          tone: 'critical',
        },
      ]}
      note="Use hardened derivation at account boundaries and treat extended public keys (xpub) as sensitive material when paired with classical child keys."
      source="DigitalAssets HD_WALLET_FLOW_STEPS, DERIVATION_PATH_EXPLANATIONS & HARDENED_DERIVATION"
    />
  )
}

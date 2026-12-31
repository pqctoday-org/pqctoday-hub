// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  TrustBoundaryMap,
  type DecisionGate,
  type DecisionScenario,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import {
  REVOKE_ACTION_LABELS,
  TAKEAWAYS_MATRIX,
  W15_ACCESS_ROWS,
  W9_ITEMS,
} from '../data/lifecycleOpsData'

function buildRevokeRotateTree(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
  itemCount: number
} {
  const findItem = (id: string) => W9_ITEMS.find((item) => item.id === id)
  const formatActions = (id: string) => {
    const item = findItem(id)
    if (!item) return 'Review custody runbook'
    return item.expectedActions.map((a) => REVOKE_ACTION_LABELS[a]).join(' + ')
  }

  const gates: DecisionGate[] = [
    {
      id: 'layer',
      number: 1,
      question: 'Which custody key or authorization layer is affected?',
    },
    {
      id: 'revocable',
      number: 2,
      question: 'Can the key or authority be revoked in place?',
    },
    {
      id: 'action',
      number: 3,
      question: 'Required operational response & prerequisite',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'ordinary-chain-key',
      label: 'Ordinary Chain Key (EOA / UTXO)',
      answers: [
        { gateId: 'layer', answer: 'Chain Key (Bitcoin UTXO / Ethereum EOA)', tone: 'critical' },
        { gateId: 'revocable', answer: 'No — no on-chain revocation exists', tone: 'critical' },
        { gateId: 'action', answer: formatActions('eoa-hot-wallet'), tone: 'warn' },
      ],
      verdict: 'Sweep to independent-seed destination',
      verdictTone: 'critical',
      explanation:
        findItem('eoa-hot-wallet')?.explanation ??
        'Ordinary chain keys cannot be revoked; sweep liquid funds to pre-generated destination keys from an independent seed.',
    },
    {
      id: 'onchain-auth',
      label: 'On-Chain Authorization (ERC-20 / EIP-2612 / EIP-7702)',
      answers: [
        { gateId: 'layer', answer: 'On-Chain Auth (approve / permit / delegation)', tone: 'warn' },
        {
          gateId: 'revocable',
          answer: 'Yes — only via on-chain revocation tx',
          tone: 'warn',
        },
        { gateId: 'action', answer: formatActions('eip7702-delegation'), tone: 'warn' },
      ],
      verdict: 'Submit on-chain revocation tx',
      verdictTone: 'warn',
      explanation:
        findItem('erc20-token-allowance')?.explanation ??
        'Pausing off-chain withdrawals does not cancel on-chain allowances, pending EIP-2612 permits, or EIP-7702 delegations.',
    },
    {
      id: 'smart-account-owner',
      label: 'Smart Account Owner (Safe)',
      answers: [
        { gateId: 'layer', answer: 'Smart Account (Safe OwnerManager.sol)', tone: 'info' },
        { gateId: 'revocable', answer: 'Yes — on-chain owner rotation', tone: 'ok' },
        { gateId: 'action', answer: formatActions('safe-owner'), tone: 'ok' },
      ],
      verdict: 'Call swapOwner (audit modules & guards)',
      verdictTone: 'ok',
      explanation:
        findItem('safe-owner')?.explanation ??
        'Remaining honest quorum rotates the compromised owner in place without moving funds, provided no module, guard, or upgrade key bypasses quorum.',
    },
    {
      id: 'mpc-share-leak',
      label: 'MPC Share Leak (Below Threshold)',
      answers: [
        { gateId: 'layer', answer: 'MPC Signing Share (below threshold t)', tone: 'info' },
        {
          gateId: 'revocable',
          answer: 'Refresh keeps same pubkey; needs reshare',
          tone: 'warn',
        },
        { gateId: 'action', answer: formatActions('mpc-share'), tone: 'info' },
      ],
      verdict: 'Reshare + verified old-epoch erasure',
      verdictTone: 'info',
      explanation:
        findItem('mpc-share')?.explanation ??
        'Proactive refresh replaces shares without changing the public key; it does not heal a threshold breach and depends on verified erasure of old-epoch shares.',
    },
    {
      id: 'control-plane-key',
      label: 'Control-Plane Cert / Policy Key / Descriptor',
      answers: [
        {
          gateId: 'layer',
          answer: 'Control Plane (mTLS cert, policy key, ERC-7730 descriptor)',
          tone: 'info',
        },
        {
          gateId: 'revocable',
          answer: 'Yes — PKI CRL/OCSP & ERC-8176 EAS',
          tone: 'ok',
        },
        { gateId: 'action', answer: formatActions('tls-certificate'), tone: 'ok' },
      ],
      verdict: 'CRL / OCSP + ERC-8176 EAS revocation',
      verdictTone: 'ok',
      explanation:
        findItem('clear-signing-descriptor')?.explanation ??
        'Rotate control-plane credentials via KMS/PKI (RFC 5280 CRL / RFC 6960 OCSP) and revoke superseded clear-signing descriptors via ERC-8176 EAS attestations.',
    },
  ]

  return { gates, scenarios, itemCount: W9_ITEMS.length }
}

function buildAccessBoundaryZones(): {
  zones: TrustBoundaryZone[]
  stageCount: number
} {
  const rowToNode = (id: string): TrustBoundaryNode => {
    const row = W15_ACCESS_ROWS.find((r) => r.id === id)
    if (!row) {
      return { id: `missing-${id}`, label: id, tone: 'neutral' }
    }
    return {
      id: `ops-acc-${row.id}`,
      label: row.role,
      sublabel: row.effectivePermission,
      badge: row.isConflict ? 'SoD / Path conflict' : 'Sound control',
      tone: row.isConflict ? 'critical' : 'ok',
      detail: `Listed permission: ${row.listedPermission}.`,
      risk: row.explanation,
    }
  }

  const signingNodes: TrustBoundaryNode[] = [
    rowToNode('acc-5'),
    rowToNode('acc-6'),
    rowToNode('acc-3'),
    rowToNode('acc-10'),
  ]

  const adminNodes: TrustBoundaryNode[] = [
    rowToNode('acc-1'),
    rowToNode('acc-2'),
    rowToNode('acc-4'),
    rowToNode('acc-7'),
  ]

  const auditNodes: TrustBoundaryNode[] = [rowToNode('acc-8'), rowToNode('acc-9')]

  const zones: TrustBoundaryZone[] = [
    {
      id: 'ops-signing-path',
      label: 'Signing Path Boundary',
      sublabel: 'Request → policy check → independent quorum approval → per-use HSM/MPC sign',
      badge: `${signingNodes.length} signing roles`,
      kind: 'boundary',
      nodes: signingNodes,
    },
    {
      id: 'ops-admin-path',
      label: 'Administration Path Boundary',
      sublabel:
        'Distinct identities, devices, and M-of-N quorum for policy, HSM SO, and break-glass',
      badge: `${adminNodes.length} admin roles`,
      kind: 'untrusted',
      nodes: adminNodes,
    },
    {
      id: 'ops-audit-store',
      label: 'Immutable Off-Box Audit & Alerting Boundary',
      sublabel: 'Append-only log store isolated from signing operators and monitoring agents',
      badge: `${auditNodes.length} audit roles`,
      kind: 'protected',
      nodes: auditNodes,
    },
  ]

  return { zones, stageCount: TAKEAWAYS_MATRIX.length }
}

export const CustodyRevokeRotateTreeVisual: FC = () => {
  const { gates, scenarios, itemCount } = useMemo(() => buildRevokeRotateTree(), [])
  return (
    <DecisionGateTree
      title="Custody Revoke vs Rotate vs Reshare vs Sweep Decision Tree"
      description={`Classifies custody compromise responses across ${itemCount} sample operational cases — separating non-revocable chain keys from on-chain authorizations, smart accounts, MPC shares, and control-plane credentials.`}
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace a key or authority"
      note="Incident-response order: stop the signing path → revoke credentials → revoke on-chain authorizations & sweep reachable funds → request freezes → rotate the control plane."
      source="CustodyLifecycleOps W9_ITEMS & REVOKE_ACTION_LABELS"
    />
  )
}

export const CustodyAccessBoundaryVisual: FC = () => {
  const { zones, stageCount } = useMemo(() => buildAccessBoundaryZones(), [])
  return (
    <TrustBoundaryMap
      title="Custody Signing, Administration & Immutable Audit Boundaries"
      description={`Audits effective permissions across ${W15_ACCESS_ROWS.length} sample custody roles (part of the ${stageCount}-stage lifecycle matrix) to enforce path isolation and separation of duties.`}
      zones={zones}
      crossings={[
        {
          id: 'ops-cross-paths',
          from: 'ops-admin-path',
          to: 'ops-signing-path',
          label:
            'Block cross-path inheritance (initiator ≠ approver ≠ policy admin ≠ key custodian)',
          tone: 'critical',
        },
        {
          id: 'ops-cross-audit',
          from: 'ops-signing-path',
          to: 'ops-audit-store',
          label: 'Ship tamper-evident logs & break-glass alerts off-box (append-only)',
          tone: 'ok',
        },
      ]}
      note="Always resolve effective permissions through inherited groups and workload identities. Access control decides who may request; quorums, clear signing, and timelocks guard against deceived or coerced signers."
      source="CustodyLifecycleOps W15_ACCESS_ROWS & TAKEAWAYS_MATRIX"
    />
  )
}

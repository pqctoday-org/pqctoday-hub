// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const GovernanceOperatingModelMap: FC = () => (
  <TrustBoundaryMap
    title="PQC Governance Operating Model & Accountability Boundaries"
    description="Effective PQC governance separates centralized cryptographic standards and exception authority from federated engineering execution and independent audit. Click any role to inspect."
    zones={[
      {
        id: 'central-policy',
        title: 'Central Governance & Policy Plane (Standards & Exceptions)',
        kind: 'protected',
        badge: 'Single enterprise standard',
        nodes: [
          {
            id: 'exec-sponsor',
            label: 'Named Migration Lead & Steering Committee',
            sublabel: 'Board reporting · budget · risk appetite',
            tone: 'ok',
            detail:
              'Sets enterprise risk appetite, resolves cross-business-unit trade-offs, and owns formal residual-risk acceptance (mirroring OMB M-23-02 / EO 14412 / M-26-15 governance discipline).',
          },
          {
            id: 'crypto-center',
            label: 'Cryptographic Standards & Exception Authority',
            sublabel: 'Approved algorithms · CBOM schema · deferrals',
            tone: 'info',
            detail:
              'Publishes one approved PQC algorithm/library baseline so teams do not make conflicting choices, and approves time-bounded deferrals with mandatory remediation plans.',
          },
          {
            id: 'audit',
            label: 'Independent Assurance (Internal Audit / 3rd Line)',
            sublabel: 'Evidence review · closure verification',
            tone: 'info',
            detail:
              'Verifies that migration status rests on observed behavior and active certificates rather than self-reported spreadsheets.',
          },
        ],
      },
      {
        id: 'federated-exec',
        title: 'Federated Execution Plane (Delivery & Supply Chain)',
        kind: 'untrusted',
        badge: 'System & vendor owners',
        nodes: [
          {
            id: 'app-infra',
            label: 'Application & Infrastructure Teams',
            sublabel: 'Inventory · library upgrades · cutover',
            tone: 'warn',
            detail:
              'Own system-level CBOM accuracy, hybrid/PQC configuration, testing, and classical decommissioning within enterprise standards.',
          },
          {
            id: 'procurement',
            label: 'Procurement & Third-Party Risk',
            sublabel: 'Contract clauses · vendor CBOM & CMVP checks',
            tone: 'warn',
            detail:
              'Prevents new quantum-vulnerable technical debt by requiring PQC roadmaps, CBOMs, and verifiable validation records in new purchases and renewals.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'policy-down',
        from: 'Central Governance Plane',
        to: 'Federated Execution Plane',
        label: 'Approved PQC standards, timelines & procurement gates',
        tone: 'info',
      },
      {
        id: 'evidence-up',
        from: 'Federated Execution Plane',
        to: 'Central Governance & Audit',
        label: 'CBOM posture, observed verification evidence & time-bounded exception requests',
        tone: 'ok',
      },
    ]}
    source="OMB M-23-02, EO 14412, OMB M-26-15, EU PQC Roadmap v1.1, DORA / NIS2"
  />
)

// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const DualLoopCpmMap: FC = () => (
  <TrustBoundaryMap
    title="Cryptographic Posture Management: Coupled Strategic & Operational Loops"
    description="CPM is never 'done' — it couples an annual strategic governance loop (PDCA) with a continuous 6-stage operational loop. Click any stage to inspect."
    zones={[
      {
        id: 'strategic-loop',
        title: 'Strategic Annual Loop — PDCA (Board & Policy Cadence)',
        kind: 'protected',
        badge: 'Annual governance cycle',
        nodes: [
          {
            id: 'plan',
            label: 'Plan',
            sublabel: 'Maturity target · policy · budget',
            tone: 'info',
            detail:
              'Set annual maturity target, refresh cryptographic policy, and approve program budget.',
          },
          {
            id: 'do',
            label: 'Do',
            sublabel: 'Library upgrades · CA rotation · HSM firmware',
            tone: 'ok',
            detail:
              'Execute funded modernization initiatives across infrastructure, PKI, and application stacks.',
          },
          {
            id: 'check',
            label: 'Check',
            sublabel: 'Maturity reassessment · KPI trends',
            tone: 'warn',
            detail:
              'Re-run maturity self-assessment and review MTTR, coverage, and policy-drift trends.',
          },
          {
            id: 'act',
            label: 'Act',
            sublabel: 'Board attestation · next-cycle adjustment',
            tone: 'ok',
            detail:
              'Deliver board attestation and adjust policy, priorities, and budget for the next cycle.',
          },
        ],
      },
      {
        id: 'operational-loop',
        title: 'Operational Continuous Loop — 6 Stages (Daily / CI Cadence)',
        kind: 'untrusted',
        badge: 'Always-on telemetry & automation',
        nodes: [
          {
            id: 'discover',
            label: '1. Discover & 2. Classify',
            sublabel: 'Scanners · CT · SBOM · HNDL tags',
            tone: 'info',
            detail:
              'Continuously discover crypto assets via scanners, CT logs, SBOMs, and runtime agents, then tag HNDL sensitivity and compliance scope.',
          },
          {
            id: 'score',
            label: '3. Score & 4. Remediate',
            sublabel: 'Risk weight · drift flags · automated PRs',
            tone: 'warn',
            detail:
              'Weight assets by quantum vulnerability and flag policy drift, driving tickets, automated certificate rotation, and migration PRs.',
          },
          {
            id: 'attest',
            label: '5. Attest & 6. Reassess',
            sublabel: 'CMVP check · ACME proof · MTTR trend',
            tone: 'ok',
            detail:
              'Verify CMVP certificates, ACME renewal proof, and audit evidence, then re-discover to measure MTTR reduction and feed the next cycle.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'policy-to-ops',
        from: 'Strategic PDCA Loop',
        to: 'Continuous Operational Loop',
        label: 'Policy rules, approved algorithms & funded modernization initiatives',
        tone: 'info',
      },
      {
        id: 'metrics-to-board',
        from: 'Continuous Operational Loop',
        to: 'Strategic PDCA Loop',
        label: 'Observed posture, drift metrics, MTTR & attestation evidence',
        tone: 'ok',
      },
    ]}
    source="CISA Automated PQC Discovery & Inventory Strategy (Aug 2024), NIST CSF 2.0"
  />
)

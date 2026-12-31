// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'
import { GRC_SOC_OUTPUTS } from '../data/grcData'

export const GrcSocHandoffMap: FC = () => (
  <TrustBoundaryMap
    title="GRC ↔ SOC Closed-Loop Drift & Exception Handoff"
    description="GRC governs policy and exceptions; the SOC detects live cryptographic drift. Click any handoff artifact to see how GRC outputs feed SOC rules without alert fatigue."
    zones={[
      {
        id: 'grc-plane',
        title: 'GRC Governance Plane (Measures, Approves, Audits)',
        kind: 'protected',
        badge: 'Authoritative policy & register',
        nodes: GRC_SOC_OUTPUTS.map((o, idx) => ({
          id: o.id,
          label: o.output,
          sublabel: `GRC Output ${idx + 1}`,
          tone: idx === 0 ? 'warn' : 'info',
          detail: o.socUse,
        })),
      },
      {
        id: 'soc-plane',
        title: 'SOC Operations Plane (Detects & Responds)',
        kind: 'untrusted',
        badge: 'Live telemetry & alerting',
        nodes: [
          {
            id: 'suppression',
            label: 'Dynamic Suppression List',
            sublabel: 'Ingests active approved deferrals',
            tone: 'ok',
            detail:
              'Suppresses known, time-bounded legacy deferrals that carry an approved remediation plan so drift rules do not drown analysts in expected noise.',
          },
          {
            id: 'drift-detection',
            label: 'Cryptographic Drift Detection',
            sublabel: 'Alerts on unapproved classical regressions',
            tone: 'critical',
            detail:
              'Triggers high-signal alerts whenever a migrated service reverts to classical-only crypto, an unapproved algorithm appears, or a deferral expires without renewal.',
          },
          {
            id: 'escalation',
            label: 'KRI Breach & Audit Feedback',
            sublabel: 'Feeds CISO / Board KRI cascade',
            tone: 'high',
            detail:
              'Returns observed drift counts and expired exceptions back into GRC KRIs so the CISO and board see operational reality rather than static spreadsheets.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'grc-to-soc',
        from: 'GRC Register & Appetite',
        to: 'SOC Detection & Suppression',
        label: '4 structured outputs (including dynamic exception suppression list)',
        tone: 'info',
      },
      {
        id: 'soc-to-grc',
        from: 'SOC Drift & Expired Deferrals',
        to: 'GRC KRI Cascade',
        label: 'Observed regressions & overdue exceptions escalate to CISO / Board',
        tone: 'high',
      },
    ]}
    note="Design both data flows during Phase 0 program setup; an exception register the SOC cannot ingest programmatically causes constant false-positive alert fatigue."
    source="PQC GRC Module — GRC-SOC Handoff & KRI Cascade Framework"
  />
)

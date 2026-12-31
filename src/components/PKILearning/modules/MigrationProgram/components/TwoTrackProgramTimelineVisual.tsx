// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ScopedSwimlaneTimeline } from '@/components/grammar'

export const TwoTrackProgramTimelineVisual: FC = () => (
  <ScopedSwimlaneTimeline
    title="Illustrative Two-Track PQC Program Sequencing"
    description="Programs avoid stalling on vendor dependencies by running no-regret foundation work in parallel with HNDL key-establishment and long-lived signature cutovers. Click any milestone to inspect."
    yearFrom={2026}
    yearTo={2032}
    todayYear={2026.95}
    lanes={[
      {
        id: 'foundation',
        label: 'Track 1: No-Regret Prep',
        scopeBadge: 'Starts immediately',
        scopeTone: 'ok',
        milestones: [
          {
            id: 't1-2026',
            year: 2026,
            label: 'Governance & CBOM',
            tone: 'ok',
            detail:
              'Establish named lead, six-field starter CBOM across discovery layers, and procurement PQC clauses.',
          },
          {
            id: 't1-2027',
            year: 2027,
            label: 'Agility & Pilots',
            tone: 'info',
            detail:
              'Remove hardcoded algorithms, upgrade TLS/crypto libraries, and run non-production interoperability pilots.',
          },
        ],
      },
      {
        id: 'hndl-track',
        label: 'Track 2 (HNDL Protection)',
        scopeBadge: 'Confidentiality first',
        scopeTone: 'critical',
        milestones: [
          {
            id: 't2a-2027',
            year: 2027,
            label: 'Hybrid TLS / VPN',
            tone: 'high',
            detail:
              'Deploy hybrid ML-KEM on external gateways, WAN/VPN tunnels, and high-sensitivity data paths.',
          },
          {
            id: 't2a-2030',
            year: 2030,
            label: 'HVA KEM Complete',
            tone: 'ok',
            detail:
              'Verify observed PQC key establishment and retire classical-only fallback on high-value assets.',
          },
        ],
      },
      {
        id: 'sig-track',
        label: 'Track 2 (Signatures & PKI)',
        scopeBadge: 'Hardware & CA refresh',
        scopeTone: 'warn',
        milestones: [
          {
            id: 't2b-2028',
            year: 2028,
            label: 'HSM / Root CA Prep',
            tone: 'warn',
            detail:
              'Upgrade HSM firmware, validate CMVP certificates, and stage PQC-ready signing roots and code-signing pipelines.',
          },
          {
            id: 't2b-2031',
            year: 2031,
            label: 'Signing Cutover',
            tone: 'ok',
            detail:
              'Complete PQC certificate, firmware, and software-signing cutover and close program into BAU operations.',
          },
        ],
      },
    ]}
    note="Illustrative program sequencing model; align actual dates to your earliest applicable regulatory clock and vendor GA windows."
    source="NIST NCCoE Migration to PQC Guidance, CISA Automated Discovery Strategy"
  />
)

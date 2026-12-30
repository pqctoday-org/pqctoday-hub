// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ScopedSwimlaneTimeline } from '@/components/grammar'
import { CURRENT_YEAR, ESTIMATED_CRQC_YEAR } from '../data/sensitivityConstants'

export const HndlConfidentialityWindowVisual: FC = () => (
  <ScopedSwimlaneTimeline
    title="Record Retention vs Confidentiality Harm Window (HNDL)"
    description="Deleting a record ends your retention period, not an adversary's harvested copy. Confidentiality life can outlast deletion by years — click any milestone to inspect."
    yearFrom={CURRENT_YEAR}
    yearTo={ESTIMATED_CRQC_YEAR + 8}
    todayYear={CURRENT_YEAR + 0.9}
    lanes={[
      {
        id: 'short-ops',
        label: 'Short-Lived Ops / Session Data',
        scopeBadge: '1–3 yr confidentiality',
        scopeTone: 'ok',
        milestones: [
          {
            id: 'so-capture',
            year: CURRENT_YEAR,
            label: 'Transmitted',
            tone: 'info',
            detail: 'Short-lived operational or session data sent over classical TLS today.',
          },
          {
            id: 'so-expire',
            year: CURRENT_YEAR + 2,
            label: 'Value expires',
            tone: 'ok',
            detail: `Confidentiality value expires well before the ${ESTIMATED_CRQC_YEAR} planning benchmark; lower HNDL urgency than long-lived secrets.`,
          },
        ],
      },
      {
        id: 'deleted-sensitive',
        label: 'Deleted Record, Long Secret',
        scopeBadge: '7 yr retain · 15+ yr harm',
        scopeTone: 'high',
        milestones: [
          {
            id: 'ds-capture',
            year: CURRENT_YEAR,
            label: 'Harvested today',
            tone: 'critical',
            detail:
              'Adversary records encrypted traffic protected by quantum-vulnerable key establishment.',
          },
          {
            id: 'ds-delete',
            year: CURRENT_YEAR + 7,
            label: 'Deleted internally',
            tone: 'warn',
            detail:
              'Organization deletes its copy after the 7-year retention period, but the adversary still holds the recorded ciphertext.',
          },
          {
            id: 'ds-crqc',
            year: ESTIMATED_CRQC_YEAR,
            label: 'Still sensitive at CRQC',
            tone: 'critical',
            detail: `If a CRQC arrives in ${ESTIMATED_CRQC_YEAR}, retrospective decryption still harms the subject even though the organization already deleted the file.`,
          },
        ],
      },
      {
        id: 'regulated-long',
        label: 'Health / IP / Classified',
        scopeBadge: '25+ yr confidentiality',
        scopeTone: 'critical',
        milestones: [
          {
            id: 'rl-now',
            year: CURRENT_YEAR,
            label: 'Already at HNDL risk',
            tone: 'critical',
            detail: `HNDL_risk_year = ${ESTIMATED_CRQC_YEAR} − 25 is already in the past; protect in-transit and wrapped keys with hybrid/PQC KEM now.`,
          },
          {
            id: 'rl-crqc',
            year: ESTIMATED_CRQC_YEAR + 6,
            label: 'Sensitive decades later',
            tone: 'critical',
            detail: 'Confidentiality life spans decades beyond any plausible CRQC arrival window.',
          },
        ],
      },
    ]}
    moscaOverlay={{
      label: 'Illustrative HNDL overlap (Y + X vs Z)',
      captureYear: CURRENT_YEAR,
      migrationYears: 3,
      confidentialityYears: 10,
      crqcWindowStart: ESTIMATED_CRQC_YEAR - 2,
      crqcWindowEnd: ESTIMATED_CRQC_YEAR + 4,
    }}
    note={`Uses this module's illustrative CRQC planning year (${ESTIMATED_CRQC_YEAR}); actual CRQC arrival is uncertain.`}
    source="NIST Glossary — Security Life of Data; Data Asset Sensitivity Module Constants"
  />
)

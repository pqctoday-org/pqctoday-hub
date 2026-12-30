// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ScopedSwimlaneTimeline } from '@/components/grammar'

export const ExecMandateClocksVisual: FC = () => (
  <ScopedSwimlaneTimeline
    title="Parallel US Mandate Clocks & Mosca Exposure Window"
    description="Boards routinely conflate US National Security Systems (CNSA 2.0), Federal Civilian Agencies (EO 14412 / OMB M-26-15), and NIST technical baselines (IR 8547). Click any milestone to inspect who it binds."
    yearFrom={2026}
    yearTo={2036}
    todayYear={2026.95}
    lanes={[
      {
        id: 'cnsa2',
        label: 'NSA CNSA 2.0',
        scopeBadge: 'US NSS only',
        scopeTone: 'critical',
        milestones: [
          {
            id: 'cnsa-2027',
            year: 2027,
            label: 'New acquisitions',
            tone: 'critical',
            detail:
              'CNSA 2.0 algorithms required in new National Security System acquisitions from 1 January 2027 unless otherwise noted (NSA FAQ v2.2).',
          },
          {
            id: 'cnsa-2030',
            year: 2030,
            label: 'Phase-out',
            tone: 'high',
            detail:
              'NSS equipment and services that cannot support CNSA 2.0 phased out by 31 December 2030 absent an exception.',
          },
          {
            id: 'cnsa-2031',
            year: 2031,
            label: 'Mandated',
            tone: 'critical',
            detail:
              'CNSA 2.0 algorithms mandated for NSS by 31 December 2031 unless otherwise noted.',
          },
        ],
      },
      {
        id: 'eo14412',
        label: 'EO 14412 / OMB M-26-15',
        scopeBadge: 'US Federal Civilian',
        scopeTone: 'info',
        milestones: [
          {
            id: 'eo-2026',
            year: 2026,
            label: 'Proposed FAR rule',
            tone: 'warn',
            detail:
              '19 Dec 2026 due date (180 days after EO 14412) for a proposed FAR rule for covered contractors; a proposed rule binds no contractor until finalized and placed in a contract.',
          },
          {
            id: 'eo-2030',
            year: 2030,
            label: 'HVA KEM (ML-KEM)',
            tone: 'info',
            detail:
              'Federal civilian High Value Assets and high-impact systems on PQC key establishment (FIPS 203) by 31 December 2030.',
          },
          {
            id: 'eo-2031',
            year: 2031,
            label: 'HVA Signatures',
            tone: 'info',
            detail:
              'Same federal civilian agency systems on PQC digital signatures by 31 December 2031.',
          },
        ],
      },
      {
        id: 'nist8547',
        label: 'NIST IR 8547',
        scopeBadge: 'NIST Standards Baseline',
        scopeTone: 'neutral',
        milestones: [
          {
            id: 'nist-2030',
            year: 2030,
            label: 'Deprecate RSA/ECC',
            tone: 'warn',
            detail:
              'NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable public-key algorithms after 2030.',
          },
          {
            id: 'nist-2035',
            year: 2035,
            label: 'Disallow RSA/ECC',
            tone: 'high',
            detail:
              'Disallows quantum-vulnerable public-key algorithms under NIST standards and guidelines after 2035 (not a global legal sunset for non-federal systems).',
          },
        ],
      },
    ]}
    moscaOverlay={{
      label: 'Illustrative Mosca test (X + Y vs Z)',
      captureYear: 2026,
      migrationYears: 3,
      confidentialityYears: 5,
      crqcWindowStart: 2032,
      crqcWindowEnd: 2036,
    }}
    note="Mosca bar is an illustrative example (Y = 3 yr migration, X = 5 yr secrecy); Z (CRQC arrival) is unknown, not a forecast."
    source="NSA CNSA 2.0 FAQ v2.2, EO 14412, OMB M-26-15, NIST IR 8547 (final, October 2026)"
  />
)

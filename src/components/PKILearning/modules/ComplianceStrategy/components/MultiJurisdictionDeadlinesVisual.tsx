// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ScopedSwimlaneTimeline } from '@/components/grammar'

export const MultiJurisdictionDeadlinesVisual: FC = () => (
  <ScopedSwimlaneTimeline
    title="Parallel Multi-Jurisdiction PQC Compliance Clocks"
    description="National timelines do not align and carry different legal force. The clock that binds your organization is the earliest applicable requirement, not the average. Click any milestone to inspect."
    yearFrom={2026}
    yearTo={2036}
    todayYear={2026.95}
    lanes={[
      {
        id: 'us-civ',
        label: 'United States (Civilian)',
        scopeBadge: 'EO 14412 / OMB M-26-15',
        scopeTone: 'info',
        milestones: [
          {
            id: 'usc-2030',
            year: 2030,
            label: 'HVA KEM',
            tone: 'info',
            detail:
              'Federal civilian High Value Assets and high-impact systems on PQC key establishment by 31 Dec 2030 (plus proposed FAR rule targeting covered contractors).',
          },
          {
            id: 'usc-2031',
            year: 2031,
            label: 'HVA Sigs',
            tone: 'info',
            detail: 'Federal civilian HVA and high-impact digital signatures by 31 Dec 2031.',
          },
        ],
      },
      {
        id: 'us-nss',
        label: 'United States (NSS)',
        scopeBadge: 'NSA CNSA 2.0 (FAQ v2.2)',
        scopeTone: 'critical',
        milestones: [
          {
            id: 'nss-2027',
            year: 2027,
            label: 'New acquisitions',
            tone: 'critical',
            detail: 'CNSA 2.0 algorithms required in new NSS acquisitions from 1 Jan 2027.',
          },
          {
            id: 'nss-2030',
            year: 2030,
            label: 'Phase-out',
            tone: 'high',
            detail: 'Unsupported NSS equipment phased out by 31 Dec 2030 absent an exception.',
          },
          {
            id: 'nss-2031',
            year: 2031,
            label: 'Mandated',
            tone: 'critical',
            detail: 'CNSA 2.0 algorithms mandated for NSS by 31 Dec 2031 unless otherwise noted.',
          },
        ],
      },
      {
        id: 'au-asd',
        label: 'Australia (ASD ISM)',
        scopeBadge: 'ASD ISM Guidance',
        scopeTone: 'warn',
        milestones: [
          {
            id: 'au-2026',
            year: 2026,
            label: 'Refined plan',
            tone: 'warn',
            detail: 'ASD milestone: refined transition plan by end of 2026.',
          },
          {
            id: 'au-2028',
            year: 2028,
            label: 'Commence',
            tone: 'warn',
            detail: 'Commence transition starting with critical systems and data by end of 2028.',
          },
          {
            id: 'au-2030',
            year: 2030,
            label: 'Cease RSA/ECC',
            tone: 'high',
            detail:
              'ASD ISM states traditional asymmetric algorithms will not be approved beyond 2030.',
          },
        ],
      },
      {
        id: 'ca-cccs',
        label: 'Canada (CCCS)',
        scopeBadge: 'Federal Departments',
        scopeTone: 'neutral',
        milestones: [
          {
            id: 'ca-2026',
            year: 2026,
            label: 'Submit plan',
            tone: 'neutral',
            detail: 'Federal departments to submit PQC migration plans by April 2026.',
          },
          {
            id: 'ca-2031',
            year: 2031,
            label: 'High-priority',
            tone: 'info',
            detail: 'High-priority federal systems transitioned by 2031.',
          },
          {
            id: 'ca-2035',
            year: 2035,
            label: 'Full transition',
            tone: 'ok',
            detail: 'Full federal transition target by 2035.',
          },
        ],
      },
    ]}
    note="Verify which legal scope applies to each subsidiary or contract; recommendations and Member State roadmaps differ from binding statutory deadlines."
    source="EO 14412, OMB M-26-15, NSA CNSA 2.0 FAQ v2.2, Australia ASD ISM, Canada CCCS"
  />
)

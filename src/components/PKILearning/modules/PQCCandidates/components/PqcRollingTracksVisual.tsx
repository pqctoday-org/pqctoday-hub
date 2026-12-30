// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ScopedSwimlaneTimeline } from '@/components/grammar'

export const PqcRollingTracksVisual: FC = () => (
  <ScopedSwimlaneTimeline
    title="Parallel PQC Standardization Tracks (2016–2028)"
    description="Standardization did not end in 2024: NIST KEMs, NIST signatures, and national/international tracks keep evolving. Click any milestone to inspect."
    yearFrom={2016}
    yearTo={2028}
    todayYear={2026.95}
    lanes={[
      {
        id: 'nist-kem',
        label: 'NIST Key Establishment (KEM)',
        scopeBadge: 'FIPS + Round 4 Backup',
        scopeTone: 'ok',
        milestones: [
          {
            id: 'kem-2016',
            year: 2016,
            label: 'Call for proposals',
            tone: 'neutral',
            detail:
              'NIST opens the global PQC standardization process across lattice, code, isogeny, and multivariate families.',
          },
          {
            id: 'kem-2022',
            year: 2022,
            label: 'SIKE broken · Kyber picked',
            tone: 'warn',
            detail:
              'Public cryptanalysis eliminates SIKE; Kyber advances to FIPS 203 while code-based backups continue in Round 4.',
          },
          {
            id: 'kem-2024',
            year: 2024,
            label: 'FIPS 203 (ML-KEM)',
            tone: 'ok',
            detail: 'NIST publishes FIPS 203 (ML-KEM) as the primary lattice-based KEM standard.',
          },
          {
            id: 'kem-2025',
            year: 2025,
            label: 'HQC selected',
            tone: 'info',
            detail: 'NIST selects code-based HQC as a non-lattice backup KEM standard.',
          },
        ],
      },
      {
        id: 'nist-sig',
        label: 'NIST Digital Signatures',
        scopeBadge: 'FIPS 204/205 + On-Ramp',
        scopeTone: 'info',
        milestones: [
          {
            id: 'sig-2022',
            year: 2022,
            label: 'Rainbow broken',
            tone: 'critical',
            detail:
              'Cryptanalysis breaks Rainbow, motivating NIST to open the Additional Signatures on-ramp for non-lattice diversity.',
          },
          {
            id: 'sig-2024',
            year: 2024,
            label: 'FIPS 204 & 205',
            tone: 'ok',
            detail:
              'NIST publishes ML-DSA (FIPS 204) and SLH-DSA (FIPS 205); FN-DSA (FIPS 206) remains in development.',
          },
          {
            id: 'sig-2025',
            year: 2025,
            label: 'On-ramp R2 & wedge attack',
            tone: 'warn',
            detail:
              'Additional signatures advance to Round 2 while public cryptanalysis (including the 2025 Ran wedge attack on UOV-family schemes) drives eliminations and reparameterizations.',
          },
        ],
      },
      {
        id: 'global-tracks',
        label: 'National & International',
        scopeBadge: 'KpqC · CACR · ISO · IETF',
        scopeTone: 'neutral',
        milestones: [
          {
            id: 'glob-2024',
            year: 2024,
            label: 'KpqC & CRYPTREC',
            tone: 'info',
            detail:
              'Korea (KpqC) and China (CACR) run national competitions while Japan CRYPTREC evaluates PQC candidates.',
          },
          {
            id: 'glob-2026',
            year: 2026,
            label: 'IETF / ISO / ETSI bindings',
            tone: 'ok',
            detail:
              'Protocol and interoperability standards (IETF TLS/SSH/IKEv2/CMS/X.509, ISO/IEC, ETSI) layer onto standardized primitives.',
          },
        ],
      },
    ]}
    note="The operational takeaway is crypto-agility: design your stack to absorb new standardized algorithms (such as HQC or FN-DSA) without another multi-year rewrite."
    source="NIST PQC Standardization Process (FIPS 203/204/205, Round 4, Additional Signatures), KpqC, CACR, CRYPTREC"
  />
)

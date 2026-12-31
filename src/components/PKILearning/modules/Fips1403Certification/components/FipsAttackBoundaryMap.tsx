// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const FipsAttackBoundaryMap: FC = () => (
  <TrustBoundaryMap
    title="FIPS 140-3 Tested Requirements vs Non-Invasive Leakage Gap"
    description="FIPS 140-3 validates what CMVP has published test metrics to measure. Click any area to see what a lab verifies today versus what SP 800-140F leaves N/A by default."
    zones={[
      {
        id: 'cmvp-tested',
        title: 'Tested by CMVP Today (Backed by Active Requirements)',
        kind: 'protected',
        badge: 'Lab-verified evidence',
        nodes: [
          {
            id: 'cavp-algs',
            label: 'CAVP Algorithm Conformance',
            sublabel: 'ACVP vectors + Security Policy table',
            tone: 'ok',
            detail:
              'Verifies mathematical correctness of approved algorithms (including ML-KEM / ML-DSA where listed) in the Security Policy Approved Algorithms table.',
          },
          {
            id: 'physical-efp',
            label: 'Physical Security & EFP/EFT',
            sublabel: 'L3 EFP or EFT · L4 EFP mandatory (IG 7.4.A)',
            tone: 'ok',
            detail:
              'Environmental failure protection or testing for voltage/temperature bounds at Level 3/4, plus tamper evidence/resistance/response per level.',
          },
          {
            id: 'ig-12a',
            label: 'IG 12.A Publicly Documented Mitigations',
            sublabel: 'Verified only if publicly claimed',
            tone: 'info',
            detail:
              'If a vendor purposely designs, builds, and publicly documents a specific attack countermeasure, the lab must verify it — though without a published CMVP leakage threshold.',
          },
        ],
      },
      {
        id: 'cmvp-untested',
        title: 'Not Tested by Default Today (No Finalized CMVP Metric)',
        kind: 'untrusted',
        badge: 'N/A by default (Mgmt Manual §7.5)',
        nodes: [
          {
            id: 'sp-140f',
            label: 'Section 6.8 Non-Invasive Security',
            sublabel: 'SP 800-140F has empty requirements list',
            tone: 'critical',
            detail:
              'SP 800-140F (March 2020) lists "No additional requirements at this time"; the Aug 2021 draft referencing ISO/IEC 17825 and 20085-1/-2 is not finalized.',
          },
          {
            id: 'sca-fia',
            label: 'Undocumented PQC Side-Channel & Fault Attacks',
            sublabel: 'Power/EM leakage · ML-KEM / ML-DSA FIA',
            tone: 'high',
            detail:
              'A module with no publicly documented countermeasure marks Section 6.8 N/A and receives zero CMVP side-channel or fault-injection leakage evidence.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'buyer-check',
        from: 'Buyer / Evaluator',
        to: 'Security Policy + CC/EUCC AVA_VAN',
        label:
          'Read Security Policy §6.8 / IG 12.A; use CC/EUCC AVA_VAN.5 when physical SCA/FIA testing is required',
        tone: 'warn',
      },
    ]}
    source="FIPS 140-3, NIST SP 800-140F (Mar 2020), CMVP Management Manual v2.8 §7.5, FIPS 140-3 IG 7.4.A & IG 12.A"
  />
)

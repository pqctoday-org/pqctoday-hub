// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ClaimScopeLadder } from '@/components/grammar'

export const CcEuccRecognitionLadder: FC = () => (
  <ClaimScopeLadder
    title="Common Criteria vs EUCC Assurance & Recognition Ceiling"
    description="Common Criteria supplies evaluation criteria; EUCC is an EU legal scheme built on CC:2022. Click each rung to see what cross-border recognition and attack-resistance depth it covers."
    rungs={[
      {
        id: 'ccra-cap',
        rank: 'Rung 1',
        label: 'CCRA Global Mutual Recognition',
        badge: 'Capped at EAL2 / cPP',
        tone: 'warn',
        proves:
          'Mutual recognition across CCRA signatory nations up to EAL2 (plus ALC_FLR) or against an approved collaborative Protection Profile (cPP).',
        doesNotProve:
          'Does not automatically carry global mutual recognition for high-assurance EAL4+ / AVA_VAN.5 HSM or smart-card evaluations outside a cPP.',
      },
      {
        id: 'eucc-substantial',
        rank: 'Rung 2',
        label: 'EUCC Level "Substantial"',
        badge: 'AVA_VAN.1–2 · EU Law',
        tone: 'info',
        proves:
          'EU-wide recognition under CIR (EU) 2024/482 (replacing national schemes and SOG-IS) against basic/enhanced-basic attack potential, max 5-year validity, no self-assessment.',
        doesNotProve:
          'Does not satisfy EU high-assurance requirements (such as AVA_VAN.5) for qualified signature creation devices (QSCDs) or high-risk HSM profiles.',
      },
      {
        id: 'eucc-high',
        rank: 'Rung 3',
        label: 'EUCC Level "High" (with Listed PP)',
        badge: 'AVA_VAN.4–5 · High Attack',
        tone: 'ok',
        proves:
          'Evaluated against high attack potential (AVA_VAN.4/5) under EUCC technical domains, ECCG Agreed Cryptographic Mechanisms (including PQC rules), and listed Annex I/II Protection Profiles.',
        doesNotProve:
          'An EUCC certificate alone is not an eIDAS legal determination of qualified trust-service status, nor does it replace a separate FIPS 140-3 CMVP validation.',
      },
    ]}
    note="SOG-IS ceased issuing certificates on 27 February 2026; EUCC certificates from commercial bodies need the separate per-certificate route for CCRA recognition."
    source="CIR (EU) 2024/482 (EUCC), CC:2022 Part 3 & Part 5, CCMC-011 v1.0, SOG-IS 2026 notice"
  />
)

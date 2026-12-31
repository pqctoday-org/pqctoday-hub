// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ClaimScopeLadder } from '@/components/grammar'

export const FipsClaimScopeLadder: FC = () => (
  <ClaimScopeLadder
    title="What a FIPS Claim Actually Proves (3-Rung Verifier)"
    description="Select each rung to see what is inside the validation boundary, what remains unproved, and how to check a vendor's claim against official NIST records."
    defaultSelectedId="validated"
    rungs={[
      {
        id: 'cavp',
        rungNumber: 1,
        label: 'Algorithm Tested (CAVP Certificate)',
        badge: 'Prerequisite only',
        tone: 'warn',
        proves:
          'One specific algorithm implementation passed automated known-answer test vectors (ACVP) on a named operating environment.',
        doesNotProve:
          'Says nothing about the rest of the product, key storage, physical security, self-tests, or FIPS 140-3 module validation.',
        checkHow:
          'Look up the A-number on NIST CAVP, then ask whether a CMVP module certificate actually references it.',
      },
      {
        id: 'mip',
        rungNumber: 2,
        label: 'In Process (CMVP Modules In Process List)',
        badge: 'Queue position',
        tone: 'info',
        proves:
          'An accredited testing lab has submitted a validation package to CMVP and it is waiting in the review pipeline.',
        doesNotProve:
          'Not a completed validation and not proof of outcome — a submission can stall, be withdrawn, or require rework.',
        checkHow:
          'Check the MIP queue state (Coordination, Review, Comment Resolution) and treat it as a planning signal, never an active certificate.',
      },
      {
        id: 'validated',
        rungNumber: 3,
        label: 'Validated Module (Active FIPS 140-3 Certificate)',
        badge: 'Verifiable module',
        tone: 'ok',
        proves:
          'The named module version and tested configuration passed CMVP evaluation under its published Security Policy.',
        doesNotProve:
          'Does not automatically cover newer firmware builds, unapproved configurations, or PQC algorithms absent from the certificate’s approved-algorithm list.',
        checkHow:
          'Verify the CMVP certificate number, confirm the exact version and operating environment match your deployment, and check that ML-KEM / ML-DSA appear in approved mode.',
      },
    ]}
    source="NIST CAVP, NIST CMVP FIPS 140-3 Management Manual v2.8"
  />
)

// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  DecisionGateTree,
  type ClaimLadderRung,
  type DecisionGate,
  type DecisionScenario,
} from '@/components/grammar/infographics'
import {
  FO_TRACE_STEPS,
  MASKING_TARGET_PROFILES,
  TIMING_LEAK_PATTERNS,
} from '../data/implSecurityData'

function buildImplSecurityDecisionData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const timingCount = TIMING_LEAK_PATTERNS.length
  const foSteps = FO_TRACE_STEPS.length
  const mlDsaProfile = MASKING_TARGET_PROFILES.find((p) => p.id === 'ml-dsa-65')
  const mlKemProfile = MASKING_TARGET_PROFILES.find((p) => p.id === 'ml-kem-768')

  const gates: DecisionGate[] = [
    {
      id: 'ct-path',
      number: 1,
      question: 'Secret-path arithmetic & memory access',
    },
    {
      id: 'fo-reject',
      number: 2,
      question: 'ML-KEM FO unconditional implicit rejection',
    },
    {
      id: 'fault-phys',
      number: 3,
      question: 'Fault & physical countermeasures',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'sw-ct-service',
      label: 'Server / Library Software (ML-KEM & ML-DSA)',
      answers: [
        {
          gateId: 'ct-path',
          answer: `No DIV/branch/LUT on secrets (${timingCount} leak classes eliminated)`,
          tone: 'ok',
        },
        {
          gateId: 'fo-reject',
          answer: `All ${foSteps} FO stages CT; unconditional K̄ = J(z || c) + cmov`,
          tone: 'ok',
        },
        {
          gateId: 'fault-phys',
          answer: 'Default hedged signing; zeroize m′ and r′',
          tone: 'info',
        },
      ],
      verdict: 'Verify shipping binaries per target ISA (objdump + dudect / Timecop)',
      verdictTone: 'ok',
      explanation:
        'Constant-time source code still needs per-ISA disassembly checks (banning DIV/SDIV/UDIV and secret-path branches) and statistical timing tests on the exact shipping build.',
    },
    {
      id: 'hw-masked-lattice',
      label: 'Physical-Access Hardware (HSM / Smart Card — ML-KEM & ML-DSA)',
      answers: [
        {
          gateId: 'ct-path',
          answer: 'Constant-time baseline verified on target silicon',
          tone: 'ok',
        },
        {
          gateId: 'fo-reject',
          answer: 'Unconditional K̄ = J(z || c) + dual-checked FO compare',
          tone: 'ok',
        },
        {
          gateId: 'fault-phys',
          answer: `Mask A2B/B2A, Keccak & rejection (${mlKemProfile?.cycleMultiplier['first-order'] ?? '~2.5x – 4x'} / ${mlDsaProfile?.cycleMultiplier['first-order'] ?? '~3x – 6x'}) + shuffling + redundant checks`,
          tone: 'warn',
        },
      ],
      verdict: 'Mask non-linear layers + shuffle + redundant fault checks; test on real device',
      verdictTone: 'warn',
      explanation:
        'Masking linear NTT alone is insufficient: non-linear A2B/B2A conversions, Keccak Chi, and ML-DSA rejection sampling dominate leakage and cost. Use default hedged signing, verify-after-sign plus nonce/redundant checks for ML-DSA, and test the real hardware.',
    },
    {
      id: 'slh-dsa-fault-hardened',
      label: 'Fault-Hardened SLH-DSA Signer (FIPS 205)',
      answers: [
        {
          gateId: 'ct-path',
          answer: 'Audit hash & tree-signing path (do not assume zero SCA)',
          tone: 'info',
        },
        {
          gateId: 'fo-reject',
          answer: 'Not applicable (signature scheme, no FO transform)',
          tone: 'neutral',
        },
        {
          gateId: 'fault-phys',
          answer: 'Hedged signing + sign twice with same randomness & compare',
          tone: 'warn',
        },
      ],
      verdict: 'Sign twice and compare (verify-before-release does NOT protect SLH-DSA)',
      verdictTone: 'warn',
      explanation:
        'Per RFC 9814, a faulted SLH-DSA hash computation can produce a signature that still verifies while enabling forgery. Signing twice with the same randomness and comparing outputs catches those faults at roughly double signing time.',
    },
    {
      id: 'broken-oracle',
      label: 'Unhardened Reference Port (Early-Exit memcmp / Raw Division)',
      answers: [
        {
          gateId: 'ct-path',
          answer: 'Secret-dependent t / q division or table lookup',
          tone: 'critical',
        },
        {
          gateId: 'fo-reject',
          answer: 'memcmp() early exit or ERR_INVALID_CIPHERTEXT error code',
          tone: 'critical',
        },
        {
          gateId: 'fault-phys',
          answer: 'Deterministic signing with no fault detection',
          tone: 'critical',
        },
      ],
      verdict: 'Key-recovery & CCA oracle risk — block release until remediated',
      verdictTone: 'critical',
      explanation:
        'Variable-time division (KyberSlash), early-exit ciphertext comparison, or explicit decapsulation error codes expose secret keys even when all ACVP functional vectors pass.',
    },
  ]

  return { gates, scenarios }
}

function buildImplAssuranceRungs(): ClaimLadderRung[] {
  return [
    {
      id: 'impl-rung-unverified',
      rungNumber: 1,
      label: 'Unverified Vendor Claims',
      badge: 'Evidence gap',
      tone: 'critical',
      proves:
        'Only marketing text or self-assertion without supporting lab artifacts or trace data.',
      doesNotProve:
        'Does not prove constant-time compilation, FO implicit rejection, masking coverage, or fault-injection resistance. Unknown never means low exposure.',
      checkHow:
        'Record the module as Unverified / Evidence Gap until disassembly reports, lab TVLA reports, and certificate IDs bound to the exact firmware/silicon version are supplied.',
    },
    {
      id: 'impl-rung-acvp',
      rungNumber: 2,
      label: 'ACVP Known-Answer Vectors',
      badge: 'Math correctness',
      tone: 'info',
      proves:
        'Functional compliance of ML-KEM, ML-DSA, or SLH-DSA outputs (including ML-KEM implicit-rejection vectors) against NIST ACVTS test suites.',
      doesNotProve:
        'Does not verify constant-time binary execution, side-channel leakage resistance, zeroization, or fault-injection countermeasures.',
      checkHow:
        'Pair the CAVP validation certificate (earned through ACVP testing) with CI disassembly gates banning secret-path DIV/branches and valid-vs-tampered timing tests on the shipping binary.',
    },
    {
      id: 'impl-rung-tvla',
      rungNumber: 3,
      label: '1st-Order Univariate TVLA (|t| ≤ 4.5)',
      badge: 'Leakage screening',
      tone: 'warn',
      proves:
        'No statistically significant first-order univariate fixed-vs-random power/EM difference was detected at the tested trace count, sampling rate, and probe position.',
      doesNotProve:
        'Does not rule out higher-order, multivariate, or single-trace horizontal template attacks — and a peak above |t| = 4.5 flags leakage without proving exploitability on its own.',
      checkHow:
        'Inspect trace counts, fixed-vs-random vectors, NTT/Keccak/sampling windows, and follow-up key-recovery analysis for any peaks exceeding |t| = 4.5.',
    },
    {
      id: 'impl-rung-fips-eucc',
      rungNumber: 4,
      label: 'FIPS 140-3 ISO/IEC 19790 §7.12 & EUCC High AVA_VAN.3–5',
      badge: 'Accredited evaluation',
      tone: 'ok',
      proves:
        'Active FIPS 140-3 CMVP validation (with any §7.12 mitigation claim + separate lab evidence while SP 800-140F defines no metric) and, for high-assurance hardware, EUCC High vulnerability analysis (AVA_VAN.3–5; hardware targets AVA_VAN.4/5) bound to the exact TOE firmware/silicon.',
      doesNotProve:
        'Does not automatically carry over to uncertified firmware updates, different silicon revisions, or algorithms outside the evaluated TOE scope.',
      checkHow:
        'Verify both the CMVP Security Policy (confirming PQC algorithms in Approved mode and §7.12 claims) and the EUCC Certification Report TOE version and AVA_VAN level.',
    },
  ]
}

export const ImplSecurityDecisionTreeVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildImplSecurityDecisionData(), [])
  return (
    <DecisionGateTree
      title="PQC Implementation Hardening Decision Gates"
      description="Trace how constant-time code discipline, unconditional ML-KEM FO implicit rejection, and physical/fault defenses map to software libraries, masked hardware, and SLH-DSA signers."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Deployment & algorithm profile"
      note="Masking multipliers are illustrative teaching ranges, not vendor benchmarks; always test the compiled binary and target hardware directly."
      source="FIPS 202/203/204/205, NIST SP 800-227, RFC 9814, PqcImplementationSecurity data"
    />
  )
}

export const ImplSecurityAssuranceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildImplAssuranceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Implementation Security Evidence Ladder: Claims → ACVP → TVLA → FIPS / EUCC"
      description="Distinguishes unverified vendor claims and ACVP math vectors from first-order TVLA screening and accredited FIPS 140-3 §7.12 / EUCC High AVA_VAN.3–5 evaluations."
      rungs={rungs}
      defaultSelectedId="impl-rung-tvla"
      note="NIST SP 800-140F currently lists no additional non-invasive test metrics for FIPS 140-3, so pair CMVP Security Policy §7.12 claims with separate lab side-channel/fault reports."
      source="ISO/IEC 17825, ISO/IEC 19790 §7.12, NIST SP 800-140F, EUCC CIR (EU) 2024/482"
    />
  )
}

// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { DecisionGateTree } from '@/components/grammar'

export const HybridSignatureDecisionVisual: FC = () => (
  <DecisionGateTree
    title="RFC 9955 Hybrid Signature Non-Separability & Compatibility Gate"
    description="Select a hybrid signature construction to trace whether an attacker can strip one component and whether legacy verifiers can process it."
    scenarioLabel="Hybrid signature construction"
    gates={[
      {
        id: 'binding',
        number: 1,
        question: 'Are classical & PQC signatures bound under one OID / domain?',
      },
      { id: 'strip', number: 2, question: 'Can a legacy verifier accept one component alone?' },
      { id: 'interop', number: 3, question: 'Does it work with unmodified classical verifiers?' },
    ]}
    scenarios={[
      {
        id: 'composite',
        label: 'Composite Signature (Single OID)',
        answers: [
          {
            gateId: 'binding',
            answer: 'Yes — single composite OID + domain separation',
            tone: 'ok',
          },
          {
            gateId: 'strip',
            answer: 'No — strong non-separability (both must verify)',
            tone: 'ok',
          },
          { gateId: 'interop', answer: 'No — requires composite-aware verifiers', tone: 'warn' },
        ],
        verdict: 'Strong Non-Separability (Breaking Change)',
        verdictTone: 'ok',
        explanation:
          'Best when both ends upgrade together and policy forbids silent downgrade to a single algorithm; legacy clients reject the composite OID.',
      },
      {
        id: 'dual-certs',
        label: 'Parallel / Dual Certificates (Catalyst / Alt-Sig)',
        answers: [
          {
            gateId: 'binding',
            answer: 'Partial — PQC carried in non-critical X.509 extension',
            tone: 'warn',
          },
          { gateId: 'strip', answer: 'Yes — legacy verifiers ignore PQC extension', tone: 'high' },
          {
            gateId: 'interop',
            answer: 'Yes — backward compatible with classical clients',
            tone: 'info',
          },
        ],
        verdict: 'Backward Compatible, Weak Non-Separability',
        verdictTone: 'warn',
        explanation:
          'Preserves interoperability with legacy relying parties during transition, but a stripping attacker or unupgraded client still verifies only the classical signature.',
      },
      {
        id: 'pure-pqc',
        label: 'Pure ML-DSA / SLH-DSA (No Hybrid)',
        answers: [
          { gateId: 'binding', answer: 'Single PQC algorithm (FIPS 204 / 205)', tone: 'info' },
          { gateId: 'strip', answer: 'N/A — no classical component to strip', tone: 'ok' },
          { gateId: 'interop', answer: 'No — requires PQC-capable verifiers', tone: 'warn' },
        ],
        verdict: 'Clean End-State (Required by CNSA 2.0)',
        verdictTone: 'info',
        explanation:
          'Eliminates hybrid complexity and stripping risk once verifiers support FIPS 204/205; CNSA 2.0 mandates pure PQC rather than hybrids for NSS.',
      },
    ]}
    source="RFC 9955 (Hybrid Signature Spectrums, July 2026), FIPS 204, FIPS 205"
  />
)

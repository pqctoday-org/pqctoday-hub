// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { DecisionGateTree } from '@/components/grammar'

export const BusinessCaseRiskGate: FC = () => (
  <DecisionGateTree
    title="Framing the Business Case: HNDL vs TNFL Cost & Risk Drivers"
    description="Select an estate profile to trace which time-bound quantum risk drives executive urgency and why planned refresh beats emergency rip-and-replace."
    scenarioLabel="Estate & business profile"
    gates={[
      { id: 'risk', number: 1, question: 'Which time-bound quantum risk dominates?' },
      { id: 'clock', number: 2, question: 'When does exposure or lock-in begin?' },
      { id: 'cost', number: 3, question: 'What is the primary financial lever?' },
    ]}
    scenarios={[
      {
        id: 'long-secrets',
        label: 'Long-Lived Confidential Data (M&A, Health, IP)',
        answers: [
          { gateId: 'risk', answer: 'HNDL (Harvest Now, Decrypt Later)', tone: 'critical' },
          {
            gateId: 'clock',
            answer: 'Already active on recorded vulnerable traffic',
            tone: 'critical',
          },
          { gateId: 'cost', answer: 'Hybrid KEM rollout on external & WAN links now', tone: 'ok' },
        ],
        verdict: 'Fund HNDL Key-Establishment Track First',
        verdictTone: 'critical',
        explanation:
          'Confidentiality shelf-life exceeds the migration window; delaying hybrid ML-KEM deployment permanently increases the volume of harvestable ciphertext.',
      },
      {
        id: 'pki-firmware',
        label: 'Long-Lived PKI, Code Signing & OT Firmware',
        answers: [
          { gateId: 'risk', answer: 'TNFL / HNFL (Trust Now, Forge Later)', tone: 'high' },
          {
            gateId: 'clock',
            answer: 'At hardware / root-CA ship date (10–20 yr field life)',
            tone: 'warn',
          },
          {
            gateId: 'cost',
            answer: 'Bake PQC verification into planned hardware refreshes',
            tone: 'ok',
          },
        ],
        verdict: 'Align with Hardware & Root-CA Refresh Cycles',
        verdictTone: 'high',
        explanation:
          'Devices shipped today without PQC firmware-verification roots force expensive emergency field recalls later; riding normal refresh cycles avoids unplanned CapEx.',
      },
      {
        id: 'regulated',
        label: 'Regulated Federal / Critical Infrastructure',
        answers: [
          { gateId: 'risk', answer: 'Both HNDL + Mandate / Procurement Deadlines', tone: 'warn' },
          {
            gateId: 'clock',
            answer: 'Fixed policy dates (2027–2031 depending on scope)',
            tone: 'high',
          },
          { gateId: 'cost', answer: 'Procurement PQC-readiness clauses + CBOM reuse', tone: 'ok' },
        ],
        verdict: 'Anchor Budget to Scoped Compliance Clocks',
        verdictTone: 'warn',
        explanation:
          'Embed PQC requirements into standing procurement and vendor-renewal cycles now so compliance deadlines do not trigger rushed single-year budget spikes.',
      },
    ]}
    source="NIST IR 8547 (final, Oct 2026), CISA/NSA/NIST Quantum-Readiness Factsheet"
  />
)

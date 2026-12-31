// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { DecisionGateTree } from '@/components/grammar'

export const SchemeRoutingDecisionVisual: FC = () => (
  <DecisionGateTree
    title="Four-Scheme Routing: Which Certificate Answers the Question?"
    description="Select a real buyer or engineering question to trace which certification scheme's official record can answer it — and what stays outside its scope."
    scenarioLabel="Buyer or engineering question"
    gates={[
      { id: 'object', number: 1, question: 'What object is being evaluated?' },
      { id: 'record', number: 2, question: 'Which official record carries the proof?' },
      { id: 'boundary', number: 3, question: 'What stays outside the certificate boundary?' },
    ]}
    scenarios={[
      {
        id: 'us-fed-crypto',
        label: 'US Federal Crypto Module',
        answers: [
          { gateId: 'object', answer: 'Cryptographic module & approved algorithms', tone: 'info' },
          { gateId: 'record', answer: 'CMVP FIPS 140-3 + Security Policy + CAVP', tone: 'ok' },
          { gateId: 'boundary', answer: 'Host OS, app wrapper, cloud IAM plane', tone: 'warn' },
        ],
        verdict: 'Use FIPS 140-3 (CMVP + CAVP)',
        verdictTone: 'ok',
        explanation:
          'Verify the exact firmware version, tested operational environment, and Security Policy Approved Algorithms table — not just a CAVP algorithm number.',
      },
      {
        id: 'eu-high-assurance',
        label: 'EU High-Assurance / eIDAS Device',
        answers: [
          { gateId: 'object', answer: 'Product TOE & AVA_VAN attack resistance', tone: 'info' },
          { gateId: 'record', answer: 'EUCC Certificate + Security Target + PP', tone: 'ok' },
          { gateId: 'boundary', answer: 'Non-TOE services & eIDAS legal status', tone: 'warn' },
        ],
        verdict: 'Use EUCC (Common Criteria Scheme)',
        verdictTone: 'ok',
        explanation:
          'Check the exact TOE boundary, Protection Profile conformance, and AVA_VAN level; EUCC change rules do not carry over to non-EU CC schemes.',
      },
      {
        id: 'payment-pin',
        label: 'Payment PIN / Card Processing HSM',
        answers: [
          { gateId: 'object', answer: 'Payment HSM PIN & key-block controls', tone: 'warn' },
          { gateId: 'record', answer: 'PCI SSC Approved PTS HSM listing', tone: 'ok' },
          { gateId: 'boundary', answer: 'General enterprise TLS / non-payment apps', tone: 'info' },
        ],
        verdict: 'Use PCI PTS HSM (PCI SSC Listing)',
        verdictTone: 'warn',
        explanation:
          'FIPS 140-3 and Common Criteria do not substitute for PCI PTS HSM approval in payment networks; verify the hardware and firmware version on the PCI SSC list.',
      },
      {
        id: 'cloud-service-claim',
        label: '"Our Cloud HSM Service Is Certified"',
        answers: [
          { gateId: 'object', answer: 'Underlying hardware HSM only', tone: 'high' },
          { gateId: 'record', answer: 'Hardware Security Policy / Security Target', tone: 'warn' },
          {
            gateId: 'boundary',
            answer: 'Cloud API, tenant control plane, client SDK',
            tone: 'critical',
          },
        ],
        verdict: 'Boundary Mismatch — Inspect Official Scope',
        verdictTone: 'critical',
        explanation:
          'Never accept "our HSM is certified" at face value; map every component you rely on against the published module or TOE boundary.',
      },
    ]}
    source="NIST FIPS 140-3 / CMVP, CC:2022, CIR (EU) 2024/482 (EUCC), PCI SSC PTS HSM"
  />
)

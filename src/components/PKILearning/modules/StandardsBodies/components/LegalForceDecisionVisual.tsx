// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { DecisionGateTree } from '@/components/grammar'

export const LegalForceDecisionVisual: FC = () => (
  <DecisionGateTree
    title="4-Gate Legal Force Test: When Does a PQC Document Bind You?"
    description="Whether a document is legally binding is not decided by who issued it. Trace real PQC standards, guidelines, and mandates through all four questions."
    scenarioLabel="Trace a document"
    gates={[
      { id: 'issuer', number: 1, question: 'Who issued it?' },
      { id: 'type', number: 2, question: 'What type of document?' },
      { id: 'instrument', number: 3, question: 'Which binding instrument applies?' },
      { id: 'perimeter', number: 4, question: 'Whose systems sit inside?' },
    ]}
    scenarios={[
      {
        id: 'bsi',
        label: 'BSI TR-02102-1 (Germany)',
        answers: [
          { gateId: 'issuer', answer: 'Government agency (BSI)', tone: 'info' },
          { gateId: 'type', answer: 'Technical guideline', tone: 'info' },
          { gateId: 'instrument', answer: 'None by default (unless cited)', tone: 'ok' },
          { gateId: 'perimeter', answer: 'Voluntary unless contract/law invokes', tone: 'info' },
        ],
        verdict: 'Voluntary Government Recommendation',
        verdictTone: 'info',
        explanation:
          'Even though BSI is a government agency, TR-02102-1 is published as recommendations; it binds only if a separate law, scheme rule, or contract incorporates it.',
      },
      {
        id: 'cnsa2',
        label: 'NSA CNSA 2.0',
        answers: [
          { gateId: 'issuer', answer: 'Government agency (NSA)', tone: 'warn' },
          { gateId: 'type', answer: 'Algorithm suite mandate', tone: 'critical' },
          { gateId: 'instrument', answer: 'CNSSP 15 policy directive', tone: 'critical' },
          { gateId: 'perimeter', answer: 'US National Security Systems (NSS)', tone: 'critical' },
        ],
        verdict: 'Binding Inside US NSS Perimeter Only',
        verdictTone: 'critical',
        explanation:
          'Mandatory for National Security Systems (and vendors supplying them), not a legal mandate for private commercial networks outside NSS.',
      },
      {
        id: 'fips203',
        label: 'NIST FIPS 203 (ML-KEM)',
        answers: [
          { gateId: 'issuer', answer: 'US standards body (NIST)', tone: 'info' },
          { gateId: 'type', answer: 'Federal algorithm standard', tone: 'info' },
          { gateId: 'instrument', answer: 'FISMA / EO 14412 / OMB M-26-15', tone: 'high' },
          { gateId: 'perimeter', answer: 'US federal civilian agencies', tone: 'high' },
        ],
        verdict: 'Technical Standard Made Binding by Federal Policy',
        verdictTone: 'high',
        explanation:
          'NIST writes the algorithm specification; federal statutes, executive orders, and procurement clauses make it mandatory for covered systems.',
      },
      {
        id: 'rfc9846',
        label: 'IETF RFC 9846 / RFC 10024 (TLS 1.3)',
        answers: [
          { gateId: 'issuer', answer: 'Non-governmental SDO (IETF)', tone: 'neutral' },
          { gateId: 'type', answer: 'Internet protocol RFC', tone: 'info' },
          { gateId: 'instrument', answer: 'Market interoperability / contracts', tone: 'ok' },
          { gateId: 'perimeter', answer: 'Global internet ecosystem', tone: 'ok' },
        ],
        verdict: 'Consensus Standard (Not Law)',
        verdictTone: 'ok',
        explanation:
          'IETF RFCs carry zero statutory force on their own, yet browsers, servers, and compliance profiles adopt them for global interoperability.',
      },
    ]}
    source="BSI TR-02102-1, NSA CNSSP 15 / CNSA 2.0 FAQ v2.2, NIST FIPS 203, IETF RFC 9846 / RFC 10024"
  />
)

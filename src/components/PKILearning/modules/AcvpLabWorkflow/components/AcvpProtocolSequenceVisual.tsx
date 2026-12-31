// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProtocolSequenceDiagram } from '@/components/grammar'

export const AcvpProtocolSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="ACVTS Six-Exchange Protocol: Demo Sandbox vs Prod Validation"
    description="Switch between the Demo sandbox and accredited Prod validation to see which exchanges produce a published CAVP record — and where local prototype harnesses stop."
    actors={[
      { id: 'client', label: 'ACVP Client / Lab', sublabel: 'IUT harness' },
      { id: 'acvts', label: 'NIST ACVTS Server', sublabel: 'Demo or Prod' },
      { id: 'cavp', label: 'CAVP Registry', sublabel: 'Validation list' },
    ]}
    variants={[
      {
        id: 'prod',
        label: 'Prod (Accredited Lab → CAVP)',
        badge: 'Rung 9 Validation',
        badgeTone: 'ok',
        summary:
          'Only accredited CST / 17ACVT labs running in Prod (after completing Demo certification) can certify a passed, publishable session into a published CAVP record.',
        messages: [
          {
            id: 'p1',
            from: 'client',
            to: 'acvts',
            label: '1. POST /testSessions (register capabilities)',
            badge: 'Algs · modes · rev',
            tone: 'info',
            detail:
              'Lists each algorithm, mode, revision, and supported option; ACVTS returns a test session and one one-time-use vector-set URL per algorithm.',
          },
          {
            id: 'p2',
            from: 'acvts',
            to: 'client',
            label: '2. GET /vectorSets/{vsId} (download prompt)',
            badge: 'tgId → tcId',
            tone: 'info',
            detail:
              'One prompt per vector set containing test groups (tgId) and test cases (tcId); vector sets are strictly one-time use for validation.',
          },
          {
            id: 'p3',
            from: 'client',
            to: 'acvts',
            label: '3. POST …/vectorSets/{vsId}/results (response)',
            badge: 'Rung 7 Response',
            tone: 'warn',
            detail:
              'Submits implementation outputs for every test case linked to the issued prompt by vsId.',
          },
          {
            id: 'p4',
            from: 'acvts',
            to: 'client',
            label: '4. GET …/vectorSets/{vsId}/results (disposition)',
            badge: 'Rung 8 Passed',
            tone: 'warn',
            detail:
              'Reports passed, fail, incomplete, expired, missing, or unreceived; passed means ready for validation, not yet validated.',
          },
          {
            id: 'p5',
            from: 'client',
            to: 'acvts',
            label: '5. PUT /testSessions/{id} (certify session)',
            badge: 'Module + OE + prereqs',
            tone: 'ok',
            encrypted: true,
            detail:
              'Allowed only when the session is both publishable and passed; binds module metadata, operational environment (OE), and prerequisite validations.',
          },
          {
            id: 'p6',
            from: 'acvts',
            to: 'cavp',
            label: '6. GET /requests/{requestId} → Validation ID',
            badge: 'Rung 9 CAVP',
            tone: 'ok',
            encrypted: true,
            detail:
              'Once approved, yields the published CAVP algorithm validation identifier — still distinct from a CMVP FIPS 140-3 module certificate.',
          },
        ],
      },
      {
        id: 'demo',
        label: 'Demo / Sample (isSample: true)',
        badge: 'No CAVP Record',
        badgeTone: 'warn',
        summary:
          'Demo sessions and public NIST sample vector sets verify harness behavior and let clients fetch expectedResults.json, but never produce a CAVP validation certificate.',
        messages: [
          {
            id: 'd1',
            from: 'client',
            to: 'acvts',
            label: '1. POST /testSessions (isSample: true)',
            badge: 'Demo sandbox',
            tone: 'info',
            detail:
              'Semi-volatile sandbox for testing ACVP clients and implementations; vector sets may be smaller than Prod.',
          },
          {
            id: 'd2',
            from: 'acvts',
            to: 'client',
            label: '2. GET prompt + expectedResults.json',
            badge: 'Public answers',
            tone: 'warn',
            detail:
              'Sample sessions expose expected results for local diffing; a local match proves behavior only on that sample build.',
          },
          {
            id: 'd3',
            from: 'client',
            to: 'acvts',
            label: '3. Submit & inspect disposition (stops before Prod)',
            badge: 'Not publishable',
            tone: 'critical',
            detail:
              'Demo cannot publish to the CAVP validation list; a lab must run Demo certification first and then execute a fresh Prod session.',
          },
        ],
      },
    ]}
    source="NIST ACVP Specification (§5.4, §12.4, §12.16–12.17, §14) and ACVTS Access Policy"
  />
)

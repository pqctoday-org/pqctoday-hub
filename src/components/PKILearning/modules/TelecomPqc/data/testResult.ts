// SPDX-License-Identifier: AGPL-3.0-only
/** The published GSMA PQ.06 figures and the statements to judge against them. */
export type Verdict = 'shows' | 'does-not-show' | 'needs-own-test'
export interface TestFigure {
  label: string
  before: string
  after: string
  note: string
  claims: string[]
}
export interface TestStatement {
  id: string
  text: string
  answer: Verdict
  why: string
  claims: string[]
}

export const TEST_INTRO =
  'In this activity, you read published test figures from GSMA PQ.06. The report tests post-quantum cryptography (PQC) hybrid key negotiation on Internet Key Exchange security association (IKE SA) links. Read the figures below, then judge seven statements. Decide whether the published figures show the statement, do not show it, or need your own test.'

export const TEST_FIGURES: readonly TestFigure[] = [
  {
    label: 'Average setup time for one Internet Key Exchange security association (IKE SA)',
    before: '140 ms',
    after: '335 ms',
    note: 'Enabling post-quantum cryptography (PQC) hybrid key negotiation with seven simulated additional ML-KEM-1024 algorithms added about 195 ms on average. The test used ML-KEM-1024 with seven additional key exchanges (ADDKEs) to check maximum support and capabilities.',
    claims: ['RL6', 'RL8'],
  },
  {
    label: 'Total setup time for 520 IKE SA links',
    before: '255 seconds',
    after: '269 seconds',
    note: 'The PQ.06 report treats this rise across 520 links in the test environment as not a significant change. The measurements reflect the system under test and its settings, not algorithm speed alone.',
    claims: ['RL7', 'RL9'],
  },
]

export const TEST_STATEMENTS: readonly TestStatement[] = [
  {
    id: 'S1',
    text: 'One ML-KEM-1024 key exchange adds about 195 ms to an Internet Key Exchange security association (IKE SA) setup.',
    answer: 'does-not-show',
    why: 'In GSMA PQ.06, the 195 ms average increase came from seven simulated additional ML-KEM-1024 algorithms, not one exchange. The test also measured the system under test as a whole.',
    claims: ['RL8', 'RL9'],
  },
  {
    id: 'S2',
    text: 'In the PQ.06 test environment, total setup time for 520 IKE SA links rose from 255 seconds to 269 seconds.',
    answer: 'shows',
    why: 'The report directly records this increase from 255 seconds to 269 seconds across 520 IKE SA links. It treats that change as not significant in that test environment.',
    claims: ['RL7'],
  },
  {
    id: 'S3',
    text: 'Our production security gateway (SecGW) will see the same 195 ms average delay when we enable post-quantum cryptography (PQC).',
    answer: 'needs-own-test',
    why: 'The PQ.06 figures measure one specific system under test, and its configuration and settings can affect the result. You need to test your own gateway and settings to know your delay.',
    claims: ['RL8', 'RL9'],
  },
  {
    id: 'S4',
    text: 'GSMA PQ.06 recommends deploying ML-KEM-1024 with seven additional key exchanges (ADDKEs) for general network scenarios.',
    answer: 'does-not-show',
    why: 'PQ.06 tested ML-KEM-1024 with seven additional key exchanges to verify maximum support and capabilities. For general scenarios, the report notes that other algorithms such as ML-KEM-768 with one additional key exchange may be recommended.',
    claims: ['RL6'],
  },
  {
    id: 'S5',
    text: 'Enabling PQC hybrid key negotiation in the PQ.06 test raised average setup time for one IKE SA from 140 ms to 335 ms.',
    answer: 'shows',
    why: 'PQ.06 reports that average IKE SA establishment time rose from 140 ms to 335 ms. This happened when PQC hybrid key negotiation used seven simulated additional ML-KEM-1024 algorithms.',
    claims: ['RL8'],
  },
  {
    id: 'S6',
    text: 'Using ML-KEM-768 with one ADDKE will meet our setup time targets on our base station to SecGW links.',
    answer: 'needs-own-test',
    why: 'PQ.06 notes that ML-KEM-768 with one ADDKE may be recommended for general scenarios, but it publishes test figures only for ML-KEM-1024 with seven ADDKEs. Results also depend on your own system configuration and settings.',
    claims: ['RL6', 'RL9'],
  },
  {
    id: 'S7',
    text: 'The PQ.06 test proves how fast ML-KEM-1024 runs on its own, separate from gateway settings.',
    answer: 'does-not-show',
    why: 'PQ.06 states that the test measures the system under test and may not reflect algorithm performance alone. Specific configuration and settings of the tested system can affect the measured outcome.',
    claims: ['RL9'],
  },
]

/** Advice of this lesson, not of GSMA. */
export const OPERATOR_TESTS: readonly { title: string; text: string }[] = [
  {
    title: 'Test your chosen algorithm and key exchange count',
    text: 'This lesson advises testing the exact post-quantum cryptography (PQC) setup you plan to deploy, such as ML-KEM-768 with one additional key exchange (ADDKE). Measure setup delay on your own security gateway (SecGW) hardware and settings instead of relying on published lab figures.',
  },
  {
    title: 'Check tunnel setup under full site reconnection',
    text: 'This lesson recommends testing how your SecGW handles many Internet Key Exchange security association (IKE SA) links reconnecting at once. Measure both single tunnel setup time and total recovery time under your normal network load.',
  },
  {
    title: 'Verify IKEv2 fragmentation and intermediate exchanges',
    text: 'This lesson advises checking whether your gateways and base stations interoperate on Internet Key Exchange Protocol Version 2 (IKEv2) message fragmentation and intermediate exchanges. Larger PQC key exchanges can behave differently across real transport links between the radio access network (RAN) and core.',
  },
  {
    title: 'Test management links and PKI certificate workflows',
    text: 'This lesson recommends testing quantum-safe connections for base station and SecGW management systems, not only base station to SecGW tunnels. Also test Public Key Infrastructure (PKI) communications and certificate handling in your lab before rollout.',
  },
  {
    title: 'Include Open RAN F1 links if you deploy them',
    text: 'If your network uses Open RAN, this lesson advises testing SecGWs that protect the F1 interface between distributed units (DUs) and centralized units (CUs). Verify latency and stability on those links under your own configuration before production rollout.',
  },
]

export const TEST_CLOSING =
  'Published figures from GSMA PQ.06 show what happened in one specific test environment, not what every network will see. The five checks above are advice from this lesson to help you plan your own lab tests before rollout. Testing your own gateways, settings, and links gives you evidence you can act on.'

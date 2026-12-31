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
  ASSURANCE_REGIMES,
  EVALUATION_QUESTIONS,
  JURISDICTION_PROFILES,
  US_FEDERAL_CONTEXT_BAND,
} from '../data/custodyGovernanceData'

function buildHardwarePolicyTree(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
  questionCount: number
} {
  const q = (idx: number) => EVALUATION_QUESTIONS.at(idx)

  const gates: DecisionGate[] = [
    {
      id: 'q1-location',
      number: 1,
      question: `${q(0)?.number ?? 'Q1'}: ${q(0)?.title ?? 'Where is the policy checked?'}`,
    },
    {
      id: 'q2-payload',
      number: 2,
      question: `${q(1)?.number ?? 'Q2'}: Full calldata vs blind 32 B hash?`,
    },
    {
      id: 'q34-quorum',
      number: 3,
      question: 'Q3–Q4: Policy-change quorum & attested approvers?',
    },
    {
      id: 'q56-state',
      number: 4,
      question: 'Q5–Q6: Monotonic state/replay & break-glass recovery?',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'host-broker-hsm',
      label: 'Policy-Free HSM + Host Broker',
      answers: [
        {
          gateId: 'q1-location',
          answer: 'Checked on host broker outside signer',
          tone: 'critical',
        },
        { gateId: 'q2-payload', answer: 'HSM signs 32 B digest from host', tone: 'critical' },
        { gateId: 'q34-quorum', answer: 'Single admin console edits rules', tone: 'critical' },
        { gateId: 'q56-state', answer: 'Host DB counters (rollbackable)', tone: 'warn' },
      ],
      verdict: 'Claim fails — bypassable at host',
      verdictTone: 'critical',
      explanation:
        q(0)?.residualRisk ??
        'A host application or API broker sitting in front of a policy-free signer is bypassable if the host or API credential is compromised.',
    },
    {
      id: 'blind-signing-hw',
      label: 'In-Boundary Policy, Blind 32 B Hash',
      answers: [
        { gateId: 'q1-location', answer: 'Enclave/HSM checks basic rules', tone: 'ok' },
        { gateId: 'q2-payload', answer: 'Blind-signs 32 B hash only', tone: 'critical' },
        { gateId: 'q34-quorum', answer: 'Attested hardware without clear display', tone: 'warn' },
        { gateId: 'q56-state', answer: 'Short-lived nonces enforced', tone: 'ok' },
      ],
      verdict: 'Vulnerable to UI / calldata substitution',
      verdictTone: 'warn',
      explanation:
        q(1)?.residualRisk ??
        'Blind-signing a 32 B hash lets a compromised UI substitute a malicious delegatecall or approval while showing benign fields.',
    },
    {
      id: 'weak-recovery-path',
      label: 'Strong Spend Path, Opaque Recovery',
      answers: [
        { gateId: 'q1-location', answer: 'Enforced inside signing boundary', tone: 'ok' },
        { gateId: 'q2-payload', answer: 'Parses full raw calldata', tone: 'ok' },
        { gateId: 'q34-quorum', answer: 'Quorum + attested approvers', tone: 'ok' },
        { gateId: 'q56-state', answer: 'Vendor master key or weak recovery', tone: 'critical' },
      ],
      verdict: 'Recovery backdoor undermines spend quorum',
      verdictTone: 'warn',
      explanation:
        q(5)?.residualRisk ??
        'An opaque vendor recovery backdoor, unmonitored guardian quorum, or unauthenticated rotation undermines every day-to-day operational control.',
    },
    {
      id: 'verified-hw-boundary',
      label: 'Full In-Boundary Policy, Clear Signing & Quorum Recovery',
      answers: [
        { gateId: 'q1-location', answer: 'Evaluated inside signing boundary', tone: 'ok' },
        { gateId: 'q2-payload', answer: 'Full calldata parsed & clear-signed', tone: 'ok' },
        { gateId: 'q34-quorum', answer: 'Higher policy quorum + attested HW', tone: 'ok' },
        { gateId: 'q56-state', answer: 'Monotonic counters + timelocked recovery', tone: 'ok' },
      ],
      verdict: 'Substantiates hardware policy claim',
      verdictTone: 'ok',
      explanation:
        'All six evaluation checks hold — still verify residual authority over firmware updates, clear-signing descriptor registries, and recovery guardians.',
    },
  ]

  return { gates, scenarios, questionCount: EVALUATION_QUESTIONS.length }
}

function buildCustodyAssuranceRungs(): ClaimLadderRung[] {
  const por = ASSURANCE_REGIMES.find((r) => r.id === 'proof-of-reserves')
  const soc2 = ASSURANCE_REGIMES.find((r) => r.id === 'soc2')

  return [
    {
      id: 'gov-rung-por',
      rungNumber: 1,
      label: 'Proof-of-Reserves Snapshots',
      badge: 'Point-in-time only',
      tone: 'mute',
      proves:
        por?.whatItCovers ??
        'Demonstrates cryptographic control over claimed addresses at a single snapshot timestamp.',
      doesNotProve:
        por?.whatItDoesNotProve ??
        'Not a financial audit: may omit complete liabilities, borrowed assets, or post-snapshot movement.',
      checkHow:
        por?.scopeQuestionToAsk ??
        'Verify whether off-ledger liabilities and pledged collateral were audited independently.',
    },
    {
      id: 'gov-rung-assurance',
      rungNumber: 2,
      label: `Scoped Assurance (${ASSURANCE_REGIMES.length} Regimes) & Custody Insurance`,
      badge: 'Scope-dependent',
      tone: 'warn',
      proves:
        soc2?.whatItCovers ??
        'Operating effectiveness of management-scoped controls (SOC 1/ISAE 3402, SOC 2, ISAE 3000, CCSS v9.0) and broker-reviewed insurance underwriting criteria.',
      doesNotProve:
        soc2?.whatItDoesNotProve ??
        'Does not prove un-scoped signing UIs, carved-out subservice organizations, or upgrade keys are protected, and insurance asks are market practice rather than statutory mandates.',
      checkHow:
        soc2?.scopeQuestionToAsk ??
        'Read the exact system boundary, carve-outs, and whether limited or reasonable assurance was performed.',
    },
    {
      id: 'gov-rung-us-context',
      rungNumber: 3,
      label: `US Federal Accounting & Permissibility Context (${US_FEDERAL_CONTEXT_BAND.length} Items)`,
      badge: 'Not key controls',
      tone: 'info',
      proves:
        'Clarifies financial-statement accounting treatment (SEC SAB 121/122) and national-bank legal permissibility (OCC Letters 1170/1184).',
      doesNotProve:
        'Does not specify HSM, MPC, quorum, or key-lifecycle technical controls — kept separate from the key-management mapper cells.',
      checkHow:
        'Check instrument type (accounting bulletin or interpretive letter vs binding technical rulebook) before mapping controls.',
    },
    {
      id: 'gov-rung-jurisdiction',
      rungNumber: 4,
      label: `Jurisdiction-Scoped Binding Rules vs Supervisory Guidance (${JURISDICTION_PROFILES.length} Profiles)`,
      badge: 'Statutory vs guidance',
      tone: 'ok',
      proves:
        'Which controls are binding statutory obligations (“shall”) vs supervisory guidance (“should”) across EU MiCA/DORA, HK SFC, Dubai VARA, NYDFS, MAS, Japan PSA, and Switzerland FINMA.',
      doesNotProve:
        'A mapped control does not certify compliance or prove separation of authority; general rulebooks are largely algorithm-neutral today.',
      checkHow:
        'Verify your entity’s licensing gate and read the governing regulator’s primary text alongside Q1–Q6 authority checks.',
    },
  ]
}

export const HardwarePolicyDecisionTreeVisual: FC = () => {
  const { gates, scenarios, questionCount } = useMemo(() => buildHardwarePolicyTree(), [])
  return (
    <DecisionGateTree
      title="Testing “Policy Enforced in Hardware” Claims (Q1–Q6)"
      description={`Walks through the ${questionCount} custody evaluation questions to separate genuine in-boundary enforcement from host-broker or blind-signing designs.`}
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace a custody architecture"
      note="Every question requires an authority check: identify who can modify policy code, firmware, attestation roots, or recovery quorums."
      source={`CustodyGovernance EVALUATION_QUESTIONS (${questionCount} questions)`}
    />
  )
}

export const CustodyAssuranceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildCustodyAssuranceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Custody Assurance, Insurance & Regulatory Evidence Ladder"
      description="Contrasts Proof-of-Reserves snapshots, scoped audit regimes, US federal accounting/permissibility context, and jurisdiction-scoped binding rules."
      rungs={rungs}
      defaultSelectedId="gov-rung-jurisdiction"
      note="Educational study aid, not legal or regulatory advice. Always distinguish binding statutes from supervisory guidance, voluntary standards, and market-practice insurance asks."
      source={`CustodyGovernance ASSURANCE_REGIMES (${ASSURANCE_REGIMES.length}), US_FEDERAL_CONTEXT_BAND (${US_FEDERAL_CONTEXT_BAND.length}) & JURISDICTION_PROFILES (${JURISDICTION_PROFILES.length})`}
    />
  )
}

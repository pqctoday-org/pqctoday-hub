// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  ScopedSwimlaneTimeline,
  type DecisionGate,
  type DecisionScenario,
  type ScopedTimelineLane,
} from '@/components/grammar/infographics'
import { SUITE_COMPARISON, CNSA_MILESTONES } from '../data/cnsaData'
import { FEDERAL_MANDATES, FPKI_PROFILE_PAIR } from '../data/mandateData'

function buildGovMandateTimeline(): {
  lanes: ScopedTimelineLane[]
  milestoneCount: number
  mandateCount: number
} {
  const cnsa2027 = CNSA_MILESTONES.find((m) => m.date.includes('2027'))
  const cnsa2030 = CNSA_MILESTONES.find((m) => m.date.includes('2030'))
  const cnsa2031 = CNSA_MILESTONES.find((m) => m.date.includes('2031'))
  const cnsa2035 = CNSA_MILESTONES.find((m) => m.date.includes('2035'))

  const ombM2615 = FEDERAL_MANDATES.find((m) => m.id === 'omb-m-26-15')
  const eo14412 = FEDERAL_MANDATES.find((m) => m.id === 'eo-14412')
  const sp800171 = FEDERAL_MANDATES.find((m) => m.id === 'sp-800-171r3')

  const lanes: ScopedTimelineLane[] = [
    {
      id: 'gov-lane-nss',
      label: 'National Security Systems',
      scopeBadge: 'CNSSP 15 / CNSA 2.0',
      scopeTone: 'critical',
      milestones: [
        {
          id: 'nss-2027',
          year: 2027,
          label: 'New NSS acquisitions',
          tone: 'critical',
          detail: `${cnsa2027?.date ?? '1 January 2027'}: ${cnsa2027?.requirement ?? 'CNSA 2.0 required in new NSS acquisitions.'} NIAP Policy Letter #33 requires PQC or PQC-updateable contract language, and NIAP expects to begin archiving non-PQC certs in late 2027.`,
        },
        {
          id: 'nss-2030',
          year: 2030,
          label: 'Phase out non-CNSA',
          tone: 'warn',
          detail: `${cnsa2030?.date ?? '31 December 2030'}: ${cnsa2030?.requirement ?? 'Phase out NSS equipment/services unable to support CNSA 2.0.'}`,
        },
        {
          id: 'nss-2031',
          year: 2031,
          label: 'Full CNSA 2.0 mandate',
          tone: 'critical',
          detail: `${cnsa2031?.date ?? '31 December 2031'}: ${cnsa2031?.requirement ?? 'CNSA 2.0 mandated for full NSS quantum resistance.'}`,
        },
        {
          id: 'nss-2035',
          year: 2035,
          label: 'NSM-10 outer goal',
          tone: 'info',
          detail: `${cnsa2035?.date ?? '2035'}: ${cnsa2035?.requirement ?? 'NSM-10 goal; NSA intends NSS to finish well ahead of 2035.'}`,
        },
      ],
    },
    {
      id: 'gov-lane-civilian',
      label: 'Federal Civilian Agencies',
      scopeBadge: 'EO 14412 / OMB M-26-15',
      scopeTone: 'info',
      milestones: [
        {
          id: 'civ-2026',
          year: 2026,
          label: 'OMB M-26-15 plans',
          tone: 'info',
          detail: `22 October 2026 agency migration plans due under ${ombM2615?.label ?? 'OMB M-26-15'} (discovery phase 2026–2027; excludes National Security Systems).`,
        },
        {
          id: 'civ-2028',
          year: 2028,
          label: 'OMB pilots',
          tone: 'neutral',
          detail:
            'OMB M-26-15 phases pilots (2027–2028) into prioritized key-establishment migration (2028–2030) based on risk and available commercial products.',
        },
        {
          id: 'civ-2030',
          year: 2030,
          label: 'HVA key estab. due',
          tone: 'warn',
          detail: `31 December 2030: ${eo14412?.label ?? 'EO 14412'} §4(b) directs OMB to require PQC key establishment for federal civilian high value assets and high impact systems.`,
        },
        {
          id: 'civ-2031',
          year: 2031,
          label: 'HVA signatures due',
          tone: 'warn',
          detail:
            '31 December 2031: EO 14412 §4(b) directs OMB to require PQC digital signatures for federal civilian high value assets and high impact systems.',
        },
        {
          id: 'civ-2035',
          year: 2035,
          label: 'Planning target',
          tone: 'info',
          detail:
            'Planning target: the final phase of OMB M-26-15 for remaining civilian systems, contingent on risk and commercial product availability — not a single binding deadline.',
        },
      ],
    },
    {
      id: 'gov-lane-contractors',
      label: 'Contractors & FPKI',
      scopeBadge: 'EO 14412 §6(c) / FPKI Draft',
      scopeTone: 'warn',
      milestones: [
        {
          id: 'con-2026',
          year: 2026,
          label: 'FPKI draft & FAR',
          tone: 'warn',
          detail: `${FPKI_PROFILE_PAIR.postQuantum.status}: ${FPKI_PROFILE_PAIR.postQuantum.label} (${FPKI_PROFILE_PAIR.postQuantum.algorithms}) is a draft for CITE testing — not binding. EO 14412 §6(c) directs a proposed FAR rule by 19 December 2026.`,
        },
        {
          id: 'con-2030',
          year: 2030,
          label: 'Proposed FAR target',
          tone: 'info',
          detail: `EO 14412 §6(c) directs a proposed FAR rule targeting 31 December 2030 FIPS/PQC compliance for covered contractors (directed proposed rule, not yet binding). ${sp800171?.label ?? 'NIST SP 800-171 Rev. 3'} and CMMC 2.0 set no PQC date.`,
        },
      ],
    },
  ]

  return {
    lanes,
    milestoneCount: CNSA_MILESTONES.length,
    mandateCount: FEDERAL_MANDATES.length,
  }
}

function buildGovProcurementDecisionTree(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
  suiteCount: number
} {
  const kemRow = SUITE_COMPARISON.find((r) => r.purpose.includes('Key establishment'))
  const sigRow = SUITE_COMPARISON.find((r) => r.purpose.includes('Digital signatures'))
  const fwRow = SUITE_COMPARISON.find((r) => r.purpose.includes('firmware'))

  const gates: DecisionGate[] = [
    {
      id: 'gov-gate-scope',
      number: 1,
      question: 'Which legal scope and authority govern this system?',
    },
    {
      id: 'gov-gate-algos',
      number: 2,
      question: 'Which post-quantum algorithm set is permitted?',
    },
    {
      id: 'gov-gate-assurance',
      number: 3,
      question: 'What validation and procurement gate must suppliers clear?',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'gov-scen-nss',
      label: 'National Security System (NSS)',
      answers: [
        {
          gateId: 'gov-gate-scope',
          answer: 'CNSSP 15 / CNSA 2.0 (excludes OMB)',
          tone: 'critical',
        },
        {
          gateId: 'gov-gate-algos',
          answer: 'Level-5 only + LMS / XMSS',
          tone: 'warn',
        },
        {
          gateId: 'gov-gate-assurance',
          answer: 'NIAP PCL + FIPS + SP 800-208',
          tone: 'critical',
        },
      ],
      verdict: 'Enforce CNSA 2.0 Level-5 + NIAP PCL & FIPS validation on 2027+ NSS buys',
      verdictTone: 'critical',
      explanation: `Governed by CNSSP 15 (1 Jan 2027 acquisitions, 31 Dec 2030 phase-out, 31 Dec 2031 mandate; excluded from OMB/EO 14412 §4(b)). Permits ${kemRow?.cnsa2 ?? 'ML-KEM-1024'}, ${sigRow?.cnsa2 ?? 'ML-DSA-87'}, and ${fwRow?.cnsa2 ?? 'LMS/XMSS (no HSS/XMSS^MT or SLH-DSA)'}; AES-256 and SHA-384/512 stay. CNSSP 11 requires NIAP Product Compliant List evaluation and FIPS validation, with CMVP-validated SP 800-208 hardware for NSS stateful signers.`,
    },
    {
      id: 'gov-scen-civilian',
      label: 'Federal Civilian High-Value Asset',
      answers: [
        {
          gateId: 'gov-gate-scope',
          answer: 'QCCPA + EO 14412 + OMB M-26-15',
          tone: 'info',
        },
        {
          gateId: 'gov-gate-algos',
          answer: 'CISA PQC Category List',
          tone: 'ok',
        },
        {
          gateId: 'gov-gate-assurance',
          answer: 'Widely available PQC products',
          tone: 'info',
        },
      ],
      verdict: 'Sequence HVA key establishment by 2030 & signatures by 2031 via CISA categories',
      verdictTone: 'info',
      explanation:
        'Annual inventories under QCCPA/OMB M-23-02, migration plans under OMB M-26-15, and EO 14412 §4(b) deadlines (31 Dec 2030 key establishment; 31 Dec 2031 digital signatures). CISA’s product-category list is broader than CNSA 2.0 (ML-KEM, ML-DSA, SLH-DSA, SP 800-208); remaining non-HVA systems follow OMB M-26-15’s 2035 planning target.',
    },
    {
      id: 'gov-scen-contractor',
      label: 'Nonfederal Contractor (CUI)',
      answers: [
        {
          gateId: 'gov-gate-scope',
          answer: 'SP 800-171 / CMMC + FAR watch',
          tone: 'warn',
        },
        {
          gateId: 'gov-gate-algos',
          answer: 'Track FIPS 203 / 204 / 205',
          tone: 'info',
        },
        {
          gateId: 'gov-gate-assurance',
          answer: 'Monitor EO 14412 §6(c) FAR rule',
          tone: 'neutral',
        },
      ],
      verdict: 'Prepare FIPS PQC inventory now; verify binding contract clauses & final FAR rule',
      verdictTone: 'warn',
      explanation:
        'NIST SP 800-171 Rev. 3 and CMMC 2.0 set no PQC date (DoD CMMC assessments remain on Rev. 2 until DoD adopts Rev. 3 via rulemaking). EO 14412 §6(c) directs a proposed FAR rule targeting 31 Dec 2030 FIPS/PQC compliance — it is not itself binding — and the 21 April 2026 FPKI PQC profile remains a CITE test draft.',
    },
  ]

  return { gates, scenarios, suiteCount: SUITE_COMPARISON.length }
}

export const GovDefenseMandateTimelineVisual: FC = () => {
  const { lanes, milestoneCount, mandateCount } = useMemo(() => buildGovMandateTimeline(), [])
  return (
    <ScopedSwimlaneTimeline
      title="US Federal PQC Mandate Clocks by System Scope (2026–2035)"
      description="Keeps National Security Systems (CNSSP 15 / CNSA 2.0), Federal Civilian Agencies (EO 14412 / OMB M-26-15), and Contractors / FPKI Drafts on separate legal clocks."
      yearFrom={2026}
      yearTo={2035}
      todayYear={2026}
      lanes={lanes}
      note={`Grounded in ${milestoneCount} CNSSP 15 / CNSA 2.0 FAQ Ver. 2.2 milestones, ${mandateCount} federal instruments, and the ${FPKI_PROFILE_PAIR.postQuantum.status} FPKI PQC profile. Do not conflate NSS and civilian timelines.`}
      source={`GovernmentDefensePQC CNSA_MILESTONES (${milestoneCount}), FEDERAL_MANDATES (${mandateCount}) & FPKI_PROFILE_PAIR`}
    />
  )
}

export const GovProcurementDecisionTreeVisual: FC = () => {
  const { gates, scenarios, suiteCount } = useMemo(() => buildGovProcurementDecisionTree(), [])
  return (
    <DecisionGateTree
      title="Federal PQC Procurement & Algorithm Eligibility Gates"
      description="Routes National Security Systems, Federal Civilian High-Value Assets, and Nonfederal CUI Contractors through distinct algorithm sets and assurance gates."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="System classification"
      note={`Reflects all ${suiteCount} CNSA 1.0 → 2.0 suite purposes (asymmetric replaced wholesale; AES-256 and SHA-384/512 retained) and ${FEDERAL_MANDATES.length} federal mandate instruments.`}
      source={`GovernmentDefensePQC SUITE_COMPARISON (${suiteCount}) & FEDERAL_MANDATES (${FEDERAL_MANDATES.length})`}
    />
  )
}

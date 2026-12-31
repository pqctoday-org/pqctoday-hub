// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  TrustBoundaryMap,
  type DecisionGate,
  type DecisionScenario,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import {
  AGREED_MECHANISMS,
  HYBRID_RULE,
  HYBRID_SUITES,
  LTV_SCENARIO,
  LTV_STAGES,
  TIMESTAMP_FACTS,
} from '../data/trustServicesData'

function buildTrustServicesLtvZones(): TrustBoundaryZone[] {
  const stageTone = (id: string): TrustBoundaryNode['tone'] => {
    switch (id) {
      case 'creation':
        return 'ok'
      case 'cert-expiry':
        return 'info'
      case 'revocation-data':
        return 'warn'
      case 'algorithm-weakens':
      case 'archival':
      default:
        return 'critical'
    }
  }

  const ltvNodes: TrustBoundaryNode[] = LTV_STAGES.map((stage) => ({
    id: `ts-ltv-${stage.id}`,
    label: stage.label,
    sublabel: stage.action,
    badge: stage.horizon,
    tone: stageTone(stage.id),
    detail: `Horizon: ${stage.horizon}. Action: ${stage.action}`,
    risk: stage.risk,
  }))

  const cutoffNodes: TrustBoundaryNode[] = [
    {
      id: 'ts-cut-2026',
      label: 'ETSI TS 119 312 V2.2.1 — New-Cert RSA <3000-bit Cutoff',
      sublabel: 'No new certificates issued with RSA keys below 3000 bits (including RSA-2048)',
      badge: '31 Dec 2026',
      tone: 'critical',
      detail:
        'Under ETSI TS 119 312 V2.2.1 (December 2026), RSA keys below 3000 bits must not be used to issue new certificates after 31 December 2026.',
      risk: 'Issuing short-key RSA certificates past this cutoff breaks ETSI TS 119 312 V2.2.1 compliance.',
    },
    {
      id: 'ts-cut-2028',
      label: 'ETSI TS 119 312 V2.2.1 — Existing RSA <3000-bit Expiry',
      sublabel: 'Previously issued RSA <3000-bit certificates expire and leave active use',
      badge: '31 Dec 2028',
      tone: 'warn',
      detail:
        'Existing certificates with RSA keys below 3000 bits must expire by 31 December 2028 and not be used after that date.',
      risk: 'Signatures created before expiry still require preserved timestamp and validation evidence for later evaluation.',
    },
    {
      id: 'ts-cut-2030',
      label: 'EU 2025/1943 & 2025/1929 — End of FIPS 140-3 L3 Route',
      sublabel: 'Common Criteria / EUCC EAL4+ remains for qualified TSP CA & TSA hardware',
      badge: '31 Dec 2030',
      tone: 'warn',
      detail:
        'Under Commission Implementing Regulations (EU) 2025/1943 and 2025/1929, the FIPS 140-3 Level 3 presumption route for qualified TSP hardware ends on 31 December 2030, leaving CC / EUCC EAL4+.',
      risk: 'Qualified CA and TSA hardware procurement must track Common Criteria / EUCC EAL4+ certification timelines well ahead of 2030.',
    },
    {
      id: 'ts-cut-nist',
      label: `NIST IR 8547 — Classical Public-Key Disallowance`,
      sublabel: LTV_SCENARIO.policyCutoffBasis,
      badge: `After ${LTV_SCENARIO.policyCutoffYear}`,
      tone: 'critical',
      detail: `${LTV_SCENARIO.policyCutoffBasis}. Illustrative scenario baseline: ${LTV_SCENARIO.algorithm}.`,
      risk: 'Long-lived signatures whose retention extends past the policy cutoff depend on timely archive-timestamp renewal and stronger hashes.',
    },
  ]

  const scopeNodes: TrustBoundaryNode[] = [
    {
      id: 'ts-scope-ades',
      label: 'AdES Augmentation (B-B → B-T → B-LT → B-LTA) & RFC 3161 CMS',
      sublabel: 'CMS SignedData carries TSA algorithm ID in SignerInfo (RFC 5652 §5.3)',
      badge: 'Token & format',
      tone: 'info',
      detail: TIMESTAMP_FACTS.agilityPoint,
      risk: 'Algorithm agility in CMS SignedData does not eliminate TSA key/cert issuance, HSM/verifier interoperability, or trust-list migration work.',
    },
    {
      id: 'ts-scope-eidas',
      label: 'eIDAS Trust Services (Preservation vs Electronic Archiving)',
      sublabel:
        'Qualified preservation (Arts. 34 & 40) vs electronic archiving (Art. 45j) of EU 910/2014 as amended by EU 2024/1183',
      badge: 'Trust services',
      tone: 'ok',
      detail:
        'Regulation (EU) 2024/1183 amends Regulation (EU) 910/2014 rather than repealing it: qualified preservation of signatures/seals (Arts. 34 & 40) is distinct from qualified electronic archiving of data and documents (Art. 45j).',
      risk: 'Conflating signature preservation with general document archiving leads to missing validation evidence or wrong legal assumptions.',
    },
    {
      id: 'ts-scope-records',
      label: 'Protected Long-Lived Records (Assets ≠ Services)',
      sublabel: 'Land registries, notarial deeds & medical consents outliving algorithm cycles',
      badge: 'Protected assets',
      tone: 'neutral',
      detail:
        'Signed records are the protected assets; the preservation and archiving trust services are the business services protecting them across decades.',
      risk: 'A later archive timestamp cannot retroactively supply validation evidence that was never collected before revocation data aged out.',
    },
  ]

  return [
    {
      id: 'ts-zone-ltv',
      label: 'Relative Long-Term Validation Horizons',
      sublabel: 'Evidence degradation stages from Day 0 through multi-decade archival renewal',
      badge: `${ltvNodes.length} LTV stages`,
      kind: 'external',
      nodes: ltvNodes,
    },
    {
      id: 'ts-zone-cutoffs',
      label: 'Sourced Policy & Hardware Cutoffs',
      sublabel: 'Real calendar dates from ETSI TS 119 312 V2.2.1, EU 2025/1929–1943 & NIST IR 8547',
      badge: `${cutoffNodes.length} dated cutoffs`,
      kind: 'boundary',
      nodes: cutoffNodes,
    },
    {
      id: 'ts-zone-scope',
      label: 'AdES / RFC 3161 Mechanics, eIDAS Services & Protected Records',
      sublabel: 'Keeps technical token agility, trust services, and protected assets distinct',
      badge: `${scopeNodes.length} scope layers`,
      kind: 'protected',
      nodes: scopeNodes,
    },
  ]
}

function buildEtsiSuiteTree(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const constrainedCount = HYBRID_SUITES.filter((s) =>
    s.useCase.toLowerCase().includes('constrained')
  ).length

  const gates: DecisionGate[] = [
    {
      id: 'quantum-scope',
      number: 1,
      question: 'Is quantum protection or validity beyond 2030 required?',
    },
    {
      id: 'hash-floor',
      number: 2,
      question: 'Hash length & classical key floor (TS 119 312 V2.2.1)',
    },
    {
      id: 'suite-mode',
      number: 3,
      question: 'Selected signature mode (ECCG 3.0 & Table 3.3)',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'short-lived-classical',
      label: 'Classical-Only (No Quantum Protection Required)',
      answers: [
        { gateId: 'quantum-scope', answer: 'No — short-lived classical scope', tone: 'neutral' },
        { gateId: 'hash-floor', answer: 'RSA ≥3000-bit or ECDSA/EdDSA', tone: 'info' },
        { gateId: 'suite-mode', answer: 'Admissible classical suite', tone: 'warn' },
      ],
      verdict: 'Admissible only outside quantum scope',
      verdictTone: 'warn',
      explanation:
        'ECCG Agreed Cryptographic Mechanisms 3.0 lists RSA (≥3000 bits), ECDSA, and EdDSA as admissible, but states they must not be used alone where protection against quantum computers is required.',
    },
    {
      id: 'mldsa-hybrid-general',
      label: 'ML-DSA Classical + PQC Hybrid (General / AdES)',
      answers: [
        { gateId: 'quantum-scope', answer: 'Yes — quantum protection / >2030', tone: 'ok' },
        { gateId: 'hash-floor', answer: 'Hash ≥384 bits (SHA-384 / SHA-512)', tone: 'ok' },
        {
          gateId: 'suite-mode',
          answer: 'RSA-PSS/ECDSA/EdDSA + ML-DSA-65/87',
          tone: 'ok',
        },
      ],
      verdict: 'Verify both signatures (reject if either fails)',
      verdictTone: 'ok',
      explanation: `${HYBRID_RULE.requirement} ETSI TS 119 312 V2.2.1 and ECCG 3.0 recommend using ML-DSA in a classical+PQC hybrid rather than alone.`,
    },
    {
      id: 'mldsa-hybrid-constrained',
      label: 'ML-DSA-44 Hybrid (Constrained / Mobile SE)',
      answers: [
        { gateId: 'quantum-scope', answer: 'Yes — mobile / EUDI secure element', tone: 'ok' },
        { gateId: 'hash-floor', answer: 'Hash ≥384 bits for hybrid/preservation', tone: 'ok' },
        {
          gateId: 'suite-mode',
          answer: `ECDSA P-256 or Ed25519 + ML-DSA-44 (${constrainedCount} Table 3.3 pairs)`,
          tone: 'info',
        },
      ],
      verdict: 'Constrained-device hybrid pair (V2.2.1)',
      verdictTone: 'info',
      explanation:
        'ETSI TS 119 312 V2.2.1 (December 2026) added two ML-DSA-44 hybrid pairs specifically for constrained environments and mobile secure elements.',
    },
    {
      id: 'standalone-hash-based',
      label: 'Standalone SLH-DSA (L3/L5) or Stateful LMS / XMSS',
      answers: [
        { gateId: 'quantum-scope', answer: 'Yes — timestamps or firmware', tone: 'ok' },
        { gateId: 'hash-floor', answer: 'Hash ≥384 bits for >20 yr preservation', tone: 'ok' },
        {
          gateId: 'suite-mode',
          answer: 'Standalone SLH-DSA L3/L5, or stateful LMS/XMSS',
          tone: 'ok',
        },
      ],
      verdict: 'Standalone permitted (enforce OTS state for LMS/XMSS)',
      verdictTone: 'ok',
      explanation:
        'Both ETSI TS 119 312 V2.2.1 and ECCG 3.0 allow SLH-DSA (security levels 3 and 5), LMS, and XMSS standalone. LMS and XMSS require strict state management so no one-time key is ever reused.',
    },
  ]

  return { gates, scenarios }
}

export const TrustServicesLtvTimelineVisual: FC = () => {
  const zones = useMemo(() => buildTrustServicesLtvZones(), [])
  return (
    <TrustBoundaryMap
      title="Trust Services LTV Horizons, Dated Policy Cutoffs & eIDAS Scope"
      description={`Maps all ${LTV_STAGES.length} relative long-term validation stages against sourced ETSI/EU/NIST calendar cutoffs while keeping preservation/archiving services distinct from protected signed records.`}
      zones={zones}
      crossings={[
        {
          id: 'ts-cross-ltv-cutoffs',
          from: 'ts-zone-ltv',
          to: 'ts-zone-cutoffs',
          label:
            'Collect validation evidence early; renew archive timestamps before ETSI / EU / NIST cutoffs invalidate prior protection',
          tone: 'warn',
        },
        {
          id: 'ts-cross-cutoffs-scope',
          from: 'ts-zone-cutoffs',
          to: 'ts-zone-scope',
          label:
            'TSA keys, HSMs, verifiers & trust lists migrate under eIDAS preservation (Arts. 34/40) and archiving (Art. 45j) to protect records',
          tone: 'info',
        },
      ]}
      note={`RFC 3161 timestamps use CMS SignedData where the signature algorithm identifier sits in SignerInfo (RFC 5652 §5.3). Regulation (EU) 2024/1183 amends Regulation (EU) 910/2014 rather than repealing it. ${TIMESTAMP_FACTS.whyItMatters}`}
      source={`TrustServicesPQC LTV_STAGES (${LTV_STAGES.length}), LTV_SCENARIO, ETSI TS 119 312 V2.2.1 & EU 2025/1929 / 2025/1943`}
    />
  )
}

export const EtsiHybridSuiteDecisionTreeVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildEtsiSuiteTree(), [])
  return (
    <DecisionGateTree
      title="ETSI TS 119 312 V2.2.1 & ECCG 3.0 Signature Suite Selection"
      description={`Traces when classical algorithms suffice, when ML-DSA requires a classical+PQC hybrid (${HYBRID_SUITES.length} Table 3.3 pairs), and when hash-based schemes may run standalone.`}
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Trace a trust-service use case"
      note={AGREED_MECHANISMS}
      source={`TrustServicesPQC HYBRID_RULE, HYBRID_SUITES (${HYBRID_SUITES.length} pairs) & AGREED_MECHANISMS`}
    />
  )
}

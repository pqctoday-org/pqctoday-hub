// SPDX-License-Identifier: AGPL-3.0-only
import type { RoleGuideData } from '../../common/roleGuide/types'

export const EXEC_GUIDE_DATA: RoleGuideData = {
  roleId: 'executive',
  roleLabel: 'Executive / Business Leader',
  tagline:
    'Your governance decisions today determine whether your organization is quantum-ready or quantum-vulnerable.',

  // Step 1: Why It Matters
  urgencyStatement:
    'A cryptographically relevant quantum computer would break widely used public-key cryptography. Treat collection of long-lived ciphertext as a current threat model, determine which policy scopes actually apply, and ask management for evidence that the transition is owned, funded and measured.',

  threatImpacts: [
    {
      id: 'hndl-strategic',
      title: 'Harvest Now, Decrypt Later (HNDL)',
      description:
        'Adversaries intercept and store encrypted data today, planning to decrypt it once quantum computers are available.',
      severity: 'critical',
      timeframe: 'Assume collection may occur now',
      exampleScenario:
        'A foreign intelligence service captures your encrypted M&A communications today. If a capable quantum computer arrives while your confidentiality obligations still run, they could decrypt it all — deal terms, valuations, strategic plans.',
    },
    {
      id: 'regulatory-deadlines',
      title: 'Regulatory Compliance Deadlines',
      description:
        'CNSA 2.0 (national security systems) and EO 14412 (US federal civilian systems) set scoped milestones, and the EU PQC roadmap recommends dates to Member States. NIS2 and DORA impose broader cyber risk-management duties, not standalone PQC deadlines, and both make the management body answerable for them (NIS2 Article 20, DORA Article 5).',
      severity: 'critical',
      timeframe: '2025-2035 deadlines',
      exampleScenario:
        'You sell into US national security systems: CNSA 2.0 requires its algorithms in new national security system acquisitions from 1 January 2027, and equipment that cannot support CNSA 2.0 is phased out by 31 December 2030, exceptions possible. If you sell to federal civilian agencies, EO 14412 directs a FAR rule on contractor PQC requirements, so procurement terms may change once that rule is final.',
    },
    {
      id: 'board-liability',
      title: 'Board Oversight & Disclosure',
      description:
        'Boards are expected to oversee material cyber risk, and US-listed companies must describe how they manage and govern it. Quantum risk is now publicly documented, so it belongs in that oversight. Whether directors carry personal exposure depends on jurisdiction and facts — a question for counsel.',
      severity: 'high',
      timeframe: 'Growing annually',
      exampleScenario:
        'Illustrative scenario, not legal advice: a shareholder derivative suit alleges board negligence after a post-quantum data breach. The plaintiffs point to NIST advisories from 2024 warning organizations to begin migration, arguing the board had constructive notice.',
    },
    {
      id: 'vendor-supply-chain',
      title: 'Vendor & Supply Chain Risk',
      description:
        'Selected critical vendors can constrain your migration, but their relevance must be scoped to products and services your organization actually uses.',
      severity: 'high',
      timeframe: '2025-2028 assessment window',
      exampleScenario:
        'Your cloud provider announces ML-KEM support but your ERP vendor has no PQC roadmap. Data flowing between systems remains vulnerable at the weakest link.',
    },
    {
      id: 'competitive-disadvantage',
      title: 'Competitive Disadvantage',
      description:
        'Buyers in regulated markets are starting to ask suppliers about PQC readiness. Early movers may gain a trust advantage; how much is not yet measured.',
      severity: 'medium',
      timeframe: '2026-2030',
      exampleScenario:
        'Illustrative scenario: a competitor wins a major government contract partly because they demonstrated PQC-ready infrastructure. Your RFP response could not make the same claim.',
    },
    {
      id: 'insurance-cost',
      title: 'Cyber Insurance Questions',
      description:
        'No published evidence yet shows insurers pricing or excluding quantum risk. It is worth asking your broker whether renewal questionnaires cover cryptographic inventory or a PQC plan.',
      severity: 'medium',
      timeframe: '2026-2030',
      exampleScenario:
        'Illustrative scenario: your broker asks whether you hold a cryptographic inventory and a PQC migration plan. A documented answer is cheap to prepare now and avoids an open question at renewal.',
    },
  ],

  selfAssessment: [
    {
      id: 'long-data',
      label: 'We store data requiring confidentiality beyond 10 years',
      weight: 15,
    },
    {
      id: 'regulated',
      label: 'We operate in a regulated industry (finance, healthcare, government, defense)',
      weight: 15,
    },
    { id: 'gov-contracts', label: 'We hold government or defense contracts', weight: 12 },
    {
      id: 'multi-jurisdiction',
      label: 'We operate across multiple regulatory jurisdictions',
      weight: 10,
    },
    { id: 'no-inventory', label: 'We lack a comprehensive cryptographic inventory', weight: 10 },
    { id: 'no-pqc-plan', label: 'We have no documented PQC migration plan', weight: 12 },
    {
      id: 'vendor-deps',
      label: 'We rely on 10+ third-party vendors for critical operations',
      weight: 8,
    },
    {
      id: 'ip-sensitive',
      label: 'We handle high-value intellectual property or trade secrets',
      weight: 10,
    },
    { id: 'no-budget', label: 'No budget has been allocated for PQC migration', weight: 8 },
  ],

  // Step 2: What to Learn
  skillGaps: [
    {
      id: 'risk-quantification',
      category: 'Risk & Strategy',
      skill: 'Quantum Risk Quantification',
      description:
        'Ability to quantify HNDL/HNFL exposure windows and translate them into financial risk metrics for board reporting.',
      targetLevel: 'intermediate',
      linkedModules: [
        { id: 'pqc-risk-management', label: 'PQC Risk Management' },
        { id: 'quantum-threats', label: 'Quantum Threats' },
      ],
    },
    {
      id: 'compliance-landscape',
      category: 'Risk & Strategy',
      skill: 'PQC Compliance Landscape',
      description:
        'Understanding of which documents set dated PQC milestones (CNSA 2.0, EO 14412, and the recommendations of the EU PQC roadmap) and which set general cyber-resilience duties (NIS2, DORA).',
      targetLevel: 'intermediate',
      linkedModules: [
        { id: 'compliance-strategy', label: 'Compliance & Regulatory Strategy' },
        { id: 'standards-bodies', label: 'Standards Bodies' },
        { id: 'healthcare-pqc', label: 'Healthcare PQC' },
      ],
    },
    {
      id: 'business-case',
      category: 'Risk & Strategy',
      skill: 'PQC Business Case Building',
      description:
        'Constructing ROI models, cost-benefit analyses, and investment proposals for PQC migration.',
      targetLevel: 'intermediate',
      linkedModules: [
        { id: 'pqc-business-case', label: 'PQC Business Case' },
        { id: 'emv-payment-pqc', label: 'EMV Payment PQC' },
      ],
    },
    {
      id: 'governance',
      category: 'Governance & Oversight',
      skill: 'PQC Governance Frameworks',
      description:
        'Establishing governance structures, policies, and accountability for cryptographic transitions.',
      targetLevel: 'intermediate',
      linkedModules: [{ id: 'pqc-governance', label: 'PQC Governance' }],
    },
    {
      id: 'vendor-risk',
      category: 'Governance & Oversight',
      skill: 'Vendor PQC Readiness Assessment',
      description:
        'Evaluating vendor PQC roadmaps, contract requirements, and supply chain cryptographic dependencies.',
      targetLevel: 'basic',
      linkedModules: [
        { id: 'vendor-risk', label: 'Vendor Risk' },
        { id: 'aerospace-pqc', label: 'Aerospace PQC' },
      ],
    },
    {
      id: 'data-sensitivity',
      category: 'Governance & Oversight',
      skill: 'Data Asset Sensitivity Classification',
      description:
        'Classifying data assets by confidentiality lifetime and mapping them to PQC migration priority.',
      targetLevel: 'basic',
      linkedModules: [
        { id: 'data-asset-sensitivity', label: 'Data & Asset Sensitivity' },
        { id: 'ot-pqc', label: 'OT & ICS PQC' },
      ],
    },
    {
      id: 'migration-oversight',
      category: 'Program Management',
      skill: 'Migration Program Oversight',
      description:
        'Overseeing multi-year PQC migration programs: milestones, KPIs, stakeholder communication.',
      targetLevel: 'basic',
      linkedModules: [{ id: 'migration-program', label: 'Migration Program Mgmt' }],
    },
    {
      id: 'algo-literacy',
      category: 'Technical Literacy',
      skill: 'PQC Algorithm Literacy',
      description:
        'High-level understanding of ML-KEM, ML-DSA, SLH-DSA, and why they replace RSA/ECC.',
      targetLevel: 'basic',
      linkedModules: [{ id: 'pqc-101', label: 'PQC 101' }],
    },
  ],

  knowledgeDomains: [
    {
      name: 'Threat Awareness',
      description:
        'Understand the quantum threat landscape and why it matters to your organization.',
      modules: [
        { id: 'pqc-101', label: 'PQC 101' },
        { id: 'quantum-threats', label: 'Quantum Threats' },
      ],
    },
    {
      name: 'Risk & Investment',
      description: 'Quantify risk, build the business case, and secure migration funding.',
      modules: [
        { id: 'pqc-risk-management', label: 'Risk Management' },
        { id: 'pqc-business-case', label: 'Business Case' },
        { id: 'data-asset-sensitivity', label: 'Data Sensitivity' },
      ],
    },
    {
      name: 'Governance & Compliance',
      description: 'Establish oversight frameworks and navigate regulatory requirements.',
      modules: [
        { id: 'pqc-governance', label: 'Governance' },
        { id: 'compliance-strategy', label: 'Compliance Strategy' },
        { id: 'standards-bodies', label: 'Standards Bodies' },
      ],
    },
    {
      name: 'Execution & Operations',
      description: 'Oversee migration programs and manage vendor cryptographic readiness.',
      modules: [
        { id: 'migration-program', label: 'Migration Program' },
        { id: 'vendor-risk', label: 'Vendor Risk' },
      ],
    },
  ],

  // Step 3: How to Act
  actionItems: [
    {
      id: 'exec-immediate-1',
      phase: 'immediate',
      title: 'Request Cryptographic Inventory',
      description: 'Ask your CISO or security team for a current cryptographic inventory report.',
      checklist: [
        'Request inventory of all RSA, ECC, and DH usage across systems',
        'Identify data assets with confidentiality requirements beyond 2035',
        'Request a list of vendor dependencies using vulnerable cryptography',
      ],
    },
    {
      id: 'exec-immediate-2',
      phase: 'immediate',
      title: 'Schedule Quantum Risk Briefing',
      description: 'Arrange a quantum threat briefing for the executive team and board.',
      checklist: [
        'Schedule 30-minute quantum risk overview for leadership team',
        'Request CISO prepare HNDL exposure assessment',
        'Add PQC migration to next board meeting agenda',
      ],
    },
    {
      id: 'exec-30d-1',
      phase: '30-day',
      title: 'Commission PQC Risk Assessment',
      description: 'Initiate a formal quantum risk assessment across the organization.',
      checklist: [
        'Engage internal or external team for PQC risk assessment',
        'Define scope: all systems handling sensitive data with >5 yr confidentiality',
        'Review HNDL exposure windows for top 20 data assets',
        'Assess current vendor PQC roadmaps and contract language',
      ],
    },
    {
      id: 'exec-90d-1',
      phase: '90-day',
      title: 'Present Business Case to Board',
      description: 'Build and present the PQC migration business case for executive approval.',
      checklist: [
        'Develop cost-benefit analysis for PQC migration',
        'Map compliance deadlines to migration milestones',
        'Propose PQC governance committee charter',
        'Request multi-year budget allocation for migration program',
      ],
    },
    {
      id: 'exec-90d-2',
      phase: '90-day',
      title: 'Establish PQC Governance',
      description: 'Set up governance structures for ongoing cryptographic transition oversight.',
      checklist: [
        'Appoint PQC migration executive sponsor',
        'Establish cross-functional PQC steering committee',
        'Define reporting cadence and KPI dashboard',
      ],
    },
    {
      id: 'exec-6mo-1',
      phase: '6-month',
      title: 'Fund & Launch Migration Pilot',
      description: 'Execute the first phase of PQC migration on a non-critical system.',
      checklist: [
        'Approve budget for migration pilot project',
        'Select pilot system (low-risk, high-learning-value)',
        'Integrate PQC requirements into procurement and vendor management',
        'Update cyber insurance documentation with PQC migration plan',
        'Schedule quarterly board progress reviews',
      ],
    },
  ],

  quickWins: [
    {
      id: 'qw-inventory',
      label: 'Ask for the crypto inventory',
      description: 'One email to your CISO starts the inventory and shows what is not yet known.',
    },
    {
      id: 'qw-briefing',
      label: 'Add quantum risk to next board agenda',
      description: 'A 10-minute agenda item creates organizational awareness and accountability.',
    },
    {
      id: 'qw-vendor',
      label: 'Check your top 3 vendors\u2019 PQC roadmaps',
      description:
        'Review the evidence and dates published by the three vendors most critical to your migration.',
    },
  ],

  kpiMetrics: [
    {
      label: 'Crypto Inventory Coverage',
      target: 'Example: 100%',
      description: 'Percentage of systems with documented cryptographic usage.',
    },
    {
      label: 'HNDL Exposure',
      target: 'Organization-set',
      description:
        'Years until a CRQC in the selected scenario, minus the confidentiality period and the migration time. A result below zero means the data is exposed and needs treatment.',
    },
    {
      label: 'Vendor PQC Readiness',
      target: 'Example: > 80%',
      description: 'Percentage of critical vendors with documented PQC migration roadmaps.',
    },
    {
      label: 'Board Awareness',
      target: 'Example: Quarterly',
      description: 'Frequency of quantum risk reporting to board of directors.',
    },
    {
      label: 'Compliance Coverage',
      target: 'Example: 100%',
      description: 'Percentage of applicable PQC mandates with mapped migration milestones.',
    },
    {
      label: 'Migration Budget',
      target: 'Organization-set',
      description: 'Multi-year PQC migration budget formally approved by leadership.',
    },
  ],
}

export interface ExecutiveServiceChecklist {
  id: 'public-portal-connections' | 'records-archiving-service' | 'software-signing'
  title: string
  businessService: string
  protectedAsset: string
  productionToolCapabilities: string
  capabilityQuestions: string[]
  fictionalEvidenceExample: {
    organization: string
    artefactLabel: string
    summary: string
  }
  whatCheckEstablishes: string
  limitations: string
  verifyWithOwnTools: string
}

export const EXEC_SERVICE_VS_ASSET_SUMMARY =
  'Scope discovery charters around operated business services rather than treating stored data as a service. A business service is an operated system, pipeline, or workflow that has a technical owner, cryptographic configuration, and telemetry — whereas a protected asset is the data or artifact that service safeguards. For example, the records archiving and retrieval service is the business service that protects long-lived retained records (the protected asset); the records themselves are not a service.'

export const EXEC_SERVICE_CHECKLISTS: ExecutiveServiceChecklist[] = [
  {
    id: 'public-portal-connections',
    title: '1. Public Portal Connections',
    businessService:
      'Customer and partner web/API portal delivery service (CDN edge, external load balancers, and reverse-proxy TLS termination)',
    protectedAsset:
      'Live customer sessions, authentication tokens, and confidential transaction payloads in transit',
    productionToolCapabilities:
      'Production edge proxies and load balancers must support hybrid TLS 1.3 key exchange (such as X25519MLKEM768, which uses ML-KEM from FIPS 203), export per-group negotiation telemetry to SIEM/observability tools, and provide immediate configuration rollback if older network devices block the larger opening messages (ClientHello) of these connections and cut customers off.',
    capabilityQuestions: [
      'Which external hostnames terminate TLS at gateways we control versus vendor-managed SaaS edges, and what percentage of live handshakes negotiate hybrid ML-KEM key exchange today?',
      'Do our internal hops behind the edge gateway re-terminate on classical-only TLS across shared or untrusted networks?',
      'Can our edge observability tools alert on silent downgrade from hybrid TLS 1.3 back to classical-only key exchange?',
    ],
    fictionalEvidenceExample: {
      organization: 'Northbridge Regional Bank',
      artefactLabel: 'NRB-EDGE-TLS-2026-Q4 (Gateway Telemetry Extract)',
      summary:
        '30-day production ingress export for retail.northbridge-example.bank showing TLS 1.3 NamedGroup distribution (68% X25519MLKEM768, 32% classical X25519 from legacy clients), gateway build version, and zero backend PQC coverage past the DMZ load balancer.',
    },
    whatCheckEstablishes:
      'Establishes whether live ingress connections on named public endpoints actually negotiate hybrid PQC key establishment in production, rather than relying on a vendor datasheet claim.',
    limitations:
      'Protects newly negotiated sessions against future HNDL decryption on the external hop only. It does not protect traffic already captured in prior years, internal east-west hops still using classical TLS, or application-layer signatures.',
    verifyWithOwnTools:
      'Ask your network/platform owner for a 30-day TLS group-negotiation telemetry export from your own CDN, WAF, or load balancer and verify the exact gateway software build in your configuration repository.',
  },
  {
    id: 'records-archiving-service',
    title: '2. Retained Records (Records Archiving & Retrieval Service)',
    businessService:
      'Records archiving and retrieval service (ingest replication links, KMS/HSM key-wrapping tier, and integrity timestamping workflow)',
    protectedAsset:
      'Long-lived retained records (such as 30-year loan files, health records, regulatory filings, and trade-secret archives — protected assets safeguarded by the service, not a service themselves)',
    productionToolCapabilities:
      'Production archiving and KMS/HSM tools must separate bulk symmetric data encryption (AES-256) from quantum-resilient key wrapping and replication transport, support envelope re-wrapping without corrupting immutable retention locks, and support PQC or hash-based RFC 3161 archive re-timestamping before classical signature trust expires.',
    capabilityQuestions: [
      'Which replication or cross-region backup links transmit long-lived retained records over networks where an adversary could capture classical TLS or IPsec key exchange?',
      'How are archive data-encryption keys wrapped in our KMS or HSM, and does the deployed module carry a current FIPS 140-3 CMVP validation covering FIPS 203/204 where regulated?',
      'For records requiring multi-decade non-repudiation, how will the archiving service re-timestamp classical digital signatures before classical signature algorithms are disallowed?',
    ],
    fictionalEvidenceExample: {
      organization: 'Northbridge Regional Bank',
      artefactLabel: 'NRB-ARCH-KMS-2026-11 (Vault Replication & Key-Hierarchy Map)',
      summary:
        'Architecture and KMS export for the Northbridge Mortgage Vault Service showing AES-256-GCM object encryption, cross-region replication upgraded to IPsec IKEv2 with ML-KEM-768, and an open gap on RSA-2048 RFC 3161 archive timestamps scheduled for re-timestamping.',
    },
    whatCheckEstablishes:
      'Establishes how the records archiving and retrieval service protects long-lived retained records across transport, key wrapping, and long-term integrity — separating real HNDL transport exposure from at-rest AES-256 storage.',
    limitations:
      'Migrating archive replication transport today cannot undo HNDL exposure if ciphertext was already intercepted over classical WAN links, and AES-256 at rest does not prove that key-escrow or timestamping paths are quantum-safe.',
    verifyWithOwnTools:
      'Have your storage and KMS owners export the active key-wrapping hierarchy, cross-site replication cipher configuration, and retention-duration mapping from your own KMS, HSM, and archive management tools.',
  },
  {
    id: 'software-signing',
    title: '3. Software Signing',
    businessService:
      'Software build, release signing, and update verification service (HSM signing keys, CI/CD signing pipeline, and endpoint trust-store distribution)',
    protectedAsset:
      'First-party software releases, container images, and firmware updates distributed to customer devices and production servers',
    productionToolCapabilities:
      'Production signing HSMs and release pipelines must protect private signing keys inside hardware boundaries, support FIPS 204 (ML-DSA) or NIST SP 800-208 stateful hash-based schemes (LMS/XMSS with strict state-counter enforcement), and support dual/hybrid trust-anchor rollout so existing field endpoints verify updates cleanly during transition.',
    capabilityQuestions: [
      'Which software, container, or firmware update verifiers remain deployed in the field beyond 2030, and can their trust anchors be updated remotely to verify ML-DSA or LMS/XMSS signatures?',
      'Are production signing keys generated and held inside a FIPS 140-3 validated HSM (rather than a software build runner, or a FIPS 140-2 module on the Historical List, which NIST supports for existing systems only)?',
      'If stateful hash-based signatures (LMS or XMSS) are used for firmware signing, what hardware control makes sure each one-time key signs only once, since reuse can let an attacker forge updates, and does disaster recovery use separate keys, given that NIST SP 800-208 does not allow private keys to be exported?',
    ],
    fictionalEvidenceExample: {
      organization: 'Northbridge Regional Bank',
      artefactLabel: 'NRB-SIGN-REL-2026-Q4 (Signing Key & Verifier Fleet Inventory)',
      summary:
        'Release-engineering inventory for the Northbridge Mobile & Branch Terminal Signing Service listing HSM module certificate scope, dual-signed RSA-3072 + ML-DSA-65 pilot packages, and 1,400 legacy branch terminals whose bootloaders cannot parse larger PQC signatures without a staged loader update.',
    },
    whatCheckEstablishes:
      'Establishes both signing-side readiness (HSM key protection and PQC algorithm support) and verification-side fleet compatibility before classical code-signing trust anchors must be retired.',
    limitations:
      'Generating a valid PQC signature in a build pipeline or Hub playground does not prove deployed endpoints accept the larger signature or protect the trust-store update mechanism against tampering.',
    verifyWithOwnTools:
      'Ask release engineering and device-management teams for your signing HSM certificate inventory, CI/CD signing policy export, and staging verification logs across every supported client platform.',
  },
]

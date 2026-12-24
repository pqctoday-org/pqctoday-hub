// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Static framework requirement data for the Regulatory Gap Assessment workshop step.
 * Keyed by jurisdiction ID matching JurisdictionMapper's JURISDICTIONS list.
 *
 * MAINTENANCE: deadline values here are PHASE-SPECIFIC (e.g. a framework's separate
 * acquisition, phase-out and mandate dates). They are more granular than the top-level CSV
 * deadline range and must be updated manually when the underlying regulation changes.
 * The csvId field links each requirement to its canonical row in compliance_*.csv
 * for cross-reference. Display labels (framework, primaryFramework, secondaryFrameworks)
 * are intentionally maintained here as citation strings — the CSV label may differ.
 */

export interface FrameworkRequirement {
  id: string
  category: 'Inventory' | 'Algorithm' | 'Certification' | 'Policy' | 'Supply Chain' | 'Timeline'
  requirement: string
  framework: string
  /** Optional: canonical id in compliance_*.csv — for tooling cross-reference only. */
  csvId?: string
  commonGap: boolean
  effort: 'Low' | 'Medium' | 'High'
  /** Phase-specific deadline year — maintained here, not derived from CSV top-level range. */
  deadline?: number
}

export interface JurisdictionFramework {
  jurisdictionId: string
  jurisdictionLabel: string
  primaryFramework: string
  secondaryFrameworks: string[]
  requirements: FrameworkRequirement[]
}

export const JURISDICTION_FRAMEWORKS: JurisdictionFramework[] = [
  {
    jurisdictionId: 'us',
    jurisdictionLabel: 'United States',
    primaryFramework: 'CNSA 2.0 / EO 14412 / NIST IR 8547',
    secondaryFrameworks: ['FIPS 140-3', 'NIST SP 800-131A', 'CMMC 2.0'],
    requirements: [
      {
        id: 'us-inv-1',
        category: 'Inventory',
        requirement:
          'If you are a federal agency: keep a prioritized cryptographic inventory of systems that use quantum-vulnerable algorithms and submit it every year',
        framework: 'OMB M-23-02',
        csvId: 'OMB-M-23-02',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'us-alg-1',
        category: 'Algorithm',
        requirement:
          'If the system is a national security system: use ML-KEM-1024 for new key establishment and plan the replacement of existing RSA/ECDH',
        framework: 'CNSA 2.0',
        csvId: 'CNSA-2',
        commonGap: true,
        effort: 'High',
        deadline: 2030,
      },
      {
        id: 'us-alg-2',
        category: 'Algorithm',
        requirement:
          'If the system is a national security system: use ML-DSA-87 for digital signatures (and LMS/XMSS for software and firmware signing); SLH-DSA is not part of CNSA and is not approved for any use in NSS',
        framework: 'CNSA 2.0',
        csvId: 'CNSA-2',
        commonGap: true,
        effort: 'High',
        deadline: 2030,
      },
      {
        id: 'us-alg-3',
        category: 'Algorithm',
        requirement:
          'Federal civilian agencies (national security systems excluded): move High Value Assets and high-impact systems to PQC for key establishment by 31 December 2030 and for digital signatures by 31 December 2031',
        framework: 'EO 14412',
        commonGap: true,
        effort: 'High',
        deadline: 2030,
      },
      {
        id: 'us-cert-1',
        category: 'Certification',
        requirement:
          'Use FIPS 140-3 validated cryptographic modules for sensitive (unclassified) federal systems; modules approved for classified use may be used in lieu of them',
        framework: 'FIPS 140-3',
        csvId: 'FIPS-140-3',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'us-pol-1',
        category: 'Policy',
        requirement:
          'If the system is a national security system: document a PQC migration plan with a timeline aligned to the CNSA 2.0 FAQ dates: new acquisitions from 1 January 2027, unsupported equipment phased out by 31 December 2030, algorithms mandated by 31 December 2031',
        framework: 'CNSA 2.0',
        csvId: 'CNSA-2',
        commonGap: true,
        effort: 'Low',
        // 2025 was the CNSA 2.0 "plan in place" target — now past; no future deadline set
      },
      {
        id: 'us-sc-1',
        category: 'Supply Chain',
        requirement:
          'Include PQC migration readiness when you assess software and hardware vendors (SP 800-161 covers supply chain risk in general and sets no PQC test)',
        framework: 'NIST SP 800-161',
        commonGap: true,
        effort: 'Medium',
      },
    ],
  },
  {
    jurisdictionId: 'eu',
    jurisdictionLabel: 'European Union',
    primaryFramework: 'ENISA / ETSI TR 103 619',
    secondaryFrameworks: ['NIS2 Directive', 'eIDAS 2.0', 'GDPR'],
    requirements: [
      {
        id: 'eu-inv-1',
        category: 'Inventory',
        requirement:
          'Conduct cryptographic agility assessment and document all quantum-vulnerable assets',
        framework: 'ENISA PQC Recommendations',
        csvId: 'ENISA',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'eu-alg-1',
        category: 'Algorithm',
        requirement:
          'Plan hybrid PQC/classical key establishment for the transition period: the EU PQC roadmap recommends standardized and tested hybrid solutions whenever feasible, and ETSI TS 103 744 specifies hybrid key establishment',
        framework: 'EU PQC Roadmap v1.1 / ETSI TS 103 744',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'eu-pol-1',
        category: 'Policy',
        requirement:
          'Align PQC migration with NIS2 risk management obligations for critical infrastructure operators',
        framework: 'NIS2 Directive',
        csvId: 'NIS2',
        commonGap: true,
        effort: 'Low',
      },
      {
        id: 'eu-pol-2',
        category: 'Policy',
        requirement:
          'Ensure GDPR data minimization obligations are maintained during re-encryption of archived data',
        framework: 'GDPR',
        csvId: 'GDPR',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'eu-cert-1',
        category: 'Certification',
        requirement:
          'Check whether any European cybersecurity certification scheme, such as the proposed EUCS, applies to your cloud service and what it says about cryptography; using PQC does not by itself create a certification duty',
        framework: 'EU Cybersecurity Act',
        commonGap: false,
        effort: 'High',
      },
    ],
  },
  {
    jurisdictionId: 'uk',
    jurisdictionLabel: 'United Kingdom',
    primaryFramework: 'NCSC PQC Guidance',
    secondaryFrameworks: ['UK Cyber Essentials Plus', 'NCSC CAF'],
    requirements: [
      {
        id: 'uk-inv-1',
        category: 'Inventory',
        requirement:
          'Identify and prioritize quantum-vulnerable cryptographic dependencies per NCSC migration guidance',
        framework: 'NCSC PQC Migration Guidance',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'uk-alg-1',
        category: 'Algorithm',
        requirement:
          'Transition to NIST-standardized PQC algorithms (ML-KEM, ML-DSA) per NCSC timeline recommendations',
        framework: 'NCSC PQC Migration Guidance',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'uk-pol-1',
        category: 'Policy',
        requirement:
          'Address PQC risks under NCSC Cyber Assessment Framework (CAF) for critical national infrastructure operators',
        framework: 'NCSC CAF',
        commonGap: true,
        effort: 'Low',
      },
    ],
  },
  {
    jurisdictionId: 'ca',
    jurisdictionLabel: 'Canada',
    primaryFramework: 'CCCS / CSE PQC Guidance',
    secondaryFrameworks: ['ITSP.40.111', 'Protected B / C requirements'],
    requirements: [
      {
        id: 'ca-inv-1',
        category: 'Inventory',
        requirement:
          'Complete cryptographic inventory as recommended by the Canadian Centre for Cyber Security',
        framework: 'CCCS ITSM.40.001',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'ca-alg-1',
        category: 'Algorithm',
        requirement:
          'Align algorithm transitions with CCCS recommendations, which closely track NIST PQC selections',
        framework: 'CCCS PQC Guidance',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'ca-pol-1',
        category: 'Policy',
        requirement:
          'Ask the Canadian Centre for Cyber Security which Protected B and Protected C guidance and dates apply to your systems before planning key-establishment changes; this lesson does not assert a Protected B or C PQC deadline',
        framework: 'ITSP.40.111',
        commonGap: true,
        effort: 'Medium',
      },
    ],
  },
  {
    jurisdictionId: 'sg',
    jurisdictionLabel: 'Singapore',
    primaryFramework: 'MAS Technology Risk Management',
    secondaryFrameworks: ['IMDA PQC Guidance', 'CSA Singapore'],
    requirements: [
      {
        id: 'sg-inv-1',
        category: 'Inventory',
        requirement:
          'Conduct technology risk assessment covering quantum threats per MAS TRM Guidelines',
        framework: 'MAS TRM Guidelines',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'sg-alg-1',
        category: 'Algorithm',
        requirement:
          'Use the finalized NIST PQC standards (FIPS 203, 204, 205) as a baseline, and note that MAS has proposed (November 2026, not final, not legally binding) that financial institutions migrate critical systems by 31 December 2030 and the rest by 31 December 2034',
        framework: 'MAS consultation P019-2026',
        commonGap: false,
        effort: 'Medium',
      },
      {
        id: 'sg-pol-1',
        category: 'Policy',
        requirement:
          'Financial institutions: check whether MAS has issued its proposed circular. The November 2026 proposal expects a migration plan by 31 December 2027; critical information infrastructure owners, domestic systemically important banks and NETS would send theirs to MAS by 30 June 2027',
        framework: 'MAS consultation P019-2026',
        commonGap: true,
        effort: 'Low',
      },
    ],
  },
  {
    jurisdictionId: 'au',
    jurisdictionLabel: 'Australia',
    primaryFramework: 'ASD / ACSC Information Security Manual',
    secondaryFrameworks: ['ISM', 'PSPF'],
    requirements: [
      {
        id: 'au-inv-1',
        category: 'Inventory',
        requirement:
          'Identify and document quantum-vulnerable cryptographic assets per ASD ISM requirements',
        framework: 'ASD Information Security Manual',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'au-alg-1',
        category: 'Algorithm',
        requirement:
          'Plan for ML-KEM-1024 and ML-DSA-87: the ISM (June 2026) says traditional asymmetric algorithms, ML-KEM-768 and ML-DSA-65 will not be approved beyond 2030',
        framework: 'ASD ISM',
        commonGap: false,
        effort: 'High',
        deadline: 2030,
      },
      {
        id: 'au-pol-1',
        category: 'Policy',
        requirement:
          'Government entities must comply with ISM cryptographic control requirements including PQC planning',
        framework: 'Australian Government ISM',
        commonGap: true,
        effort: 'Low',
      },
    ],
  },
  {
    jurisdictionId: 'de',
    jurisdictionLabel: 'Germany',
    primaryFramework: 'BSI TR-02102',
    secondaryFrameworks: ['BSI IT-Grundschutz', 'NIS2 (Germany)'],
    requirements: [
      {
        id: 'de-inv-1',
        category: 'Inventory',
        requirement:
          'Conduct cryptographic agility review per BSI IT-Grundschutz baseline protection requirements',
        framework: 'BSI IT-Grundschutz',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'de-alg-1',
        category: 'Algorithm',
        requirement:
          'Plan hybrid key agreement as BSI TR-02102-1 (version 2026-01) recommends: a quantum-safe KEM combined with a classical mechanism through a recommended key-combination method. BSI recommends sole classical key agreement only to the end of 2031 (end of 2030 for very high protection needs). BSI advises against Classic McEliece for new developments in its 29 September 2026 notes. Check TR-02102-2 for TLS groups',
        framework: 'BSI TR-02102',
        csvId: 'BSI-TR-02102',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'de-cert-1',
        category: 'Certification',
        requirement:
          'Check product certification separately from approval for the intended classified use; verify the exact product, configuration and applicable BSI approval rather than treating BSZ certification as blanket authorization',
        framework: 'BSI Certification',
        csvId: 'BSI',
        commonGap: true,
        effort: 'High',
      },
    ],
  },
  {
    jurisdictionId: 'fr',
    jurisdictionLabel: 'France',
    primaryFramework: 'ANSSI PQC Recommendations',
    secondaryFrameworks: ['RGS (Référentiel Général de Sécurité)', 'NIS2 (France)'],
    requirements: [
      {
        id: 'fr-inv-1',
        category: 'Inventory',
        requirement:
          'Map cryptographic assets against ANSSI recommended algorithms and identify quantum vulnerabilities',
        framework: 'ANSSI Crypto Recommendations',
        csvId: 'ANSSI',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'fr-alg-1',
        category: 'Algorithm',
        requirement:
          'ANSSI recommends hybrid post-quantum schemes during transition; pure PQC adoption pending further analysis',
        framework: 'ANSSI PQC Position',
        csvId: 'ANSSI',
        commonGap: false,
        effort: 'High',
      },
      {
        id: 'fr-cert-1',
        category: 'Certification',
        requirement:
          'If you are an OIV or OSE, confirm with ANSSI and your sector rules whether ANSSI PQC guidance binds you; the guidance itself is a recommendation, not an LPM provision',
        framework: 'ANSSI / LPM',
        csvId: 'ANSSI-CERT',
        commonGap: true,
        effort: 'Low',
      },
    ],
  },
  {
    jurisdictionId: 'jp',
    jurisdictionLabel: 'Japan',
    primaryFramework: 'CRYPTREC / NISC',
    secondaryFrameworks: ['MIC Cybersecurity Framework', 'NICT Guidelines'],
    requirements: [
      {
        id: 'jp-inv-1',
        category: 'Inventory',
        requirement:
          'Review CRYPTREC recommended cipher list and plan migration from algorithms scheduled for deprecation',
        framework: 'CRYPTREC Cipher List',
        csvId: 'CRYPTREC',
        commonGap: true,
        effort: 'Medium',
      },
      {
        id: 'jp-alg-1',
        category: 'Algorithm',
        requirement:
          'Adopt NIST PQC standards; CRYPTREC is evaluating and will issue updated algorithm recommendations',
        framework: 'CRYPTREC',
        csvId: 'CRYPTREC',
        commonGap: false,
        effort: 'High',
      },
    ],
  },
]

/** Look up a jurisdiction framework by ID. Returns undefined if not covered. */
export function getJurisdictionFramework(id: string): JurisdictionFramework | undefined {
  return JURISDICTION_FRAMEWORKS.find((jf) => jf.jurisdictionId === id)
}

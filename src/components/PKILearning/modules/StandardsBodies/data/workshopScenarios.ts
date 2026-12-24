// SPDX-License-Identifier: AGPL-3.0-only

export interface ScenarioOption {
  id: string
  label: string
}

export interface WorkshopScenario {
  id: string
  situation: string
  question: string
  bodyTypeOptions: ScenarioOption[]
  orgOptions: ScenarioOption[]
  standardOptions: ScenarioOption[]
  correctBodyType: string
  correctOrg: string
  correctStandard: string
  briefFeedback: string
  detailedExplanation: string
}

export const WORKSHOP_SCENARIOS: WorkshopScenario[] = [
  {
    id: 'us-hsm',
    situation:
      'Your US federal agency is procuring a new HSM to store ML-KEM keys for classified communications. A vendor claims their product "supports FIPS 140-3". You need to verify this claim before signing the purchase order.',
    question: 'Which program certifies that an HSM correctly implements FIPS 140-3?',
    bodyTypeOptions: [
      { id: 'standards-body', label: 'Standards Body' },
      { id: 'certification-body', label: 'Certification Body' },
      { id: 'compliance-framework', label: 'Compliance Framework' },
      { id: 'regulatory-agency', label: 'Regulatory Agency' },
    ],
    orgOptions: [
      { id: 'nist', label: 'NIST' },
      { id: 'cmvp', label: 'CMVP (Cryptographic Module Validation Program)' },
      { id: 'enisa', label: 'ENISA' },
      { id: 'nsa', label: 'NSA' },
    ],
    standardOptions: [
      { id: 'fips-140-3', label: 'FIPS 140-3' },
      { id: 'cnsa-2', label: 'CNSA 2.0' },
      { id: 'etsi-103744', label: 'ETSI TS 103 744' },
      { id: 'common-criteria', label: 'Common Criteria ISO/IEC 15408' },
    ],
    correctBodyType: 'certification-body',
    correctOrg: 'cmvp',
    correctStandard: 'fips-140-3',
    briefFeedback:
      'CMVP is the certification body. FIPS 140-3 is the standard being validated. NIST wrote FIPS 140-3 (standards body), but CMVP administers the validation program.',
    detailedExplanation:
      'FIPS 140-3 is the NIST standard that defines security requirements for cryptographic modules — it specifies what a module must do. The CMVP (jointly run by NIST and Canada\'s CSE) is the certification body that validates whether a specific product actually meets those requirements through NVLAP-accredited testing labs. Always verify CMVP status on the official NIST CMVP database (csrc.nist.gov/projects/cmvp) using the exact certificate number, as vendors sometimes claim "FIPS compliance" without having an actual CMVP certificate. For US federal procurement under FISMA, you need a current CMVP certificate, not just a vendor claim. Your HSM is for classified communications, so that certificate alone is not enough: a commercial product for a National Security System also needs NIAP validation (or an NSA risk determination), and classified use has its own NSA approval route, such as a CSfC solution.',
  },
  {
    id: 'france-bank',
    situation:
      "Your multinational bank's French subsidiary must deploy PQC for customer authentication. A colleague says you need ANSSI approval for your cryptographic choices. You need to understand what ANSSI requires and what type of organization it is.",
    question: 'What type of body is ANSSI, and what is its primary position on PQC?',
    bodyTypeOptions: [
      { id: 'standards-body', label: 'Standards Body (creates technical standards)' },
      { id: 'certification-body', label: 'Certification Body (certifies products)' },
      { id: 'regulatory-agency', label: 'Regulatory Agency (issues government mandates)' },
      { id: 'compliance-framework', label: 'Compliance Framework (a set of rules)' },
    ],
    orgOptions: [
      { id: 'anssi', label: 'ANSSI (France)' },
      { id: 'etsi', label: 'ETSI (EU)' },
      { id: 'enisa', label: 'ENISA (EU)' },
      { id: 'bsi', label: 'BSI (Germany)' },
    ],
    standardOptions: [
      {
        id: 'hybrid-pqc',
        label: 'Hybrid PQC (classical + PQC combined; recommended in ANSSI guidance)',
      },
      { id: 'fips-203', label: 'FIPS 203 standalone (ML-KEM only)' },
      { id: 'etsi-ts', label: 'ETSI TS 103 744 (mandatory)' },
      { id: 'iso-27001', label: 'ISO 27001 (information security management)' },
    ],
    correctBodyType: 'regulatory-agency',
    correctOrg: 'anssi',
    correctStandard: 'hybrid-pqc',
    briefFeedback:
      'ANSSI is a governmental cybersecurity agency. Its PQC position recommends a phased transition and hybrid mechanisms for appropriate use cases; its FAQ says this is not a general legal obligation, but hybridisation is mandatory inside the French regulated perimeter.',
    detailedExplanation:
      "ANSSI (Agence nationale de la sécurité des systèmes d'information) is France's national cybersecurity authority. Its 2022 position paper says hybridisation would be mandatory for its proposed Phase 2, when a product claims post-quantum security assurance; it also states that hybrid deployment is not a mandatory feature at the time of that paper and that Phase 1 treats PQC as optional defence-in-depth. These phases are a policy roadmap, not a law that binds every organisation. ANSSI’s FAQ (updated October 2025) says its recommendations are not a regulatory obligation today, but that hybridisation is mandatory inside the French regulated perimeter: classified and Restricted Distribution data, vital information systems, and ANSSI product certification and qualification. So check whether your bank is an operator of vital importance, whose vital information systems are inside that perimeter. Also follow the law, procurement terms, product evaluation and current ANSSI guidance that apply to the deployment. ANSSI recommends combining a classical algorithm (such as ECDH) with a PQC algorithm (such as ML-KEM) for appropriate hybrid key-establishment profiles. Its 2025 FAQ says it does not recommend systematic hybridisation for hash-based signatures (SLH-DSA, XMSS, LMS), while noting their limited application range.",
  },
  {
    id: 'eu-cc',
    situation:
      'Your software company wants to sell a secure communication product to an EU government ministry. The procurement specification requires a Common Criteria certification. You need to understand which EU body manages this certification and under which scheme.',
    question:
      'Who issues the EUCC certificate (EUCC applies Common Criteria under EU rules), and under which scheme?',
    bodyTypeOptions: [
      { id: 'standards-body', label: 'Standards Body' },
      { id: 'certification-body', label: 'Certification Body' },
      { id: 'regulatory-agency', label: 'Regulatory Agency' },
      { id: 'compliance-framework', label: 'Compliance Framework' },
    ],
    orgOptions: [
      { id: 'etsi', label: 'ETSI' },
      { id: 'enisa', label: 'ENISA' },
      { id: 'accredited-cb', label: 'An accredited certification body' },
      { id: 'common-criteria', label: 'CCRA (international scheme)' },
    ],
    standardOptions: [
      {
        id: 'eucc',
        label: 'EUCC (European Common Criteria-based cybersecurity certification scheme)',
      },
      { id: 'nist-fips', label: 'NIST FIPS 140-3' },
      { id: 'etsi-ts', label: 'ETSI TS 103 744 certification' },
      { id: 'iso-15408', label: 'ISO/IEC 15408 (global CC, no EU-specific recognition)' },
    ],
    correctBodyType: 'certification-body',
    correctOrg: 'accredited-cb',
    correctStandard: 'eucc',
    briefFeedback:
      'An accredited certification body issues the EUCC certificate (Implementing Regulation (EU) 2024/482, Art. 4: "Certification bodies shall issue EUCC certificates"). ENISA supports the scheme but does not issue certificates.',
    detailedExplanation:
      "EUCC, the European Common Criteria-based cybersecurity certification scheme, was adopted by Commission Implementing Regulation (EU) 2024/482 under the EU Cybersecurity Act (2019). It applies Common Criteria (ISO/IEC 15408) and its evaluation methodology, and a European cybersecurity certificate is recognised in all Member States (Cybersecurity Act, Art. 56(10)). Certificates are issued by accredited certification bodies, at assurance level 'substantial' or 'high'; national cybersecurity certification authorities (for example BSI in Germany or ANSSI in France) supervise them, and some act as certification bodies themselves. ENISA supports the European Commission and the European Cybersecurity Certification Group (ECCG) in running the scheme; the ECCG's Sub-group on Cryptography agrees the Agreed Cryptographic Mechanisms (ACM), a cryptography guideline for developers and evaluators rather than a legal list of algorithms that products must use. For your product, an accredited lab (ITSEF) evaluates it, often against a protection profile, and a certification body issues the EUCC certificate.",
  },
  {
    id: 'tls-ietf',
    situation:
      "Your engineering team is adding PQC to your TLS 1.3 library for ML-KEM key exchange. They find references to both 'FIPS 203' (NIST) and 'X25519MLKEM768' (IETF RFC). They ask: are these from the same organization? Which body do they follow for the TLS integration?",
    question:
      'Which body standardizes the hybrid X25519MLKEM768 key exchange for TLS 1.3, and what working group?',
    bodyTypeOptions: [
      { id: 'standards-body', label: 'Standards Body' },
      { id: 'certification-body', label: 'Certification Body' },
      { id: 'regulatory-agency', label: 'Regulatory Agency' },
      { id: 'compliance-framework', label: 'Compliance Framework' },
    ],
    orgOptions: [
      { id: 'nist', label: 'NIST (same body as FIPS 203)' },
      { id: 'ietf', label: 'IETF (TLS Working Group)' },
      { id: 'etsi', label: 'ETSI TC CYBER' },
      { id: 'iso-iec', label: 'ISO/IEC JTC 1/SC 27' },
    ],
    standardOptions: [
      { id: 'fips-203', label: 'FIPS 203 (ML-KEM algorithm spec)' },
      { id: 'tls-hybrid', label: 'RFC 9954 / RFC 10024 (TLS 1.3 hybrid key agreement)' },
      { id: 'cnsa-2', label: 'CNSA 2.0 (NSA mandate)' },
      { id: 'etsi-ts', label: 'ETSI TS 103 744 (generic hybrid key establishment)' },
    ],
    correctBodyType: 'standards-body',
    correctOrg: 'ietf',
    correctStandard: 'tls-hybrid',
    briefFeedback:
      'IETF TLS WG standardizes X25519MLKEM768. NIST defined the ML-KEM algorithm (FIPS 203); IETF defines how to use it in TLS. These are complementary, not competing.',
    detailedExplanation:
      'FIPS 203 and X25519MLKEM768 come from different but complementary organizations. NIST (a standards body) published FIPS 203, which specifies the ML-KEM algorithm. The IETF TLS Working Group published RFC 10024, which defines three TLS 1.3 hybrid key agreement groups, including X25519MLKEM768, and their key-share encodings. RFC 9954 gives the general hybrid design. ETSI TS 103 744 specifies a generic quantum-safe hybrid key-establishment framework; it is not the TLS profile for X25519MLKEM768. Product support still depends on the TLS implementation and version, so a published RFC alone does not establish support in a particular deployment. For your TLS library, check its current implementation against RFC 10024 and FIPS 203.',
  },
  {
    id: 'dod-cnsa',
    situation:
      "Your company won a DoD contract requiring PQC for data at rest. The contract references 'CNSA 2.0 compliance', and NSA's CNSA 2.0 FAQ (version 2.2) phases out equipment that cannot support CNSA 2.0 by 31 December 2030. You need to identify who authored CNSA 2.0 and what underlying algorithm standard it mandates.",
    question:
      'Who authored CNSA 2.0, and which NIST standard defines the required ML-KEM algorithm?',
    bodyTypeOptions: [
      { id: 'standards-body', label: 'Standards Body (created the algorithm spec)' },
      { id: 'regulatory-agency', label: 'Regulatory Agency (issued the mandate)' },
      { id: 'certification-body', label: 'Certification Body (certifies compliance)' },
      { id: 'compliance-framework', label: 'Compliance Framework (a ruleset)' },
    ],
    orgOptions: [
      { id: 'nist', label: 'NIST — authors of both CNSA 2.0 and FIPS 203' },
      { id: 'nsa', label: 'NSA — author of CNSA 2.0 (references NIST FIPS 203)' },
      { id: 'cisa', label: 'CISA — issues DoD procurement guidance' },
      { id: 'dod', label: 'DoD directly (no intermediary)' },
    ],
    standardOptions: [
      { id: 'fips-203-mlkem', label: 'FIPS 203 (ML-KEM-1024 required by CNSA 2.0)' },
      { id: 'fips-204', label: 'FIPS 204 (ML-DSA — for signatures)' },
      { id: 'cnsa-1', label: 'CNSA 1.0 (the previous version, classical algorithms)' },
      { id: 'nist-sp-800', label: 'NIST SP 800-227 (KEM guidance document)' },
    ],
    correctBodyType: 'regulatory-agency',
    correctOrg: 'nsa',
    correctStandard: 'fips-203-mlkem',
    briefFeedback:
      'NSA authored CNSA 2.0 (regulatory agency). It mandates ML-KEM-1024 from FIPS 203 (NIST standard). CNSA 2.0 is a mandate that references NIST standards — two different bodies, complementary roles.',
    detailedExplanation:
      'CNSA 2.0 (Commercial National Security Algorithm Suite 2.0) was published by the NSA in September 2022. NSA is a governmental regulatory agency whose mandates are binding for US National Security Systems (NSS) — US government or contractor systems that handle classified information or serve intelligence, military or similar national security functions. CNSA 2.0 mandates specific parameter sets: ML-KEM-1024 (not 512 or 768) for key establishment, ML-DSA-87 for signatures, and XMSS or LMS (stateful hash-based) for software/firmware signing. Note: SLH-DSA is not part of CNSA 2.0 — the NSA chose stateful hash-based schemes (LMS/XMSS) instead. The underlying algorithm definitions come from NIST (a different standards body): FIPS 203 defines ML-KEM, FIPS 204 defines ML-DSA, FIPS 205 defines SLH-DSA. Commercial products used in National Security Systems, including those a DoD contractor builds or operates, need NIAP validation and, in most cases, FIPS-validated modules (CMVP is that certification program), implementing these NIST algorithms at the parameter levels CNSA 2.0 requires. Classified use has its own NSA approval route, such as CSfC. The chain is: NIST standard → CMVP and NIAP validation → CNSA 2.0 requirement.',
  },
]

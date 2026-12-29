// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'appetite',
    id: 'crypto-agility-as-governance-control-mean-plain',
    question: 'What does crypto-agility as a governance control mean in plain English?',
    answer: [
      'Crypto-agility means designing systems so an organization can replace encryption and signing algorithms across software, hardware, and networks while keeping security and daily operations intact.',
      'As a governance control, NIST explains that cryptography governance drives cryptographic practices and compliance to manage risk from the board of directors down to system implementers.',
      'In practice, NIST advises integrating crypto-agility into existing governance functions to establish, communicate, and monitor cryptographic risk management strategies, expectations, and policies.',
      'Organizations can also use existing automated management tools to inventory, assess, and migrate cryptographic assets such as applications, hardware, and communication protocols.',
    ],
  },
  {
    section: 'cascade',
    id: 'harvest-now-decrypt-later-described-corporate-risk',
    question:
      'What is harvest now, decrypt later, and how is it described in a corporate risk register?',
    answer: [
      'Harvest now, decrypt later means attackers collect encrypted data with a long secrecy lifetime today to decrypt it once a future quantum computer breaks current encryption.',
      'NIST IR 8286Ar1 describes recording a formal risk register entry by combining four elements, namely key assets, threats, vulnerabilities, and impacts, into a risk description.',
      'CISA, NSA, and NIST recommend feeding an inventory of quantum-vulnerable cryptography and estimated dataset protection lifetimes into the risk assessment process to prioritize migration.',
    ],
  },
  {
    section: 'cascade',
    id: 'first-three-realistic-steps-small-compliance-team',
    question:
      'What are the first three realistic steps for a small compliance team starting PQC governance?',
    answer: [
      'CISA, NSA, and NIST advise starting post-quantum governance by forming a project management team to plan and scope a quantum-readiness roadmap.',
      'Second, CISA, NSA, and NIST recommend running cryptographic discovery to inventory vulnerable systems, sensitive datasets, and protection lifetimes for risk assessment.',
      'Third, those agencies urge engaging technology vendors about their post-quantum migration roadmaps and planning necessary updates to existing and future contracts.',
      'UK NCSC sets 2028 as the milestone for defining migration goals, completing a full discovery exercise, and building an initial migration plan.',
    ],
  },
  {
    section: 'cascade',
    id: 'organizations-quantify-quantum-risk-board-audit-committee',
    question:
      'How can organizations quantify quantum risk for a board audit committee when the Q-Day timeline is uncertain?',
    answer: [
      'Organizations can quantify quantum exposure without a fixed arrival date by combining timeline testing, impact scenarios, and financial loss modeling.',
      "The Global Risk Institute uses Mosca's inequality, which adds data secrecy lifetime and migration time, then compares the total with the time before a code-breaking quantum computer exists.",
      'For uncertain cyber threats, NIST describes documenting impact scenarios and running Monte Carlo simulations, which model random variables repeatedly across thousands of cycles.',
      'The FAIR Institute states that boards want loss exposure in financial terms, and its Factor Analysis of Information Risk model quantifies cyber and operational risk in money.',
    ],
  },
  {
    section: 'handoff',
    id: 'cyclonedx-1-6-cover-every-regulatory-requirement',
    question:
      'Does CycloneDX 1.6 cover every regulatory requirement for a cryptographic bill of materials, or are custom fields needed?',
    answer: [
      'No, CycloneDX 1.6 covers technical cryptographic assets such as algorithms, keys, and certificates, while regulatory inventories also require governance and system details.',
      'For federal reporting, Office of Management and Budget Memorandum M-23-02 requires system identifiers, security impact levels, and high value asset identifiers alongside vulnerable cryptography.',
      'CISA noted in 2024 that most of the nine data items requested under Memorandum M-23-02 could not be collected by the automated tools then available.',
      'CycloneDX provides a properties array of custom name and value pairs for extra attributes, and NIST uses that array to carry remaining common inventory elements.',
    ],
  },
  {
    section: 'handoff',
    id: 'aws-azure-handle-post-quantum-cryptography-compliance',
    question:
      'Do AWS and Azure handle post-quantum cryptography compliance automatically when using cloud-managed TLS and KMS?',
    answer: [
      'No, cloud providers split post-quantum security and compliance with customers under the shared responsibility model rather than covering every obligation automatically.',
      'Amazon Web Services states that it enables some post-quantum features transparently, while customers still manage their data, encryption options, and asset classification.',
      'Amazon Web Services says its key management endpoints support hybrid post-quantum Transport Layer Security, a network encryption protocol, while customers can set alarms for clients that omit it.',
      'Microsoft states that it operates post-quantum cryptography for managed platform services, while customers retain responsibility for data governance, dependencies, and adopting platform capabilities.',
    ],
  },
  {
    section: 'handoff',
    id: 'enterprise-customers-put-post-quantum-cryptography-clauses',
    question:
      'Why do enterprise customers put post-quantum cryptography clauses in vendor security addenda outside the defense and federal sectors?',
    answer: [
      'Enterprise customers can have reason to add post-quantum clauses because sector rules, long-lived data, and reliance on third-party providers tie their own transition to vendor readiness.',
      'European financial regulators note that the Digital Operational Resilience Act requires financial firms to adopt modern cryptography against new threats, alongside European network security migration strategies.',
      "The European Banking Authority reports that because many cryptographic services rely on third-party providers, vendor roadmaps can constrain banks' own migration timelines.",
      'CISA, NSA, and NIST warn that attackers may collect encrypted long-lived data today to decrypt later, and advise procurement teams to engage supply chain vendors early.',
    ],
  },
  {
    section: 'handoff',
    id: 'automated-cryptographic-discovery-scans-feed-into-grc',
    question:
      'How do automated cryptographic discovery scans feed into a GRC platform without creating thousands of noisy alerts?',
    answer: [
      'Automated discovery feeds avoid alert overload by standardizing scanner outputs, removing duplicate records, linking findings to asset databases, and prioritizing issues by risk.',
      "NIST explains that each discovery platform's reporting format needs to be normalized into one common format before it can integrate with existing security event aggregation and reporting tools.",
      'IBM notes that teams importing cryptographic discovery files into enterprise reports validate imports and deduplication, the removal of duplicate entries, so reports stay accurate.',
      'Keyfactor states that its discovery platform automatically prioritizes findings by exposure, severity, and business impact to reduce alert fatigue while integrating with governance and asset platforms.',
    ],
  },
  {
    section: 'handoff',
    id: 'long-nist-cmvp-fips-140-3-queue',
    question: 'How long does the NIST CMVP FIPS 140-3 queue delay PQC modules?',
    answer: [
      'NIST reported in January 2026 that its Cryptographic Module Validation Program review backlog stood at 180 days, while the last 30 validations averaged 348 days.',
      "Under FedRAMP 2026 cloud security rules, new post-quantum algorithms added to a module's update stream fall outside update stream use because they have never been validated.",
      'Buyers can track modules undergoing laboratory testing on the Implementation Under Test list and modules under active NIST review on the Modules In Process list.',
      'In past transitions, FedRAMP let cloud providers log replacement modules awaiting validation as vendor dependencies in a Plan of Action and Milestones remediation tracker.',
    ],
  },
  {
    section: 'handoff',
    id: 'risk-exception-workflow-handle-legacy-devices-cannot',
    question:
      'How should a risk-exception workflow handle legacy devices that cannot run post-quantum cryptography?',
    answer: [
      'When legacy devices cannot be updated, NIST advises deploying compensating controls such as an external cryptographic gateway that intercepts and wraps vulnerable traffic.',
      'For long-lived operational technology such as factory gear, NIST guidance says protections may include firewalls, demilitarized zones, and unidirectional gateways that block direct corporate network traffic.',
      'Under the NIST Risk Management Framework, an authorizing official reviews the risk and explicitly accepts it under written terms, conditions, and a review schedule or expiration date.',
      'That official periodically reassesses whether continued operation remains acceptable through continuous monitoring, while NIST guidance also calls for planning security through system disposal and decommissioning.',
    ],
  },
  {
    section: 'handoff',
    id: 'post-quantum-readiness-questions-third-party-vendor',
    question:
      'What post-quantum readiness questions should third-party vendor security questionnaires include?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography and roadmaps with timelines for testing and integrating post-quantum algorithms into products.',
      'Those agencies also recommend confirming when and how vendors will deliver post-quantum updates or upgrades, what migration will cost, and how supply chain vendors will migrate.',
      'The UK National Cyber Security Centre highlights standardized algorithms like ML-KEM for key establishment and ML-DSA for digital signatures, plus hybrid schemes pairing post-quantum and traditional algorithms.',
      'When a vendor claims FIPS 140 compliance, NIST advises requesting the validation certificate number, and FedRAMP requires cloud providers to document whether modules are validated or update streams.',
    ],
  },
  {
    section: 'appetite',
    id: 'switching-nist-standardized-ml-kem-ml-dsa',
    question:
      'Does switching to NIST-standardized ML-KEM and ML-DSA libraries automatically make an application FIPS 140-3 compliant?',
    answer: [
      'No, adopting libraries with ML-KEM for key exchange and ML-DSA for signatures does not automatically meet the FIPS 140-3 federal cryptography standard.',
      "For federal agencies, data protected by unvalidated cryptography counts as unprotected plaintext until an accredited laboratory tests that module and NIST's Cryptographic Module Validation Program validates it.",
      'Once validated, the module must operate in its approved mode, because security methods outside the approved list cannot be used in approved mode without special guidance.',
    ],
  },
  {
    section: 'appetite',
    id: '20-year-confidential-patient-financial-records-already',
    question:
      'Are 20-year confidential patient and financial records already exposed to quantum risk today?',
    answer: [
      'Yes, patient and financial records needing 20 years of confidentiality are already exposed today if quantum-vulnerable public-key cryptography protects them.',
      'CISA, NSA, and NIST warn that attackers can collect encrypted long-lived data today and decrypt it later using a future code-breaking quantum computer.',
      'The European Data Protection Supervisor notes that this harvest-now-decrypt-later strategy can expose private records years later, risking financial loss or disclosure of sensitive information.',
    ],
  },
  {
    section: 'appetite',
    id: 'privacy-auditors-care-about-harvest-now-decrypt',
    question:
      'Why do privacy auditors care about harvest-now-decrypt-later before a cryptographically relevant quantum computer exists?',
    answer: [
      'Privacy auditors care today because attackers can collect and store encrypted personal data now to decrypt it once a code-breaking quantum computer exists.',
      'The European Data Protection Supervisor explains that this harvest-now-decrypt-later threat can expose private records years later, causing identity theft, financial loss, or sensitive disclosures.',
      'Regulated privacy frameworks such as the HIPAA Security Rule require entities to protect electronic health information against reasonably anticipated threats and impermissible disclosures.',
    ],
  },
  {
    section: 'appetite',
    id: 'organizations-deploy-hybrid-pure-post-quantum-cryptography',
    question:
      'Should organizations deploy hybrid or pure post-quantum cryptography first to satisfy both FedRAMP and European regulators?',
    answer: [
      'Organizations serving both FedRAMP federal cloud rules and European regulators can deploy hybrid post-quantum cryptography first, combining a classical algorithm with a quantum-resistant one.',
      'NIST accommodates hybrid key establishment and dual signatures in FIPS 140 module validation when properly combined with a NIST-approved scheme.',
      "In Europe, Germany's BSI recommends using quantum-safe mechanisms in hybrid form, and France's ANSSI makes hybrid mode mandatory during its first two transition phases.",
      "However, National Security Systems governed by NSA's CNSA 2.0 profile for TLS 1.3 must use pure ML-KEM-1024 rather than a hybrid key exchange.",
    ],
  },
  {
    section: 'appetite',
    id: 'organizations-use-moscas-theorem-risk-assessment-prioritize',
    question:
      "How do organizations use Mosca's theorem in a risk assessment to prioritize data stores?",
    answer: [
      "Organizations use Mosca's theorem to compare data secrecy lifetime plus migration time against the years until a quantum computer can break public-key cryptography.",
      'CISA, NSA, and NIST state that combining a quantum-vulnerable technology inventory with data criticality enables risk assessment processes that prioritize post-quantum migration.',
      'Following this principle, federal guidance directs agencies to prioritize systems holding data still sensitive in 2030 alongside high-value assets and high-impact systems.',
      'NIST also notes that its symmetric encryption standards, including AES, are significantly less vulnerable to known quantum attacks than its public-key cryptography standards.',
    ],
  },
  {
    section: 'appetite',
    id: 'multinational-companies-reconcile-pqc-rules-from-nist',
    question:
      'How can multinational companies reconcile PQC rules from NIST, CNSA 2.0, BSI, and ANSSI?',
    answer: [
      "Organizations operating in both regions first separate scope, because NSA's Commercial National Security Algorithm Suite 2.0 applies to United States National Security Systems.",
      "During transition, Germany's BSI and France's ANSSI recommend hybrid schemes, which combine a classical algorithm with a quantum-resistant algorithm, and BSI accepts NIST's ML-KEM.",
      'NIST bridges these expectations by allowing hybrid key establishment using FIPS 203 ML-KEM and dual digital signatures when at least one algorithm is NIST-approved.',
      "Where higher conservatism or national security alignment applies, BSI also lists FrodoKEM for key exchange, while NSA's suite selects ML-KEM-1024 and ML-DSA-87.",
    ],
  },
  {
    section: 'appetite',
    id: 'nist-fips-203-204-205-mandatory-compliance',
    question:
      'Are NIST FIPS 203, 204, and 205 mandatory compliance audits or algorithm specifications?',
    answer: [
      'NIST Federal Information Processing Standards 203, 204, and 205 are technical algorithm specifications rather than standalone compliance audits, and they are not automatically mandatory.',
      'FIPS 203 specifies ML-KEM for sharing secret keys, while FIPS 204 and 205 specify quantum-resistant digital signature algorithms.',
      "Each standard's applicability section defines when federal agencies must use it, and private companies with federal contracts must comply through FISMA, the federal information security law.",
      'For organizations outside federal systems and government contracts, NIST states that adopting and using these standards is voluntary.',
    ],
  },
  {
    section: 'appetite',
    id: 'pci-dss-4-0-1-require-post',
    question: 'Does PCI DSS 4.0.1 require post-quantum algorithms yet?',
    answer: [
      'No, the Payment Card Industry Data Security Standard does not yet require post-quantum algorithms, which are encryption methods built to resist future quantum computers.',
      'The PCI Security Standards Council stated in December 2026 that it is not currently planning changes to its acceptable cryptographic minimums or algorithms.',
      'Instead, Requirement 12.3.3 states that entities must keep an inventory of their cryptographic protocols, monitor industry trends, and hold a documented plan for cryptographic changes.',
    ],
  },
  {
    section: 'appetite',
    id: 'regulators-already-asking-post-quantum-readiness-evidence',
    question: 'Are regulators already asking for post-quantum readiness evidence before 2029?',
    answer: [
      'Standards bodies and national cyber agencies are already asking organizations for cryptographic inventories and transition plans rather than treating post-quantum readiness as vendor hype.',
      'Under PCI DSS Requirement 12.3.3, organizations must already document their cryptographic protocols and maintain a written plan for anticipated cryptographic vulnerabilities.',
      'The UK National Cyber Security Centre sets 2028 to finish discovery and initial planning, noting that large organizations need two to three years for those steps.',
      'NIST adds that past cryptographic transitions took ten to twenty years, and attackers can harvest encrypted data today to decrypt once quantum computers mature.',
    ],
  },
  {
    section: 'appetite',
    id: 'stateful-lms-xmss-signatures-harder-govern-stateless',
    question:
      'Why are stateful LMS and XMSS signatures harder to govern than stateless SLH-DSA or ML-DSA?',
    answer: [
      'Stateful hash-based signatures like LMS and XMSS are harder to govern because they must track every one-time signing key, whereas stateless SLH-DSA and ML-DSA do not.',
      'IETF RFC 10033 warns that signing twice with the same one-time key allows forgeries and can cause a catastrophic loss of security.',
      'To prevent key reuse from backups or cloning, NIST SP 800-208 requires validated Level 3 hardware cryptographic modules that prohibit exporting private keys, even when encrypted.',
      'RFC 10033 adds that sharing a stateful key across multiple signers requires careful synchronization and adds operational complexity, so most applications should use stateless SLH-DSA or ML-DSA.',
    ],
  },
  {
    section: 'appetite',
    id: 'uk-ncsc-2028-2031-2035-post-quantum',
    question:
      'What are the UK NCSC 2028, 2031, and 2035 post-quantum milestones, and who must follow them?',
    answer: [
      'The UK National Cyber Security Centre sets 2028 for discovery and planning, 2031 for highest-priority migrations, and 2035 to finish moving to quantum-resistant encryption.',
      'By 2031, organizations are also expected to refine their plans into a thorough roadmap for migrating all remaining systems, services, and products by 2035.',
      'The agency frames these dates as indicative guidance timelines that UK industry, government, and regulators can follow, noting many organizations also face sector regulatory requirements.',
      'It aims this guidance mainly at large organizations, critical national infrastructure operators, and companies with bespoke IT, while smaller firms using standard IT mostly receive vendor updates.',
    ],
  },
  {
    section: 'appetite',
    id: 'organizations-wait-until-soc-2-pci-auditor',
    question: 'Can organizations wait until a SOC 2 or PCI auditor asks for post-quantum controls?',
    answer: [
      'Waiting for an auditor demand is risky because NIST notes that integrating new cryptographic standards into systems has historically taken 10 to 20 years.',
      'NIST also warns that adversaries can collect encrypted data today and decrypt it later, putting sensitive records with long lifespans at immediate risk.',
      'PCI DSS version 4.0 already requires documenting and reviewing active cryptographic protocols and cipher suites, the algorithm sets securing connections, every 12 months.',
      'Contract rules may follow, as Executive Order 14412 directs a proposed rule requiring covered federal contractors to meet NIST standards, including post-quantum ones, by December 31, 2030.',
    ],
  },
  {
    section: 'assurance',
    id: 'rushed-migration-break-long-term-digital-signature',
    question:
      'How can a rushed migration break long-term digital signature verification and archived evidence?',
    answer: [
      'Retiring legacy algorithms or keys without archival safeguards can break proof of authenticity when weakened algorithms, invalid certificates, or unavailable revocation data block later verification.',
      'IETF RFC 4998 explains that when hash or public-key algorithms weaken or certificates become invalid over decades, forgeries become more likely and archived signatures lose reliability.',
      'To maintain non-repudiation, proof a signer cannot credibly deny signing, ETSI TS 119 511 requires preserving archived signatures alongside the validation data needed to verify them.',
      'Before older algorithms lose trust, ETSI TS 119 511 and RFC 4998 direct archives to renew evidence using fresh timestamps or digital signatures covering prior records.',
    ],
  },
  {
    section: 'assurance',
    id: 'deliverables-belong-audit-ready-post-quantum-migration',
    question: 'What deliverables belong in an audit-ready post-quantum migration roadmap?',
    answer: [
      'An audit-ready migration roadmap includes a risk-based system prioritization strategy, phased timelines, testing and deployment milestones, resource estimates, and defined governance roles.',
      'OMB Memorandum M-26-15 requires federal agency migration plans to document automated inventory methods, cryptographic agility, third-party coordination, and a migration risk management strategy.',
      'Cryptographic agility means designing systems so algorithms can be replaced cleanly, and OMB M-26-15 also requires funding and personnel estimates alongside testing milestones.',
      'CISA, NSA, and NIST add that roadmaps should track vendor upgrade schedules, expected migration costs, and system dependencies on quantum-vulnerable cryptography.',
    ],
  },
  {
    section: 'assurance',
    id: 'makes-cryptographic-inventory-audit-ready-often-refreshed',
    question:
      'What makes a cryptographic inventory audit-ready, and how often should it be refreshed?',
    answer: [
      'An audit-ready cryptographic inventory records detailed technical metadata per system, checks completeness against enterprise records, and updates continuously through automation alongside annual reviews.',
      'OMB Memorandum M-23-02 and CycloneDX specify tracking algorithms, keys, certificates, software component relationships, and how long protected data needs protection.',
      'To verify completeness, CISA, NSA, and NIST advise correlating the cryptographic inventory with existing asset, identity, endpoint detection, and continuous monitoring inventories.',
      'OMB M-23-02 and PCI DSS 4.0 require annual reviews, while OMB M-26-15 directs automated continuous updates to a Cryptographic Bill of Materials.',
    ],
  },
  {
    section: 'assurance',
    id: 'external-auditor-verify-post-quantum-algorithms-run',
    question: 'How does an external auditor verify that post-quantum algorithms run in production?',
    answer: [
      'External auditors verify live cryptography by combining configuration and certificate reviews, staff interviews, and technical testing of running production mechanisms rather than trusting policy documents.',
      'NIST SP 800-171A specifies examining system configurations, audit records, and cryptographic module validation certificates, interviewing administrators, and testing the mechanisms implementing cryptographic protection.',
      'For network encryption, PCI DSS self-assessment testing includes examining system configurations, cardholder data transmissions, and keys and certificates.',
      'NIST SP 1800-38B and OMB M-26-15 show discovery tools check running systems using active network protocol scanning, code analysis, and host inspection of key stores.',
    ],
  },
  {
    section: 'assurance',
    id: 'cryptographic-bill-materials-differ-from-regular-software',
    question:
      'What is a cryptographic bill of materials, and how does it differ from a regular software inventory?',
    answer: [
      'A cryptographic bill of materials, or CBOM, is a structured inventory that lists cryptographic assets such as algorithms, keys, protocols, and certificates alongside their dependencies.',
      'A regular software bill of materials, or SBOM, instead lists first-party and third-party software libraries, their versions, and how those components connect.',
      'OWASP CycloneDX explains that classic software inventories track component dependencies, while a CBOM separates libraries that implement algorithms from applications that use them.',
    ],
  },
  {
    section: 'assurance',
    id: 'cryptographic-bill-materials-cbom-fields-auditors-expect',
    question:
      'What is a cryptographic bill of materials (CBOM), and what fields do auditors expect to see in it?',
    answer: [
      'A cryptographic bill of materials, or CBOM, is a structured inventory of cryptographic assets, including algorithms, keys, protocols, certificates, and their dependencies.',
      'OWASP CycloneDX states that recording asset usage, expiration dates, and metadata such as algorithm versions, key lengths, protocol configurations, and certificate attributes streamlines auditing.',
      'OWASP CycloneDX also records module assurance levels, such as FIPS 140-3 security certifications, along with certificate lifecycle timestamps.',
      'CISA, NSA, and NIST further advise recording where vulnerable cryptography protects sensitive datasets and how long those datasets require protection.',
    ],
  },
  {
    section: 'assurance',
    id: 'hybrid-classical-plus-pqc-better-compliance-right',
    question:
      'Is hybrid classical-plus-PQC better for compliance right now than switching straight to pure PQC?',
    answer: [
      'Neither option is universally better for compliance today, because federal cryptographic validation already approves both standalone post-quantum key encapsulation and hybrid schemes combining classical and post-quantum algorithms.',
      'NIST FIPS 140-3 guidance approves standalone ML-KEM, a post-quantum key-encapsulation standard, alongside hybrid schemes that combine approved ML-KEM with another algorithm through an approved key combiner.',
      'NIST accommodates hybrid key establishment and dual signatures in FIPS 140 validation, though it warns that hybrid solutions add complexity that can raise security risks and costs.',
      'The UK National Cyber Security Centre recommends both hybrid and pure post-quantum options for Transport Layer Security (TLS) encryption, noting hybrid choices are most widely deployed.',
    ],
  },
  {
    section: 'assurance',
    id: 'hybrid-key-exchange-satisfy-fips-140-3',
    question: 'How does hybrid key exchange satisfy FIPS 140-3 rules before ML-KEM validation?',
    answer: [
      'Hybrid key exchange satisfies federal rules by combining an approved classical shared secret with a second secret from an unvalidated method.',
      'NIST SP 800-56C Revision 2 permits this hybrid shared secret by joining a standard approved secret with an auxiliary secret generated another way.',
      'Its approved key derivation methods, which turn shared secrets into session keys, process the hybrid secret the same way as a standard secret.',
      'ML-KEM, a post-quantum key encapsulation algorithm, is now itself approved under FIPS 140-3 guidance, and modules can combine it with another method through an approved key combiner.',
    ],
  },
  {
    section: 'assurance',
    id: 'counts-as-valid-audit-evidence-servers-negotiate',
    question: 'What counts as valid audit evidence that servers negotiate post-quantum hybrid TLS?',
    answer: [
      'Valid evidence consists of connection logs and handshake test outputs recording the negotiated hybrid group, because a working connection alone can fall back to classical encryption.',
      'AWS documents that a successful call does not prove hybrid Transport Layer Security, or TLS, because clients fall back to classical key exchange when endpoints lack support.',
      'AWS states that checking the tlsDetails.keyExchange field in CloudTrail logs for X25519MLKEM768 or SecP256r1MLKEM768 confirms that a request used hybrid post-quantum TLS.',
      'Cloudflare documents logging ClientTLSKeyExchangeGroup and OriginTLSKeyExchangeGroup per connection and testing origin servers with BoringSSL to confirm ECDHE group X25519MLKEM768 in the output.',
    ],
  },
  {
    section: 'assurance',
    id: 'compensating-controls-auditors-accept-unpatchable-operationa',
    question:
      'What compensating controls will auditors accept for unpatchable operational technology gear?',
    answer: [
      'CISA recommends strong network segmentation, surrounding capable architecture, and authentication not tied to pre-quantum public keys when legacy operational technology, or OT, cannot be upgraded.',
      'CISA advises prioritizing network segmentation for legacy OT, end-of-life software, and platforms requiring long update timelines to deny attackers access to those systems.',
      'NIST Special Publication 800-82 Revision 3 lists compensating controls for unsupported legacy OT, including firewalls with deep packet inspection that monitor traffic and physical access controls.',
      'NIST states that organizations document in the OT security plan why baseline controls cannot work, how compensating controls give equivalent protection, and acceptance of residual risk.',
    ],
  },
]

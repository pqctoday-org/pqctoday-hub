// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'audit',
    id: 'cryptographic-bill-materials-auditors-asking-one',
    question: 'What is a cryptographic bill of materials and why are auditors asking for one?',
    answer: [
      'A cryptographic bill of materials, or CBOM, is a structured inventory listing cryptographic algorithms, keys, protocols, certificates, and the libraries that implement them.',
      'Auditors ask for a CBOM because recording cryptographic asset usage, expiration dates, and metadata enables proactive monitoring and streamlines auditing processes.',
      'By listing algorithms and their parameters, a CBOM helps organizations find weak or quantum-vulnerable components that need replacement with quantum-resistant alternatives.',
      'In addition, United States Executive Order 14412 directs federal cybersecurity agencies to define minimum CBOM elements that enable automated assessment of hardware and software cryptography.',
    ],
  },
  {
    section: 'audit',
    id: 'default-post-quantum-tls-from-aws-azure',
    question:
      'Does default post-quantum TLS from AWS, Azure, or Cloudflare automatically make a company compliant?',
    answer: [
      'No, default post-quantum Transport Layer Security (TLS) from a cloud or content delivery provider does not automatically make an organization compliant.',
      'AWS states that security and compliance are shared with customers, and Microsoft states that customers remain responsible for data protection, encryption decisions, and data governance.',
      'Cloudflare states that its post-quantum key agreement covers TLS 1.3 connections, depends on origin servers for backend protection, and stays separate from application token signatures.',
      'US federal rules also ask for more, including post-quantum digital signatures on the most sensitive agency systems under Executive Order 14412 and validated cryptographic modules under NIST rules.',
    ],
  },
  {
    section: 'frameworks',
    id: 'nists-post-quantum-standards-laws-private-companies',
    question: "Are NIST's post-quantum standards laws for private companies?",
    answer: [
      'No, NIST post-quantum standards are federal standards developed for government systems, and private companies generally adopt them voluntarily.',
      "Federal Information Processing Standards (FIPS), NIST's official federal rules, apply to agencies and to contractors operating systems on their behalf.",
      'Private companies with federal contracts must follow the Federal Information Security Modernization Act (FISMA), which mandates FIPS use.',
      'Executive Order 14412 also directs a proposed Federal Acquisition Regulation (FAR) procurement rule requiring covered contractors to comply with post-quantum FIPS by December 31, 2030.',
    ],
  },
  {
    section: 'frameworks',
    id: 'nist-post-quantum-standards-exist-beyond-fips',
    question: 'Which NIST post-quantum standards exist beyond FIPS 203, 204, and 205?',
    answer: [
      'Beyond FIPS 203, 204, and 205, NIST has published Special Publications 800-208 and 800-227, while standards for FN-DSA and HQC are still being developed.',
      'NIST SP 800-208 specifies stateful hash-based signature schemes, which track one-time signing keys, namely LMS, XMSS, and their multi-tree variants HSS and XMSSMT.',
      'NIST SP 800-227 provides recommendations for securely implementing and using key-encapsulation mechanisms (KEMs), which let two parties establish a shared secret key over a public channel.',
      'NIST is also developing FIPS 206 for the FALCON-based signature algorithm FN-DSA and a separate FIPS for HQC, an alternative to ML-KEM.',
    ],
  },
  {
    section: 'frameworks',
    id: 'nist-federal-rules-differ-from-nsa-cnsa',
    question: 'How do NIST federal rules differ from NSA CNSA 2.0?',
    answer: [
      "NIST's Federal Information Processing Standards (FIPS) cover other federal systems, whereas NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) covers U.S. National Security Systems.",
      'NIST approves multiple security levels, recommending ML-KEM-768 as default while allowing other parameter sets, and also approves stateless hash-based signatures under FIPS 205 (SLH-DSA).',
      "In contrast, NSA's CNSA 2.0 selects only ML-KEM-1024 for key establishment and ML-DSA-87 for signing, alongside SHA-384, SHA-512, AES-256, and stateful LMS or XMSS.",
      'NIST deprecates quantum-vulnerable public-key cryptography after 2030 and disallows it after 2035, while NSA oversees National Security System migration separately through the Committee on National Security Systems.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'frameworks',
    id: 'quantum-key-distribution-satisfy-nist-nsa-european',
    question:
      'Does quantum key distribution satisfy NIST, NSA, or European post-quantum compliance rules?',
    answer: [
      'No, regulators do not accept quantum key distribution, a hardware method using quantum physics to share secret keys, as a substitute for post-quantum cryptography software.',
      "NIST's first post-quantum standards and NSA's Commercial National Security Algorithm Suite 2.0 do not include quantum key distribution, relying instead on standardized algorithms like ML-KEM and ML-DSA.",
      'The UK cyber agency says it should not count as evidence in its security assessments, and several European national agencies cite very large costs and fiber distance limits.',
      'European agencies note that quantum key distribution fits only narrow niche use cases and still requires separate quantum-safe authentication alongside it.',
    ],
  },
  {
    section: 'frameworks',
    id: 'governments-pushing-encryption-upgrades-before-quantum-compu',
    question:
      'Why are governments pushing encryption upgrades before a quantum computer can break RSA?',
    answer: [
      'Governments push early upgrades because attackers can collect encrypted data today and decrypt it once a codebreaking quantum computer exists.',
      'The UK National Cyber Security Centre states that this collection threat is already relevant now for high value data needing long term protection.',
      'Replacing vulnerable public key cryptography such as RSA, a common encryption method, also takes many years across national networks, products, and standards.',
      'Upgrades involve discovering which systems depend on cryptography, then researching options, buying, testing, and rolling out replacements.',
    ],
  },
  {
    section: 'jurisdiction',
    id: 'first-three-steps-team-take-this-year',
    question:
      'What are the first three steps an IT team should take this year for post-quantum mandates?',
    answer: [
      'Government agencies advise starting with three concrete actions: cryptographic discovery, risk based migration planning, and early vendor engagement.',
      'First, CISA, NSA, and NIST recommend preparing a cryptographic inventory, a record of where encryption protects systems and data.',
      'Second, the UK National Cyber Security Centre recommends building an initial migration plan that prioritizes services handling valuable or long lived data alongside regulatory obligations.',
      'Third, CISA, NSA, and NIST advise engaging technology vendors to discuss their post-quantum plans, and the UK agency lists procurement and testing among the migration steps.',
    ],
  },
  {
    section: 'frameworks',
    id: 'eu-nis2-dora-compare-us-fedramp-cmmc',
    question: 'How do EU NIS2 and DORA compare to US FedRAMP and CMMC on post-quantum rules?',
    answer: [
      'None of the four frameworks sets its own standalone post-quantum deadline, as European rules focus on updated policies while American rules require modules validated under NIST’s Cryptographic Module Validation Program (CMVP).',
      'Under EU NIS2 rules, relevant entities must review and, where appropriate, update cryptography policies considering the state of the art, while DORA supervision is risk based.',
      'Under FedRAMP, the federal cloud security program, providers protecting federal data must use CMVP-validated cryptographic modules, while agencies follow the FIPS 140-3 module standard.',
      'Under the Cybersecurity Maturity Model Certification (CMMC) program, defense contractors protecting Controlled Unclassified Information must use FIPS-validated cryptography under NIST SP 800-171.',
    ],
  },
  {
    section: 'audit',
    id: 'singapores-mas-eu-under-dora-us-banking',
    question:
      "What are Singapore's MAS, the EU under DORA, and US banking agencies demanding for post-quantum cryptography right now?",
    answer: [
      'Financial regulators in Singapore, the European Union, and the United States currently rely on advisories, risk-based encryption rules, and consultations rather than final quantum-resistant deadlines.',
      "Singapore's Monetary Authority issued a 2024 advisory on quantum cybersecurity risks and consulted in November 2026 on proposed migration timelines.",
      "The European Union's Digital Operational Resilience Act technical standards call for a flexible, risk-based approach to cryptographic threats, including threats from quantum advancements.",
      'In the United States, the Federal Deposit Insurance Corporation asked in December 2026 whether its technology examination procedures effectively assess post-quantum risk management.',
    ],
  },
  {
    section: 'audit',
    id: 'fips-140-3-validation-work-ml-kem',
    question: 'How does FIPS 140-3 validation work for ML-KEM and ML-DSA when evaluating vendors?',
    answer: [
      "Independent accredited Cryptographic and Security Testing Laboratories test each cryptographic module against FIPS 140-3 security rules, and NIST's validation program reviews and validates every submission.",
      'Under FIPS 140-3, NIST added self-test rules for post-quantum algorithms, including ML-KEM key encapsulation under FIPS 203 and ML-DSA digital signatures under FIPS 204.',
      "When evaluating a vendor, buyers verify on NIST's Validated Modules list that the exact cryptographic module has received validation.",
      "Buyers also consult the module's Security Policy, the official document describing its approved capabilities, to confirm it provides the security features they require.",
    ],
  },
  {
    section: 'audit',
    id: 'regulators-still-accept-fips-140-2-certified',
    question:
      'Will regulators still accept FIPS 140-2 certified modules during the transition, or is FIPS 140-3 mandatory?',
    answer: [
      'Regulators still allow FIPS 140-2 modules in existing systems after they moved to the Historical list, while FIPS 140-3 is mandatory for new validations and post-quantum algorithms.',
      'NIST moved FIPS 140-2 certificates to its Historical list after September 21, 2026, leaving only FIPS 140-3 validations on the active list for new systems.',
      'Historical status does not revoke a FIPS 140-2 certificate, and NIST allows agencies to keep using those modules in existing systems until replacements arrive.',
      'Because NIST stopped accepting new FIPS 140-2 validation submissions in 2022, vendors validating post-quantum standards FIPS 203, FIPS 204, and FIPS 205 go through FIPS 140-3.',
    ],
  },
  {
    section: 'audit',
    id: 'non-military-companies-ignore-post-quantum-rules',
    question:
      'Can non-military companies ignore post-quantum rules until a quantum computer exists?',
    answer: [
      'No, because attackers can already harvest encrypted commercial data today to decrypt it later once quantum computers mature.',
      'CISA, NSA, and NIST urge organizations to begin preparing now, and the UK National Cyber Security Centre says migration will take a number of years.',
      'Regulated commercial sectors such as banking and telecoms face early migration expectations from agencies like the UK National Cyber Security Centre.',
      'In the United States, Executive Order 14412 also directs a proposed federal procurement rule requiring covered contractors to meet NIST post-quantum standards by December 31, 2030.',
    ],
  },
  {
    section: 'audit',
    id: 'quantum-ready-government-rfp-require-deploying-ml',
    question:
      "Does 'quantum-ready' in a government RFP require deploying ML-KEM now or proving crypto-agility?",
    answer: [
      'It depends on the agency, product category, and contract clause, because federal guidance covers both standard support and crypto-agility, meaning the ability to swap algorithms easily.',
      'CISA advises buying products supporting NIST standards like ML-KEM, a quantum-resistant key-exchange method, where widely available, even if older algorithms remain active for interoperability.',
      "The U.S. General Services Administration Buyer's Guide tells agencies to check both NIST standard compliance and crypto-agility so systems can adapt without committing to one algorithm.",
      'Under Executive Order 14412, a proposed federal procurement rule would require covered contractors to comply with NIST post-quantum standards by December 31, 2030.',
    ],
  },
  {
    section: 'audit',
    id: 'counts-as-post-quantum-compliance-app-only',
    question: 'What counts as post-quantum compliance for an app that only uses TLS and JWTs?',
    answer: [
      'Compliance requires upgrading both protocols: TLS, which encrypts network traffic, needs quantum-resistant key exchange and later authentication, while JSON Web Tokens need post-quantum signing algorithms.',
      "For TLS 1.3, IETF RFC 10024 specifies hybrid key agreements combining classical exchange with ML-KEM, NIST's key-exchange standard, while NIST IR 8547 notes authentication can transition separately.",
      "For JSON Web Tokens signed under JSON Object Signing and Encryption, or JOSE, IETF RFC 9964 specifies how to use ML-DSA, NIST's FIPS 204 signature standard.",
      'U.S. federal agencies must use validated modules, and Executive Order 14412 sets end of 2030 and 2031 deadlines for key establishment and signatures on their most sensitive systems.',
    ],
  },
  {
    section: 'audit',
    id: 'board-regulator-ready-post-quantum-transition-plan',
    question: 'What should a board and regulator ready post-quantum transition plan include?',
    answer: [
      'The G7 Cyber Expert Group and CISA advise anchoring a transition plan in executive oversight, an inventory of vulnerable encryption, and risk prioritization of critical systems.',
      "The UK National Cyber Security Centre says plans should include timelines for each system's migration steps and that organizations should budget for preparation as well as migration.",
      "Canada's roadmap for federal departments says plans must include a cost estimate covering resources, and it notes staffing impacts and the use of certified cryptographic modules.",
      'Both the UK agency and G7 group recommend measurable metrics to track progress, demonstrate accountability, and decide when to turn off old encryption.',
    ],
  },
  {
    section: 'audit',
    id: 'uk-ncsc-2028-2031-2035-post-quantum',
    question:
      'How do UK NCSC 2028, 2031, and 2035 post-quantum milestones apply to UK banks and telecoms?',
    answer: [
      'The UK National Cyber Security Centre sets 2028, 2031, and 2035 as indicative timelines rather than legally binding deadlines on their own.',
      'Because many UK banks and telecoms operate globally on common internet protocols, the agency expects them to focus earlier on migration and align with international peers.',
      'For telecoms, Ofcom enforces legal security duties under the Telecommunications Security Act, and its 2026 code notes that encryption recommendations may change for quantum threats.',
      'Across UK regulated sectors, regulators have hesitated to mandate specific post-quantum algorithms, and as of December 2026 the cyber agency is still helping them build policy.',
    ],
  },
  {
    section: 'audit',
    id: 'uk-ncsc-2028-2031-2035-phases-apply',
    question:
      'How do UK NCSC 2028, 2031, and 2035 phases apply to critical infrastructure and private firms?',
    answer: [
      'The UK National Cyber Security Centre sets 2028, 2031, and 2035 as indicative timelines aimed mainly at large firms, critical national infrastructure operators, and custom systems.',
      'By 2028, those organizations are expected to finish discovering where encryption is used and build an initial migration plan identifying priority services.',
      'By 2031, they should complete highest priority upgrades and refine the full roadmap, then finish migrating all remaining systems, services, and products by 2035.',
      'Small and medium private firms using standard software should receive updates seamlessly from vendors, while any custom software should follow the same schedule.',
    ],
  },
  {
    section: 'audit',
    id: 'evidence-organizations-collect-from-cloud-saas-vendors',
    question:
      'What evidence should organizations collect from cloud and SaaS vendors for post-quantum risk assessments?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for lists of the cryptography embedded in their products, because automated discovery tools may not be able to identify it.',
      'Those agencies also advise collecting written post-quantum roadmaps with testing and integration timelines, plus instructions for enabling quantum-resistant protection through settings or updates.',
      'NIST recommends requesting a signed vendor letter with the validation certificate number showing that an independently tested module handles all encryption in the product.',
      'CISA and partner agencies also urge documenting contract commitments for built-in support and timely upgrades, covering both core services and secondary functions like software updates.',
    ],
  },
  {
    section: 'audit',
    id: 'buyers-verify-vendor-quantum-ready-claims-against',
    question:
      'How can buyers verify vendor quantum-ready claims against real post-quantum standards?',
    answer: [
      'The UK National Cyber Security Centre advises checking that products implement finalized NIST standards and published internet standards rather than early drafts, which may not interoperate.',
      'NIST states that for FIPS 140 security claims, buyers should request the validation certificate number and confirm the exact product version matches its public list.',
      'The UK agency recommends ML-KEM-768 and ML-DSA-65 for most uses, while CISA notes that most listed product categories have not yet widely implemented post-quantum signatures.',
      'CISA, NSA, and NIST further recommend requesting a list of embedded encryption inside each product and checking whether upgrades cover secondary features such as software updates.',
    ],
  },
  {
    section: 'frameworks',
    id: 'happens-compliance-standardized-post-quantum-algorithm-broke',
    question:
      'What happens to compliance if a standardized post-quantum algorithm is broken later?',
    answer: [
      'When a standardized algorithm is found vulnerable, government standards and regulations can mandate a transition through schedules or, in severe breaks, an immediate switch.',
      'Under NIST rules, data owners must examine the security risk before continuing a deprecated algorithm, while a disallowed algorithm is no longer allowed.',
      'Hybrid schemes, which combine two or more algorithms, hedge against a flaw in one component because security holds if at least one component stays secure.',
      'Cryptographic agility, meaning the ability to replace and adapt algorithms without halting operations, helps organizations swap out a vulnerable algorithm smoothly.',
    ],
  },
  {
    section: 'frameworks',
    id: 'hybrid-encryption-maintain-compliance-existing-rules-while',
    question:
      'How does hybrid encryption maintain compliance with existing rules while adopting post-quantum cryptography?',
    answer: [
      'Hybrid encryption pairs a validated classical algorithm with a post-quantum algorithm so the classical part satisfies current validation rules while the post-quantum part adds quantum resistance.',
      'NIST SP 800-227 explains that transitional hybrid key establishment combines one new post-quantum algorithm with one tried-and-tested classical algorithm to share secret keys.',
      'NIST IR 8547 states that hybrid schemes aim to keep derived keys secure as long as at least one of the combined algorithms remains secure.',
      'NIST accommodates hybrid key establishment and dual signatures in FIPS 140 validation, the U.S. cryptographic module standard, when they are suitably combined with a NIST-approved scheme.',
    ],
  },
  {
    section: 'frameworks',
    id: 'federal-defense-post-quantum-rules-end-up',
    question:
      'Why do federal and defense post-quantum rules end up pushing banks and hospitals to migrate too?',
    answer: [
      'Federal rules reach banks and hospitals because they guide critical infrastructure planning, drive vendor product updates, and flow into contractor and sector oversight.',
      'NIST IR 8547 serves as a blueprint for critical infrastructure operators, while CISA notes that manufacturers are updating commercial products for post-quantum standards.',
      'Executive Order 14412 directs agencies to help critical infrastructure operators plan migration, and orders a proposed rule requiring covered contractors to meet NIST standards by December 31, 2030.',
      'Sector bodies also bring federal guidance into banking and healthcare, as seen in FDIC bank exam inquiries and federal advisors citing administration guidance for HIPAA.',
    ],
  },
  {
    section: 'audit',
    id: 'crypto-agility-mean-regulatory-audit-proven',
    question: 'What does crypto-agility mean in a regulatory audit, and how is it proven?',
    answer: [
      'In a regulatory audit, crypto-agility means a system can switch cryptographic algorithms and protocols quickly without major infrastructure redesigns.',
      'NIST describes achieving this through cryptographic application programming interfaces (APIs) that separate applications from algorithm code, alongside administrator-configured cipher policies.',
      'To prove it in an audit, ENISA lists documented cryptography policies, key management mechanisms, and test plans showing updated controls work.',
      'The EU post-quantum roadmap also recommends maintaining a standardized cryptographic inventory, such as a Cryptographic Bill of Materials (CBOM).',
    ],
  },
  {
    section: 'audit',
    id: 'organizations-meet-post-quantum-rules-legacy-mainframes',
    question:
      'How can organizations meet post-quantum rules for legacy mainframes, medical devices, and IoT sensors that cannot run larger keys?',
    answer: [
      'Agencies advise using compensating controls, such as external cryptographic gateways or symmetric-key alternatives, while prioritizing unupgradeable legacy hardware for replacement or decommissioning.',
      'NIST CSWP 39 recommends planning compensating controls when upgrades are unavailable, including a dedicated cryptographic gateway that performs modern cryptography outside legacy components.',
      'The EU Roadmap suggests considering symmetric methods, which use shared secret keys, and evaluating individual risk with temporary measures when recommended deadlines cannot be met.',
      'For U.S. federal civilian agencies, OMB M-26-15 requires identifying systems incapable of supporting post-quantum or hybrid cryptography and giving them priority for replacement or decommissioning.',
    ],
  },
  {
    section: 'audit',
    id: 'regulators-setting-2030-2035-post-quantum-deadlines',
    question:
      'Why are regulators setting 2030 and 2035 post-quantum deadlines if quantum computers may arrive in the 2040s?',
    answer: [
      'Regulators set 2030 and 2035 deadlines because quantum computer timelines are uncertain, migration takes many years, and stolen encrypted data can be decrypted later.',
      'The EU Post-Quantum Cryptography Roadmap cites a German assessment estimating a relevant quantum computer by 2040 or earlier, while noting exact arrival dates remain impossible to predict.',
      'EU guidance also notes that attackers can store encrypted data today to break later, threatening any information that must stay confidential beyond 2035.',
      'In addition, the UK National Cyber Security Centre expects large organizations to need several years for discovery, planning, and staged migration before finishing by 2035.',
    ],
  },
  {
    section: 'audit',
    id: 'small-businesses-nonprofits-get-exemptions-extra-years',
    question:
      'Do small businesses or nonprofits get exemptions or extra years to comply with post-quantum rules?',
    answer: [
      'Major post-quantum roadmaps do not grant blanket cost exemptions or extra years to small businesses or nonprofits, and instead scope obligations by regulation or supplier role.',
      'The UK National Cyber Security Centre notes that small businesses using standard software receive vendor updates, while custom software should follow the same timetable as larger organizations.',
      'In the European Union, the roadmap FAQ states that at a minimum entities covered by the NIS2 cybersecurity directive should start migration steps and involve their supply chain.',
      'Similarly, U.S. Executive Order 14412 directs a proposed procurement rule requiring covered federal contractors to meet NIST post-quantum standards by December 31, 2030.',
    ],
  },
  {
    section: 'frameworks',
    id: 'larger-rsa-keys-like-4096-bit-ecc',
    question: 'Do larger RSA keys like 4096-bit or ECC P-384 count as quantum-safe for compliance?',
    answer: [
      'No, larger RSA keys and Elliptic Curve Cryptography (ECC) such as P-384 are not quantum-resistant and need to be replaced for compliance.',
      "Both RSA and elliptic-curve algorithms remain vulnerable to Shor's algorithm on a cryptanalytically relevant quantum computer, meaning a machine capable of attacking real cryptography.",
      'NSA notes that a sufficiently capable quantum computer would still undermine Curve P-384 and RSA keys of at least 3072 bits.',
      'NIST will deprecate all quantum-vulnerable public-key algorithms after 2030 and disallow their use under NIST standards and guidelines after 2035.',
    ],
  },
  {
    section: 'frameworks',
    id: 'cnsa-2-0-apply-commercial-off-shelf',
    question: 'What is CNSA 2.0, and does it apply to commercial off-the-shelf software?',
    answer: [
      'Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) is the set of quantum-resistant algorithms approved by NSA for United States National Security Systems (NSS).',
      'It does not apply as an NSA mandate to commercial off-the-shelf software bought by organizations outside NSS.',
      'However, commercial products protecting NSS cannot use other algorithms without written NSA guidance and generally require government security and cryptographic validation.',
      'NSA encourages vendors to deploy CNSA 2.0 in products and standards, and notes that entities outside NSS may still follow it as guidance.',
    ],
  },
  {
    section: 'frameworks',
    id: 'practical-compliance-difference-cnsa-2-0-nist',
    question: 'What is the practical compliance difference between CNSA 2.0 and NIST IR 8547?',
    answer: [
      'NIST IR 8547 permits multiple post-quantum security levels and signature families for federal systems, whereas CNSA 2.0 restricts National Security Systems to the largest options.',
      'NIST recommends ML-KEM-768 as the default key-exchange size while allowing smaller or larger levels, and approves SLH-DSA, a stateless hash-based signature, alongside stateful multi-tree schemes.',
      'By contrast, NSA restricts general-purpose key exchange to ML-KEM-1024 and signatures to ML-DSA-87, excludes SLH-DSA entirely, and forbids multi-tree hash-based signatures.',
      'Outside National Security Systems, CNSA 2.0 is not mandated, though NSA notes organizations needing interoperability with those systems may still adopt its stricter suite.',
    ],
  },
  {
    section: 'frameworks',
    id: 'code-signing-firmware-signing-certificates-have-earlier',
    question:
      'Why do code-signing and firmware-signing certificates have earlier PQC deadlines than web TLS certificates?',
    answer: [
      'Code-signing and firmware-signing systems face earlier post-quantum deadlines because embedded verification code is hard to update after manufacture and hash-based signature standards arrived earlier.',
      "NSA explains that firmware verification algorithms are often locked in for a device's life, making firmware roots of trust, its base integrity anchors, critical to upgrade now.",
      'NIST IR 8547 adds that when signature verification code cannot be updated after manufacture, devices that may still run once quantum computers arrive need quantum-resistant code signatures.',
      'NSA also notes that NIST standardized hash-based signatures in SP 800-208 years earlier, making them available in low-level hardware before general-purpose post-quantum signatures were ready.',
    ],
  },
  {
    section: 'frameworks',
    id: 'pci-dss-hipaa-soc-2-have-official',
    question: 'Do PCI DSS, HIPAA, or SOC 2 have official post-quantum cryptography deadlines yet?',
    answer: [
      'No, none of PCI DSS, HIPAA, or SOC 2 currently imposes an official post-quantum cryptography migration deadline.',
      'PCI Security Standards Council stated in December 2026 that its acceptable cryptographic minimums remain unchanged, though PCI DSS requires monitoring cryptographic threat changes.',
      'For HIPAA, the January 2025 federal proposed rule would expect regulated entities to consider quantum threats in risk analysis, without setting a migration deadline.',
      'For SOC 2, the AICPA uses its 2017 Trust Services Criteria with 2022 points of focus, with proposed 2027 revisions still in public exposure draft.',
    ],
  },
]

// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'crqc',
    id: 'organizations-estimate-migration-time-legacy-vendor-patch',
    question:
      'How can organizations estimate migration time when legacy vendor patch timelines are unknown?',
    answer: [
      'Agencies advise estimating migration time iteratively by collecting vendor post-quantum roadmaps, mapping full upgrade steps, and planning alternatives for unpatchable legacy appliances.',
      'CISA, NSA, and NIST state that a roadmap should record when and how each commercial off-the-shelf vendor plans to deliver post-quantum updates or upgrades.',
      'The UK National Cyber Security Centre advises scheduling research, procurement, commissioning, testing, and hardware replacement cycles, then refining plans as suppliers evolve theirs.',
      'For legacy systems that cannot transition without full replacement, the Canadian Centre for Cyber Security notes organizations may isolate them or tunnel traffic inside post-quantum encryption.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'difference-cryptographic-inventory-quantum-risk-assessment',
    question:
      'What is the difference between a cryptographic inventory and a quantum risk assessment?',
    answer: [
      'A cryptographic inventory records where and how cryptography is used across systems, whereas a quantum risk assessment uses that inventory to prioritize migration.',
      'CISA, NSA, and NIST state that a cryptographic inventory provides visibility into how an organization uses cryptography across information technology and operational technology systems.',
      'CISA, NSA, and NIST add that feeding this inventory into a risk assessment lets risk officials prioritize systems by data sensitivity and protection length.',
      'The Canadian Centre for Cyber Security notes that risk assessment weighs information lifespan, compromise impact, and cryptographic agility, meaning how easily algorithms can be replaced.',
    ],
  },
  {
    section: 'crqc',
    id: 'x-y-z-moscas-theorem-mean-backend',
    question: "What do X, Y, and Z in Mosca's theorem mean for backend services?",
    answer: [
      "In Mosca's theorem, X is how many years backend data needs to stay secret, Y is total migration time, and Z is when a codebreaking quantum computer arrives.",
      'For backend services, X reflects the protection lifetime of stored or transmitted sensitive datasets, such as customer records and business data.',
      'IETF RFC 9958 notes that Y covers preparation, integration, testing, auditing, recertification, and vendor lead times, while NIST adds library upgrades, protocol updates, and code refactoring across applications.',
      'When X plus Y exceeds Z, data encrypted today could be recorded and decrypted later before its secrecy lifetime ends.',
    ],
  },
  {
    section: 'crqc',
    id: 'moscas-theorem-better-setting-priorities-financial-loss',
    question:
      "Is Mosca's theorem better for setting priorities than a financial loss or FAIR risk score?",
    answer: [
      "Neither method replaces the other because Mosca's theorem measures migration urgency in years, while Factor Analysis of Information Risk (FAIR) measures potential loss in money.",
      "NIST IR 8547 explains that Mosca's theorem highlights when to start migrating so data with long secrecy lifetimes is not harvested now and decrypted later.",
      'The FAIR Institute states that FAIR quantifies cyber and operational risk in financial terms so management can make effective comparisons and well-informed decisions.',
      'The two tools answer different questions, and U.S. federal guidance likewise weighs both long-term data sensitivity and whether systems are high value assets or high impact systems.',
    ],
  },
  {
    section: 'crqc',
    id: 'counts-as-quantum-risk-normal-company-not',
    question:
      'What counts as quantum risk for a normal company that does not build quantum computers?',
    answer: [
      'For a normal company, quantum risk is the chance that a future quantum computer breaks the public-key cryptography protecting its everyday IT systems.',
      'Public-key cryptography uses separate public and private keys, and CISA, NSA, and NIST note that it underpins widely deployed products, services, digital signatures, and software updates.',
      'NIST IR 8547 adds that this exposure reaches everyday network security protocols like Transport Layer Security (TLS), virtual private networks, digital certificates, cloud services, and enterprise software.',
      'By contrast, NIST reports that symmetric encryption and hash functions are significantly less vulnerable to quantum attacks and are not expected to require replacement.',
    ],
  },
  {
    section: 'crqc',
    id: 'managing-quantum-risk-different-from-standard-tls',
    question:
      'How is managing quantum risk different from a standard TLS 1.2 or SHA-1 deprecation?',
    answer: [
      'Unlike past hash or protocol upgrades, post-quantum migration is unprecedented in scale and starts before a codebreaking quantum computer exists because of harvest now, decrypt later attacks.',
      'IETF RFC 9958 explains that replacing traditional public-key math is not a simple swap because larger keys and different resource demands can require redesigning protocols and infrastructure.',
      'RFC 9958 notes that predicting when a codebreaking quantum computer arrives remains uncertain, while NIST highlights deep dependencies across hardware modules, digital certificate systems, and software libraries.',
      'Because upgraded and legacy systems need to interoperate across organizations, RFC 9958 describes this as one of the most complicated staged transitions in the technology industry.',
    ],
  },
  {
    section: 'register',
    id: 'organization-just-wait-major-vendors-roll-out',
    question:
      'Can an organization just wait for major vendors to roll out post-quantum defaults instead of tracking risks?',
    answer: [
      'Waiting for vendor updates may largely suffice for smaller organizations using mainly commodity software, but not for those with custom applications, legacy systems, or private certificate infrastructure.',
      'The UK National Cyber Security Centre states that custom software, legacy platforms, and privately hosted public key infrastructure (systems issuing internal digital certificates) still require separate migration planning.',
      'AWS states that its post-quantum upgrades follow a shared responsibility model where customers plan their own upgrades, and CISA notes cloud adoption can require configuration changes.',
      'CISA, NSA, and NIST advise engaging vendors on migration roadmaps and feeding a quantum-vulnerable inventory into a risk assessment process to prioritize upgrades.',
    ],
  },
  {
    section: 'register',
    id: 'post-quantum-questions-organizations-add-vendor-security',
    question:
      'What post-quantum questions should organizations add to vendor security questionnaires and RFPs?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography and roadmaps showing timelines for testing and integrating post-quantum cryptography.',
      'ETSI notes that vendor inventories such as Cryptography Bills of Materials, which list cryptographic components inside products, help organizations map assets and plan transitions.',
      "Canada's Cyber Centre recommends asking whether future updates require new hardware or software and checking for validated Federal Information Processing Standards accreditation.",
      'The U.S. General Services Administration also advises that offered products comply with NIST standards and suggests keeping existing encryption in place while transitioning to quantum-resilient algorithms.',
    ],
  },
  {
    section: 'register',
    id: 'organizations-prioritize-external-tls-key-exchange-long',
    question:
      'Should organizations prioritize external TLS key exchange or long-lived data-at-rest encryption first?',
    answer: [
      'External Transport Layer Security (TLS) key exchange generally comes first because NIST identifies TLS as an early priority against harvest now, decrypt later collection.',
      'By contrast, the UK National Cyber Security Centre states that symmetric encryption like AES with at least 128-bit keys, widely used for stored data, remains secure.',
      'NIST likewise does not expect to replace approved symmetric standards, though public-key key transport such as RSA remains vulnerable to quantum computers.',
      'CISA, NSA, and NIST add that datasets with outside access face higher risk, and U.S. guidance prioritizes high-impact systems and data remaining sensitive into 2030.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'existing-security-engineers-run-quantum-risk-assessment',
    question:
      'Can existing security engineers run a quantum risk assessment, or are specialist consultants required?',
    answer: [
      'Internal teams can lead a quantum risk assessment without outsourcing everything, as CISA, NSA, and NIST assign inventory and prioritization to internal project teams and risk managers.',
      'ETSI notes that quantum-safe migration planning requires input from many internal roles beyond cryptographers, including compliance, operations, risk management, procurement, IT, and operational technology.',
      'However, ETSI observes that many enterprises lack internal resources to evaluate cryptographic security models, algorithm parameters, modes of operation, and detailed configurations.',
      'For those deeper technical reviews, the UK National Cyber Security Centre notes that consultancies with deep cryptographic expertise can help organizations understand where they carry risk.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'first-three-steps-300-person-company-without',
    question:
      'What are the first three steps for a 300-person company without cryptography specialists to start a quantum risk assessment?',
    answer: [
      'CISA, NSA, and NIST advise starting by assigning a project team, mapping where quantum-vulnerable cryptography protects sensitive long-lived data, and engaging technology vendors on their migration roadmaps.',
      'The UK National Cyber Security Centre states that companies without cryptography specialists should not build their own implementations of post-quantum cryptography, meaning quantum-resistant algorithms.',
      'For small and medium enterprises relying on standard browsers, operating systems, and mobile devices, the UK agency notes that vendors should deliver most updates seamlessly.',
      'The UK agency advises focusing assessment effort on key services, data lifetimes, and any custom or specialized software that requires separate updates or replacements.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'quantum-risk-assessment-different-from-normal-vulnerability',
    question:
      'How is a quantum risk assessment different from a normal vulnerability scan or annual penetration test?',
    answer: [
      'Vulnerability scans and penetration tests check for immediately exploitable flaws, whereas a quantum risk assessment evaluates whether standard encryption today exposes long-lived data to future decryption.',
      'NIST SP 800-115 states that vulnerability scanning finds outdated software, missing patches, and misconfigurations, while penetration testing mimics real-world attacks to bypass security controls.',
      'By contrast, the Canadian Centre for Cyber Security notes that quantum computers cannot break cryptography today, so assessments evaluate data sensitivity and lifespan against future decryption.',
      'CISA, NSA, and NIST add that quantum risk planning also maps dependencies on quantum-vulnerable cryptography across systems, assets, and supply chain vendors.',
    ],
  },
  {
    section: 'register',
    id: 'organization-create-standalone-quantum-risk-register-integra',
    question:
      'Should an organization create a standalone quantum risk register or integrate quantum risks into its existing enterprise risk register?',
    answer: [
      'NIST guidance supports tracking technical risks in lower-level cybersecurity risk registers and then integrating them into the existing enterprise risk register, a central log for executive oversight.',
      'In NIST IR 8286, enterprise risk officers collect lower-level cybersecurity risk registers and analyze them together to create an enterprise risk register in terms familiar to leaders.',
      "For quantum planning specifically, CISA, NSA, and NIST advise feeding the inventory of quantum-vulnerable assets directly into the organization's existing risk assessment process to set migration priorities.",
      'NIST CSWP 39 likewise recommends adapting existing risk management frameworks and reporting cryptographic agility to executives inside the risk register linked to financial and business objectives.',
    ],
  },
  {
    section: 'register',
    id: 'belongs-quantum-risk-register-not-regular-asset',
    question:
      'What belongs in a quantum risk register that is not in a regular IT asset inventory?',
    answer: [
      'A quantum risk register extends a regular IT asset list by mapping where vulnerable public-key algorithms, which handle key exchange and digital signatures, appear across systems.',
      'NIST SP 1800-38B correlates cryptographic assets with hardware, software, and services already inventoried, and separates assets developed in house from those supplied by third-party vendors.',
      'CISA, NSA, and NIST advise recording which sensitive datasets use vulnerable cryptography, how long those datasets need protection, and what data attackers could harvest to decrypt later.',
      "Under Mosca's Theorem cited by NIST SP 1800-38B, teams also track each asset's secrecy lifetime and migration time alongside vendor update schedules and expected migration costs.",
    ],
  },
  {
    section: 'register',
    id: 'organization-start-quantum-risk-register-simple-spreadsheet',
    question:
      'Can an organization start a quantum risk register in a simple spreadsheet, and what columns are needed?',
    answer: [
      'Yes, NIST IR 8286r1 lists comma-separated spreadsheets as a risk register format alongside dashboards and governance tools, noting that columns can vary by organization.',
      'Citing U.S. budget guidance, NIST IR 8286r1 includes core columns for risk description, impact, probability, mitigation strategies, risk owners, priority ranking, and current status.',
      'For quantum risk, CISA, NSA, and NIST advise adding where vulnerable cryptography protects sensitive datasets, required protection lengths, and which data attackers could decrypt later.',
      'CISA, NSA, and NIST also recommend recording when and how commercial software vendors plan to deliver post-quantum updates and the expected migration cost.',
    ],
  },
  {
    section: 'register',
    id: 'ownership-columns-lifecycle-fields-keep-quantum-risk',
    question:
      'What ownership columns and lifecycle fields keep a quantum risk register spreadsheet usable after an initial audit?',
    answer: [
      'NIST and CISA guidance show that a lasting risk register spreadsheet pairs clear ownership roles with status, review date, and asset linkage fields.',
      'NIST IR 8286r1 describes recording an accountable risk owner alongside a risk manager who monitors the response, a risk approver, and affected stakeholders.',
      'NIST IR 8286B-upd1 adds that the owner field can list a backup contact, while internal audit or legal reviewers can appear in extra fields.',
      'For ongoing tracking, NIST IR 8286r1, NIST IR 8286B-upd1, and CISA advise recording status dates, last update and next review dates, and links to existing asset inventories.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'organization-keep-quantum-risk-register-from-going',
    question:
      'How can an organization keep a quantum risk register from going stale after consultants leave?',
    answer: [
      'Organizations keep a quantum risk register current by assigning internal maintenance ownership, setting a regular update cadence, and tying updates to ongoing IT workflows.',
      'NIST IR 8286r1 advises leaders to assign the role maintaining the register and set its update frequency, while NIST IR 8286Ar1 stresses iterative updates after each cycle.',
      'The Canadian Centre for Cyber Security recommends adding policies to IT change management to maintain the cryptographic inventory and updating procurement policies for future purchases.',
      'NIST SP 1800-38B also advises automating cryptographic discovery across networks, operational systems, and code development pipelines, normalizing outputs to feed existing security reporting tools.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'you-roll-up-individual-certificate-cipher-findings',
    question:
      'How do you roll up individual certificate and cipher findings into a single business-unit risk rating for leadership?',
    answer: [
      'NIST guidance rolls up technical findings by aggregating system risk registers into department and enterprise risk profiles using shared categories and normalized scales.',
      'Under NIST SP 800-30, the worst-case impact generally sets an upper bound on overall risk for a single system supporting a well-defined business process.',
      'NIST SP 800-30 cautions that concurrent or repeated risks can still push combined business impact above that upper bound, so relationships among risks matter.',
      'NIST IR 8286 explains that normalizing exposure scales across business units gives leaders a consistent, prioritized risk profile for enterprise decisions.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'better-score-quantum-risk-by-cryptographic-asset',
    question:
      'Is it better to score quantum risk by cryptographic asset or by business service and data flow?',
    answer: [
      'Government migration guidance favors starting with business services and data flows for prioritization, then mapping lower-level cryptographic assets to those systems.',
      'The UK National Cyber Security Centre advises understanding each system first rather than inventorying every individual item, using a top-down review to focus on core services.',
      'The NCSC adds that bottom-up exploration of network cryptography is still needed to identify specific components that require updating.',
      'CISA, NSA, and NIST advise recording which systems and protocols move or access critical datasets alongside estimated protection lifetimes so risk officials can prioritize migration.',
    ],
  },
  {
    section: 'risk-management-process',
    id: 'third-party-libraries-saas-dependencies-tracked-quantum',
    question:
      'How should third-party libraries and SaaS dependencies be tracked in a quantum risk register?',
    answer: [
      "Agencies advise recording whether each system is managed internally or by an external provider, alongside each vendor's post-quantum upgrade timeline and expected cost.",
      'CISA, NSA, and NIST recommend engaging commercial and cloud vendors on their roadmaps and updating contracts so new products include post-quantum cryptography and older ones receive upgrades.',
      'When a legacy system cannot be transitioned or replaced, the Canadian Centre for Cyber Security suggests a risk-managed approach like tunneling traffic through post-quantum virtual private networks.',
      'The UK National Cyber Security Centre lists tolerating the risk, meaning continuing to operate without a quantum mitigation, as an explicit strategy option.',
    ],
  },
  {
    section: 'threat-environment-assessment',
    id: 'harvest-now-decrypt-later-realistic-threat-organizations',
    question:
      "Is 'harvest now, decrypt later' a realistic threat for organizations that do not handle defense data?",
    answer: [
      'Harvest now, decrypt later (recording encrypted traffic today to decrypt with a future quantum computer) is realistic for non-defense organizations holding high-value, long-lived confidential data.',
      'NIST IR 8547 highlights medical records alongside government secrets as long-term sensitive data, while the Canadian Centre for Cyber Security cites personal privacy information and intellectual property.',
      'The UK National Cyber Security Centre notes that storing vast encrypted data for decades is expensive, so such attacks are mainly worthwhile for very high-value information.',
      'To judge whether mitigation is warranted, the Canadian Centre for Cyber Security advises evaluating both the sensitivity and required protection lifespan of organizational data during risk assessment.',
    ],
  },
  {
    section: 'weight-by-quantum-vulnerability',
    id: 'services-running-openssl-1-1-1-3',
    question:
      'How should services running OpenSSL 1.1.1 or 3.0 be re-scored now that OpenSSL 3.5 supports ML-KEM and ML-DSA?',
    answer: [
      'Services running OpenSSL 1.1.1 or 3.0 warrant a higher risk rating because both builds are unsupported today and lack native post-quantum algorithms.',
      'OpenSSL states that versions 3.0 and 1.1.1 are no longer supported, while the UK National Cyber Security Centre warns that unpatched obsolete software makes exploitable vulnerabilities more likely.',
      'OpenSSL states that version 3.5 adds native ML-KEM key encapsulation and ML-DSA signatures, while keeping interface compatibility across version 3 releases to ease upgrades from 3.0.',
      'CISA, NSA, and NIST note that cryptography in older systems will likely require the most effort to make quantum-resistant, so plan extra time for OpenSSL 1.1.1 services.',
    ],
  },
  {
    section: 'weight-by-quantum-vulnerability',
    id: 'teams-decide-vulnerable-systems-fix-first-wait',
    question:
      'How should teams decide which vulnerable systems to fix first and which can wait until 2030?',
    answer: [
      'NIST points to U.S. federal guidance that prioritizes high value assets, high impact systems, and data expected to remain sensitive in 2030.',
      'Data exposed to harvest-now decrypt-later attacks, where adversaries record encrypted traffic today to decrypt it with future quantum computers, warrants immediate action.',
      'The UK National Cyber Security Centre recommends completing highest-priority migrations for critical assets by 2031 while working toward full migration by 2035.',
      'NIST plans to deprecate vulnerable public-key algorithms after 2030 and disallow them after 2035, leaving that five-year window for lower-risk systems and legacy constraints.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'weight-by-quantum-vulnerability',
    id: 'inventory-score-symmetric-encryption-aes-256-sha',
    question:
      'Why inventory and score symmetric encryption if AES-256 and SHA-256 resist quantum attacks?',
    answer: [
      'Although AES-256, a shared-key cipher, and SHA-256, a cryptographic hash, resist quantum attacks, inventorying them still uncovers weak legacy algorithms and hidden public-key dependencies.',
      'NIST states that its few symmetric standards at the 112-bit security level will be disallowed in 2030, and the SHA-1 hash function after 2030.',
      'NIST also warns that secret symmetric keys protected by vulnerable public-key algorithms remain exposed to future quantum decryption, along with the data they protect.',
      'The UK National Cyber Security Centre adds that confirming a system uses no public-key cryptography verifies it is not quantum-vulnerable and needs no migration.',
    ],
  },
  {
    section: 'weight-by-quantum-vulnerability',
    id: 'switching-everything-aes-256-eliminate-quantum-risk',
    question: 'Does switching everything to AES-256 eliminate quantum risk?',
    answer: [
      'No, switching to AES-256 does not eliminate quantum risk because symmetric encryption uses one shared secret key and cannot replace public-key cryptography across open networks.',
      'NIST explains that public-key algorithms are used for establishing shared keys between parties and for digital signatures that verify identity and data integrity.',
      'The UK National Cyber Security Centre notes that pre-placed symmetric keys create key management and usability challenges and are unsuitable for general internet communications.',
      'The UK agency states that organizations are fully protected against the quantum threat only when they remove all sole dependence on traditional public-key cryptography.',
    ],
  },
  {
    section: 'heatmap',
    id: 'you-explain-board-fund-quantum-risk-assessment',
    question:
      'How do you explain to a board why to fund a quantum risk assessment now when quantum threats seem a decade away?',
    answer: [
      'National cybersecurity agencies frame an early quantum risk assessment as a scoping step that lowers total migration costs by fitting upgrades into normal technology lifecycles.',
      'The Canadian Centre for Cyber Security warns that completing initial assessment phases quickly is critical because delays lead to rushed procurement and higher costs.',
      'The UK National Cyber Security Centre adds that early preparation enables a staged migration to post-quantum cryptography (encryption built to resist quantum computers) that limits business disruption.',
      'The European Union implementation roadmap also calls many of these steps no-regret moves that improve general cybersecurity and support compliance with cybersecurity regulations.',
    ],
  },
  {
    section: 'heatmap',
    id: 'legal-business-fallout-could-follow-encryption-broken',
    question: 'What legal and business fallout could follow if encryption is broken years later?',
    answer: [
      'If captured encrypted data is decrypted years later, organizations can face retroactive breach notification duties, regulatory sanctions, management liability, and lost trust.',
      'Under the EU General Data Protection Regulation (GDPR), European data protection authorities state that breach notification may become required later if an encryption algorithm proves vulnerable.',
      'The European Data Protection Board adds that failing to report a notifiable breach to regulators or affected individuals can trigger administrative sanctions under GDPR.',
      'European and G7 authorities warn that later decryption can expose customer privacy and damage reputation, while EU rules can hold management liable for failing to manage cyber risks.',
    ],
  },
  {
    section: 'heatmap',
    id: 'goes-wrong-organizations-treat-quantum-risk-as',
    question: 'What goes wrong when organizations treat quantum risk as routine IT patching?',
    answer: [
      'Treating post-quantum migration, meaning the move to quantum-resistant encryption, as routine software patching risks security failures and unexpected business outages.',
      'NIST notes that cryptographic transitions can take 10 to 20 years because vendors need to build new algorithms into products before organizations can buy and integrate them.',
      'Waiting for routine patches also leaves sensitive data with long secrecy lifetimes, such as medical records, exposed to attackers who collect encrypted traffic for later decryption.',
      'Because migration spans years and supply chains, the EU roadmap asks Member States to encourage critical infrastructure operators to put quantum threats in top-level risk management.',
    ],
  },
  {
    section: 'heatmap',
    id: 'eu-dora-nis2-explicitly-require-quantum-risk',
    question: 'Do EU DORA or NIS2 explicitly require a quantum risk assessment today?',
    answer: [
      'DORA, the EU financial resilience law, and the NIS2 cybersecurity directive do not require a named standalone quantum assessment, instead covering quantum risk through cryptographic risk management.',
      'The EU post-quantum roadmap explains that NIS2 and DORA require covered organizations to adopt cybersecurity risk-management measures, including state-of-the-art cryptography, with potential management liability for noncompliance.',
      'Accordingly, the EU roadmap advises Member States to encourage NIS2 organizations to add quantum threats to top-level risk management rather than citing an existing standalone quantum mandate.',
      'ENISA NIS2 guidance notes that entities must periodically review cryptography policies against the state of the art, while EU PQC guidance links DORA to post-quantum protection.',
    ],
  },
  {
    section: 'heatmap',
    id: 'nist-ir-8547-priorities-compare-bsi-anssi',
    question:
      'How do NIST IR 8547 priorities compare with BSI and ANSSI on hybrid cryptography and migration order?',
    answer: [
      "NIST IR 8547 leaves hybrid cryptography, which pairs classical and quantum-safe algorithms, optional, whereas Germany's BSI and France's ANSSI strongly recommend hybrid deployment for most uses.",
      'NIST accommodates hybrid key establishment and dual signatures in FIPS 140 module validation, while BSI Technical Guideline TR-02102-1 currently recommends quantum-safe methods only in hybrid form.',
      'On migration order, both sides put long-term confidential data first, and BSI, ANSSI, and partners want it protected against store-now decrypt-later attacks by the end of 2030.',
      'NIST flags vulnerable public-key algorithms as deprecated after 2030 and disallows them after 2035, while BSI limits standalone classical key agreement to 2031 and signatures to 2035.',
    ],
  },
  {
    section: 'heatmap',
    id: 'risk-register-anchor-deadlines-nist-ir-8547s',
    question:
      "Should a risk register anchor deadlines to NIST IR 8547's 2030 deprecation or 2035 disallowance date?",
    answer: [
      'NIST IR 8547 uses both dates in a risk-based schedule, targeting 2030 or earlier for high-risk systems and treating 2035 as the final cutoff under NIST standards.',
      "Systems protecting long-term confidential data warrant the earliest transitions, as Mosca's theorem requires starting before data shelf life plus migration time exceeds quantum arrival.",
      'NIST explains that the 2030 to 2035 deprecation window accommodates lower-risk and legacy systems, though using a deprecated algorithm requires the data owner to examine the risk.',
      'Under OMB Memorandum M-26-15, federal high-value and high-impact systems face earlier deadlines of December 31, 2030 for key establishment and December 31, 2031 for digital signatures.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'register',
    id: 'caraf-framework-quantify-quantum-risk-compared-simple',
    question:
      'How does the CARAF framework quantify quantum risk compared with a simple red-amber-green heatmap?',
    answer: [
      'The Crypto Agility Risk Assessment Framework, or CARAF, quantifies quantum risk by combining a timeline probability with estimated cost, rather than placing assets into qualitative color bands.',
      "NIST SP 1800-38B notes that CARAF extends Mosca's theorem across five phases, linking timeline risk to cryptographic agility, the ability to adapt algorithms without major infrastructure changes.",
      'In contrast, NIST SP 800-30 explains that qualitative assessments like red-amber-green heatmaps rely on nonnumerical levels with a small value range, making relative prioritization across risks difficult.',
      "CARAF's final phases use those timeline and cost outputs to guide informed decisions on whether to accept, mitigate, or reject risk and plan an organizational migration roadmap.",
    ],
  },
  {
    section: 'register',
    id: 'cryptographic-bill-materials-cbom-feed-into-quantum',
    question:
      'What is a Cryptographic Bill of Materials (CBOM), and how does it feed into a quantum risk model?',
    answer: [
      "A Cryptography Bill of Materials, or CBOM, is a structured, machine-readable inventory that models an organization's cryptographic assets and their dependencies across software and systems.",
      'NIST SP 1800-38B notes that a CBOM extends a Software Bill of Materials, a component list, by describing algorithms, keys, protocols, certificates, and their dependencies.',
      "It feeds a quantum risk model by recording each asset's classical and quantum security levels, lifecycle dates, and dependencies so teams can spot vulnerable components.",
      'Analyzing CBOM data on algorithms, key management, and usage patterns lets organizations pinpoint weak cryptography, check policy compliance automatically, and prioritize remediation.',
    ],
  },
  {
    section: 'crqc',
    id: 'picking-single-company-wide-q-day-year',
    question:
      'Why does picking a single company-wide Q-Day year distort quantum risk prioritization?',
    answer: [
      'Using one company-wide arrival year ignores major differences in data protection lifetimes, system migration lead times, and regulatory deadlines across an organization.',
      'CISA, NSA, and NIST advise recording how long sensitive datasets need protection, because attackers could already be targeting data with a long secrecy lifetime.',
      'NIST notes that full cryptographic integration can take 10 to 20 years, and the UK NCSC states that each system needs its own migration timeline.',
      'AWS notes that post-quantum regulatory deadlines also vary by industry, jurisdiction, and data type, with hard mandates starting as early as 2027.',
    ],
  },
  {
    section: 'register',
    id: 'kinds-company-data-at-risk-now-from',
    question: 'Which kinds of company data are at risk now from future quantum decryption?',
    answer: [
      'Company data at risk today includes long-lived secrets protected by vulnerable public-key encryption, which uses paired keys, such as trade secrets, intellectual property, confidential contracts, and medical records.',
      'AIVD, CWI, and TNO state that the highest immediate risk covers records, including special personal information, whose disclosure would still cause major harm in ten to twenty years.',
      'By contrast, AIVD, CWI, and TNO assign lower immediate impact to sensitive data that will no longer be relevant when a quantum computer can decrypt it.',
      'The UK National Cyber Security Centre notes that systems without public-key cryptography, or data protected by strong symmetric encryption using one shared key, are not similarly exposed.',
    ],
  },
  {
    section: 'register',
    id: 'harvest-now-decrypt-later-change-quantum-risk',
    question: 'How does harvest now, decrypt later change quantum risk ratings?',
    answer: [
      'Harvest now, decrypt later turns a future quantum threat into a present risk whenever data secrecy plus migration time exceeds the expected arrival of a quantum computer.',
      "NIST explains this with Mosca's theorem, stating organizations must start migrating before data protection years plus transition years exceed the time until a cryptanalytically relevant quantum computer exists.",
      'In the PQC Migration Handbook by AIVD, CWI, and TNO, interceptable data still sensitive at decryption gets the highest impact score, whereas short-lived data receives a lower score.',
      'The Canadian Centre for Cyber Security similarly recommends assigning high migration priority to any system exposed to harvest now, decrypt later.',
    ],
  },
  {
    section: 'register',
    id: 'where-harvest-now-decrypt-later-exposure-appear',
    question:
      'Where does harvest now, decrypt later exposure appear in an enterprise network, and how can traffic at risk be identified?',
    answer: [
      'In a normal enterprise, harvest now, decrypt later exposure appears where virtual private networks, external links, or Transport Layer Security web connections carry confidential data over public networks.',
      'NIST notes that when these protocols rely on quantum-vulnerable key establishment to set session keys, recorded traffic can later be decrypted.',
      'To spot traffic at risk, the Canadian Centre for Cyber Security suggests using network monitoring, central security logs, and discovery tools that scan networks, hosts, and log files.',
      'CISA, NSA, and NIST advise correlating that cryptographic inventory with existing asset and access inventories to identify which protocols move sensitive, long-lived datasets across outside connections.',
    ],
  },
  {
    section: 'register',
    id: 'air-gapped-strictly-internal-corporate-networks-belong',
    question:
      'Do air-gapped or strictly internal corporate networks belong in a quantum risk register?',
    answer: [
      'Yes, air-gapped and strictly internal corporate networks belong in a quantum risk register, even though isolation lowers their exposure to traffic harvesting.',
      'The UK National Cyber Security Centre and Canadian Centre for Cyber Security advise including internal systems and private public key infrastructure, which issues internal identity certificates, in discovery.',
      'AIVD, CWI, and TNO assign disconnected networks lower immediate impact, while ETSI notes risk assessments still check corporate network and post-compromise attack paths.',
      'The UK National Cyber Security Centre also notes that internal operational technology and physical infrastructure often have infrequent replacement cycles that require early migration planning.',
    ],
  },
  {
    section: 'register',
    id: 'enabling-hybrid-x25519mlkem768-ingress-load-balancer-barely',
    question:
      'Why does enabling hybrid X25519MLKEM768 on an ingress load balancer barely lower a quantum risk score?',
    answer: [
      'Enabling hybrid key exchange (combining classical and quantum-resistant math) at a load balancer covers only external handshakes, and Cloudflare notes protection applies only when clients also support it.',
      'Microsoft documents that edge TLS (Transport Layer Security) offload decrypts traffic and re-encrypts it for the origin, leaving separate internal and backend hops exposed unless upgraded too.',
      "Cloudflare notes post-quantum authentication with digital signatures is a separate migration, while Canada's Cyber Centre warns quantum attackers could impersonate trusted systems.",
      "Canada's Cyber Centre adds that encryption also protects stored data and warns that attackers can already store intercepted encrypted data to decrypt once quantum computers arrive.",
    ],
  },
  {
    section: 'register',
    id: 'fair-quantitative-quantum-risk-modeling-compare-nist',
    question:
      'How does FAIR quantitative quantum risk modeling compare to NIST SP 800-30 qualitative scoring?',
    answer: [
      'Factor Analysis of Information Risk (FAIR) models risk using probability ranges and financial loss estimates, whereas NIST SP 800-30 qualitative scoring uses descriptive levels like low or high.',
      'NIST IR 8286Ar1 cites OpenFAIR to note that quantifying probable loss frequency with calibrated ranges can improve risk understanding and annualized loss exposure estimates even under uncertainty.',
      'However, NIST SP 800-30 warns that quantitative rigor drops sharply when subjective judgments or significant uncertainty surround the estimated values.',
      'NIST SP 800-30 adds that qualitative levels aid executive communication, though their narrow scales make comparing and prioritizing reported risks harder.',
    ],
  },
  {
    section: 'threat-environment-assessment',
    id: 'quantum-risk-only-threaten-encrypted-databases-signed',
    question:
      'Does quantum risk only threaten encrypted databases, or are signed firmware and smart cards in the field also at risk?',
    answer: [
      'Quantum computers pose a much more urgent threat to signed firmware and smart cards than to symmetrically encrypted databases.',
      'NIST and the EU NIS Cooperation Group note that symmetric encryption like AES, using one shared key, is not expected to need urgent replacement.',
      'By contrast, NIST warns that devices unable to update signature verification after manufacture need quantum-resistant code signatures if they remain deployed long term.',
      'For smart cards in the field, RFC 9958 notes that both cards and readers require replacement, and NIST adds that these hardware upgrades follow multi-year replacement cycles.',
    ],
  },
  {
    section: 'register',
    id: 'external-tls-handled-by-cdn-quantum-risk',
    question:
      'If external TLS is handled by a CDN, why does quantum risk still matter for internal PKI and code-signing certificates?',
    answer: [
      'Protecting external web connections leaves internal certificate hierarchies and code-signing trust chains exposed, so the UK NCSC advises covering both internal and external systems.',
      'A private public key infrastructure, or PKI, issues internal identity certificates, and migrating it requires a new quantum-resistant root of trust and new certificates.',
      "ETSI warns that recovering a root certification authority's private key invalidates intermediate certificates, and RFC 9958 notes long-lived root keys are hard to update.",
      'NIST adds that code signing prevents tampered software from spreading, so devices unable to update verification code need quantum-resistant signatures before capable quantum computers arrive.',
    ],
  },
]

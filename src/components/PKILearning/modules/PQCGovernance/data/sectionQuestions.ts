// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'model',
    id: 'banks-governments-treat-quantum-readiness-as-board',
    question:
      'Why do banks and governments treat quantum readiness as a board-level risk rather than leaving it to security teams?',
    answer: [
      'Banks and governments treat quantum readiness as a leadership issue because quantum attacks could create systemic financial risks, while migration spans multiple leadership cycles and needs significant budgets.',
      'The G7 Cyber Expert Group warns that attackers may be intercepting confidential data today to decrypt later, once quantum computers become more capable and widely available.',
      'The Office of Management and Budget directs that federal migration is not solely the responsibility of technology or security officers and requires accountability across leadership teams.',
      'In Europe, the Digital Operational Resilience Act (DORA) and NIS 2 cybersecurity rules also allow management bodies to be held liable for failing cryptographic risk-management duties.',
    ],
  },
  {
    section: 'policy',
    id: 'crypto-agility-policy-differ-from-regular-encryption',
    question:
      'What is a crypto-agility policy, and how does it differ from a regular encryption standard?',
    answer: [
      'A crypto-agility policy requires systems to replace cryptographic algorithms without disrupting operations, whereas a regular encryption standard specifies which algorithms and key lengths are approved.',
      'NIST defines cryptographic agility as the capabilities needed to replace and adapt cryptographic algorithms across software, hardware, and protocols while preserving security and ongoing operations.',
      'NIST explains that building crypto agility into policies during system design and acquisitions, such as separating applications from algorithms through a programming interface, prepares for changes.',
      'By contrast, NIST Special Publication 800-131A addresses approved algorithms and key lengths and sets transition schedules to end the use of weaker cryptography.',
    ],
  },
  {
    section: 'policy',
    id: 'cryptographic-bill-materials-policy-auditors-keep-asking',
    question:
      'What is a Cryptographic Bill of Materials policy and why do auditors keep asking for one?',
    answer: [
      'A Cryptography Bill of Materials (CBOM) policy sets rules for maintaining a machine-readable inventory of algorithms, keys, certificates, and software dependencies.',
      'The European Union NIS Cooperation Group recommends a standardized CBOM format, while United States federal policy requires a designated lead and an annual prioritized system inventory.',
      'A CBOM helps auditors because, as OWASP CycloneDX explains, detailed cryptographic records enable streamlined auditing processes and provide a comprehensive audit trail of key management activities.',
      'OWASP CycloneDX adds that a machine-readable CBOM also helps organizations check compliance with cryptographic policies and security advisories.',
    ],
  },
  {
    section: 'kpi',
    id: 'goes-wrong-pqc-progress-tracked-only-by',
    question:
      'What goes wrong when PQC progress is tracked only by counting discovered certificates instead of data sensitivity?',
    answer: [
      'Tracking only discovered certificates misses cryptography outside web certificates and fails to focus migration effort on systems protecting long-lived sensitive data.',
      'CISA, NSA, and NIST state that discovery should also cover applications, libraries, firmware and software updates, and embedded cryptography inside vendor products.',
      'The UK National Cyber Security Centre explains that storing intercepted data for future quantum decryption is costly and mainly threatens very high-value information needing long-term protection.',
      'NIST and CISA therefore advise recording data sensitivity and protection lifetimes so organizations prioritize high-impact systems and critical datasets first.',
    ],
  },
  {
    section: 'policy',
    id: 'crypto-agility-governance-defined-practice',
    question: 'How is crypto-agility governance defined in practice?',
    answer: [
      'In practice, NIST guidance builds crypto agility into cryptographic policies during system design, development, and acquisitions so organizations can respond to emerging threats early.',
      'NIST explains that an application programming interface (API), a standard software interface, can enforce cryptographic policy for applications, and automated tools can deploy configuration profiles that represent it.',
      'NIST notes that vendors can provide automated component visibility, while the Canadian Centre for Cyber Security advises adding cryptographic inventory policies to IT change management.',
      'NIST also recommends tracking crypto-agility key performance indicators (KPIs), which measure the time, cost, and ease of migrating systems across technology refresh cycles.',
    ],
  },
  {
    section: 'policy',
    id: 'long-typically-take-large-enterprise-move-from',
    question:
      'How long does it typically take a large enterprise to move from forming a committee to completing cryptographic discovery?',
    answer: [
      'The UK National Cyber Security Centre expects large organizations to spend two to three years on discovery, assessment, strategy, and initial migration planning.',
      'US OMB Memorandum M-23-02 directed federal agencies to name a migration lead within 30 days and deliver an initial prioritized cryptographic inventory within six months.',
      'Legacy systems, including long-lived physical infrastructure, older IT platforms, outdated protocols, and industrial control systems (ICS), complicate discovery and migration planning.',
    ],
  },
  {
    section: 'policy',
    id: 'cryptographic-review-board-handle-exception-requests-without',
    question:
      'How should a cryptographic review board handle exception requests without becoming a rubber stamp?',
    answer: [
      'NIST SP 800-53B directs organizations to document why a baseline control cannot be implemented and how compensating controls, alternative safeguards, provide comparable protection.',
      'NIST SP 800-53B notes that technology-based compensating controls can be temporary until a system is updated, while NIST SP 800-37 uses termination dates to set when authorizations expire.',
      'Under NIST SP 800-37, an authorizing official reviews a plan of action and milestones, a formal remediation schedule, to confirm agreement on planned fixes for deficiencies.',
      'NIST SP 800-218 also recommends formal processes for handling requirement exception requests that include periodic reviews of all approved exceptions.',
    ],
  },
  {
    section: 'kpi',
    id: 'certificate-inventory-percentages-hide-real-migration-blocke',
    question:
      'Why do certificate inventory percentages hide real migration blockers from executives?',
    answer: [
      'Counting Transport Layer Security (TLS) certificates, which secure web connections, hides migration blockers because it omits the business processes and data sensitivity behind those systems.',
      'The UK National Cyber Security Centre advises understanding the nature of each system rather than only building a detailed inventory of individual items.',
      'FS-ISAC warns that scanning tools miss offline keys and inaccessible files, while CISA, NSA, and NIST note that discovery tools can miss embedded vendor cryptography.',
      'The UK National Cyber Security Centre also warns that legacy systems and outdated protocols may not support post-quantum upgrades at all, so discovery counts do not show readiness.',
    ],
  },
  {
    section: 'model',
    id: 'small-organization-without-security-team-govern-post',
    question:
      'How should a small organization without a security team govern its post-quantum transition?',
    answer: [
      'The UK National Cyber Security Centre advises grounding post-quantum migration in existing cybersecurity governance, including good asset management, clear system visibility, and active supply chain oversight.',
      'For small and medium-sized enterprises using mostly standard browsers, operating systems, and mobile devices, the UK National Cyber Security Centre expects vendor updates to handle most changes seamlessly.',
      'When managed service providers deliver most IT capability, the UK National Cyber Security Centre says organizations should ensure those providers assess all services they supply.',
      'CISA, NSA, and NIST also advise asking cloud service providers about their quantum-readiness roadmaps, while the UK agency says custom software needs its own post-quantum updates or replacements.',
    ],
  },
  {
    section: 'policy',
    id: 'you-score-rank-systems-by-data-shelf',
    question:
      'How do you score and rank systems by data shelf life and exposure for a migration roadmap?',
    answer: [
      'The AIVD, CWI, and TNO handbook scores systems on cryptographic weakness, expected impact, and migration effort, producing a zero to four risk score.',
      'That framework assigns the highest impact score when an attacker can already intercept messages that remain sensitive once a relevant quantum computer arrives.',
      'The European Union NIS Cooperation Group maps scores to risk levels, ending standalone vulnerable public-key use by 2030 for high risk and 2035 for medium risk.',
      'CISA, NSA, and NIST add that inventories help identify outside access to datasets because exposed data faces higher risk during migration prioritization.',
    ],
  },
  {
    section: 'policy',
    id: 'governance-teams-track-post-quantum-readiness-across',
    question:
      'How do governance teams track post-quantum readiness across cloud KMS and HSM vendors?',
    answer: [
      'CISA, NSA, and NIST advise tracking vendor roadmaps that chart timelines for testing post-quantum algorithms and integrating them into products.',
      'The U.S. General Services Administration states that NIST evaluates vendor modules under its Cryptographic Module Validation Program, and uncertified vendors should demonstrate how they meet those requirements.',
      'AWS states that AWS Key Management Service supports ML-DSA quantum-resistant signatures and builds on AWS-LC, its FIPS 140-3 validated cryptographic library.',
      'In December 2026 Microsoft brought forward, from 2029 to the end of 2027, its target for moving critical products and services to hybrid cryptography (classical and post-quantum together), and Thales states Luna 8 targets FIPS 140-3 Level 3 with compatible APIs.',
    ],
  },
  {
    section: 'policy',
    id: 'exception-policies-work-legacy-medical-industrial-device',
    question:
      'How do exception policies work when a legacy medical or industrial device cannot be upgraded to post-quantum cryptography?',
    answer: [
      'NIST SP 800-82 Rev. 3 states that temporary deviations from security policy in operational technology must receive approval from management and the cross-functional team.',
      'When a legacy device cannot support baseline controls, NIST advises applying compensating controls and documenting how they provide an equivalent level of protection.',
      'The UK National Cyber Security Centre lists formal options for legacy systems, including setting a retirement date or running until end-of-life within a defined timeframe.',
      'The European Union NIS Cooperation Group adds that when deadlines cannot be met, organizations evaluate individual risk, monitor quantum developments, and consider temporary measures.',
    ],
  },
  {
    section: 'kpi',
    id: 'difference-tracking-migration-readiness-maturity-models-vers',
    question:
      'What is the difference between tracking migration readiness with maturity models versus system-by-system completion percentages?',
    answer: [
      'Maturity models evaluate organizational readiness across stages, whereas system-by-system completion percentages measure how many technical systems actually use post-quantum cryptography.',
      'The AIVD, CWI, and TNO handbook describes a five-stage growth matrix across eight areas to evaluate status and guide actions needed.',
      'NIST SP 800-55 Volume 1 defines implementation measures as quantitative outputs, usually shown in percentages, that organizations never retire because they record what still needs improvement.',
      'The UK National Cyber Security Centre states that counting software clients using post-quantum cryptography shows migration progress and when traditional algorithms can be turned off.',
    ],
  },
  {
    section: 'policy',
    id: 'technical-rules-belong-corporate-cryptographic-standard-befo',
    question:
      'What technical rules belong in a corporate cryptographic standard before developers switch algorithms?',
    answer: [
      'Before developers switch algorithms, a cryptographic standard can define approved parameter sets, vetted libraries, configuration rules, backward compatibility, and testing criteria.',
      'The UK National Cyber Security Centre recommends ML-KEM-768 for key exchange and ML-DSA-65 for digital signatures, drawn from final standards and published internet protocols rather than custom code.',
      'OMB directs placing algorithm and hybrid choices in external configuration files rather than compiled software, and restricting devices to acceptable algorithms to stop downgrade attacks.',
      'NIST notes that developers need extensive testing during migration and that combined hybrid key exchange and dual signatures can qualify under FIPS 140 cryptographic module validation.',
    ],
  },
  {
    section: 'policy',
    id: 'nsa-cnsa-2-0-dates-bind-commercial',
    question:
      'Which NSA CNSA 2.0 dates bind commercial software vendors selling to federal agencies?',
    answer: [
      "NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) dates bind software sold for National Security Systems (NSS), not federal civilian agencies.",
      'Under Committee on National Security Systems Policy 15 (CNSSP 15), CNSA 2.0 algorithms are required in all new NSS acquisitions starting January 1, 2027.',
      'NSA expects the National Information Assurance Partnership (NIAP) to start archiving certificates of products that are not fully quantum resistant in late 2027, making them unsuitable for NSS.',
      'By December 31, 2030, NSS must phase out equipment and services unable to support CNSA 2.0 without an exception, and CNSA 2.0 is mandated by December 31, 2031.',
    ],
  },
  {
    section: 'policy',
    id: 'annual-reporting-inventory-governance-omb-m-23',
    question:
      'What annual reporting and inventory governance does OMB M-23-02 require from federal agencies and contractors?',
    answer: [
      'OMB Memorandum M-23-02 directs federal civilian agencies, not contractors directly, to name a migration lead and submit annual cryptographic inventories starting May 4, 2023.',
      'Each annual inventory must cover high impact systems, High Value Assets (HVAs), and other vulnerable systems operated either by the agency or on its behalf.',
      'Within 30 days after each annual inventory, agencies must also submit a migration funding assessment to OMB and the Office of the National Cyber Director (ONCD).',
      'Contractors enter via agency system inventories, while Executive Order 14412 directs a proposed Federal Acquisition Regulation (FAR) rule requiring covered contractor compliance by December 31, 2030.',
    ],
  },
  {
    section: 'model',
    id: 'organizational-governance-bigger-bottleneck-post-quantum-mat',
    question:
      'Why is organizational governance a bigger bottleneck than the post-quantum math itself?',
    answer: [
      'Core post-quantum algorithms are already standardized, but NIST says building, procuring, and integrating new algorithms across technology infrastructure has historically taken 10 to 20 years.',
      'CISA, NSA, and NIST note that organizations often lack visibility into the broad application and functional dependencies on public-key cryptography across deployed environments.',
      'The UK National Cyber Security Centre (NCSC) notes that migration is a global change to IT and operational technology spanning multiple leadership cycles in large organizations.',
      'OMB Memorandum M-26-15 emphasizes that migration cannot rest solely on security leaders and requires accountability across executive leadership and organizational components.',
    ],
  },
  {
    section: 'policy',
    id: 'transition-policy-mandate-hybrid-cryptography-pure-post',
    question:
      'Should a transition policy mandate hybrid cryptography or pure post-quantum algorithms?',
    answer: [
      'Government agencies differ on hybrid cryptography, which pairs classical and post-quantum algorithms, so policy choice depends on regulatory jurisdiction and application trade-offs.',
      "The EU NIS Cooperation Group, ANSSI, and BSI recommend standardized hybrid solutions where feasible, while NSA's CNSA 2.0 omits hybrids from mandatory National Security System algorithms.",
      'NIST lets each application weigh hybrid cost, performance, and complexity, and accommodates hybrid key establishment and dual signatures in FIPS 140 module validation when properly combined.',
      'When an organization adopts a hybrid scheme, the UK National Cyber Security Centre recommends treating it as an interim step toward post-quantum-only algorithms later.',
    ],
  },
  {
    section: 'policy',
    id: 'nist-documents-post-quantum-governance-policy-reference',
    question: 'Which NIST documents should a post-quantum governance policy reference?',
    answer: [
      "A post-quantum governance policy can reference NIST's three foundational algorithm standards: FIPS 203 for key establishment, and FIPS 204 and FIPS 205 for digital signatures.",
      'For transition timelines, NIST IR 8547 states that NIST will deprecate quantum-vulnerable public-key cryptography after 2030 and disallow its use under NIST standards after 2035.',
      'For practical migration steps, NIST SP 1800-38 provides preliminary practice guides covering cryptographic discovery in Volume B and interoperability and performance testing in Volume C.',
      'For technical implementation rules, NIST SP 800-227 gives recommendations for securely implementing and using key-encapsulation mechanisms, which establish shared secret keys over public channels.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'model',
    id: 'you-build-business-case-board-funding-post',
    question:
      'How can you build a business case for board funding of post-quantum governance without short-term return on investment?',
    answer: [
      'The UK National Cyber Security Centre frames post-quantum migration primarily as mitigating cybersecurity, legacy-estate, and regulatory risks, and urges early budgeting for both preparation and migration.',
      'The EU NIS Cooperation Group recommends placing the quantum threat into top-level risk management so that boards directly evaluate the risk.',
      'NIST highlights the immediate urgency of harvest-now, decrypt-later attacks, where adversaries collect encrypted data today to decrypt once quantum computers mature, threatening long-lived sensitive records.',
      'To manage costs, the UK NCSC notes that post-quantum upgrades can fit inside planned technology refreshes while simplifying estates and lowering other cyber risks.',
    ],
  },
  {
    section: 'model',
    id: 'governing-post-quantum-migration-fundamentally-different-fro',
    question:
      'How is governing a post-quantum migration fundamentally different from the SHA-1 or TLS 1.2 transitions?',
    answer: [
      'NIST explains that post-quantum migration is far larger than past transitions like the SHA-1 hash function because every public-key algorithm will need replacement rather than one algorithm.',
      'Migration also starts before a quantum computer able to break current encryption exists, since adversaries can collect encrypted traffic now and decrypt it later.',
      'Post-quantum algorithms often have larger keys, signatures, or encrypted outputs, so hardware modules must be upgraded or redesigned, and some protocols need changes for new interfaces and sizes.',
      'NIST expects older and post-quantum algorithms to coexist for years, with Transport Layer Security 1.3 offering hybrid key exchange combining classical methods with ML-KEM.',
    ],
  },
  {
    section: 'policy',
    id: 'procurement-policy-require-fips-203-204-205',
    question:
      'Should a procurement policy require FIPS 203, 204, and 205 validation now, or allow draft versions during testing?',
    answer: [
      'NIST finalized Federal Information Processing Standards (FIPS) 203, 204, and 205 as completed standards ready for immediate use, so procurement can ask for final standards rather than drafts.',
      'GSA notes that NIST evaluates these implementations under its Cryptographic Module Validation Program, and uncertified vendors should show how they meet certification requirements.',
      'Executive Order 14412 directs NIST to accelerate those module validations and directs a proposed federal rule requiring covered contractors to comply by December 31, 2030.',
      'For testing, GSA recommends scheduling algorithm tests before permanent upgrades, while Office of Management and Budget Memorandum M-23-02 allowed testing pre-standardized algorithms with safeguards alongside validated cryptography.',
    ],
  },
  {
    section: 'policy',
    id: 'organizations-align-internal-deprecation-policies-nist-ir',
    question:
      "How can organizations align internal deprecation policies with NIST IR 8547's 2030 and 2035 deadlines?",
    answer: [
      'Internal policies can target 2030 for high-risk systems and leave the 2030 to 2035 deprecation window, when vulnerable algorithms carry risk, for legacy systems.',
      'NIST IR 8547 states that systems protecting long-term confidential data warrant the earliest transitions, while signature transitions are also urgent due to greater complexity.',
      'NIST IR 8547 adds that systems unable to support post-quantum cryptography should be identified and prioritized for replacement or decommissioning.',
      'OMB Memorandum M-26-15 requires federal development practices to mandate post-quantum agile libraries, which ease algorithm swaps, for all new applications.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'model',
    id: 'where-organization-start-drafting-first-post-quantum',
    question: 'Where should an organization start when drafting its first post-quantum roadmap?',
    answer: [
      'CISA, NSA, and NIST advise starting a post-quantum roadmap by forming a project team to scope the migration and begin cryptographic discovery.',
      'That cryptographic inventory, which lists systems relying on quantum-vulnerable cryptography, supports risk-based prioritization and early vendor engagement.',
      'The G7 Cybersecurity Working Group suggests starting with a simple post-quantum upgrade as an early pilot to build experience before complex migrations.',
      'The UK National Cyber Security Centre sequences milestones by finishing discovery and initial planning by 2028, priority migrations by 2031, and full migration by 2035.',
    ],
  },
  {
    section: 'model',
    id: 'governance-committee-prioritize-systems-nearly-everything-us',
    question:
      'How does a governance committee prioritize systems when nearly everything uses TLS and PKI?',
    answer: [
      'The G7 Cybersecurity Working Group advises ordering migrations through a quantum risk analysis weighing potential damage, data lifespan, exposure on open networks, and migration time.',
      'Systems protecting long-lived secrets against harvest-now, decrypt-later collection, where attackers store encrypted traffic to break later, and complex signing systems receive higher priority.',
      'The UK National Cyber Security Centre notes that services protecting data confidentiality arrive sooner than certificate-based Public Key Infrastructure (PKI) upgrades.',
      'The UK agency also advises sequencing work around standards-compliant product readiness and considering future signature forgery early when deploying long-lived, high-value trust anchors.',
    ],
  },
  {
    section: 'policy',
    id: 'questions-organizations-ask-saas-suppliers-during-annual',
    question:
      'What questions should organizations ask SaaS suppliers during annual security reviews to verify PQC timelines?',
    answer: [
      'CISA, NSA, and NIST advise asking cloud providers for their post-quantum roadmap, including timelines for testing, product integration, and enabling upgrades through configuration or updates.',
      'Because customers cannot directly inspect Software-as-a-Service cryptography, the G7 Cybersecurity Working Group advises requesting provider attestations, certifications, or a Cryptographic Bill of Materials listing cryptographic assets.',
      "CISA's joint vendor guidance focuses reviews on whether a supplier understands quantum risks, maintains cryptographic transparency, and supports a secure, cost-effective, timely transition.",
      'OMB and CISA guidance also highlights clarifying shared migration responsibilities and confirming post-quantum coverage across both core features and secondary functions like software updates.',
    ],
  },
  {
    section: 'policy',
    id: 'post-quantum-requirements-timelines-belong-vendor-rfps',
    question:
      'What post-quantum requirements and timelines belong in vendor RFPs and contracts now?',
    answer: [
      'CISA advises buying only products that support post-quantum cryptography, encryption designed to resist quantum computers, in product categories where those products are widely available.',
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography, roadmaps charting testing and integration timelines, and contract terms for built-in support and upgrades.',
      'The General Services Administration advises requiring NIST standard compliance, NIST module validation or evidence of meeting its requirements, and cryptographic agility so systems can switch algorithms.',
      "Contract milestones can follow the UK National Cyber Security Centre's timeline, which puts highest-priority migration actions by January 2031 and full post-quantum migration by 2035.",
    ],
  },
  {
    section: 'model',
    id: 'cloud-operating-system-browser-auto-upgrades-handle',
    question:
      'Will cloud, operating system, and browser auto-upgrades handle post-quantum migration automatically?',
    answer: [
      'No, Microsoft states that migrating to post-quantum cryptography, encryption designed to resist quantum computers, is not a flip-the-switch moment and requires immediate planning and coordinated execution.',
      'The UK National Cyber Security Centre expects standard browsers and operating systems to update seamlessly for smaller businesses, whereas custom software, legacy systems, and interoperability need active work.',
      'AWS states that under its shared responsibility model, customers still apply post-quantum policies to managed resources like load balancers and update client applications for new standards.',
      'Organizations also remain responsible for migrating enterprise public key infrastructure, the system issuing internal digital certificates, by creating new roots of trust and issuing replacement certificates.',
    ],
  },
  {
    section: 'model',
    id: 'regulators-boards-pushing-post-quantum-governance-before',
    question: 'Why are regulators and boards pushing post-quantum governance before RSA is broken?',
    answer: [
      'Regulators and boards push governance for post-quantum cryptography, encryption designed to resist quantum computers, now because long-lived data faces immediate collection risks and migrations take years.',
      'The General Services Administration notes that adversaries use harvest now, decrypt later attacks, collecting encrypted data today to decrypt later, making the transition urgent for sensitive data.',
      'The General Services Administration also reports that NIST expects full integration of new standards into information systems to take 10 to 20 years across products and infrastructure.',
      'AWS notes that global regulators set deadlines as early as 2027 for quantum-resistant confidentiality, while the G7 Cyber Expert Group cites 2035 as a common overall target.',
    ],
  },
  {
    section: 'model',
    id: 'creating-dedicated-quantum-governance-committee-overkill-rig',
    question: 'Is creating a dedicated quantum governance committee overkill right now?',
    answer: [
      'Starting governance now is necessary even before quantum computers can break current encryption, though organizations can right-size oversight rather than build a heavy standalone committee.',
      'The G7 Cyber Expert Group notes that harvest now, decrypt later attacks threaten intercepted data before such computers exist, and safe cryptographic transitions require long lead times.',
      'The G7 Cyber Expert Group encourages integrating post-quantum cryptography, encryption built to resist quantum computers, into existing governance and risk management frameworks with sustained executive engagement.',
      'The UK National Cyber Security Centre similarly notes that existing asset management and supply chain oversight provide a natural governance framework for a large cryptographic migration.',
    ],
  },
  {
    section: 'model',
    id: 'cloud-first-organizations-using-saas-managed-aws',
    question:
      'Do cloud-first organizations using SaaS and managed AWS services still need a PQC governance policy?',
    answer: [
      'Yes, cloud-first organizations still need a governance policy for post-quantum cryptography, meaning encryption resistant to quantum computers, because cloud providers do not automate every upgrade.',
      'AWS states that under its shared responsibility model, customers remain responsible for applying post-quantum policies to configured managed resources and updating client components.',
      'Microsoft states that across all cloud deployment types, including software as a service (SaaS), customers still own and protect their data, identities, and controlled cloud components.',
      'AWS adds that organizations still validate managed cloud and SaaS vendor roadmaps, while CISA, NSA, and NIST advise engaging cloud providers on updates.',
    ],
  },
  {
    section: 'model',
    id: 'post-quantum-working-groups-often-stall-months',
    question:
      'Why do post-quantum working groups often stall for months without migrating any systems?',
    answer: [
      'Post-quantum migration groups can stall before migrating systems when they lack dedicated ownership, formal policy authority, and visibility into where encryption is used.',
      'AWS states that migration cannot remain a side project and warns that spending months on a comprehensive bottom-up cryptographic inventory can delay actual migration.',
      'CISA, NSA, and NIST state that organizations often lack visibility into how widely deployed products, applications, and services depend on public-key cryptography.',
      'The UK National Cyber Security Centre adds that older systems often contain haphazardly evolved cryptography, making it harder to discover components and execute mitigation strategies.',
    ],
  },
  {
    section: 'policy',
    id: 'kpis-metrics-prove-board-post-quantum-migration',
    question:
      'What KPIs and metrics prove to a board that a post-quantum migration is making real progress?',
    answer: [
      'Effective board metrics track live cryptographic progress across workloads, network traffic, vendor timelines, and remediation speed rather than initial discovery alone.',
      'AWS states that executive key performance indicators include post-quantum coverage percentage, migration velocity, and encrypted web connections using quantum-resistant ML-KEM key exchange.',
      'AWS also cites the ratio of validated vendor timelines to unconfirmed ones and the time needed to fix newly flagged noncompliant dependencies.',
      'The UK National Cyber Security Centre adds that counting software clients using post-quantum cryptography shows progress, remediation needs, and when to retire older algorithms.',
    ],
  },
  {
    section: 'policy',
    id: 'cbom-leadership-use-govern-quantum-transition',
    question: 'What is a CBOM and how does leadership use it to govern a quantum transition?',
    answer: [
      "A Cryptography Bill of Materials (CBOM) is a structured inventory describing an organization's cryptographic assets, including algorithms, keys, certificates, and their software dependencies.",
      'OWASP CycloneDX explains that this machine-readable record helps organizations spot weak or quantum-vulnerable components, plan replacements, and check compliance with cryptographic policies and advisories.',
      'CISA, NSA, and NIST state that feeding a cryptographic inventory into risk assessments lets risk leaders prioritize which vulnerable systems need post-quantum cryptography first.',
    ],
  },
]

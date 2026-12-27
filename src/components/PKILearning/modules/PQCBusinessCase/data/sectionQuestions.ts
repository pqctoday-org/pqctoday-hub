// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'roi',
    id: 'aes-256-quantum-safe-organizations-still-need',
    question:
      'If AES-256 is quantum-safe, why do organizations still need budget to replace RSA and ECC?',
    answer: [
      'AES-256 is a symmetric algorithm using one shared secret key for bulk encryption, so it cannot replace public-key algorithms like RSA and elliptic-curve cryptography (ECC).',
      'NIST and the UK National Cyber Security Centre explain that RSA and ECC handle key establishment (sharing keys) and digital signatures (proving identity), both vulnerable to quantum attacks.',
      'The UK National Cyber Security Centre warns that attackers can store traffic encrypted today to decrypt later or forge digital signatures to impersonate key owners.',
      'Because replacing public-key systems can carry significant costs like any major technology upgrade, the UK National Cyber Security Centre says organizations need to budget accordingly.',
    ],
  },
  {
    section: 'roi',
    id: 'wont-cloud-providers-like-aws-microsoft-handle',
    question:
      "Why won't cloud providers like AWS and Microsoft handle post-quantum migration automatically?",
    answer: [
      'Microsoft states that post-quantum cryptography (PQC) migration is not a flip-the-switch moment, but a multiyear transformation requiring immediate planning and coordinated execution.',
      'AWS states that under its shared responsibility model, where provider and customer divide security duties, only some PQC features are enabled automatically while others require customer action.',
      'AWS states that while it upgrades service endpoints, customers remain responsible for updating client software for ML-KEM key exchange and applying post-quantum policies to configured resources.',
      'Microsoft similarly documents that across all cloud deployment models, customers remain responsible for protecting their own data, identities, on-premises resources, and controlled cloud components.',
    ],
  },
  {
    section: 'roi',
    id: 'business-case-total-cost-software-post-quantum',
    question:
      'How does the business case and total cost of software post-quantum cryptography compare to quantum key distribution hardware?',
    answer: [
      'Software post-quantum cryptography runs on standard computers and networks, whereas quantum key distribution (sharing keys with quantum physics) requires specialized hardware with very large lifecycle costs.',
      'Commercial fiber-based quantum key distribution typically reaches about 100 kilometers before signal loss requires intermediate trusted nodes (relay stations that handle keys along the link).',
      'Quantum key distribution also cannot authenticate communicating parties, so organizations have to combine it with separate quantum-resistant cryptographic services.',
      'The UK National Cyber Security Centre recommends post-quantum cryptography as the primary protection, while the European agencies prioritize migrating to it, adopting symmetric keys, or both.',
    ],
  },
  {
    section: 'roi',
    id: 'organizations-fold-post-quantum-hardware-upgrades-into',
    question:
      'How can organizations fold post-quantum hardware upgrades into normal server and network refresh cycles?',
    answer: [
      'The UK National Cyber Security Centre states that commodity servers and routers can adopt post-quantum upgrades through normal, timely hardware refreshes.',
      'For new purchases, CISA advises organizations to plan acquisitions to buy only post-quantum products in categories where they are widely available.',
      'The UK agency also recommends buying cryptographically agile systems, meaning hardware that can swap algorithm suites, so old and new encryption can coexist.',
      'Where industrial systems or physical infrastructure have infrequent replacement cycles, the UK agency advises paying special attention to those schedule constraints.',
    ],
  },
  {
    section: 'roi',
    id: 'small-mid-sized-businesses-need-post-quantum',
    question: 'Do small and mid-sized businesses need a post-quantum cryptography budget?',
    answer: [
      'Small and mid-sized businesses do not always need a large budget for post-quantum cryptography, meaning quantum-resistant encryption, unless they run custom software.',
      'The UK National Cyber Security Centre states that for smaller firms using standard browsers, operating systems and mobile devices, migration should happen seamlessly as vendors update their services.',
      'However, the agency notes that firms using custom or specialized software will need compatible updates or replacements on the same timetable as larger organizations.',
      'CISA, NSA, and NIST advise mapping vulnerable cryptography across internal systems and supply chain vendors, noting that products in older systems require the most effort.',
    ],
  },
  {
    section: 'roi',
    id: 'happens-organization-migrates-early-draft-algorithm-non',
    question:
      'What happens if an organization migrates to an early draft algorithm or non-standard hybrid mode?',
    answer: [
      'Migrating to an early draft algorithm or non-standard hybrid mode risks interoperability failures, unverifiable security, and paying to migrate a second time to standards-compliant products.',
      'The UK National Cyber Security Centre warns that draft implementations may not work with final standards and recommends finalized standards for operational systems.',
      'The agency also notes that hybrid schemes, which combine classical and post-quantum algorithms, add maintenance costs and require migrating twice to reach a post-quantum end state.',
      'NIST adds that cryptographic agility, the ability to swap algorithms without major application changes, helps organizations avoid costly, disruptive transitions when algorithms change.',
    ],
  },
  {
    section: 'roi',
    id: 'buyers-avoid-vendor-lock-from-proprietary-quantum',
    question: 'How can buyers avoid vendor lock-in from proprietary quantum-safe overlays?',
    answer: [
      'Buyers can avoid lock-in by requiring finalized NIST standards, standardized internet protocols, updatable cryptographic libraries, and contract commitments for built-in post-quantum upgrades.',
      'The U.S. General Services Administration states that offered products should comply with NIST standards, and uncertified vendors should demonstrate how they meet NIST validation requirements.',
      'The UK National Cyber Security Centre advises using finalized internet protocol standards that negotiate algorithms and cryptographic libraries that can be updated to swap algorithms.',
      'CISA, NSA, and NIST also urge buyers to update procurement contracts so new products include post-quantum cryptography and older products receive timely upgrades.',
    ],
  },
  {
    section: 'roi',
    id: 'post-quantum-migration-urgency-genuine-risk-management',
    question:
      'Is post-quantum migration urgency genuine risk management or mostly vendor appliance hype?',
    answer: [
      'The urgency reflects genuine risk management for long-lived secrets, although many standard systems will receive post-quantum cryptography through software updates instead of new appliances.',
      'CISA, NSA, and NIST state that early planning is necessary because attackers can harvest encrypted data today and decrypt it later using future quantum computers.',
      'However, the UK National Cyber Security Centre notes that standard browsers, operating systems, and commodity platforms receive post-quantum upgrades through software updates and routine hardware refreshes.',
      'NIST explains that chips with cryptographic functions fixed in the circuit need replacement when algorithms change, and that new hardware accelerators may also require replacing hardware.',
    ],
  },
  {
    section: 'roi',
    id: 'organizations-pay-extra-ml-kem-ml-dsa',
    question:
      'Do organizations pay extra for ML-KEM and ML-DSA in OpenSSL 3.5 on enterprise Linux?',
    answer: [
      'OpenSSL 3.5 includes ML-KEM for key exchange and ML-DSA for digital signatures under the no-charge, royalty-free Apache License v2 rather than charging per-algorithm fees.',
      'Red Hat states that Red Hat Enterprise Linux 10 includes ML-KEM in OpenSSL and enables post-quantum cryptography in its default policy from release 10.1 onward.',
      'Canonical ships OpenSSL 3.5 in Ubuntu 26.04 LTS, while requiring an Ubuntu Pro subscription for FIPS 140-3 certified cryptographic modules, which meet U.S. federal validation standards.',
      'OpenSSL Corporation also offers paid commercial support plans for organizations needing extended long-term support beyond April 2030 or custom FIPS 140 rebranding.',
    ],
  },
  {
    section: 'roi',
    id: 'organization-waits-until-working-quantum-computer-announced',
    question:
      'If an organization waits until a working quantum computer is announced, can software vendors just push an automatic patch overnight?',
    answer: [
      'No, automatic vendor patches cannot finish post-quantum migration overnight because NIST notes past cryptographic transitions took over a decade and this one will likely take longer.',
      'The UK National Cyber Security Centre (NCSC) notes that custom or specialized software needs separate updates or replacements rather than routine commodity vendor patches.',
      'NIST explains that public key infrastructure (PKI) components must be updated to issue post-quantum digital certificates, and cryptographic hardware modules must be upgraded or redesigned.',
      'The UK NCSC adds that migration also requires extensive testing of software libraries, hardware modules, and interoperability across dependent services.',
    ],
  },
  {
    section: 'roi',
    id: 'free-low-cost-steps-small-team-take',
    question:
      'What free or low-cost steps can a small IT team take to start post-quantum readiness?',
    answer: [
      "To begin post-quantum cryptography (quantum-resistant encryption) readiness, the UK National Cyber Security Centre advises understanding each system's nature instead of building a formal asset register.",
      'The Canadian Centre for Cyber Security recommends evaluating information sensitivity and lifespan during ongoing risk assessments to prioritize transition work.',
      'The Canadian agency also recommends asking vendors about post-quantum update plans to see whether new hardware or software will be needed.',
      'For standard platforms, the UK agency notes upgrades arrive via service providers and routine hardware refreshes, while the Canadian agency recommends updating existing IT lifecycle plans.',
    ],
  },
  {
    section: 'roi',
    id: 'cnsa-2-0-require-us-federal-software',
    question: 'What does CNSA 2.0 require US federal software vendors to fund by 2027 and 2030?',
    answer: [
      'Commercial National Security Algorithm Suite 2.0, or CNSA 2.0, sets requirements only for National Security Systems, not for civilian federal agencies.',
      'For National Security Systems, all new acquisitions will require CNSA 2.0 algorithms by January 1, 2027, so vendors selling into them need to fund support now.',
      'By December 31, 2030, National Security Systems must phase out any equipment or services that cannot support CNSA 2.0 unless granted an exception.',
      'For civilian federal contracts, Executive Order 14412 directs a proposed Federal Acquisition Regulation rule requiring covered contractors to meet federal post-quantum standards by December 31, 2030.',
    ],
  },
  {
    section: 'roi',
    id: 'company-fail-pci-dss-hipaa-audit-today',
    question:
      'Can a company fail a PCI DSS or HIPAA audit today for lacking a funded post-quantum plan?',
    answer: [
      'Neither the Payment Card Industry Data Security Standard nor the Health Insurance Portability and Accountability Act Security Rule currently mandates post-quantum cryptography.',
      'The PCI Security Standards Council states that it is not currently planning changes to the acceptable cryptographic minimums or algorithms in its published standards.',
      'However, organizations validating against the payment card standard must monitor changes to the cryptographic threat landscape under existing requirements.',
      'Likewise, the federal healthcare Security Rule stays technology neutral, with no single required compliance approach, while making risk assessment and risk management foundational to compliance.',
    ],
  },
  {
    section: 'roi',
    id: 'eu-dora-nis2-uk-ncsc-roadmap-trigger',
    question:
      'Will EU DORA, NIS2, or the UK NCSC roadmap trigger audit findings without funded PQC today?',
    answer: [
      'European Union regulations and the United Kingdom roadmap set no fixed post-quantum funding cutoff today, but missing cryptographic policies and threat monitoring can still create compliance gaps.',
      'Under the Digital Operational Resilience Act, or DORA, financial entities must provide for updating encryption where necessary as code-breaking advances, and should follow threats including quantum computing.',
      'Under the Network and Information Security Directive, or NIS2, covered entities must apply risk-based cryptography policies aligned with relevant regulations and state-of-the-art standards.',
      'The United Kingdom National Cyber Security Centre sets indicative timelines for regulators and industry, stating that organizations should budget for preparatory and migration costs.',
    ],
  },
  {
    section: 'roi',
    id: 'ask-finance-pay-cbom-before-starting-upgrades',
    question: 'Why does IT ask finance to pay for a CBOM before starting upgrades?',
    answer: [
      'A Cryptography Bill of Materials (CBOM) is a structured inventory of encryption algorithms, keys, certificates, and the software components that depend on them.',
      'OWASP CycloneDX states that discovering cryptographic assets is necessary as the first step because cryptography is typically buried deep inside software components.',
      'CISA, NSA, and NIST note that organizations often lack visibility into these hidden dependencies, and an inventory enables risk assessment to prioritize which systems upgrade first.',
      'The UK National Cyber Security Centre adds that total migration costs can be significant, so organizations need to budget for preparatory discovery alongside the upgrades themselves.',
    ],
  },
  {
    section: 'roi',
    id: 'happens-early-migration-investment-standardized-post-quantum',
    question:
      'What happens to an early migration investment if a standardized post-quantum algorithm has a flaw?',
    answer: [
      'Hybrid schemes and cryptographic agility can help protect early investments, though replacing a flawed algorithm still carries transition costs.',
      "The Internet Engineering Task Force explains that if a hybrid scheme's post-quantum part breaks, it stays secure against classical computers but not against a capable quantum computer.",
      'NIST defines cryptographic agility as the ability to replace and adapt algorithms across software, hardware, and infrastructure while keeping systems secure and running.',
      'Even so, NIST notes that a typical algorithm transition is costly, takes time, raises compatibility problems, and disrupts operations.',
    ],
  },
  {
    section: 'roi',
    id: 'federal-rules-like-omb-m-23-02',
    question:
      'How do federal rules like OMB M-23-02 create costs for private-sector suppliers and subcontractors?',
    answer: [
      'Federal rules reach private suppliers through vendor inventory reporting, cloud security authorization expectations, and federal procurement contract rules.',
      'OMB Memorandum M-23-02 told federal agencies to name commercial software vendors and seek cryptographic inventories for cloud services authorized under FedRAMP, the federal cloud security program.',
      'Executive Order 14412 directs a proposed Federal Acquisition Regulation rule requiring covered contractors to meet NIST post-quantum Federal Information Processing Standards by December 31, 2030.',
      'Executive Order 14412 also directs a proposed procurement rule requiring covered contractors to include cryptographic weaknesses, such as unapproved algorithms, in vulnerability disclosure policies.',
    ],
  },
  {
    section: 'roi',
    id: 'harvest-now-decrypt-later-turn-into-financial',
    question:
      'How does harvest now, decrypt later turn into a financial loss for a regular company?',
    answer: [
      'Harvest now, decrypt later turns into a financial loss when attackers record encrypted company traffic today and expose long-lived sensitive data in future breaches.',
      'NIST notes that sensitive data often retains its value for many years, making early migration critical to preventing future breaches of records such as medical data.',
      'F5 states that trade secrets and medical records encrypted today may already be vulnerable to future decryption by attackers.',
      'ETSI guidance on quantum-safe migration lists where business risk lies, including direct monetary loss, compliance, legal exposure, and reputation compared with peers and competitors.',
    ],
  },
  {
    section: 'roi',
    id: 'current-hsms-load-balancers-support-post-quantum',
    question:
      'Will current HSMs and load balancers support post-quantum algorithms via firmware updates, or do they need new hardware?',
    answer: [
      'Whether current hardware security modules and load balancers need new hardware or only software updates depends partly on whether their cryptographic functions are fixed in silicon.',
      'NIST states that hardware security modules, dedicated devices that store keys, must be upgraded or redesigned through firmware or hardware updates to handle larger post-quantum keys.',
      'NIST also explains that cryptographic functions built into an integrated circuit chip cannot change, so the chip needs replacement when algorithm updates are required.',
      'F5 states that it has added two hybrid post-quantum ciphers to its BIG-IP software, while CISA notes many cryptographic products will need updates or replacement.',
    ],
  },
  {
    section: 'roi',
    id: 'existing-thales-luna-entrust-nshield-hsms-add',
    question: 'Can existing Thales Luna or Entrust nShield HSMs add ML-DSA via firmware?',
    answer: [
      'Current Thales Luna 7 and Entrust nShield 5 or XC hardware security modules (HSMs) add ML-DSA, a post-quantum signature algorithm, via firmware updates instead of hardware replacement.',
      'Thales states that Luna HSM firmware 7.9.0 adds ML-DSA support when paired with Luna Appliance Software 7.9.0 and Luna HSM Client 10.9.0 or newer.',
      'Thales lists direct update paths to firmware 7.10.0 from earlier Luna 7 releases starting at 7.0.1, though updating directly from 7.7.2 is not supported.',
      'Entrust states that ML-DSA requires firmware v13.8 or greater, with post-quantum algorithms always enabled on nShield 5 HSMs and requiring a feature license on nShield XC.',
    ],
  },
  {
    section: 'roi',
    id: 'cheaper-safer-deploy-hybrid-pqc-first-wait',
    question: 'Is it cheaper and safer to deploy hybrid PQC first or wait for pure PQC?',
    answer: [
      'Running hybrid schemes, which combine classical and post-quantum cryptography, everywhere first is not cheaper than a single transition directly to pure post-quantum algorithms.',
      'The UK National Cyber Security Centre states that hybrid schemes carry greater costs than a single algorithm and prefers one pure migration for public key infrastructure.',
      'NIST adds that hybrid solutions hedge against a flaw in one algorithm, but they increase transition costs and typically require a second migration to pure post-quantum tools.',
      'However, NIST warns that delaying migration leaves long-lived sensitive data exposed to adversaries collecting encrypted traffic today to decrypt once quantum computers mature.',
    ],
  },
  {
    section: 'roi',
    id: 'end-life-firewalls-load-balancers-iot-devices',
    question:
      'How do end-of-life firewalls, load balancers, and IoT devices without PQC updates affect budgets?',
    answer: [
      'Devices without post-quantum cryptography (PQC) updates need a replacement budget, unless organizations retire them, run them to end of life, add mitigations, or tolerate the risk.',
      'NIST states that systems unable to support post-quantum cryptography should be identified and prioritized for replacement or decommissioning.',
      'The UK National Cyber Security Centre notes that migration costs can be significant, and lists re-platforming, retiring services, running until end of life, or tolerating risk.',
      'CISA, NSA, and NIST add that organizations can either migrate quantum-vulnerable technologies or develop system security upgrades that mitigate the risk of continued use.',
    ],
  },
  {
    section: 'roi',
    id: 'assets-organization-prioritize-budget-covers-only-20',
    question:
      'Which assets should an organization prioritize when budget covers only 20% of systems first?',
    answer: [
      'When initial funding covers only a fraction of systems, government guidance prioritizes assets protecting long-lived sensitive data, high-impact operations, and externally exposed datasets.',
      'NIST notes that Office of Management and Budget Memorandum M-26-15 directs agencies to prioritize data still mission-sensitive in 2030, high-value assets, and high-impact systems.',
      'CISA, NSA, and NIST also prioritize industrial control systems and systems with long-term secrecy needs, noting that outside access leaves datasets more exposed.',
      'The UK National Cyber Security Centre similarly prioritizes systems handling sensitive data or critical communications, while NIST adds that post-quantum signatures are urgent because transitions take longer.',
    ],
  },
  {
    section: 'roi',
    id: 'budget-planning-difference-nist-ir-8547s-2030',
    question:
      "What is the budget planning difference between NIST IR 8547's 2030 deprecation and 2035 disallowance dates?",
    answer: [
      "For budget planning, NIST IR 8547's 2030 deprecation marks when quantum-vulnerable encryption carries recognized risk, while 2035 disallowance is the hard deadline to finish full migration.",
      'NIST explains that deprecated algorithms may still be used if the data owner examines the security risk, whereas disallowed algorithms are no longer allowed for cryptographic protection.',
      'NIST states that the 2030 to 2035 deprecation window accommodates lower-risk systems and legacy constraints, while systems unable to support post-quantum algorithms should be replaced or decommissioned.',
      'Systems protecting long-term confidential data warrant earlier transitions, and federal agencies must migrate high-impact key establishment by December 31, 2030, and digital signatures by December 31, 2031.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'roi',
    id: 'organizations-use-openssl-3-5-free-fips',
    question:
      'Can organizations use OpenSSL 3.5 for free, or does FIPS 140-3 validation require paid subscriptions?',
    answer: [
      'OpenSSL Corporation states that its validated OpenSSL FIPS Provider 3.5.9 is open source, so anyone can build and use it under the security policy at no cost.',
      'OpenSSL Corporation reports that NIST issued active FIPS 140-3 government security certificate 5586 on November 13, 2026, approving ML-KEM key setup and ML-DSA and SLH-DSA digital signatures.',
      'OpenSSL Corporation states that paid Engineering or Enterprise Support subscriptions are only required if an organization wants a rebranded FIPS 140-3 certificate issued in its own name.',
      'OpenSSL Corporation noted in December 2026 that certificate 5586 remains active, though it suggested holding 3.5.9 deployments while conformance fixes are prepared for version 3.5.11.',
    ],
  },
]

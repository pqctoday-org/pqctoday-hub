// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'deployment',
    id: 'would-organization-have-redo-migration-post-quantum',
    question:
      'Would an organization have to redo its migration if a post-quantum algorithm is broken?',
    answer: [
      'Organizations do not have to overhaul entire systems if they build cryptographic agility, the capability to replace algorithms while keeping operations running.',
      'During the transition, NIST notes that hybrid modes, which combine classical and post-quantum algorithms, act as a hedge if one component has a cryptographic or implementation flaw.',
      'NIST also selected HQC as a backup encryption algorithm based on different math from ML-KEM, the main encryption algorithm, in case a weakness appears in ML-KEM.',
    ],
  },
  {
    section: 'deployment',
    id: 'organizations-run-low-risk-pqc-pilot-without',
    question: 'How can organizations run a low-risk PQC pilot without breaking production traffic?',
    answer: [
      'Organizations can keep traditional cryptography available as an option while they introduce post-quantum cryptography, so systems that are not yet compatible can still connect.',
      'Cloudflare reports that larger post-quantum key exchanges can split the opening Transport Layer Security (TLS) message across packets, which some middleboxes, such as load balancers, do not expect.',
      'The UK National Cyber Security Centre advises testing interoperability across dependent services and confirming connections use post-quantum algorithms instead of falling back.',
      'The UK National Cyber Security Centre also advises identifying how much outage can be tolerated during migration and having a rollback plan in case of difficulty.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organizations-align-post-quantum-upgrades-normal-hardware',
    question:
      'How can organizations align post-quantum upgrades with normal hardware refresh cycles?',
    answer: [
      'Organizations can fold post-quantum upgrades into normal hardware refresh cycles by aligning replacements with planned maintenance and adding post-quantum requirements to procurement contracts early.',
      'The UK National Cyber Security Centre notes that commodity hardware such as laptops, phones, servers, and routers can often transition through normal timely refreshes.',
      'For physical infrastructure, the UK National Cyber Security Centre advises scheduling required changes alongside planned maintenance and using staged migration to limit disruption and total cost.',
      'CISA, NSA, and NIST urge updating contracts so new products include post-quantum cryptography and CISA advises buying only post-quantum-capable products where widely available.',
    ],
  },
  {
    section: 'roadmap',
    id: 'cryptographic-bill-materials-cbom-built-first',
    question: 'What is a Cryptographic Bill of Materials (CBOM) and why should it be built first?',
    answer: [
      "A Cryptography Bill of Materials (CBOM) is a structured data model listing an organization's cryptographic assets and dependencies, standardized in CycloneDX version 1.6 and ECMA-424.",
      'The OWASP Foundation states that discovering and reporting cryptographic assets is necessary as the first step toward quantum-safe systems.',
      'CISA, NSA, and NIST note that organizations often lack visibility into where public-key cryptography, which secures connections and signatures, is used across deployed products and services.',
      'Those agencies add that building an inventory lets teams run quantum risk assessments, prioritize migration work, and engage vendors on products needing upgrades.',
    ],
  },
  {
    section: 'roadmap',
    id: 'must-embedded-devices-operational-technology-long-lived',
    question:
      'Why must embedded devices, operational technology, and long-lived firmware signing keys be planned first in a PQC roadmap?',
    answer: [
      'Embedded devices, operational technology (OT) for physical equipment, and firmware signing keys need early planning because they stay in service long and are hard to update.',
      'CISA explains that OT platforms have much longer lifetimes than standard IT, sometimes operating decades-old validated systems with slow patching cycles and long hardware replacement times.',
      'CISA warns that attackers could exploit classical public-key Secure Boot protections, which verify core firmware and bootloader integrity at startup.',
      'NIST says devices whose signature-verification code cannot be updated should require quantum-resistant signatures if they may still be in use when capable quantum computers arrive.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organizations-separate-real-pqc-engineering-milestones-from',
    question:
      'How can organizations separate real PQC engineering milestones from speculative vendor claims about Q-Day?',
    answer: [
      'Organizations can anchor post-quantum cryptography (PQC) milestones in government transition dates, data secrecy lifetimes, and internal risk assessments rather than speculative Q-Day arrival dates.',
      'The European Union PQC roadmap scores risk using cryptographic weakness, breach impact, and migration effort, focusing on factors organizations control rather than guessing when quantum computers arrive.',
      'The UK National Cyber Security Centre sets concrete milestones for discovery by 2028, high-priority migrations by 2031, and full migration by 2035.',
      'CISA, NSA, and NIST urge grounding early work in data secrecy lifetimes and asking vendors to publish concrete PQC product roadmaps.',
    ],
  },
  {
    section: 'roadmap',
    id: 'hidden-infrastructure-costs-catch-teams-off-guard',
    question: 'What hidden infrastructure costs catch teams off guard during a PQC migration?',
    answer: [
      'Major infrastructure costs include replacing incompatible legacy systems, upgrading older hardware, adding compute and bandwidth for larger keys, and funding preparatory work and vendor upgrades.',
      'The U.S. Office of Management and Budget reports that many legacy systems lack the processing speed, memory, or bandwidth for post-quantum algorithms and will require resource-intensive replacement.',
      'ETSI notes that some older hardware security modules, which protect cryptographic keys, predate post-quantum needs, while UK NCSC says larger parameter sets need more processing power and bandwidth.',
      'UK NCSC advises budgeting for preparatory activities as well as migration, and CISA, NSA, and NIST urge tracking expected upgrade costs from commercial software vendors.',
    ],
  },
  {
    section: 'roadmap',
    id: 'post-quantum-migration-compare-y2k-ipv6-rollout',
    question:
      'How does post-quantum migration compare to Y2K, IPv6 rollout, and SHA-1 deprecation?',
    answer: [
      'Post-quantum migration is broader than past transitions because it combines an uncertain threat timeline with long protocol coexistence and deep cryptographic changes across systems.',
      'The Y2K bug had a known date, the end of 1999, but researchers note the quantum threat date is unknown and existing data is already at risk.',
      'IPv6, the newer Internet addressing protocol, also needs long coexistence, because IETF guidance expects some legacy applications and networks to run only on IPv4 for many years.',
      'NIST notes that retiring SHA-1, an older hash function, stretched from 2005 toward 2030 because some applications lacked cryptographic agility, the ability to swap algorithms smoothly.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organizations-migrate-central-pki-kms-gateways-before',
    question:
      'Should organizations migrate central PKI, KMS, and gateways before individual applications?',
    answer: [
      'NIST states that shared infrastructure like public key infrastructure (PKI) and key management systems (KMS) needs post-quantum cryptography (PQC) support before dependent applications can migrate.',
      'The UK National Cyber Security Centre says the simplest option is a new parallel post-quantum PKI beside the traditional one, which allows a staged migration.',
      'The PQC Migration Handbook by TNO, AIVD, and CWI advises mapping dependencies first and keeping post-quantum protocols optional until all connected systems finish upgrading.',
      'The Canadian Centre for Cyber Security describes a possible two-stage transition that supports PQC first for backward compatibility and disables vulnerable legacy cryptography later.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organizations-handle-legacy-applications-cannot-upgraded-pqc',
    question: 'How can organizations handle legacy applications that cannot be upgraded to PQC?',
    answer: [
      'When legacy applications cannot be updated, agencies advise isolating them, wrapping their traffic in post-quantum tunnels, replacing or retiring them, or accepting the risk.',
      'The Canadian Centre for Cyber Security notes that meeting milestones may require network isolation or tunnelling traffic inside a post-quantum cryptography (PQC) encapsulation layer.',
      'NIST advises identifying systems that cannot support post-quantum cryptography and prioritizing them for replacement or decommissioning.',
      'The UK National Cyber Security Centre lists four alternatives: moving to a PQC-compatible platform, retiring the service, running until end of life, or tolerating the risk.',
    ],
  },
  {
    section: 'roadmap',
    id: 'many-years-large-enterprise-pqc-migration-realistically',
    question: 'How many years does a large enterprise PQC migration realistically take?',
    answer: [
      'Official estimates for a full post-quantum cryptography (PQC) migration range from about five years to more than a decade, depending on the source.',
      'NIST reports that past transitions took 10 to 20 years from standardization to full integration and expects PQC migration to take over a decade.',
      'Replacing the weak SHA-1 hash function took over five years, while the Transport Layer Security (TLS) 1.3 protocol from 2018 has a 2030 federal deadline.',
      'The European Union roadmap says full migration might easily take 5 to 10 years, while the UK National Cyber Security Centre targets completion by 2035.',
    ],
  },
  {
    section: 'roadmap',
    id: 'risk-scoring-model-prioritises-applications-data-stores',
    question:
      'What risk-scoring model prioritises applications and data stores across migration waves?',
    answer: [
      'The European Union post-quantum cryptography (PQC) roadmap uses the PQC Migration Handbook model, combining cryptographic weakness, expected impact, and migration effort into a 0 to 4 score.',
      'High-risk systems scoring 3 or 4 migrate first by 2030, including long-term secrets or high-impact systems taking over 8 years to migrate.',
      'Medium-risk systems scoring 2 target completion by 2035, while low-risk systems scoring 1 wait for the final wave and migrate as feasible by 2035.',
      "TNO, AIVD, and CWI note that final wave ordering still depends on each organization's risk management process, available resources, and risk appetite.",
    ],
  },
  {
    section: 'roadmap',
    id: 'long-full-post-quantum-migration-take-mid',
    question: 'How long does a full post-quantum migration take for a mid-sized enterprise?',
    answer: [
      'A mid-sized enterprise using standard software can mostly migrate through vendor updates, while one with custom or specialised software should plan on the same timetable as larger organisations.',
      'For those larger organisations, the UK National Cyber Security Centre considers ten years a sufficient period and sets 2035 as the target for completing migration.',
      'That agency expects two to three years for discovery and initial planning, then another two to three years for early migration activities.',
      'The European Union NIS Cooperation Group similarly says that fully migrating all relevant systems to post-quantum cryptography might easily take about five to ten years.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organisations-run-pqc-as-standalone-programme-fold',
    question:
      'Should organisations run PQC as a standalone programme or fold it into existing IT and security initiatives?',
    answer: [
      'Government guidance recommends combining a dedicated management team for planning with folding actual post-quantum upgrades into existing modernization, refresh, and security initiatives.',
      'CISA, NSA, and NIST advise setting up a project management team to scope migration while treating delivery as a broader information and operational technology modernization effort.',
      'Those agencies also recommend correlating cryptographic inventories with existing asset and identity programs to support Zero Trust architecture, which enforces strict access verification.',
      'The UK NCSC says upgrades can be planned within broader technology refreshes, while European Union guidance integrates cryptographic asset lifecycle management into IT asset management systems.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organisations-decide-systems-migrate-post-quantum-cryptograp',
    question:
      'How do organisations decide which systems to migrate to post-quantum cryptography first?',
    answer: [
      "Organisations prioritize systems by scoring three factors in European Union guidance: each algorithm's quantum weakness, the breach impact, and the migration effort required.",
      'Data that must stay confidential after 2035 gets an impact score of three if attackers could store encrypted traffic now and decrypt it later.',
      'CISA, NSA, and NIST also prioritize high-impact systems, industrial control systems, and datasets with outside access, which face greater exposure and higher risk.',
      'Final sequencing also depends on vendor readiness, so the UK NCSC advises aligning migration timelines with when suppliers deliver standards-compliant post-quantum products and protocol support.',
    ],
  },
  {
    section: 'roadmap',
    id: 'organisations-not-wait-proven-quantum-computers-flip',
    question:
      'Why can organisations not wait for proven quantum computers and flip a configuration switch?',
    answer: [
      'Waiting until quantum computers arrive is too late because attackers can record encrypted data today to decrypt later, and replacing cryptography takes many years.',
      'NIST explains that once a quantum computer breaks current public-key encryption, nothing can protect the confidentiality of encrypted material an adversary already stored.',
      'Unlike flipping a software setting, NIST notes that post-quantum algorithms are not drop-in replacements and require updating libraries, hardware, operating systems, applications, and network protocols.',
      'NIST estimates that moving from published cryptographic standards to full system integration historically takes ten to twenty years across product development, procurement, and deployment.',
    ],
  },
  {
    section: 'working-together',
    id: 'cloud-provider-like-aws-azure-cloudflare-handle',
    question:
      'Does a cloud provider like AWS, Azure, or Cloudflare handle the entire PQC migration?',
    answer: [
      'No, cloud migration to post-quantum cryptography (PQC), which resists quantum attacks, follows a shared responsibility model between provider and customer.',
      'AWS states that it adds PQC to service endpoints, while customers update client software and apply post-quantum Transport Layer Security (TLS) policies to their own resources.',
      'Microsoft states that Azure customers always own their data and identities, manage deployed applications on virtual infrastructure, and control application configuration and code security on managed platforms.',
      'Cloudflare states that post-quantum connections depend on clients and origin servers supporting PQC, while application-level JSON Web Token (JWT) signatures remain separate from TLS protection.',
    ],
  },
  {
    section: 'working-together',
    id: 'practical-training-software-engineers-devops-teams-need',
    question:
      'What practical training do software engineers and DevOps teams need before refactoring cryptographic calls?',
    answer: [
      'NIST says developers need training in cryptographic agility, and describes cryptographic application programming interfaces (APIs) that separate application code from algorithm code.',
      'NIST IR 8547 explains that developers modifying applications for post-quantum cryptography (PQC) need to handle larger key sizes, changed performance, updated libraries, and extensive testing.',
      'NIST CSWP 39 also describes hybrid schemes that combine traditional and post-quantum algorithms, and says buffers, memory, and storage should be able to handle diverse cryptographic data.',
      'The UK National Cyber Security Centre (NCSC) advises most organisations against producing their own PQC implementations and stresses checking that systems do not fall back to traditional cryptography.',
    ],
  },
  {
    section: 'working-together',
    id: 'you-explain-harvest-now-decrypt-later-risk',
    question: 'How can you explain harvest-now-decrypt-later risk to executives who want to wait?',
    answer: [
      'CISA, NSA, and NIST warn that attackers may target encrypted data with long secrecy lifetimes today to decrypt it once quantum computers mature.',
      "NIST IR 8547 uses Mosca's theorem to show that organizations must start transitioning before data secrecy lifetime plus migration time exceeds the years until a quantum computer arrives.",
      'NIST notes that past cryptographic migrations took over a decade, and the UK NCSC notes that this transition typically spans multiple leadership cycles.',
      'AWS also notes that global regulators have already set deadlines for quantum-resistant confidentiality as early as 2027 and authentication as early as 2029.',
    ],
  },
  {
    section: 'working-together',
    id: 'procurement-care-about-post-quantum-readiness-2026',
    question: 'Why should procurement care about post-quantum readiness in 2026?',
    answer: [
      'Equipment bought in 2026 may still be in service when regulatory deadlines arrive, because many devices have long lifecycles and are difficult to update.',
      "Canada's Cyber Centre notes that adding post-quantum clauses early maximizes system lifetimes, uses existing equipment refresh cycles, and avoids rushed procurement costs.",
      'Office of Management and Budget Memorandum M-26-15 requires federal agencies to prioritize incompatible systems for replacement or decommissioning.',
      'The Cybersecurity and Infrastructure Security Agency (CISA) advises buying only post-quantum capable products where widely available and updating contracts for timely upgrades.',
    ],
  },
  {
    section: 'working-together',
    id: 'you-map-third-party-cryptographic-dependencies-without',
    question: 'How do you map third-party cryptographic dependencies without code access?',
    answer: [
      'Organizations without vendor source code map third-party cryptography by combining network traffic scanning, data flow mapping, and direct vendor disclosures.',
      'The National Institute of Standards and Technology (NIST) describes real-time and passive network scanning across cloud and local networks to inspect Transport Layer Security connections and certificates.',
      'The UK National Cyber Security Centre advises mapping systems that process data and checking that managed service providers assess the services they deliver.',
      'Because scanners miss embedded cryptography inside products, CISA, NSA, and NIST advise requesting vendor lists, while OMB recommends storing discovery data in a Cryptographic Bill of Materials.',
    ],
  },
  {
    section: 'working-together',
    id: 'happens-key-vendor-misses-post-quantum-delivery',
    question: 'What happens if a key vendor misses its post-quantum delivery date?',
    answer: [
      'A delayed vendor can stall connected systems, forcing organizations to deploy compensating controls, replace the platform, or formally accept the remaining risk.',
      'The General Services Administration notes that interconnected cryptography means one system unable to migrate can prevent other systems from migrating.',
      "Canada's Cyber Centre advises that to meet milestones when a system cannot upgrade, teams may isolate it on the network or tunnel traffic inside post-quantum encryption.",
      'A NIST draft says compensating controls should come with an explanation of equivalent protection, and the UK NCSC lists switching platforms, retiring services, or tolerating the risk.',
    ],
  },
  {
    section: 'working-together',
    id: 'vendors-quantum-ready-pqc-capable-label-guarantee',
    question: "What does a vendor's 'quantum-ready' or 'PQC-capable' label guarantee in practice?",
    answer: [
      "Labels such as quantum-ready or PQC-capable do not guarantee full quantum resistance or certified compliance across a product's features.",
      'CISA notes that most categories on its PQC-capable product list only cover key exchange and lack post-quantum digital signatures, so they are not fully quantum resistant.',
      "NIST's Cryptographic Module Validation Program treats non-validated cryptography as unprotected plaintext and limits official FIPS 140-3 validation claims to active or historical certificates on its public registry.",
      "Instead of trusting broad labels, CISA, NSA, and Australia's cyber agency advise asking vendor-neutral questions about cryptographic transparency and transition timelines.",
    ],
  },
  {
    section: 'working-together',
    id: 'questions-separate-genuine-cloud-saas-post-quantum',
    question:
      'What questions separate genuine cloud and SaaS post-quantum roadmaps from marketing claims?',
    answer: [
      'CISA, NSA, and NIST advise asking cloud and software vendors for a written roadmap charting timelines for testing and integrating post-quantum algorithms, plus how customers enable them.',
      'When a vendor claims FIPS 140-3 compliance, meaning adherence to the federal cryptographic module standard, NIST advises requesting the official validation certificate number instead of accepting self-declared claims.',
      'The U.S. General Services Administration adds that vendors without formal validation should explain how they meet testing requirements and show crypto-agility, meaning the ability to swap algorithms later.',
      "Joint guidance from CISA, NSA, and Australia's cyber agency uses vendor-neutral questions to verify whether suppliers understand quantum risks and stay transparent about their cryptography.",
    ],
  },
  {
    section: 'working-together',
    id: 'organization-simply-wait-cloud-providers-operating-system',
    question:
      'Can an organization simply wait for cloud providers and operating system vendors to enable post-quantum encryption?',
    answer: [
      'Waiting for automatic updates works mainly for small and medium organizations using standard browsers, operating systems, and mobile devices, according to the UK National Cyber Security Centre.',
      'Amazon Web Services states that it delivers post-quantum encryption under a shared responsibility model, enabling some features automatically while leaving other options for customers to implement.',
      'CISA, NSA, and NIST note that enabling cloud post-quantum encryption can still require configuration changes or application updates, and custom-built technologies require separate risk assessment and migration.',
      'The UK National Cyber Security Centre adds that organizations should test not only individual system updates but also interoperability, meaning smooth operation with connected services.',
    ],
  },
]

// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cbom-context',
    id: 'cbom-tell-sensitive-data-key-protects',
    question: 'Can a CBOM tell what sensitive data a key protects?',
    answer: [
      'A standard Cryptography Bill of Materials (CBOM) records that a key exists and its technical properties, not what sensitive data it protects.',
      'To capture fields outside the standard, CycloneDX lets teams add custom name and value properties directly to a component.',
      'CISA, NSA, and NIST advise correlating cryptographic inventories with existing asset and identity inventories to map which systems protect sensitive datasets.',
      'NIST SP 1800-38B notes that organizations then prioritize discovered cryptographic components using a risk management process informed by data sensitivity over time.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'automated-tool-achieve-100-cryptographic-discovery-across',
    question:
      'Can an automated tool achieve 100% cryptographic discovery across mainframes, OT devices, and custom C code?',
    answer: [
      'No single automated discovery tool finds every cryptographic use across legacy systems, operational technology (OT) devices, and custom code.',
      'CISA, NSA, and NIST warn that discovery tools may miss embedded cryptography inside products and advise asking vendors for lists of embedded cryptography.',
      'The UK National Cyber Security Centre notes that industrial OT devices can use proprietary protocols and advises combining top-down architectural reviews with low-level network exploration.',
      'NIST SP 1800-38B notes that multiple discovery products may be necessary, while the Canadian Cyber Centre advises paying close attention to custom in-house software.',
    ],
  },
  {
    section: 'cbom-verify',
    id: 'own-cryptographic-inventory-across-security-developers-opera',
    question:
      'Who should own the cryptographic inventory across security, developers, IT operations, and compliance?',
    answer: [
      'CISA, NSA, and NIST advise that a project team lead creation of the cryptographic inventory, so ownership is shared rather than held by one department.',
      'CISA, NSA, and NIST state that the project team should include cybersecurity and privacy risk managers to prioritize which assets face the greatest quantum risk.',
      'Those agencies also state that IT and operational technology procurement experts should lead vendor engagement, while NIST SP 1800-38B has developers review and update flagged code.',
      'NIST SP 1800-38B connects discovered cryptographic assets to governance, risk, and compliance platforms, and CISA, NSA, and NIST advise feeding the inventory into risk assessment.',
    ],
  },
  {
    section: 'cbom-verify',
    id: 'own-updating-cryptographic-inventory-across-platform-teams',
    question:
      'Who should own updating the cryptographic inventory across platform teams, app developers, and InfoSec?',
    answer: [
      'Ongoing inventory maintenance is a shared responsibility across security leadership, technical leads, automated platform tooling, and system owners rather than a single team.',
      'The Office of Management and Budget states that security executives are accountable for prioritization, risk acceptance, and resources rather than owning the entire effort alone.',
      'Under Executive Order 14412 and Office of Management and Budget guidance, a dedicated migration or technical lead oversees the inventory while automated code and network scanners maintain it.',
      'In that same allocation model, application and system owners are responsible for implementing quantum-resistant and easily updatable cryptography in the systems they run.',
    ],
  },
  {
    section: 'cbom-verify',
    id: 'buyers-ask-saas-appliance-vendors-refuse-share',
    question:
      'What can buyers ask SaaS and appliance vendors who refuse to share source code or a CBOM?',
    answer: [
      'When commercial software or Software as a Service (SaaS) hides its cryptography, CISA notes that buyers may need to ask vendors directly for algorithms and key lengths.',
      'CISA, the Australian Cyber Security Centre, and NSA also publish vendor-neutral questions to check cryptographic transparency, quantum risk awareness, and transition plans.',
      'The General Services Administration notes that buyers can check NIST Cryptographic Module Validation Program (CMVP) certificates, or ask uncertified vendors to show how they meet those requirements.',
      'CISA, NSA, and NIST further advise requesting migration roadmaps with testing timelines, asking cloud providers how updates are enabled, and updating contracts to require post-quantum upgrades.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'besides-quantum-computers-cbom-help-day-day',
    question:
      'Besides quantum computers, how does a CBOM help day to day when a cipher or library breaks?',
    answer: [
      'OWASP CycloneDX states that a Cryptography Bill of Materials (CBOM) helps teams locate weak algorithms and flawed implementations so they can prioritize fixes when cryptography breaks.',
      'Because a CBOM maps which applications use algorithms implemented by specific cryptographic libraries, OWASP CycloneDX notes it shows the real impact of a vulnerable library.',
      'OWASP CycloneDX also states that tracking asset lifecycles and expiration dates in a CBOM helps prevent service outages from expired certificates.',
      'In addition, OWASP CycloneDX notes that recording usage, metadata, and security certifications such as FIPS 140-3 supports proactive monitoring and streamlines compliance audits.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'cryptographic-inventory-same-thing-as-cbom',
    question: 'Is a cryptographic inventory the same thing as a CBOM?',
    answer: [
      "No, a cryptographic inventory is an organization's broader record of its cryptography for risk management, while a Cryptography Bill of Materials (CBOM) is a standardized asset format.",
      'NIST explains that a cryptographic inventory supports overall cybersecurity risk management, helps apply cryptographic policy, and informs migrations to post-quantum cryptography, which resists quantum computer attacks.',
      'OWASP CycloneDX states that a CBOM models cryptographic assets in a structured object format, and NIST notes that CBOMs describe those assets and dependencies to benefit inventory activities.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'generating-cyclonedx-cbom-make-software-officially-quantum',
    question: 'Does generating a CycloneDX CBOM make software officially quantum-safe?',
    answer: [
      'No, generating a CycloneDX Cryptography Bill of Materials (CBOM) only catalogs cryptographic assets and does not make software officially quantum-safe, meaning protected against future quantum computer attacks.',
      'OWASP CycloneDX explains that a CBOM helps organizations check compliance with cryptographic policies and spot vulnerable components that still need mitigation or replacement.',
      'CISA, NSA, and NIST state that protecting against quantum threats requires updating, replacing, or altering vulnerable public-key products, protocols, and services to use post-quantum algorithms.',
      'OWASP CycloneDX also notes that formal cryptographic certifications such as FIPS 140-3 require separate certification processes, which a CBOM merely records rather than grants.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'generating-cbom-make-systems-crypto-agile-post',
    question: 'Does generating a CBOM make systems crypto-agile or post-quantum ready?',
    answer: [
      'No, generating a Cryptography Bill of Materials (CBOM) only documents existing cryptography and does not automatically make systems crypto-agile, meaning able to swap cryptographic algorithms quickly.',
      'OWASP CycloneDX states that it designed CBOM as a starting point for mitigation by helping organizations understand their cryptographic assets and assess their risk posture.',
      'NIST explains that achieving cryptographic agility requires designing systems, user interfaces, and application programming interfaces so underlying libraries and hardware can support new algorithms and key sizes.',
      'CISA, NSA, and NIST add that becoming ready for post-quantum algorithms also requires updating, replacing, or altering vulnerable public-key products, protocols, and services.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'full-cbom-different-from-certificate-management-tool',
    question: 'How is a full CBOM different from a certificate management tool?',
    answer: [
      'A certificate management tool tracks digital certificates used to verify public keys, whereas a full Cryptography Bill of Materials (CBOM) models every cryptographic asset across software.',
      'OWASP CycloneDX explains that a CBOM represents algorithms, protocols, certificates, and related material such as private keys, secret keys, tokens, secrets, and passwords.',
      'OWASP CycloneDX adds that a CBOM covers symmetric encryption, hash functions, digital signatures, and public-key encryption, and maps which libraries implement them and which applications use them.',
      'In CycloneDX, certificate lifecycle states are captured as one part of the broader CBOM record alongside those algorithms, keys, protocols, and dependencies.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'dora-treat-cryptographic-inventory-algorithm-updates-during',
    question:
      'How does DORA treat cryptographic inventory and algorithm updates during inspections?',
    answer: [
      'Under the EU Digital Operational Resilience Act technical standards, financial entities must keep an up-to-date register of certificates and certificate-storing devices for critical or important systems.',
      'Their encryption policies must also include provisions to update or change cryptographic technology based on developments in cryptanalysis, the study of breaking cryptography.',
      'Where a financial entity cannot update its cryptographic technology, it must adopt mitigation and monitoring measures, record them, and provide a reasoned explanation.',
      'For supervisory reviews, financial entities must document a risk management framework review report in a searchable electronic format and send it to regulators upon request.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'inventory-migration-milestones-eu-post-quantum-roadmap',
    question:
      'What inventory and migration milestones does the EU post-quantum roadmap set for 2026 versus 2030?',
    answer: [
      'The EU coordinated roadmap sets end-of-2026 milestones for starting inventories and national plans, and end-of-2030 milestones for finishing high-risk transitions to quantum-resistant cryptography.',
      'By 31 December 2026, Member States should support mature cryptographic asset management, build dependency maps, run quantum risk analysis, and launch initial transition pilots.',
      'By 31 December 2030, high-risk systems should finish moving to post-quantum cryptography, medium-risk pilots should be complete, and quantum-safe upgrades should be enabled by default.',
      'The NIS Cooperation Group adds that inventory work is iterative and continues alongside high-risk migration, requiring constant review and updates.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'manual-spreadsheet-cryptographic-inventories-drift-out-date',
    question:
      'Why do manual spreadsheet cryptographic inventories drift out of date even with quarterly updates?',
    answer: [
      'Manual spreadsheets drift out of date because teams rarely see every hidden cryptographic dependency across deployed apps, libraries, and changing services.',
      'CISA, NSA, and NIST note that organizations often lack visibility into how broadly public-key encryption is embedded across their deployed products, applications, and services.',
      'Microsoft states that a cryptographic inventory should not be a one-time spreadsheet, because large engineering estates need continuous, repeatable automated scans as services change.',
      'NIST demonstrates automated code scans on each pull request, and Microsoft advises periodically reassessing deployed services so the inventory evolves with the environment.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'us-nist-nsa-cnsa-2-0-deadlines',
    question:
      'What are the US NIST and NSA CNSA 2.0 deadlines for cryptographic inventories and post-quantum migration?',
    answer: [
      'NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030, meaning it is phased out, and disallow it under NIST standards after 2035.',
      'NIST IR 8547 urges organizations to start cryptographic inventories now, while the most sensitive federal systems face December 31, 2030 key-establishment and December 31, 2031 signature deadlines.',
      "For National Security Systems, NSA's Commercial National Security Algorithm Suite 2.0 requires quantum-resistant algorithms in all new acquisitions by January 1, 2027.",
      'For these systems, unless exempted, NSA requires phasing out equipment that cannot support CNSA 2.0 by December 31, 2030, and using CNSA 2.0 by December 31, 2031.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'eu-post-quantum-roadmaps-end-2026-milestone',
    question:
      "Do the EU post-quantum roadmap's end-of-2026 milestone or DORA legally bind private financial firms?",
    answer: [
      'The EU post-quantum roadmap gives high-level recommendations for Member States, whereas the Digital Operational Resilience Act (DORA) is an EU regulation binding financial firms.',
      'DORA took effect on 17 January 2025 for banks, insurance companies, investment firms, and other financial entities across the European Union.',
      'DORA requires covered firms to adopt cybersecurity risk management including state-of-the-art cryptography, and management bodies can be held liable for failing to comply.',
      'Under DORA technical standards, financial entities must document encryption and key-lifecycle policies and keep an up-to-date register of certificates and certificate-storing devices for critical functions.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'uk-ncsc-expect-organizations-finish-by-2028',
    question: 'What does the UK NCSC expect organizations to finish by 2028?',
    answer: [
      'By 2028, the UK National Cyber Security Centre (NCSC) expects organizations to define migration goals, complete a full discovery exercise, and build an initial migration plan.',
      'During discovery, organizations assess which services and infrastructure rely on cryptography that needs upgrading to post-quantum cryptography (PQC), meaning algorithms designed to resist quantum computers.',
      "The NCSC notes that this stage is not meant to be a formal asset register of every item, because understanding each system's nature comes first.",
      'Later NCSC target dates call for finishing highest-priority migrations and refining the roadmap by 2031, then completing migration of all systems, services, and products by 2035.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'pci-dss-4-0-requirement-12-3',
    question:
      'Does PCI DSS 4.0 requirement 12.3.3 already require a cryptographic inventory for audits?',
    answer: [
      'Yes, Payment Card Industry Data Security Standard (PCI DSS) requirement 12.3.3 already requires validated organizations to keep an up-to-date inventory of encryption cipher suites and protocols.',
      'Those new PCI DSS 4.0 requirements took effect on 31 March 2025, and version 4.0.1 is now the active standard after version 4.0 retired.',
      'Under requirement 12.3.3, organizations must also monitor industry trends on whether those encryption methods remain viable and keep a documented response plan for vulnerabilities.',
      'OWASP CycloneDX states that a cryptography bill of materials (CBOM), a structured inventory of cryptographic assets, helps organizations catalog those resources for compliance and audits.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'any-law-forcing-non-bank-non-defense',
    question: 'Is any law forcing non-bank, non-defense commercial companies to build a CBOM yet?',
    answer: [
      'No, current United States and European Union post-quantum frameworks treat a cryptography bill of materials (CBOM) as guidance or recommended format rather than a general commercial law.',
      'In the United States, Executive Order 14412 directs agencies to release public CBOM guidance and instructs procurement officials to propose post-quantum compliance rules for covered federal contractors.',
      'In Europe, the NIS Cooperation Group roadmap provides initial guidance for Member States and recommends CBOM as a standard format for cryptographic inventories.',
      'Outside statute, companies validating against the Payment Card Industry Data Security Standard (PCI DSS) must keep an up-to-date inventory of cryptographic cipher suites and protocols.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'sbom-not-enough-own-cbom-different',
    question: 'Why is an SBOM not enough on its own, and how is a CBOM different?',
    answer: [
      'A software bill of materials (SBOM) lists software components and supply chain relationships, whereas a cryptography bill of materials (CBOM) extends it to describe cryptographic assets.',
      'OWASP CycloneDX explains that listing a cryptographic library that implements an algorithm does not show whether that implementation is actually in use.',
      'A CBOM captures cryptographic assets including algorithms, keys, protocols, and certificates inside a standardized model.',
      'OWASP CycloneDX also notes that CBOM records algorithm details such as parameter sets, modes of operation, and key lengths.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'cboms-urgently-needed-now-after-decades-using',
    question: 'Why are CBOMs urgently needed now after decades of using encryption?',
    answer: [
      'Earlier cryptographic updates phased out individual algorithms or raised key sizes, whereas future quantum computers threaten standard public-key algorithms worldwide at an unprecedented scale.',
      'Public-key cryptography, which secures network communications and digital identities, is now embedded across products, applications, and services, leaving many organizations unaware of their dependencies.',
      'NIST notes that almost all information systems lack cryptographic agility, the ability to adopt new algorithms rapidly without major infrastructure changes.',
      'A Cryptography Bill of Materials, or CBOM, extends a software component list to catalog algorithms, keys, certificates, and dependencies so organizations can manage quantum-safe transitions.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'inventory-cryptography-today-instead-waiting-aws-microsoft',
    question:
      'Why inventory cryptography today instead of waiting for AWS or Microsoft to patch it?',
    answer: [
      'Cloud providers do not patch every cryptographic layer automatically, and attackers can already collect encrypted data today to decrypt later once quantum computers mature.',
      'NIST reports that moving from algorithm standardization to full system integration can take 10 to 20 years, so organizations should begin cryptographic inventories now.',
      'AWS states that under its shared responsibility model, which divides security duties, customers still patch applications, update clients, and enable post-quantum policies on customer-owned load balancers.',
      'Microsoft states that while it manages underlying cloud infrastructure, customers always retain responsibility for encryption decisions, application configuration, code security, and deployed applications in infrastructure services.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'build-cryptographic-inventory-now-quantum-computers-break',
    question:
      'Why build a cryptographic inventory now if quantum computers that can break RSA are years away?',
    answer: [
      'Organizations need a cryptographic inventory now because attackers can already record encrypted data to decrypt later, and replacing embedded cryptography takes many years.',
      'CISA, NSA, and NIST warn that threat actors could already be targeting long-lived sensitive data in harvest now, decrypt later operations.',
      'NIST notes that past cryptographic transitions took 10 to 20 years because building, procuring, and integrating new algorithms across complex systems is slow.',
      'Because organizations often lack visibility into embedded cryptography, CISA, NSA, and NIST recommend building inventories now to prioritize upgrades before upcoming migration deadlines.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'sandboxaq-aqtive-guard-keyfactor-cipherinsights-ibm-quantum',
    question:
      'How do SandboxAQ AQtive Guard, Keyfactor CipherInsights, and IBM Quantum Safe Explorer differ in what they scan?',
    answer: [
      'SandboxAQ documents that AQtive Guard combines runtime tracers for Java, Python, .NET, OpenSSL, and hardware security module calls with filesystem, container image, Java bytecode, and network packet scanners.',
      'Keyfactor states that CipherInsights passively monitors live network traffic to detect weak or outdated protocols, self-signed certificates, unencrypted traffic, and other cryptographic risks.',
      'Keyfactor states that its AgileSec platform provides cryptographic discovery across network endpoints, hosts, source code, artifact repositories, and systems that manage keys and certificates.',
      'IBM states that Quantum Safe Explorer identifies cryptographic artifacts in source code and configurations, and supports Java, Python, C, C++, C#, Go, and Dart.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'enforcing-tls-1-3-at-edge-load',
    question:
      'Is enforcing TLS 1.3 at the edge load balancer enough without an internal cryptographic inventory?',
    answer: [
      'No, enforcing Transport Layer Security (TLS) 1.3 at the edge load balancer does not replace an internal cryptographic inventory.',
      'Organizations also use cryptography in internal services, stored data at rest, software code signing, and protocols like Secure Shell (SSH) and Internet Protocol Security (IPsec).',
      'TLS and other network protocols often still rely on classical cryptographic algorithms that are vulnerable to quantum attacks until they are updated to post-quantum cryptography.',
      'NIST Zero Trust guidance adds that perimeter security alone is insufficient because attackers who breach the perimeter can move laterally inside the network.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'systems-scanned-first-organization-cannot-inspect-everything',
    question:
      'Which systems should be scanned first when an organization cannot inspect everything at once?',
    answer: [
      'U.S. Office of Management and Budget guidance directs organizations to focus their initial cryptographic inventory on their most sensitive systems, high impact systems, and high value assets.',
      'That guidance also prioritizes systems holding data expected to stay sensitive in 2035 and Public Key Infrastructure (PKI), the certificate systems that control digital access.',
      'CISA, NSA, and NIST add that datasets with outside access face higher risk and advise identifying cryptography protecting the most sensitive datasets and critical processes.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'risk-leaving-undocumented-legacy-ciphers-internal-services',
    question:
      'What is the risk of leaving undocumented legacy ciphers on internal services not exposed to the internet?',
    answer: [
      'Leaving undocumented legacy ciphers on internal services exposes internal traffic to attackers who breach the network perimeter and move laterally inside.',
      'NIST cryptographic discovery guidance notes that attackers inside a network can abuse internal networking protocols to intercept traffic and automatically collect internal data.',
      'CISA guidance adds that legacy devices often carry more unmitigated vulnerabilities and unknown risks, while legacy systems often rely on implicit trust that conflicts with zero trust.',
      'The UK National Cyber Security Centre warns that haphazardly evolved cryptography in older systems makes discovering components and executing post-quantum migration strategies harder.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'many-months-realistically-take-large-enterprise-finish',
    question:
      'How many months does it realistically take a large enterprise to finish its first cryptographic inventory?',
    answer: [
      'Government benchmarks suggest roughly six months for an initial prioritized inventory and two to three years for full estate discovery and migration planning in large enterprises.',
      'Issued in November 2022, U.S. Memorandum M-23-02 gave federal agencies until May 2023 to submit an initial prioritized inventory and required annual updates through 2035.',
      'The UK National Cyber Security Centre expects large organizations running their own infrastructure to need two to three years for discovery, assessment, strategy, and an initial plan.',
      'The UK agency notes that cryptographic maturity varies across sectors, and CISA, NSA, and NIST warn that embedded product cryptography requires asking vendors directly.',
    ],
  },
  {
    section: 'cbom-why',
    id: 'website-using-tls-1-3-aes-256',
    question: 'Why does a website using TLS 1.3 and AES-256 still need a cryptographic inventory?',
    answer: [
      'Using TLS 1.3 and AES-256 does not by itself remove quantum risk, because TLS often still depends on vulnerable public-key cryptography and covers only part of an organization.',
      'NIST SP 1800-38B explains that contemporary TLS uses X.509 certificates and private keys relying on quantum-vulnerable signature and key exchange algorithms.',
      "NIST SP 1800-38B adds that Shor's algorithm on a quantum computer could break elliptic-curve Diffie-Hellman key exchange, letting an attacker recover the symmetric key protecting encrypted data.",
      'CISA, NSA, and NIST note that public-key dependencies also span internal applications, products, services, and digital signatures for software and firmware updates, making a full inventory necessary.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'network-discovery-tools-miss-east-west-traffic',
    question:
      'Why do network discovery tools miss east-west traffic, mutual TLS, and short-lived batch jobs?',
    answer: [
      'East-west traffic, which stays inside the enterprise perimeter, can bypass passive sensors placed at network boundaries, and protected network segments can also limit discovery.',
      'For mutual TLS, where clients also present certificates, TLS 1.3 encrypts certificate messages after ServerHello, hiding them from passive sensors.',
      'Active scanners also struggle with mutual TLS because servers requiring client authentication can abort the handshake with a certificate_required alert when a scanner lacks a client certificate.',
      'Short-lived batch jobs are missed when they run between scans, because active scans only find online hosts and passive monitoring only sees traffic sent during capture.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'nist-sp-1800-38-guide-automated-cryptographic',
    question:
      'What does NIST SP 1800-38 guide for automated cryptographic discovery, and is it mandatory?',
    answer: [
      'NIST SP 1800-38 is a voluntary cybersecurity practice guide and example architecture, not a mandatory standard or regulation with statutory authority.',
      'Volume B focuses on automated discovery tools that locate quantum-vulnerable public-key algorithms across an organization to build a cryptographic inventory for migration planning.',
      "The guide demonstrates a combined workflow using both active and passive discovery techniques to find vulnerable cryptographic assets across an organization's digital systems and codebases.",
      'To support automation, the project identified machine-readable XML or JSON reports from discovery platforms and integrated them into an enterprise-wide dashboard.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'passive-network-discovery-identify-tls-versions-cipher',
    question:
      'How does passive network discovery identify TLS versions and cipher suites without probing servers?',
    answer: [
      'Passive network discovery monitors a copy of live traffic without sending any probing packets to production servers.',
      'Sensors receive copied packets from a switch spanning port, which mirrors switch traffic, or from a network tap connected directly to the physical cable.',
      'Because Transport Layer Security (TLS) encrypts handshake messages only after ServerHello, the opening ClientHello and ServerHello messages remain readable in plaintext on the wire.',
      'From those readable messages, the sensor extracts the TLS version in supported_versions and the cipher suites, meaning the encryption and hash algorithms offered and chosen.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'often-networks-cloud-accounts-re-scanned-without',
    question:
      'How often should networks and cloud accounts be re-scanned without disrupting legacy devices?',
    answer: [
      'Scanning cadence depends on the environment, with CISA requiring federal agencies to run automated asset discovery every 7 days and vulnerability enumeration every 14 days.',
      'For software-defined cloud infrastructure, CISA lists application programming interface (API) queries alongside passive flow monitoring and log queries as alternatives to active scanning.',
      'Amazon Web Services states that AWS Config sends notifications whenever cloud resources are created, modified, or deleted, avoiding constant polling of each resource.',
      'To avoid destabilizing sensitive legacy or operational technology (OT) devices, NIST recommends scheduling active scans during planned outages or using passive discovery before targeted device queries.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'happens-organization-skips-cryptographic-inventory-starts-sw',
    question:
      'What happens if an organization skips cryptographic inventory and starts swapping RSA for post-quantum algorithms?',
    answer: [
      'Swapping RSA for post-quantum algorithms without an inventory risks breaking unmapped dependencies, misprioritizing sensitive data, and leaving hidden vulnerable cryptography behind.',
      'NIST warns that cryptographic algorithms generally cannot be replaced until all system components are ready, so algorithm replacement can be extremely disruptive.',
      'CISA, NSA, and NIST note that organizations often lack visibility into public-key dependencies across deployed products, and need an inventory to prioritize data targeted for future decryption.',
      'Because discovery tools may miss embedded cryptography inside third-party products, CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'where-organization-start-building-cryptographic-inventory-cm',
    question:
      'Where should an organization start building a cryptographic inventory when its CMDB is incomplete?',
    answer: [
      'An organization without a complete configuration management database (CMDB) can start top-down with its core services and most sensitive datasets rather than cataloging every individual item first.',
      'The UK National Cyber Security Centre explains that early discovery is not a formal asset register and instead focuses on understanding core services and architectural interdependencies.',
      'CISA, NSA, and NIST advise correlating cryptographic discovery with existing asset, identity, endpoint detection, and monitoring inventories while identifying externally accessible and critical datasets.',
      'To bootstrap visibility across networks, pipelines, and clouds, CISA lists passive flow monitoring, log queries, application programming interface (API) queries, and scanning continuous integration pipelines for cryptographic dependencies.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'static-cbom-tools-miss-algorithms-chosen-at',
    question: 'Why do static CBOM tools miss algorithms chosen at runtime?',
    answer: [
      'Static scanners inspect code without running it, so they can miss dynamically loaded code and may be unable to resolve algorithm arguments computed at runtime.',
      'The OWASP CycloneDX guide explains that hardcoding algorithms is becoming less common, because they are configured during deployment or negotiated in each network protocol session.',
      'Runtime environments can also load cryptographic providers (pluggable software modules that supply algorithm implementations) dynamically and set their preference order outside the application code.',
      'Capturing those runtime choices requires complementing static scans with operational inventories of runtime environments and configurations alongside network discovery of live services.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'static-source-scanning-compare-runtime-network-discovery',
    question: 'How does static source scanning compare to runtime and network discovery?',
    answer: [
      'Static source scanning analyzes all code without running it and flags vulnerable cryptography in development before code merges, but it can raise false alarms on benign code.',
      'Static source scanning can also miss third-party applications where source code is unavailable, dynamically loaded code, and algorithms chosen by deployment configuration or network negotiation.',
      'Runtime and network discovery observe actual cryptographic calls and live protocol traffic with fewer false alarms, tracing vulnerable protocols directly to running systems.',
      'However, dynamic discovery requires triggering code paths during execution and can miss dormant or rarely executed cryptography that never runs during observation.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'grepping-repository-algorithm-names-not-enough-instead',
    question: 'Why is grepping a repository for algorithm names not enough instead of a CBOM?',
    answer: [
      'Simple text searches miss indirect cryptography because developers often invoke algorithms through protocols like TLS, certificates, keys, or library defaults that never name the underlying mode or algorithm.',
      'Keyword and pattern matching also fails to parse structured cryptographic artifacts or extract key material, leaving out key sizes and exact algorithm variants needed to judge security.',
      'Unlike a plain text match, a CBOM distinguishes between libraries that merely implement an algorithm and applications that actually use it, while tracking component dependencies.',
      'Text searches in source repositories also miss runtime configurations and protocol negotiations that are decided during deployment rather than written in code.',
    ],
  },
  {
    section: 'cbom-estate',
    id: 'details-go-into-cbom-including-key-sizes',
    question:
      'What details go into a CBOM, including key sizes, certificates, and exact source lines?',
    answer: [
      'A cryptography bill of materials (CBOM) records far more than algorithm names, cataloging keys, protocols, and certificates, and it can include exact source locations.',
      'OWASP CycloneDX specifies recording algorithm versions, key lengths, protocol configurations, and certificate attributes so tools can evaluate actual security levels.',
      'OWASP CycloneDX also lets each component store evidence occurrences that capture the file path, line number, and a short code snippet.',
    ],
  },
  {
    section: 'cbom-estate',
    id: 'cbom-record-cryptographic-protocols-full-key-lifecycle',
    question: 'Does a CBOM record cryptographic protocols and full key lifecycle metadata?',
    answer: [
      'A CycloneDX cryptography bill of materials (CBOM) records both network protocols and key or certificate lifecycle states, rather than only static algorithms and cipher suites.',
      "OWASP CycloneDX protocol properties store each protocol's cipher suites and link every suite to the specific algorithms it uses.",
      'For cryptographic keys, OWASP CycloneDX tracks NIST SP 800-57 states from pre-activation through suspended, deactivated, compromised, and destroyed, along with creation, activation, update, and expiration timestamps.',
      'For certificates, OWASP CycloneDX records an array of predefined or custom states along with creation, activation, deactivation, revocation, and destruction timestamps.',
    ],
  },
  {
    section: 'cbom-estate',
    id: 'cbom-prevent-certificate-outages-find-weak-classical',
    question: 'How does a CBOM prevent certificate outages and find weak classical cryptography?',
    answer: [
      'Beyond quantum readiness, a cryptography bill of materials (CBOM) tracks expiring certificates and catalogs active algorithms to prevent outages and locate weak classical cryptography.',
      'OWASP CycloneDX notes that recording certificate lifecycles helps prevent service downtime from expired certificates, a common cause of major outages documented by NIST.',
      'Because a CBOM records exact algorithm variants, OWASP CycloneDX explains it distinguishes weak hash functions like SHA-1 from keyed message authentication like HMAC-SHA1 and flags flawed implementations.',
      'When a flaw is found in a cryptographic algorithm, its keys may be suspended, and NIST warns that delayed certificate replacement can cause outages or attacks.',
    ],
  },
  {
    section: 'cbom-formats',
    id: 'cbom-structured-cyclonedx-live-inside-sbom',
    question: 'How is a CBOM structured in CycloneDX, and can it live inside an SBOM?',
    answer: [
      'In OWASP CycloneDX, a cryptography bill of materials (CBOM) can live inside an existing software bill of materials (SBOM) or exist as a separate standalone file.',
      'OWASP CycloneDX stores each algorithm, key, protocol, or certificate in the standard components array using the cryptographic-asset component type and dedicated cryptographic properties.',
      'When published as a separate file, an SBOM can point to the external CBOM through external references or a BOM-Link, a standardized identifier for linking across BOM files.',
    ],
  },
  {
    section: 'cbom-formats',
    id: 'changed-cboms-cyclonedx-1-6-1-7',
    question:
      'What changed for CBOMs between CycloneDX 1.6 and 1.7, and which version should organizations adopt?',
    answer: [
      'CycloneDX 1.7 expands Cryptography Bill of Materials (CBOM) support with a Cryptography Registry and new schema fields, and OWASP CycloneDX lists 1.7 as the current release.',
      'OWASP CycloneDX introduced the Cryptography Registry in version 1.7 with standardized lists of algorithm families and elliptic curves to fix inconsistent naming across tools.',
      'CycloneDX 1.7 also adds typed links between cryptographic assets and registry identifiers while deprecating older CBOM fields from version 1.6.',
      'OWASP CycloneDX release notes direct adopters to use the newly added structures instead of deprecated fields, and CBOMkit-theia now writes CycloneDX 1.7 by default.',
    ],
  },
  {
    section: 'cbom-verify',
    id: 'cbom-list-actual-private-keys-passwords',
    question: 'Does a CBOM list actual private keys and passwords?',
    answer: [
      'Normally no: a Cryptography Bill of Materials (CBOM) records descriptive metadata about keys and credentials, not the actual private keys or passwords.',
      'OWASP CycloneDX explains that a CBOM maintains a detailed record of cryptographic assets, including their usage, expiration dates, and associated metadata.',
      'CBOMkit states that its scanner locates credentials such as API tokens and passwords without including their values in the report, and omits private key bytes.',
      'Because a CBOM still maps sensitive cryptographic details, OWASP CycloneDX allows separate authentication and authorization for dedicated CBOMs and supports Traffic Light Protocol sharing rules.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'programming-languages-cryptographic-libraries-open-source-cb',
    question:
      'Which programming languages and cryptographic libraries does open-source CBOMkit support well right now?',
    answer: [
      "CBOMkit's default builds scan Java, Python, and C# source code using Sonar Cryptography, while Go and C or C++ require custom builds.",
      'PQCA reports over 60 percent application programming interface (API) coverage for Java TLS, Bouncy Castle, .NET cryptography and TLS, Python cryptography, Java JCA, and Go standard crypto.',
      'PQCA reports lower coverage for Go extended crypto at 16.44 percent, Npgsql at 8.33 percent, and java-jwt at 7.41 percent.',
      'PQCA also notes that C and C++ OpenSSL rules cover only EVP digests and cipher selection so far, require sonar-cxx, and leave OpenSSL header macros unresolved.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'source-code-cbom-scanners-find-encryption-inside',
    question: 'How do source-code CBOM scanners find encryption inside large codebases?',
    answer: [
      'Source-code CBOM scanners convert source files into an abstract syntax tree (AST), a structured map of code elements, using language-specific parsers.',
      "PQCA's Sonar Cryptography scanner applies library-specific detection rules to match cryptographic function calls, object types, and constructors across that syntax tree.",
      'Those rules extract parameter values such as algorithm names and key bit sizes, follow dependent calls, and enrich findings with library defaults and standard object identifiers.',
      'Static code scanning cannot always see every algorithm in advance, because OWASP CycloneDX notes that agile systems increasingly configure algorithms at deployment or negotiate them per network session.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'you-keep-cbom-current-containers-spin-up',
    question: 'How do you keep a CBOM current when containers spin up and shut down every hour?',
    answer: [
      'In short-lived container environments, teams keep inventories fresh by generating CBOMs automatically during each immutable image build in continuous integration (CI) pipelines.',
      'Container scanners such as CBOMkit-theia can inspect Docker and Open Container Initiative (OCI) images directly in container registries whenever new versions are built.',
      'Because a static CBOM tracks a software release, OWASP CycloneDX defines Operations and Discovery bills of materials for running services, microservices, and configurations.',
      'Live passive network traffic monitoring and integrations with certificate authorities, key management systems, and hardware security modules then keep the operational inventory continuously updated.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'cbom-generation-plug-into-github-actions-sonarqube',
    question:
      'Can CBOM generation plug into GitHub Actions or SonarQube without making developers learn a new tool?',
    answer: [
      'Yes, teams can generate CBOMs inside existing SonarQube and GitHub Actions workflows without asking developers to learn a separate tool.',
      'For SonarQube, administrators install the Sonar Cryptography plugin, enable its Cryptographic Inventory rule in active quality profiles, and output CycloneDX cbom.json files during normal scans.',
      'For GitHub Actions, CBOMkit-action runs inside a standard workflow file, scans repository modules automatically, and uploads the resulting JSON CBOM files as a workflow artifact.',
      'NIST SP 1800-38B likewise demonstrates automated cryptography checks running through built-in cloud repository automation on every pull request.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'happens-container-image-scanner-finds-openssl-without',
    question:
      'What happens when a container image scanner finds OpenSSL without knowing which ciphers are actually called?',
    answer: [
      'A static image scan can show which algorithms OpenSSL supports without showing which ciphers the running application actually uses, which can produce false positives.',
      'Keyfactor notes that a static CBOM reflects built-in capabilities and cannot indicate whether an organization uses SHA-1 or SHA-256 when both algorithms are supported.',
      'To narrow down active exposure, tools such as CBOMkit-theia inspect OpenSSL configuration files to extract the Transport Layer Security (TLS) versions and cipher suites enabled.',
      'SandboxAQ documents that dynamic tracers like its OpenSSL Tracer log active library calls from running applications, while network analyzers parse handshakes actually used in transit.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'passive-network-sensors-identify-encryption-algorithms-witho',
    question:
      'How do passive network sensors identify encryption algorithms without decrypting traffic?',
    answer: [
      'Passive network sensors inspect mirrored network traffic to read unencrypted protocol negotiation messages sent before encryption starts.',
      'In Transport Layer Security (TLS) 1.3, the initial key exchange selects cryptographic parameters before encryption begins, with the server picking one cipher suite from ClientHello.',
      'In Secure Shell (SSH), both sides exchange SSH_MSG_KEXINIT packets listing supported algorithms in preference order before new keys take effect after SSH_MSG_NEWKEYS.',
      'In Internet Key Exchange version 2 (IKEv2), the first IKE_SA_INIT message pair negotiates cryptographic algorithms before subsequent messages are encrypted using those negotiated keys.',
    ],
  },
  {
    section: 'cbom-discovery',
    id: 'static-scanners-trace-crypto-calls-through-wrappers',
    question: 'How do static scanners trace crypto calls through wrappers and Java JCA?',
    answer: [
      'Static analysis tools such as CryptoGuard build a call graph (a map of which functions call others) and run interprocedural dataflow analysis to trace values across methods.',
      'PQCA documents that the Sonar Cryptography Plugin starts from library function calls or constructors and applies dependent detection rules to extract cryptographic values from their parameters.',
      "For Java's Java Cryptography Architecture (JCA, Java's standard cryptographic framework), static tools track calls to engine classes like Cipher and MessageDigest, where algorithms are passed as arguments.",
      'However, Oracle documents that JCA providers can be added dynamically and ordered in the runtime environment, so source code alone may not show which provider implementation runs.',
    ],
  },
]

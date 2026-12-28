// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ami-and-field-lifecycles',
    id: 'pre-shared-aes-256-symmetric-keys-compare',
    question:
      'How do pre-shared AES-256 symmetric keys compare to post-quantum public-key certificates for smart meters at scale?',
    answer: [
      'Symmetric encryption (using one shared secret key like AES) resists quantum attacks without large handshakes, whereas pre-placed symmetric keys create significant key management challenges at scale.',
      'UK National Cyber Security Centre guidance says symmetric algorithms like AES remain usable, but pre-placed symmetric keys are not suitable as a general-purpose solution for Internet communications.',
      'NIST IR 8547 explains that symmetric algorithms share one secret key, and NISTIR 7628 warns that managing keys across millions of meters poses major challenges.',
      'By contrast, an IETF draft notes that post-quantum public-key schemes avoid shared-secret distribution but carry keys and signatures orders of magnitude larger, forcing fragmentation on small-frame mesh links.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'signing-substation-relay-smart-meter-firmware-stateful',
    question:
      'For signing substation relay and smart meter firmware, is stateful LMS or XMSS better than ML-DSA or SLH-DSA?',
    answer: [
      'Stateful hash-based schemes like LMS and XMSS are well suited to constrained firmware verification, provided the signing system strictly tracks every one-time key state.',
      'An IETF draft notes that LMS and XMSS offer efficient verification and well-understood hash security for constrained devices, though reusing a one-time key enables signature forgeries.',
      'wolfSSL reports that stateless SLH-DSA has much larger signatures and slower verification than LMS and XMSS, while NIST SP 800-208 notes stateful schemes fit long-lived firmware updates.',
      'By contrast, NIST IR 8547 notes that stateful schemes are not for general use, whereas lattice-based ML-DSA (FIPS 204) serves as a general-purpose stateless signature standard.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'designing-new-ied-today-use-hardware-secure',
    question:
      'When designing a new IED today, should it use a hardware secure element or an FPGA offload for future PQC updates?',
    answer: [
      'For long-lived intelligent electronic devices, field-programmable gate arrays (FPGAs, chips whose hardware logic can be reconfigured after deployment) offer greater future algorithm agility than fixed secure chips.',
      'NIST CSWP 39 explains that functions built into fixed integrated circuits protect keys well, yet the chip must be replaced whenever algorithms need to change.',
      'NIST CSWP 39 adds that FPGAs are an exception to this immutability because they allow hardware reconfiguration after deployment.',
      'For constrained controllers, an IETF draft notes that ultra-constrained devices may offload post-quantum operations to dedicated cryptographic modules, while devices overall should support reconfiguring cryptographic profiles via firmware.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'utilities-secure-20-year-old-protection-relays',
    question:
      'How can utilities secure 20-year-old protection relays using gateways or bump-in-the-wire wrappers?',
    answer: [
      'Legacy protection relays that cannot run post-quantum algorithms can be wrapped behind a dedicated cryptographic gateway (an inline bump-in-the-wire device that handles modern encryption externally).',
      'NIST CSWP 39 states that centralizing cryptography in a gateway lets operators enforce policies, rotate keys, and deploy new algorithms without modifying legacy components.',
      'To protect isolated legacy relays, NIST SP 800-82r3 recommends segmenting operational networks using virtual local area networks (VLANs) or physically separate switches for high-criticality safety systems.',
      'NIST SP 800-82r3 also cautions that adding encryption introduces latency and may not suit every operational technology communication channel, requiring careful timing validation.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'smart-meter-remote-disconnect-switches-special-target',
    question:
      'Why are smart meter remote disconnect switches a special target once quantum computers break ECDSA?',
    answer: [
      'Remote disconnect switches are a high-impact target because, where commands rely on elliptic-curve signatures, breaking those signatures could let an attacker forge disconnects and cut off customers.',
      'NISTIR 7628 notes that utilities send operational disconnect commands to electric smart meters and warns that meter reports help identify unauthorized disconnects.',
      'The UK National Cyber Security Centre explains that a quantum computer capable of breaking conventional public-key cryptography will allow an attacker to forge signed information.',
      'To reduce exposure, UK NCSC notes symmetric encryption like AES resists quantum attacks, and NIST CSWP 39 describes external cryptographic gateways that enforce updated algorithms.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'firmware-signing-biggest-quantum-risk-smart-meters',
    question:
      'Why is firmware signing the biggest quantum risk for smart meters with 15-to-20-year lifespans?',
    answer: [
      'Firmware signing is a leading quantum risk for long-lived smart meters because verification code is hard to change after deployment and forged updates can compromise the entire device.',
      'NIST SP 800-208 notes that constrained devices deployed soon will operate for decades, and changing their firmware signature verification code after deployment may be impractical.',
      'An IETF draft warns that if firmware verification relies on RSA or ECDSA, future quantum computers could let attackers forge signatures and distribute malicious firmware.',
      'That draft adds that compromising the update mechanism lets an attacker inject malicious firmware and undermine all other security properties of the device.',
    ],
  },
  {
    section: 'ami-and-field-lifecycles',
    id: 'post-quantum-cryptography-have-residential-smart-meter',
    question: 'What does post-quantum cryptography have to do with a residential smart meter?',
    answer: [
      'Post-quantum cryptography, which uses math resistant to quantum computers, protects the encryption keys guarding household usage records, billing data, and remote disconnect controls on smart meters.',
      'NIST explains that smart meters collect detailed electricity usage data electronically, creating consumer privacy and surveillance risks if communications are exposed.',
      'Landis+Gyr states that if smart meter encryption keys are cracked, attackers could manipulate billing data or disrupt utility control systems.',
      'NIST also notes that utilities send remote operational commands, such as disconnect or reconnect orders, directly to residential electric smart meters.',
    ],
  },
  {
    section: 'grid-threat-model',
    id: 'quantum-computers-matter-substations-behind-nerc-cip',
    question:
      'Why do quantum computers matter to substations behind NERC CIP electronic security perimeters?',
    answer: [
      'Quantum computers still matter because NERC CIP electronic security perimeters, which are controlled network boundaries, allow routable traffic, remote access, and software updates across controlled access points.',
      'NERC CIP-005-7 requires all external routable connectivity to pass through an identified Electronic Access Point rather than eliminating external connections altogether.',
      'CISA explains that operational technology remains vulnerable through IT connections and dependencies on public-key encryption, digital signatures, and identity and access management.',
      'CISA specifically warns that quantum attacks could forge public-key Secure Boot checks and firmware update signatures, allowing persistent malware inside isolated industrial systems.',
    ],
  },
  {
    section: 'grid-threat-model',
    id: 'worry-about-quantum-computers-today-substation-telemetry',
    question:
      'Why worry about quantum computers today if substation telemetry is only useful for seconds?',
    answer: [
      'Short-lived telemetry has lower secrecy value alone, but utilities still face long-lived credential exposure, critical command integrity risks, and multi-decade hardware replacement timelines.',
      'CISA notes that even when operational confidentiality matters less, harvested traffic can still expose device credentials, network details, and proprietary control designs.',
      'The UK National Cyber Security Centre explains that while sensor confidentiality may be less critical, data integrity is vital because forged commands or readings can cause failures.',
      'NIST adds that devices unable to update signature verification code after manufacture need quantum-resistant code signing early, because full cryptographic transitions historically take 10 to 20 years.',
    ],
  },
  {
    section: 'grid-threat-model',
    id: 'utilities-build-cryptographic-inventory-air-gapped-substatio',
    question:
      'How can utilities build a cryptographic inventory in air-gapped substations without active scans?',
    answer: [
      'Utilities can build a substation cryptographic inventory safely by combining passive network traffic capture with offline file analysis and direct vendor inquiries.',
      'NIST SP 800-82r3 explains that operational technology monitoring typically deploys on boundary devices using switched port analyzer (SPAN) mirror ports or passive network taps.',
      'NIST SP 1800-38B notes that captured network traffic files can be exported and uploaded for offline asynchronous analysis, alongside configuration reviews and cryptographic bills of materials.',
      'CISA, NSA, and NIST advise cataloging software and firmware signing systems and engaging supply chain vendors to identify embedded cryptography that network sensors cannot observe.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'utilities-manage-nerc-cip-010-baseline-reviews',
    question:
      'How can utilities manage NERC CIP-010 baseline reviews during hybrid PQC firmware rollouts?',
    answer: [
      'Utilities can reduce review overhead by grouping identical device baselines, tracking changes in automated asset management systems, testing in lab environments, and aligning rollouts with scheduled maintenance.',
      'NERC CIP-010-4 allows utilities to develop baseline configurations individually or by group and accept automated asset management system records as compliance evidence.',
      'Under CIP-010-4, utilities must test baseline deviations in a test environment where feasible for High Impact systems and update baseline documentation within 30 calendar days.',
      'The UK National Cyber Security Centre adds that physical infrastructure cryptography upgrades should coincide as far as possible with planned maintenance and routine improvements.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'nsa-cnsa-2-0-timelines-firmware-signing',
    question:
      'Do NSA CNSA 2.0 timelines for firmware signing and network gear apply to electric utilities?',
    answer: [
      'No, NSA Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) timelines are mandatory only for US National Security Systems, not commercial electric utilities.',
      "CISA explains that NSA's CNSA 2.0 FAQ defines requirements for National Security Systems and provides recommended guidance for defense agencies and the Defense Industrial Base.",
      'OWASP CycloneDX notes that CNSA 2.0 targets National Security Systems firmware and software signing to exclusively use quantum-resistant algorithms by 2030.',
      'Commercial utilities can still learn from these timelines, because CISA, NSA, and NIST encourage organizations to discuss post-quantum migration roadmaps with their technology vendors.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'eu-nis2-directive-enisa-post-quantum-roadmaps',
    question:
      'How do the EU NIS2 Directive and ENISA post-quantum roadmaps affect European DSOs and TSOs before 2030?',
    answer: [
      'Between now and 2030, European electricity distribution and transmission operators under NIS2 are expected to inventory cryptographic assets, engage suppliers, assess quantum risks, and migrate high-risk systems.',
      'The EU NIS Cooperation Group states that NIS2 entities, including critical infrastructure providers, should build cryptographic inventories and dependency maps, involve suppliers, and perform quantum risk analyses.',
      'The EU Post-Quantum Cryptography Roadmap recommends transitioning all high-risk use cases and enabling quantum-safe software and firmware upgrades by default by the end of 2030.',
      'The EU Agency for Cybersecurity (ENISA) supports this transition with technical studies on post-quantum standards, risk assessments, and protocol integration alongside national roadmaps due by end 2026.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'cryptographic-bill-materials-cbom-utilities-need-one',
    question:
      'What is a Cryptographic Bill of Materials (CBOM), and why do utilities need one before upgrading?',
    answer: [
      'A Cryptographic Bill of Materials (CBOM) is a structured inventory listing cryptographic algorithms, keys, certificates, and their software dependencies across a system.',
      'OWASP CycloneDX explains that this detail lets organizations spot deprecated algorithms or expired certificates and assess readiness against quantum threats.',
      'NIST SP 1800-38B notes that a CBOM extends a software bill of materials so teams can manage and report cryptographic usage during asset inventory work.',
      'CISA, NSA, and NIST state that inventorying quantum-vulnerable IT and operational technology assets lets utilities prioritize high-risk migrations and verify vendor upgrade plans.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'quantum-urgency-just-vendor-hype-utilities-still',
    question:
      'Is quantum urgency just vendor hype when utilities still struggle with basic patching?',
    answer: [
      'National security agencies treat post-quantum migration as long-term risk management rather than vendor hype, and they advise pairing basic cyber hygiene with planned hardware refreshes.',
      'The UK National Cyber Security Centre states that most preparation involves routine cybersecurity practice and that physical infrastructure changes should align with normal maintenance and improvements.',
      'CISA emphasizes that traditional defenses, including network segmentation and access controls, already reduce quantum exposure while utilities request crypto-agile, upgradeable features in new equipment purchases.',
      'NIST explains that early planning matters because moving from cryptographic standards to full deployment across complex infrastructure has historically taken 10 to 20 years.',
    ],
  },
  {
    section: 'regulatory-and-migration',
    id: 'hsms-pki-platforms-issue-ml-dsa-composite',
    question:
      'Which HSMs and PKI platforms issue ML-DSA or composite certificates for IEC 62351-9?',
    answer: [
      'Enterprise certificate platforms and hardware security modules already issue ML-DSA and composite certificates, though IEC 62351-9 does not yet define post-quantum certificate profiles.',
      'Keyfactor states that EJBCA supports issuing ML-DSA, a post-quantum digital signature standard, and composite keys and signatures across multiple hardware security modules.',
      'Thales states that Luna hardware security module firmware 7.9.0 and newer exposes an ML-DSA interface, while Keyfactor notes not every module supports all composite combinations.',
      'IEC 62351-9:2023 states that future versions will consider post-quantum cryptography, while noting that no specific measures are provided at this time.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'utilities-deploy-hybrid-pqc-certificates-now-wait',
    question:
      'Should utilities deploy hybrid PQC certificates now or wait for pure PQC grid standards?',
    answer: [
      'Treat key exchange and certificates separately: hybrid key exchange is ready to use in TLS 1.3, while intermediate hybrid certificate hierarchies are harder to justify.',
      'RFC 10024 already standardizes hybrid TLS 1.3 key exchange, pairing classical elliptic-curve math with post-quantum ML-KEM to protect encrypted traffic from future decryption.',
      'By contrast, RFC 10073 states that composite post-quantum certificates offer no application backwards compatibility because legacy systems cannot understand the new algorithm identifiers.',
      'The UK National Cyber Security Centre adds that hybrid schemes add cost and complexity, and prefers a single migration to a pure post-quantum public key infrastructure.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'iec-62351-parts-use-cryptography-quantum-computers',
    question:
      'What is IEC 62351, and which parts use cryptography that quantum computers could break?',
    answer: [
      'IEC 62351 is the International Electrotechnical Commission cybersecurity standard family for power system protocols, and its public-key parts are vulnerable to quantum computers.',
      'Part 3 secures TCP/IP links with Transport Layer Security, Part 4 covers manufacturing message profiles, Part 8 defines role-based access control, and Part 9 manages certificates.',
      'IEC 62351-6 protects fast peer-to-peer substation messages like GOOSE and Sampled Values using symmetric message authentication codes such as HMAC-SHA-256 and AES-GMAC.',
      'NIST IR 8547 explains that symmetric algorithms are far less vulnerable to quantum attacks than the classical public-key cryptography used in certificates and key establishment.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'better-upgrade-iec-62351-inside-each-ied',
    question: 'Is it better to upgrade IEC 62351 inside each IED or use gateway IPsec or MACsec?',
    answer: [
      'Upgrading each intelligent electronic device natively provides end-to-end protection, whereas gateway IPsec or Layer 2 MACsec shields legacy equipment that cannot run modern cryptography.',
      'NIST SP 800-77 Rev. 1 explains that gateway-to-gateway IPsec tunnels leave traffic unprotected between local endpoints and their gateways inside each network.',
      'For wide-area IPsec gateways, RFC 9370 adds multiple key exchanges to IKEv2 so tunnels can incorporate post-quantum algorithms without replacing interior devices.',
      'Substation automation research on IEEE MACsec, a Layer 2 Ethernet encryption standard, shows it secures local links without hurting real-time latency while keeping legacy device compatibility.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'older-hmi-clients-historians-reject-hybrid-pqc',
    question: 'Why do older HMI clients and historians reject hybrid PQC X.509 certificates?',
    answer: [
      'Older human-machine interface clients and data historians reject hybrid post-quantum X.509 certificates because legacy parsers do not recognize new composite algorithm identifiers or larger payloads.',
      'RFC 10073 states that composite ML-DSA certificates explicitly provide no application backwards compatibility, because only upgraded verifiers understand the newly defined object identifiers.',
      'Research on deployed X.509 validation stacks confirms that composite signatures fuse multiple algorithms under one identifier, so verifiers without composite support cannot validate them.',
      'RFC 9958 adds that post-quantum keys and signatures are far larger than classical ones, which strains devices with limited on-device memory.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'crypto-agility-mean-concrete-terms-substation-scada',
    question: 'What does crypto-agility mean in concrete terms for a substation or SCADA network?',
    answer: [
      'For substations and supervisory control networks, crypto-agility means replacing and adapting cryptographic algorithms without replacing field hardware or disrupting grid operations.',
      'NIST CSWP 39 defines crypto agility as the capability to replace and adapt algorithms across protocols, software, hardware, firmware, and infrastructures while preserving ongoing operations.',
      'NIST CSWP 39 notes that if a long-lived device is not designed to transition to larger key sizes during its lifetime, the device will need replacement.',
      'The UK National Cyber Security Centre adds that cryptographic agility lets organizations adopt new algorithms and retire weaker ones without disrupting operations.',
    ],
  },
  {
    section: 'substation-and-scada',
    id: 'hybrid-ml-kem-tls-1-3-cause',
    question:
      'Why does hybrid ML-KEM in TLS 1.3 cause fragmentation and timeouts on industrial firewalls?',
    answer: [
      'Enabling hybrid ML-KEM expands the opening TLS 1.3 ClientHello message beyond a single Ethernet packet, causing legacy firewalls and constrained middleboxes to drop or stall handshakes.',
      'Cloudflare reports that a 1,216-byte post-quantum key share typically splits the ClientHello across two packets, whereas classical X25519 required only 32 bytes.',
      'Cloudflare explains that some middleboxes and load balancers tacitly assume the ClientHello always fits in one packet and fail to track partial messages across packets.',
      'RFC 9958 adds that larger post-quantum key exchange messages spanning more network packets increase packet loss probability and handshake latency on lossy links.',
    ],
  },
]

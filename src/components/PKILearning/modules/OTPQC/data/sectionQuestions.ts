// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'architecture',
    id: 'where-refinery-thirty-year-old-dcs-gear',
    question:
      'Where should a refinery with thirty-year-old DCS gear start inventorying certificates and keys?',
    answer: [
      'Passive network monitoring provides a safer starting point than active scanning, which can disrupt fragile legacy distributed control system (DCS) equipment.',
      'NIST SP 800-82r3 recommends passive network scans that add no extra traffic, while scheduling any active scans during planned outages.',
      'CISA highlights remote access VPNs, certificate-based protocols, and software or firmware update validation as primary operational technology asymmetric cryptography use cases.',
      'CISA also recommends connecting OT to enterprise IT only through controlled points such as jump devices, one-way diodes, data servers and demilitarized zone (DMZ) segments.',
    ],
  },
  {
    section: 'architecture',
    id: 'cryptographic-bill-materials-cbom-ics-network-goes',
    question:
      'What is a Cryptographic Bill of Materials (CBOM) for an ICS network, and what goes in it?',
    answer: [
      'A Cryptographic Bill of Materials (CBOM) is a structured inventory of cryptographic assets across an industrial control system (ICS) network.',
      'OWASP CycloneDX states that a CBOM catalogs algorithms, keys, certificates, and their relationships to software components to expose weak or expired cryptography.',
      'In operational technology, CISA highlights asymmetric cryptography used in VPNs, firmware and Secure Boot verification, and certificate-based protocols like OPC UA and Modbus TCP.',
      'Mapping those assets across network segmentation layers, such as Purdue model levels and DMZ segments, helps operators prioritize quantum-vulnerable endpoints.',
    ],
  },
  {
    section: 'attack-surface',
    id: 'air-gapped-plant-networks-still-need-care',
    question: 'Do air-gapped plant networks still need to care about quantum computers?',
    answer: [
      'Yes, air-gapped plant networks still face quantum risks because firmware updates and diagnostic files still cross the gap physically.',
      'NIST SP 1334 notes that portable storage media can be used to update firmware on devices in isolated OT networks.',
      'CISA warns that attackers with a future quantum computer may exploit the public-key Secure Boot protections that guard firmware and boot loaders against malware.',
      'NIST SP 800-82r3 also cautions that relying on air gaps alone is not enough to protect operational technology systems from cyber attacks.',
    ],
  },
  {
    section: 'attack-surface',
    id: 'could-hackers-instantly-shut-down-power-grid',
    question:
      'Could hackers instantly shut down the power grid if a quantum computer breaks cryptography?',
    answer: [
      'No, breaking public-key cryptography alone does not give attackers an instant switch to shut down the power grid.',
      'CISA explains that operational technology environments depend less on cryptography than enterprise IT and are often unique across organizations.',
      'CISA says strong network segmentation can be particularly effective against post-quantum cryptographic compromises, because it denies attackers access to operational technology systems.',
      'CISA also advises operators to maintain manual controls, fail-safe mechanisms, and islanding capabilities to keep critical processes safe during cyber incidents.',
    ],
  },
  {
    section: 'firmware-project-signing',
    id: 'stateful-hash-based-signatures-like-lms-xmss',
    question:
      'How do stateful hash-based signatures like LMS or XMSS work in PLC bootloaders without wearing out flash memory?',
    answer: [
      'Only the firmware signer tracks and updates the state counter, while verification inside a programmable logic controller (PLC) bootloader is stateless and causes no flash wear.',
      'IETF RFC 8554 specifies that the Leighton-Micali Signature (LMS) signing algorithm modifies and updates the private key as a side effect of generating each signature.',
      'By contrast, RFC 8554 defines signature verification as taking only the static public key, message, and signature to return whether the pair is valid.',
      'Because the bootloader only reads the stored public key and never writes an updated counter to flash memory, verifying firmware does not wear out controller storage.',
    ],
  },
  {
    section: 'firmware-project-signing',
    id: 'mean-vendor-says-plc-has-quantum-safe',
    question: 'What does it mean when a vendor says a PLC has a quantum-safe root of trust?',
    answer: [
      'A quantum-safe root of trust generally means the controller anchors its startup verification in protected code or hardware using a quantum-resistant signature scheme, not RSA or ECDSA.',
      'NIST SP 800-193 defines a Root of Trust as the element that forms the basis for security functions such as verification, measurement, recovery and update.',
      'NIST SP 800-193 notes that immutable root code can live in field non-upgradable memory like read-only memory (ROM) whose write protection cannot be modified.',
      'Using hash-based signatures like LMS from NIST SP 800-208 in that anchor protects Secure Boot against future quantum computers forging firmware signatures.',
    ],
  },
  {
    section: 'firmware-project-signing',
    id: 'ml-dsa-slh-dsa-lms-signature-scheme',
    question:
      'Between ML-DSA, SLH-DSA, and LMS, which signature scheme fits best on memory-starved industrial controllers?',
    answer: [
      'LMS fits the tightest bootloaders for firmware verification, ML-DSA fits general controller signing and verification with modest memory, and SLH-DSA usually incurs excessive signature size and speed penalties.',
      'wolfSSL reports on an STM32C5 microcontroller that LMS code takes about 7 kilobytes of flash and verifies in 18.2 milliseconds, versus 15 kilobytes and 18.5 milliseconds for ML-DSA-44.',
      'wolfSSL also reports ML-DSA-44 verification in under 3 kilobytes of memory, and SLH-DSA signing in about 2 kilobytes of stack and a few hundred bytes of heap.',
      'However, wolfSSL says SLH-DSA has much larger signatures than LMS and XMSS and verifies more slowly than both, so its wolfBoot bootloader lacks SLH-DSA support.',
    ],
  },
  {
    section: 'firmware-project-signing',
    id: 'goes-wrong-stateful-hash-based-signature-counter',
    question:
      'What goes wrong if a stateful hash-based signature counter gets reused after a PLC backup restore?',
    answer: [
      'Reusing a stateful hash-based signature counter breaks security and allows attackers to forge valid signatures, though PLCs normally only verify signatures rather than hold signing keys.',
      'IETF RFC 10033 warns that if an attacker gets signatures for two different messages from the same one-time signing key, creating forgeries becomes computationally feasible.',
      'RFC 8554 notes that stateful tracking belongs strictly to the signing algorithm, whereas verification only checks a message and signature against a static public key.',
      'Therefore, restoring a PLC backup does not roll back any firmware signing state unless a controller itself improperly stores a stateful private signing key.',
    ],
  },
  {
    section: 'ot-protocols',
    id: 'bigger-post-quantum-keys-signatures-choke-low',
    question:
      'Do bigger post-quantum keys and signatures choke low-bandwidth serial radio or cellular SCADA links?',
    answer: [
      'Larger post-quantum keys and signatures can slow connection handshakes on low-bandwidth SCADA links, while steady-state symmetric traffic stays unchanged.',
      'IETF RFC 9958 warns that larger post-quantum keys, ciphertexts, and signatures affect constrained devices on limited data rates by increasing handshake latency and requiring packet fragmentation.',
      'After the handshake finishes, stronger shared-key symmetric cryptography protects the bulk of the data in transit, as CISA notes.',
      'Operators can reduce handshake traffic by using TLS 1.3 pre-shared key session resumption from RFC 8446 or placing capable gateways around legacy field links.',
    ],
  },
  {
    section: 'ot-protocols',
    id: 'hybrid-key-exchange-like-x25519mlkem768-work-over',
    question:
      'How does a hybrid key exchange like X25519MLKEM768 work over an OPC UA secure channel?',
    answer: [
      'No official OPC UA post-quantum SecurityPolicy exists yet, so X25519MLKEM768 can only protect OPC UA through an underlying TLS 1.3 connection, not in native SecureConversation.',
      'In TLS 1.3, IETF RFC 10024 defines X25519MLKEM768 by combining classical X25519 elliptic-curve key agreement with post-quantum ML-KEM into one 64-byte shared secret.',
      'For native OPC UA, the provisional IETF draft draft-liu-iotops-pqc-uasc-02 maps ML-KEM-768 into OpenSecureChannel nonces with HKDF-SHA-256 key derivation, explicitly without a hybrid construction.',
      'Any future native hybrid OPC UA profile will require a new SecurityPolicy defined in OPC 10000-7 to specify its signing, encryption, and key derivation algorithms.',
    ],
  },
  {
    section: 'ot-protocols',
    id: 'opc-foundation-have-official-post-quantum-securitypolicy',
    question:
      'Does the OPC Foundation have an official post-quantum SecurityPolicy yet, or are there only draft profiles?',
    answer: [
      'No, the OPC Foundation has not published an official post-quantum SecurityPolicy yet, so only provisional external draft profiles exist.',
      'OPC Foundation specification OPC 10000-7, which defines all available OPC UA SecurityPolicies, remains at release 1.05.02 published in November 2022 without post-quantum profiles.',
      'An individual IETF Internet-Draft, draft-liu-iotops-pqc-uasc-02 from November 2026, proposes a post-quantum SecureChannel profile using ML-KEM-768 and ML-DSA.',
      'That draft explicitly states it does not create an official OPC UA SecurityPolicy and that permanent identifiers require coordination with the OPC Foundation.',
    ],
  },
  {
    section: 'ot-protocols',
    id: 'larger-ml-dsa-certificate-chains-cause-fragmentation',
    question:
      'Why do larger ML-DSA certificate chains cause fragmentation and dropped connections on industrial networks?',
    answer: [
      'Larger ML-DSA (post-quantum digital signature) certificate chains exceed Ethernet packet limits, forcing multi-segment delivery that strict parsers, proxies, and fixed buffers can drop.',
      'Microsoft reports that conventional Ethernet carries a 1,500-byte maximum transmission unit (MTU), the largest unsplit IP packet, while an ML-DSA-65 chain with its signature reaches about 14 kilobytes.',
      'Microsoft explains that payloads crossing this limit split across multiple TCP segments, exposing hidden size assumptions where custom parsers drop segmented records and fixed buffers truncate data.',
      'Microsoft recommends supporting streaming reassembly, enforcing bounded length checks, and testing full certificate chains across constrained MTUs and proxies end to end before deployment.',
    ],
  },
  {
    section: 'ot-protocols',
    id: 'long-lived-substation-gear-pre-shared-symmetric',
    question:
      'For long-lived substation gear, is pre-shared symmetric encryption better than post-quantum PKI?',
    answer: [
      'Pre-shared symmetric keys avoid post-quantum public-key overhead on legacy substation links, but they scale poorly across large fleets and cannot replace asymmetric firmware signing.',
      'NIST notes that symmetric cryptography, where both sides share one secret key, is less vulnerable to quantum computers and does not need post-quantum replacement.',
      'RFC 8784 explains that separate pre-shared keys per peer do not scale as peer counts grow, while a shared group key lets compromised members decrypt recorded group traffic.',
      'NIST also warns that long-lived devices whose signature verification cannot be updated after manufacture need quantum-resistant digital signatures built in to verify executable code.',
    ],
  },
  {
    section: 'regulations',
    id: 'nis2-legally-force-european-power-water-operators',
    question:
      'Does NIS2 legally force European power and water operators to deploy post-quantum cryptography right now?',
    answer: [
      'No, NIS2 requires cybersecurity risk-management measures, and the EU post-quantum roadmap adds recommendations rather than a legal mandate to deploy post-quantum cryptography today.',
      "The European Union's Coordinated Implementation Roadmap provides high-level recommendations and asks Member States to establish their own national post-quantum roadmaps by the end of 2026.",
      'Its FAQ advises NIS2 entities, including critical infrastructure providers, to start cryptographic inventories, dependency maps, and quantum risk analyses now.',
      'The roadmap recommends transitioning high-risk use cases to post-quantum cryptography by the end of 2030 and encourages Member States to include quantum risks in critical infrastructure oversight.',
    ],
  },
  {
    section: 'remote-access',
    id: 'any-industrial-firewalls-data-diodes-shipping-cnsa',
    question:
      'Are any industrial firewalls or data diodes shipping with CNSA 2.0 hybrid IPsec tunnels today?',
    answer: [
      'Yes, some ruggedized industrial firewalls already ship RFC 9370 hybrid IPsec tunnels with ML-KEM-1024, whereas hardware data diodes cannot run two-way IPsec handshakes.',
      'Fortinet documents RFC 9370 hybrid IPsec key exchange with FIPS 203 ML-KEM-1024 in FortiOS 7.6.1 and later, which officially supports FortiGate Rugged industrial firewall models.',
      'Palo Alto Networks supports RFC 9370 hybrid IKEv2 VPNs in PAN-OS 11.2 or later, and Cisco ships RFC 9370 ML-KEM-1024 IPsec in IOS XE 26.1.',
      'NIST explains that data diodes are unidirectional hardware gateways that allow traffic in only one direction and cannot be programmed for bidirectional tunnel negotiation.',
    ],
  },
  {
    section: 'remote-access',
    id: 'utility-invest-quantum-key-distribution-fiber-links',
    question:
      'Should a utility invest in Quantum Key Distribution fiber links or stick with software-based PQC like ML-KEM?',
    answer: [
      "A utility should stick with software-based post-quantum cryptography like ML-KEM, which the UK's national cyber agency prefers over Quantum Key Distribution (QKD) links.",
      'The UK National Cyber Security Centre states that post-quantum cryptography is the best mitigation and cautions against relying solely on QKD in critical national infrastructure.',
      'That agency explains that QKD requires dedicated specialist hardware and provides no authentication, leaving links open to interception unless paired with separate quantum-resistant authentication.',
      'Unlike QKD, which only agrees shared encryption keys, NIST post-quantum algorithms run on standard computers and also supply digital signatures for code and firmware verification.',
    ],
  },
  {
    section: 'retrofit',
    id: 'teams-safely-test-hybrid-tls-pqc-certificates',
    question:
      'How can teams safely test hybrid TLS and PQC certificates in an ICS lab before touching a live HMI?',
    answer: [
      'NIST recommends testing changes in an isolated sandbox test environment first to verify they do not degrade operational safety or performance before touching a live HMI (human-machine interface).',
      'Microsoft advises testing full post-quantum certificate chains, hybrid modes, constrained packet limits, proxies, and older clients end to end while monitoring handshake bytes, retries, and latency.',
      'Microsoft also warns that larger post-quantum objects can reveal hidden size and framing assumptions in capture tools, telemetry pipelines, proxies and custom protocol parsers.',
      'NIST adds that teams should pair lab verification with a recovery plan before scheduling any production rollout.',
    ],
  },
  {
    section: 'retrofit',
    id: 'running-opc-ua-over-hybrid-tls-proxy',
    question:
      'Is running OPC UA over a hybrid TLS proxy better than waiting for native post-quantum OPC UA?',
    answer: [
      'A hybrid TLS proxy can protect OPC UA traffic against future quantum decryption now while native post-quantum OPC UA policies do not exist, though it has clear limits.',
      'An IETF draft for post-quantum OPC UA notes that no official post-quantum SecurityPolicy exists yet because permanent identifiers require coordination with the OPC Foundation.',
      'CISA notes that when legacy operational technology systems cannot run post-quantum algorithms directly, operators can deploy surrounding capable architecture at the network perimeter.',
      "However, NIST explains that gateway tunnels stop at the proxy, so a transport proxy does not replace OPC UA's end-to-end application-layer certificate and ApplicationUri validation.",
    ],
  },
  {
    section: 'retrofit',
    id: 'crypto-agility-industrial-controllers-stay-service-twenty',
    question:
      'What is crypto-agility for industrial controllers that stay in service for twenty years?',
    answer: [
      'Crypto-agility is the capability to replace and adapt cryptographic algorithms in software, firmware, and hardware while keeping long-lived industrial controllers operating securely.',
      'CISA explains that crypto-agile operational technology platforms let operators update authentication and validation mechanisms without replacing surrounding infrastructure when quantum threats arrive.',
      'Over a twenty-year lifespan, NIST notes that nonremovable security chips support only fixed algorithms, whereas field-programmable gate arrays (FPGAs, reconfigurable chips) can be updated after deployment.',
      'CISA adds that limited legacy processing power, end-of-life software, and extensive safety retesting after updates constrain how easily fielded controllers can change algorithms.',
    ],
  },
  {
    section: 'retrofit',
    id: 'post-quantum-requirements-belong-rfp-new-substation',
    question:
      'What post-quantum requirements belong in an RFP for a new substation automation system?',
    answer: [
      'A substation request for proposals (RFP) can require quantum-resistant firmware signing, crypto-agile upgrades, vendor post-quantum roadmaps, and NIST post-quantum standards on remote and management links.',
      'NIST states that long-lived devices whose verification code cannot be updated after manufacture should require quantum-resistant signatures on executable code and firmware.',
      'CISA advises requesting crypto-agile features in industrial control acquisitions and adopting finalized NIST post-quantum standards for key establishment and digital signatures.',
      'CISA, NSA, and NIST urge asking vendors for quantum-readiness roadmaps and cryptographic inventories, while NIST notes existing symmetric message authentication algorithms need no post-quantum replacement.',
    ],
  },
  {
    section: 'retrofit',
    id: 'plant-plan-post-quantum-migration-around-rare',
    question:
      'How can a plant plan a post-quantum migration around rare two-week turnaround outages?',
    answer: [
      'Plants can upgrade perimeter systems like demilitarized zones (DMZs) and remote-access gateways during normal operations, saving rare turnaround outages for controller updates and safety testing.',
      'NIST advises prioritizing updates on DMZ components and remote-access paths first, noting that different operational technology zones have different availability requirements.',
      'CISA recommends configuring perimeter devices to update with little notice and using strong network segmentation to protect legacy platforms that require long periods to update.',
      'NIST also recommends testing updates in a sandbox environment beforehand, scheduling core control updates during planned maintenance windows, and verifying safety with a recovery plan.',
    ],
  },
  {
    section: 'retrofit',
    id: 'post-quantum-gateway-at-purdue-level-3',
    question:
      'How does a post-quantum gateway at the Purdue Level 3 boundary protect legacy RTUs behind it?',
    answer: [
      'A post-quantum gateway at the Purdue Level 3 boundary terminates quantum-resistant tunnels on the untrusted side and passes traffic to legacy remote terminal units (RTUs) inside.',
      'CISA states that when legacy operational technology devices lack computing capacity for post-quantum algorithms, operators can deploy surrounding capable architecture and strong DMZ segmentation.',
      'NIST explains that in a gateway-to-gateway VPN, destination hosts behind the gateway need no VPN client software or reconfiguration to use the protected tunnel.',
      'However, NIST notes that gateway-to-gateway encryption only protects traffic between the gateways, leaving communications between the local gateway and legacy RTUs unprotected against local attackers.',
    ],
  },
  {
    section: 'why-ot',
    id: 'could-breaking-certificate-opc-ua-server-actually',
    question:
      'How could breaking a certificate on an OPC UA server actually cause a physical safety incident?',
    answer: [
      'Forging a certificate on an OPC UA server lets an attacker impersonate a trusted peer to send unauthorized commands or falsify operator displays.',
      'The OPC Foundation states that spoofing messages from a client, server, or publisher allows attackers to perform unauthorized operations while avoiding detection.',
      'NIST notes that controllers drive physical actuators from configured set points, which operators monitor and adjust through human-machine interfaces (HMIs).',
      'Whether that causes physical harm depends partly on a safety instrumented system (SIS), which NIST says is often independent and brings processes to a safe state.',
    ],
  },
]

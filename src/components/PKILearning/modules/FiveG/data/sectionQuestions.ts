// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'aka',
    id: '5g-aka-eap-aka-change-moving-from',
    question:
      "How do 5G-AKA and EAP-AKA' change when moving from 128-bit to 256-bit symmetric keys?",
    answer: [
      "Moving 5G-AKA and EAP-AKA' to 256-bit symmetric keys upgrades subscriber authentication algorithms and radio ciphers while keeping the same key derivation hash function.",
      'Both authentication protocols store a long-term subscriber key K on the SIM card and home network, using 256-bit TUAK or 256-bit MILENAGE instead of 128-bit MILENAGE.',
      'Their key derivation function already uses HMAC-SHA-256 with 256-bit outputs, so downstream encryption and integrity keys can take up to 256 bits.',
      "To counter Grover's algorithm, a quantum brute-force search speedup, 3GPP also defines 256-bit air-interface ciphering and integrity suites including 256-NEA4 and 256-NIA4.",
    ],
  },
  {
    section: 'provisioning',
    id: 'esim-remote-provisioning-considered-major-quantum-risk',
    question:
      'Why is eSIM remote provisioning considered a major quantum risk for mobile carriers?',
    answer: [
      'Remote SIM provisioning is a major quantum risk because quantum-vulnerable public-key protocols protect eSIM profile downloads carrying subscriber secrets that secure all later traffic.',
      'GSMA documents that SGP.22 and SGP.32 profile downloads rely on elliptic-curve key exchanges and digital certificates between the provisioning server (SM-DP+), device, and embedded SIM chip.',
      'GSMA warns that leaked profile seeds allow decrypting every message a device transmitted over its lifespan, while GSMA Certificate Issuer roots authenticate the whole provisioning ecosystem.',
    ],
  },
  {
    section: 'provisioning',
    id: 'udm-sm-dp-servers-need-new-hsms',
    question: 'Do UDM and SM-DP+ servers need new HSMs for post-quantum key generation at scale?',
    answer: [
      'Operators do not always need new hardware security modules (HSMs), dedicated key-protection devices, because replacement depends on existing hardware capabilities and capacity testing.',
      'Thales states that Luna HSM Firmware 7.9.0 or newer adds NIST-compliant ML-KEM and ML-DSA post-quantum algorithms to existing Luna 7 appliances.',
      'GSMA advises operators to assess whether existing HSMs handle larger post-quantum keys and signatures, noting that migrating asymmetric key generation may require new or upgraded hardware.',
    ],
  },
  {
    section: 'provisioning',
    id: 'iot-device-makers-design-euicc-modem-firmware',
    question:
      'How should IoT device makers design eUICC and modem firmware today for future PQC updates?',
    answer: [
      'GSMA warns IoT makers that designing modems and embedded SIMs (eUICCs) for more crypto-agility costs extra chip area and code size.',
      'GSMA notes that firmware updates need devices able to verify post-quantum signatures, and that some devices may lack a hardware root of trust for this.',
      'GSMA also explains that SGP.22 and SGP.32 remote SIM provisioning updates will require devices to support post-quantum or hybrid Transport Layer Security (TLS) key exchange.',
    ],
  },
  {
    section: 'provisioning',
    id: 'ml-kem-implementations-physical-sim-cards-vulnerable',
    question:
      'Are ML-KEM implementations on physical SIM cards vulnerable to power analysis and fault-injection attacks?',
    answer: [
      'Yes, unprotected ML-KEM implementations on physical hardware are vulnerable to power analysis and fault-injection attacks, which extract secrets from electrical leakage or induced calculation errors.',
      "Researchers report that ML-KEM's ciphertext verification step during decapsulation remains vulnerable to side-channel and fault attacks, motivating masking countermeasures to hide power and electromagnetic leakage.",
      'NIST recommends constant-time code and memory-leakage protections for key-encapsulation modules, while certified smartcard controllers add masked CPU instructions and hardware fault detectors.',
    ],
  },
  {
    section: 'provisioning',
    id: 'post-quantum-clauses-operators-put-into-rfps',
    question:
      'What post-quantum clauses should operators put into RFPs for 5G core, HSM, and SIM vendors?',
    answer: [
      'CISA, NSA, and GSMA advise tying vendor procurement to cryptographic transparency, post-quantum roadmaps, crypto-agility, and support for NIST standards such as ML-KEM and ML-DSA.',
      'For 5G core networks and remote SIM provisioning servers, GSMA highlights upgrading Transport Layer Security (TLS) and IPsec links to hybrid or post-quantum key exchange.',
      'For hardware security modules (HSMs) and SIM chips, CISA includes HSMs in transitioning product categories while GSMA advises checking hardware capacity for larger post-quantum keys.',
    ],
  },
  {
    section: 'quantum-threat',
    id: '3gpp-sa3-telecom-industry-waiting-quantum-safe',
    question:
      'What does 3GPP SA3 do, and why is the telecom industry waiting on it for quantum-safe 5G?',
    answer: [
      '3GPP SA3 is the mobile standards working group that defines security and privacy architectures, protocols, and cryptographic algorithms for 5G, 6G, and earlier cellular systems.',
      'Operators and vendors wait on SA3 because its normative specifications, including TS 33.501, TS 33.210, and TS 33.310, provide global multi-vendor interoperability across mobile networks.',
      '3GPP notes that knowing when SA3 finalizes post-quantum standards directly governs implementation planning, testing, and deployment schedules for telecom products and networks.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'standardized-3gpp-release-19-versus-release-20',
    question: 'What is standardized in 3GPP Release 19 versus Release 20 for post-quantum 5G?',
    answer: [
      '3GPP Release 19 delivered the 5G cryptographic inventory and 256-bit symmetric algorithm specifications, while Release 20 adds further 256-bit suites and the post-quantum transition study.',
      'In Release 19, 3GPP published TR 33.938 cataloging 5G standalone symmetric and asymmetric protocols, alongside 256-bit authentication specifications such as MILENAGE-256 (TS 35.234).',
      'In Release 20, 3GPP SA3 covers 256-bit air-interface algorithm specifications (TS 35.240 through TS 35.248) and the TR 33.703 transition study preceding normative TLS, IPsec, and SUCI updates.',
    ],
  },
  {
    section: 'quantum-threat',
    id: '5g-lawful-intercept-requirements-change-operators-adopt',
    question:
      'How do 5G lawful intercept requirements change when operators adopt post-quantum encryption?',
    answer: [
      "Post-quantum encryption still permits lawful interception inside the operator's core network, while requiring quantum-safe upgrades to warrant, mediation, and handover interfaces.",
      "Under 3GPP TS 33.127, when a phone sends an encrypted SUCI identifier, the access function relies on the home network's UDM to supply and verify the permanent SUPI.",
      'GSMA states that making lawful intercept quantum-safe requires updating handover interfaces (HI1, HI2, HI3) to law enforcement, internal X interfaces to network functions, and X.509 certificates.',
    ],
  },
  {
    section: 'quantum-threat',
    id: '5g-already-protect-calls-texts-from-quantum',
    question:
      'Does 5G already protect calls and texts from quantum computers because it is newer than 4G?',
    answer: [
      'No, 5G does not fully protect calls and texts from quantum computers, because both 4G and 5G rely on quantum-vulnerable public-key links behind the radio interface.',
      "Over the air, 5G protects radio traffic and SMS with symmetric ciphers not broken by Shor's algorithm, while 3GPP adds 256-bit algorithms against Grover's algorithm.",
      'Beyond the cell tower, GSMA notes that 4G and 5G backhaul, core, and roaming links use IPsec and TLS with quantum-vulnerable public-key exchange.',
      'GSMA warns that adversaries can record encrypted 5G core and roaming traffic carrying subscriber and SMS data today to decrypt once quantum computers arrive.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'operators-secure-5g-backhaul-ipsec-tunnels-post',
    question:
      'How can operators secure 5G backhaul IPsec tunnels with post-quantum pre-shared keys today?',
    answer: [
      'Operators can deploy RFC 8784 today to mix post-quantum preshared keys into Internet Key Exchange Version 2 (IKEv2), the protocol that sets up IPsec tunnels.',
      'This extension protects recorded tunnel traffic against future quantum decryption before full post-quantum key exchange algorithms are widely deployed.',
      'RFC 9370 treats RFC 8784 preshared keys as a short-term solution and defines multiple key exchanges for combining classical and post-quantum methods.',
      'GSMA report PQ.06 demonstrates practical hybrid post-quantum key exchange between mobile base stations and security gateways as a migration path for 5G links.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'larger-ml-dsa-certificate-chains-hybrid-keys',
    question:
      'Will larger ML-DSA certificate chains and hybrid keys noticeably increase 5G control-plane signaling overhead?',
    answer: [
      'The impact depends strongly on the 5G control-plane layer, with modest overhead in the core network but severe fragmentation on constrained radio broadcasts.',
      'In a 2025 5G core simulation, upgrading Transport Layer Security (TLS) between core network functions added measurable but small computation and bandwidth overhead without hurting usability.',
      'By contrast, a 2026 over-the-air 5G testbed found that putting ML-DSA, a lattice-based signature standard, directly into System Information Block 1 broadcasts required 34 fragmented packets.',
      'In that radio broadcast test, direct ML-DSA signatures caused up to 5,282 milliseconds of end-to-end delay, while large ML-KEM payloads in IPsec can also trigger packet fragmentation.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'adversaries-record-encrypted-5g-phone-traffic-today',
    question:
      'Why do adversaries record encrypted 5G phone traffic today before quantum computers exist?',
    answer: [
      'Adversaries record encrypted 5G traffic today under a harvest now, decrypt later strategy so they can unlock it once a capable quantum computer arrives.',
      'CISA, NSA, and NIST warn that threat actors may already be targeting data today that still needs secrecy years into the future.',
      'The European Commission notes that stored or transmitted data protected only by classical public-key cryptography may already be at risk if it needs long-term confidentiality.',
      'In 5G networks, passive eavesdroppers who archive encrypted control traffic and identity exchanges today could later break those public-key handshakes and expose sensitive information.',
    ],
  },
  {
    section: 'suci',
    id: 'could-future-quantum-computer-track-where-phone',
    question:
      'Could a future quantum computer track where a phone was years ago using old 5G signals?',
    answer: [
      'Yes, an attacker who records 5G registration signals today could use a future quantum computer to decrypt them and reconstruct past subscriber movements.',
      "In 5G, a phone encrypts its permanent Subscription Permanent Identifier (SUPI) with the home operator's public key to form a Subscription Concealed Identifier (SUCI).",
      'Because current SUCI profiles use elliptic-curve encryption, a future quantum computer could break stored SUCI messages and expose the underlying permanent subscriber identity.',
      "NIST explains that intercepting a subscriber's SUPI lets eavesdroppers track the subscriber's location and correlate movements over time.",
    ],
  },
  {
    section: 'quantum-threat',
    id: '5g-operators-deploy-hybrid-classical-plus-pqc',
    question:
      'In 5G, should operators deploy hybrid classical-plus-PQC schemes first or move directly to pure ML-KEM and ML-DSA?',
    answer: [
      'Standards bodies do not require one universal choice, because hybrid and pure post-quantum deployments trade off transition safety against complexity and cost.',
      'NIST explains that hybrid protocols combining classical and post-quantum algorithms hedge against flaws in one component while staying compatible with legacy rules.',
      'However, NIST warns that hybrid designs add implementation complexity, raise security risks and costs, and usually require a second migration to pure post-quantum tools.',
      'For 5G networks specifically, GSMA report PQ.06 demonstrates hybrid key exchange between base stations and security gateways to keep interoperability during migration.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'crypto-agility-mobile-core-network-plain-terms',
    question: 'What is crypto-agility in a mobile core network, in plain terms?',
    answer: [
      'Crypto-agility means building a mobile core network so operators can swap out weak encryption and signing algorithms without breaking service or rebuilding infrastructure.',
      'NIST defines cryptographic agility as the capability to replace and adapt algorithms across protocols, software, hardware, firmware, and infrastructures while preserving security and ongoing operations.',
      'In a 5G core, this lets operators update TLS links, OAuth tokens, IPsec tunnels, and subscriber identity protection to post-quantum algorithms as standards evolve.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'mobile-operators-first-steps-inventory-quantum-vulnerable',
    question:
      "What should a mobile operator's first steps be to inventory quantum-vulnerable cryptography across RAN, transport, and core?",
    answer: [
      'CISA, NSA, and NIST advise starting with a project team to build a cryptographic inventory offering visibility across information technology and operational technology systems.',
      'Because automated tools can miss embedded cryptography inside vendor equipment, those agencies recommend engaging supply chain vendors to identify hardware and products needing migration.',
      'Cybersecurity and privacy risk managers can then use that inventory to prioritize assets most impacted by a future quantum computer and facing greater risk.',
      'For telecom-specific domains, GSMA PQ.03 provides best-practice guidelines and a phased migration approach covering use-case architecture, standards, and performance implications.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'post-quantum-cryptography-actually-mean-5g-mobile',
    question: 'What does post-quantum cryptography actually mean for 5G mobile networks?',
    answer: [
      "Post-quantum cryptography means replacing vulnerable public-key algorithms with new mathematical methods designed to protect data against both today's computers and future quantum computers.",
      'In 5G networks, this migration reaches beyond subscriber identity encryption (SUCI) to cover core network TLS links, mutual TLS certificates, and OAuth authorization tokens.',
      'It also affects IPsec and DTLS tunnels that protect control and user-plane traffic between 5G base stations and the core network.',
      'GSMA PQ.03 outlines a phased migration across these telecom use cases so operators can plan upgrades alongside evolving standards and performance needs.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'too-early-plan-post-quantum-cryptography-5g',
    question:
      'Is it too early to plan for post-quantum cryptography in 5G before 5G SA rollouts finish?',
    answer: [
      'No, cybersecurity agencies state that planning cannot wait because cryptographic migrations take years and long-lived encrypted traffic can already be collected today.',
      'CISA, NSA, and NIST urge organizations to start roadmaps, inventories, risk assessments, and vendor engagement now because threat actors may harvest data with long secrecy lifetimes.',
      'The UK National Cyber Security Centre sets 2028 for completing discovery and initial planning, 2031 for highest-priority migrations, and 2035 for full migration.',
      'Similarly, the European Union roadmap expects Member States to start transitioning by the end of 2026 and finish high-risk use cases by the end of 2030.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'post-quantum-migration-deadlines-cnsa-2-0',
    question:
      'What post-quantum migration deadlines do CNSA 2.0, NIST, and EU regulators set for telecom operators?',
    answer: [
      'None of these three frameworks sets one single legally binding deadline solely for commercial telecom operators, because each targets different systems and jurisdictions.',
      "NSA's Commercial National Security Algorithm (CNSA) 2.0 Suite governs United States National Security Systems rather than commercial carriers, though NSA publishes its profiles for wider use.",
      'NIST IR 8547 outlines plans to deprecate 112-bit quantum-vulnerable public-key algorithms after 2030 and disallow quantum-vulnerable public-key algorithms after 2035 in federal standards.',
      'In Europe, the EU Coordinated Implementation Roadmap recommends that Member States start transitioning by the end of 2026 and transition high-risk use cases by the end of 2030.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'gsma-documents-like-pq-03-pq-06',
    question:
      'How do GSMA documents like PQ.03 and PQ.06 relate to mandatory telecom compliance audits?',
    answer: [
      'GSMA PQ.03 and PQ.06 are voluntary industry guidelines and prototype reports rather than legally mandatory compliance audit standards.',
      'GSMA states that PQ.03 provides a set of best-practice guidelines to support mobile operators and stakeholders in planning a phased post-quantum migration.',
      'GSMA describes PQ.06 as a report demonstrating practical implementation and verification of hybrid post-quantum key exchange between base stations and security gateways.',
      'Both documents help operators prepare architectures and evaluate technical challenges alongside national government guidelines, rather than enforcing regulatory audits by themselves.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'mobile-operator-invest-quantum-key-distribution-fiber',
    question:
      'Should a mobile operator invest in Quantum Key Distribution for fiber backhaul or stick with post-quantum cryptography?',
    answer: [
      'European and UK security agencies favor post-quantum cryptography over Quantum Key Distribution, a physics-based key-sharing method, for almost all networks.',
      'The UK National Cyber Security Centre states that Quantum Key Distribution does not provide authentication and recommends post-quantum cryptography as the primary mitigation.',
      'A joint European security agency paper notes that Quantum Key Distribution needs costly specialized hardware and typically reaches about 100 kilometers on commercial fiber.',
      'Over longer links, fiber Quantum Key Distribution needs trusted relay nodes and loses end-to-end security, while post-quantum cryptography runs on existing classical hardware.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'difference-5g-standalone-non-standalone-post-quantum',
    question:
      'What is the difference between 5G standalone and non-standalone for post-quantum security?',
    answer: [
      '5G Non-Standalone anchors on a 4G LTE core network without 5G identity concealment, whereas 5G Standalone uses a dedicated 5G Core where post-quantum 5G upgrades apply.',
      'CISA explains that non-standalone 5G relies on existing 4G LTE infrastructure, while standalone 5G networks operate without depending on that legacy core.',
      'NIST notes that Subscription Concealed Identifier (SUCI) encryption only protects subscriber identities on 5G networks and offers no protection when devices connect to 4G LTE.',
      'GSMA guidelines add that 5G core Service-Based Architecture links and future post-quantum SUCI profiles apply to 5G cores and 5G devices, not legacy 4G systems.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'hybrid-post-quantum-key-exchanges-work-across',
    question:
      'How do hybrid post-quantum key exchanges work across 5G Service-Based Architecture TLS links and N32 roaming?',
    answer: [
      'Hybrid post-quantum key exchanges combine a classical elliptic-curve exchange with a post-quantum Key Encapsulation Mechanism (KEM), such as ML-KEM, inside TLS 1.3 handshakes between 5G core functions.',
      'IETF RFC 10024 defines hybrid TLS 1.3 mechanisms like X25519MLKEM768, pairing ML-KEM with ephemeral elliptic-curve Diffie-Hellman so session keys stay secure if either algorithm holds.',
      'GSMA guidelines say that TLS 1.3 between Security Edge Protection Proxies (SEPPs) on roaming links should use ML-KEM, and that core network links could use a hybrid mechanism.',
      'When roaming uses intermediaries (PRINS), SEPPs negotiate security over TLS on N32-c, and GSMA says ML-KEM must also protect the links between a SEPP and its IPX provider.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'roaming-partners-refuse-n32-traffic-operator-has',
    question:
      'Will roaming partners refuse N32 traffic if an operator has not migrated SEPP certificates to post-quantum cryptography by 2030?',
    answer: [
      'No global roaming standard mandates a hard 2030 traffic cutoff, because GSMA guidance describes phased, coordinated transitions using legacy and post-quantum certificates side by side.',
      'GSMA PQ.05 states that roaming root certificates need gradual replacement by supporting a new root certificate alongside a legacy root certificate during migration.',
      'GSMA PQ.05 adds that vendors, operators, and roaming partners need to jointly develop transition roadmaps, noting that signature forgery is not an imminent threat.',
      'For TLS 1.3 key exchange, IETF RFC 9954 allows a hybrid-aware peer to fall back to a non-hybrid shared secret when connecting with an unupgraded partner.',
    ],
  },
  {
    section: 'suci',
    id: 'as-regular-phone-user-i-need-swap',
    question:
      'As a regular phone user, do I need to swap my SIM card or turn on a setting for quantum-safe 5G?',
    answer: [
      'Regular phone users have no setting to turn on quantum-safe 5G, and any future SIM or phone upgrade depends on carrier deployment and upcoming 3GPP standards.',
      'NIST explains that when an operator enables Subscription Concealed Identifier (SUCI) protection on its 5G network and your SIM, the phone uses it automatically.',
      "3GPP TS 33.501 places SUCI key provisioning, Over-the-Air updates, and whether the SIM or phone calculates SUCI under the home operator's control.",
      'GSMA notes that standardized post-quantum SUCI awaits updated 3GPP TS 33.501 specifications implemented by device and USIM vendors.',
    ],
  },
  {
    section: 'suci',
    id: 'current-iphones-android-5g-phones-support-post',
    question:
      'Do current iPhones and Android 5G phones support post-quantum SUCI or hybrid TLS with mobile networks?',
    answer: [
      'Current iPhones and Android phones support hybrid post-quantum TLS for app and web connections, but not standardized post-quantum SUCI for 5G cellular registration.',
      'Apple states that iOS 26 and later enable TLS 1.3 with the hybrid X25519MLKEM768 key exchange by default for its URLSession and Network frameworks.',
      'Google advises Android backend services to adopt hybrid X25519MLKEM768 key agreement and tells apps to rely on platform defaults or prioritize X25519MLKEM768.',
      'For 5G cellular identity hiding, 3GPP TS 33.501 still standardizes only classical elliptic-curve SUCI Profiles A and B while post-quantum profiles remain under 3GPP standardization.',
    ],
  },
  {
    section: 'suci',
    id: 'breaks-during-international-roaming-visited-network-not',
    question:
      'What breaks during international roaming if a visited network does not recognize a new post-quantum SUCI protection scheme?',
    answer: [
      'A visited network does not decrypt the Subscription Concealed Identifier (SUCI), so roaming still routes to the home network unless the visited network rejects oversized payloads.',
      '3GPP TS 33.501 leaves the Home Network Identifier (country and network codes) and Routing Indicator unencrypted so visited networks can route registration messages home.',
      "NIST confirms that the visited network transfers the SUCI to the home network's Unified Data Management (UDM) function for de-concealment, independent of the visited network's scheme support.",
      'However, 3GPP TS 33.501 caps proprietary scheme output at 3000 octets plus input size and allows networks to reject SUCIs that exceed that maximum limit.',
    ],
  },
  {
    section: 'suci',
    id: 'operator-rotate-home-network-public-key-used',
    question:
      'How does an operator rotate the home network public key used for SUCI without locking out millions of SIMs?',
    answer: [
      'Operators tag each public key with a numeric Home Network Public Key Identifier so the core can hold multiple keys while updating SIM cards gradually.',
      '3GPP TS 23.003 defines the Home Network Public Key Identifier as a value from 0 to 255 identifying which home network public key encrypted the subscriber identity.',
      "3GPP TS 33.501 explains that this identifier tells the home network's Subscription Identifier De-concealing Function (SIDF) which matching private key to use for decryption.",
      'Operators can push new public keys and key identifiers to subscriber SIMs over time using Over-the-Air (OTA) updates or pre-provisioned replacement SIMs.',
    ],
  },
  {
    section: 'suci',
    id: 'some-5g-networks-fall-back-null-scheme',
    question:
      'Why do some 5G networks fall back to the Null-scheme for SUCI, and how can operators stop downgrade attacks?',
    answer: [
      'Devices fall back to the unencrypted null-scheme during unauthenticated emergency calls, when an operator configures it, or when a SIM lacks a provisioned Home Network Public Key.',
      '3GPP TS 33.501 states that when the home network has not provisioned its public key on the USIM, the phone must use the null-scheme without privacy protection.',
      'NIST explains that preventing unencrypted exposure requires enabling SUCI on both the 5G network and subscriber SIMs with a valid non-null protection scheme.',
      'NIST also cites the FCC advisory council recommendation that operators avoid the null-scheme except when an unknown device requests emergency services.',
    ],
  },
  {
    section: 'what-is-5g-security',
    id: 'fake-base-station-still-force-5g-phone',
    question:
      'Can a fake base station still force a 5G phone down to 4G or 3G to bypass post-quantum SUCI?',
    answer: [
      'Yes, a fake base station can still force a 5G phone onto older 4G, 3G, or 2G networks where SUCI does not exist and identities travel unencrypted.',
      'NIST notes that SUCI protects subscriber identities only on 5G networks and offers no protection when a phone connects to previous generations like 4G LTE.',
      "Google's Android Open Source Project states that false base stations most often downgrade devices to 2G to intercept or inject traffic, so Android lets users disable 2G.",
      'Apple states that Lockdown Mode turns off 2G and 3G cellular support for iPhone and iPad.',
    ],
  },
]

// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'certification-cost',
    id: 'openssl-3-5-wolfssl-ml-kem-ml',
    question:
      'Do OpenSSL 3.5 or wolfSSL with ML-KEM and ML-DSA have a path to DO-178C certification?',
    answer: [
      'wolfSSL offers a commercial DO-178C airborne software certification path with planned post-quantum support, whereas OpenSSL 3.5 ships post-quantum algorithms without airborne certification kits.',
      'wolfSSL states that its DO-178 wolfCrypt kit supplies traceable certification artifacts for classical algorithms and schedules post-quantum support for CNSA 2.0 in 2026.',
      'The OpenSSL Project states that OpenSSL 3.5 adds ML-KEM key encapsulation, ML-DSA signatures, and SLH-DSA signatures as a general open-source long-term release.',
      'FAA Advisory Circular 20-115D recognizes RTCA DO-178C and EUROCAE ED-12C as acceptable means of showing airworthiness compliance for airborne software.',
    ],
  },
  {
    section: 'certification-cost',
    id: 'faa-easa-enforcing-post-quantum-cryptography-under',
    question: 'Are the FAA or EASA enforcing post-quantum cryptography under Part-IS yet?',
    answer: [
      'Neither EASA under its Part-IS information security rules nor the FAA currently enforces a binding post-quantum cryptography mandate for civil aviation.',
      "EASA's Part-IS rules require aviation organizations to manage information security risks affecting aviation safety through risk assessments, rather than prescribing post-quantum algorithms.",
      "The FAA's August 2024 cybersecurity rulemaking remains a proposed rule imposing design standards against unauthorized electronic interactions without mandating post-quantum cryptography.",
    ],
  },
  {
    section: 'crypto-lifecycle',
    id: 'where-airline-avionics-supplier-start-post-quantum',
    question:
      'Where should an airline or avionics supplier start on a post-quantum roadmap for an already certified fleet?',
    answer: [
      'Government transition guides advise starting with cryptographic discovery and risk-based planning, then updating shared ground infrastructure and aligning airborne upgrades with scheduled modernization.',
      'The UK National Cyber Security Centre recommends defining migration goals, running a full cryptographic discovery exercise, and building an initial migration plan by 2028.',
      'NIST advises inventorying cryptography by data criticality, upgrading shared public key infrastructure (PKI) components, and embedding crypto-agility into scheduled replacements, updates, or modernization efforts.',
      "EASA notes that certified aircraft belong inside an operator's organizational information security risk scope alongside existing product certification procedures.",
    ],
  },
  {
    section: 'crypto-lifecycle',
    id: 'breaks-ground-station-upgrades-hybrid-post-quantum',
    question:
      'What breaks when a ground station upgrades to hybrid post-quantum certificates while older aircraft have legacy trust stores?',
    answer: [
      'Legacy aircraft trust stores reject composite hybrid post-quantum certificates because older systems do not understand the new algorithm Object Identifiers (OIDs, numeric codes naming cryptographic algorithms).',
      'IETF RFC 10073 states that composite ML-DSA signatures explicitly do not provide application backwards compatibility and that additional mechanisms are needed when legacy interoperability is required.',
      'IETF RFC 9955 explains that backwards-compatible hybrid formats let unchanged legacy systems ignore extra post-quantum signatures, which preserves compatibility but removes hybrid unforgeability for those receivers.',
    ],
  },
  {
    section: 'key-provisioning',
    id: 'cleanest-way-design-crypto-agile-bootloaders-flight',
    question:
      'What is the cleanest way to design crypto-agile bootloaders in flight software when hardware is frozen before launch?',
    answer: [
      'Flight bootloaders on frozen hardware rely on a pre-launch hardware root of trust, post-quantum signature verification after the boot ROM, and authorized firmware recovery.',
      'wolfSSL states that long-life satellites should establish a hardware root of trust before launch and define what the spacecraft verifies at boot and during firmware updates.',
      'wolfSSL states that its wolfBoot secure bootloader runs after any boot ROM and supports stateful LMS and XMSS, lattice-based ML-DSA, and hybrid signatures.',
      'NIST SP 800-208 notes that stateful hash-based schemes suit constrained devices deployed for decades, while NIST SP 800-193 defines firmware recovery when corrupted code is detected.',
    ],
  },
  {
    section: 'key-provisioning',
    id: 'commercial-satellite-bus-bought-2027-remain-compliant',
    question:
      "Will a commercial satellite bus bought in 2027 remain compliant with NIST's 2030 and 2035 deprecation timelines?",
    answer: [
      "A commercial satellite bus bought in 2027 will not stay compliant with NIST's 2030 and 2035 timelines if it relies on non-upgradeable classical public-key cryptography.",
      'NIST standards directly govern federal information systems that are not national security systems, rather than purely commercial satellites.',
      'Under NIST IR 8547, NIST plans to deprecate 112-bit classical public-key algorithms after 2030 and disallow quantum-vulnerable public-key algorithms from its standards after 2035.',
      'wolfSSL notes that satellites spend decades in orbit with few software update opportunities, so pre-launch security choices determine what can change on orbit.',
    ],
  },
  {
    section: 'key-provisioning',
    id: 'space-links-missions-invest-satellite-qkd-post',
    question:
      'For space links, should missions invest in satellite QKD or post-quantum cryptography?',
    answer: [
      'Quantum Key Distribution (QKD) and post-quantum cryptography solve different problems, and national cyber agencies prioritize post-quantum cryptography first.',
      'QKD only distributes shared keys using specialized optical hardware such as single-photon sources and detectors, and it provides no authentication.',
      'Post-quantum cryptography runs in standard software and supplies both key agreement and digital signatures to verify identities.',
      "Germany's BSI states that QKD is not yet sufficiently mature for security, and the UK NCSC recommends post-quantum cryptography as the primary mitigation.",
    ],
  },
  {
    section: 'key-provisioning',
    id: 'stateful-lms-xmss-sign-avionics-firmware-without',
    question: 'How do stateful LMS and XMSS sign avionics firmware without reusing a one-time key?',
    answer: [
      'Stateful hash-based schemes like LMS and XMSS combine Merkle hash trees with one-time signature keys and track every used key in state.',
      'Each signing step must run as an atomic transaction that updates non-volatile storage before the hardware module releases the signature.',
      'NIST SP 800-208 requires performing key and signature generation inside hardware cryptographic modules that prohibit exporting private keying material.',
      'For failover without state rollback or cloning, operators provision multiple independent key pairs on separate hardware modules or partition state into non-overlapping parts.',
    ],
  },
  {
    section: 'key-provisioning',
    id: 'aerospace-team-pick-stateful-lms-xmss-over',
    question:
      'When should an aerospace team pick stateful LMS or XMSS over stateless ML-DSA or SLH-DSA?',
    answer: [
      'IETF RFC 10033 notes that stateful LMS or XMSS fits only when stateless schemes are too large or slow and signing stays tightly controlled.',
      'NIST SP 800-208 notes that stateful schemes fit long-lived firmware updates on constrained devices where verification code cannot easily change.',
      'IETF RFC 10033 adds that stateful hash-based security is well understood, while requiring strict hardware state tracking to prevent key reuse.',
      'For most applications, especially those producing unrestricted signature counts, RFC 10033 recommends stateless ML-DSA or stateless hash-based SLH-DSA instead.',
    ],
  },
  {
    section: 'protocol-limits',
    id: 'aircraft-datalinks-like-ads-b-acars-cpdlc',
    question:
      'Which aircraft datalinks like ADS-B, ACARS, and CPDLC use quantum-vulnerable encryption?',
    answer: [
      'ADS-B, standard ACARS, and standard CPDLC do not use quantum-vulnerable encryption because they transmit without cryptographic protection.',
      'ADS-B (Automatic Dependent Surveillance-Broadcast) sends open broadcasts without authentication, and CPDLC Secure Dialogue offers only procedural checks rather than cryptographic authentication.',
      'The optional ACARS Message Security standard, ARINC 823, adds quantum-vulnerable Elliptic Curve Digital Signature Algorithm (ECDSA) authentication, though airlines rarely deploy it.',
      'Newer airport link AeroMACS also relies on quantum-vulnerable RSA public-key signatures and key encapsulation inside X.509 certificates.',
    ],
  },
  {
    section: 'protocol-limits',
    id: 'post-quantum-tls-run-over-high-latency',
    question:
      'How can post-quantum TLS run over high-latency GEO links without retransmission storms?',
    answer: [
      "Larger post-quantum keys and certificates can exceed TCP's initial congestion window, adding extra round trips that magnify delays over geostationary satellite links.",
      'Raising the TCP initial congestion window, as evaluated in RFC 6928, lets more handshake bytes fly before waiting for acknowledgments.',
      'Operators can also shrink handshake bytes with RFC 8879 certificate compression and skip full certificate exchanges using TLS 1.3 pre-shared key session resumption.',
      'On satellite links, RFC 3135 describes Performance Enhancing Proxies (PEPs) that mitigate degraded TCP behavior across high-latency channels.',
    ],
  },
  {
    section: 'protocol-limits',
    id: 'hybrid-certificate-satellite-communications-emphasized',
    question: 'What is a hybrid certificate in satellite communications, and why is it emphasized?',
    answer: [
      'A hybrid certificate pairs a traditional cryptographic algorithm with a post-quantum algorithm in one certificate or linked pair to authenticate devices.',
      'In long-lived satellite networks, combining both algorithms guards against flaws or implementation bugs in newer post-quantum standards while preparing for quantum computers.',
      'IETF RFC 10073 notes that composite hybrid signatures retain security if one algorithm fails and help operators meet regional regulatory rules.',
      'Non-composite related certificates in RFC 9763 also let operators use the same credentials across legacy and post-quantum systems during long migration windows.',
    ],
  },
  {
    section: 'protocol-limits',
    id: 'space-protocols-deploy-hybrid-pqc-now-wait',
    question: 'Should space protocols deploy hybrid PQC now or wait for pure post-quantum?',
    answer: [
      'Hybrid classical-plus-post-quantum schemes protect space links against harvest-now-decrypt-later attacks today while hedging against early flaws in newer post-quantum algorithms.',
      'IETF RFC 9958 explains that a hybrid key agreement preserves confidentiality as long as at least one of its two component algorithms remains secure.',
      'NIST IR 8547 accommodates hybrid techniques during transition so derived keys stay secure whenever at least one component scheme remains unbroken.',
      'The UK NCSC notes that hybrid key exchange with ML-KEM is already used to agree keys with compatible websites and services.',
    ],
  },
  {
    section: 'protocol-limits',
    id: 'post-quantum-tls-handshakes-fail-high-packet',
    question:
      'Why do post-quantum TLS handshakes fail on high-packet-loss tactical and airborne radios?',
    answer: [
      'Post-quantum TLS handshakes fail more often on lossy radio links because larger keys and certificates split messages across multiple network packets.',
      'IETF RFC 9958 explains that spanning more packets raises the total loss probability and increases key-exchange latency under lossy network conditions.',
      'Cloudflare notes that larger post-quantum key shares fragment the opening ClientHello across two packets, which can trip devices expecting single-packet handshakes.',
      'To reduce bytes and retransmissions, operators can enable RFC 8879 certificate compression and TLS 1.3 pre-shared key session resumption.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'aes-256-already-quantum-safe-aerospace-need',
    question:
      'If AES-256 is already quantum-safe, why does aerospace need post-quantum cryptography?',
    answer: [
      'AES-256 remains secure against quantum computers, so aerospace post-quantum migration is not hype because it replaces vulnerable public-key algorithms rather than AES.',
      'Symmetric ciphers like AES rely on shared secret keys and remain secure in a post-quantum world, with agencies like NSA and ANSSI recommending AES-256.',
      "By contrast, Shor's algorithm lets a future quantum computer break public-key systems like RSA and elliptic-curve cryptography used for key exchange and code signing.",
      'NIST notes that moving from standards to full deployment takes 10 to 20 years, and spacecraft fielded today will still fly when quantum computers may exist.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'could-someone-quantum-computer-hijack-commercial-airliner',
    question: 'Could someone with a quantum computer hijack a commercial airliner mid-flight?',
    answer: [
      'A quantum computer alone would not give someone control of an airliner, because FAA conditions require protecting airplane systems from unauthorized external and internal access.',
      'FAA special conditions require aircraft designs to prevent inadvertent and malicious changes to systems, networks, and assets needed for safe flight and operations.',
      'Realistic quantum risks instead target connected external links such as satellite communications and ground networks, or digital signatures that verify loadable aircraft software.',
      'NIST explains that code signing verifies software authorship and detects tampering, so breaking classical signing keys threatens software distribution trust rather than granting instant flight control.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'quantum-threats-matter-aircrafts-flight-control-network',
    question:
      "Why do quantum threats matter if an aircraft's flight-control network is air-gapped from the internet?",
    answer: [
      'Some modern aircraft networks are no longer completely air-gapped, and even isolated systems still face quantum risks through external links, maintenance updates, and signed software.',
      'The FAA notes that newer aircraft architectures connect previously isolated electronic assets and databases to external sources including operator networks, satellite communications, and electronic flight bags.',
      'FAA security rules also cover unauthorized access caused by maintenance activity, while NIST warns that relying on air gaps alone cannot protect operational technology from attacks.',
      'Because code signing verifies software authorship and integrity, breaking classical public-key signatures could still compromise software packages loaded onto isolated aircraft systems during ground maintenance.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'civil-aviation-worry-about-quantum-threats-legacy',
    question:
      'Why does civil aviation worry about quantum threats when legacy channels like VHF voice are unencrypted?',
    answer: [
      'Civil aviation worries about quantum threats because many connected aircraft and ground systems rely on public-key cryptography even though legacy broadcast channels remain unencrypted.',
      'Aviation security reviews note that legacy radio links such as Automatic Dependent Surveillance-Broadcast (ADS-B) transmit over unencrypted links and ACARS messages face eavesdropping.',
      'By contrast, modern aircraft connect onboard systems and databases to external operator networks, satellite communications, and electronic flight bags that require cryptographic protection.',
      'NIST explains that quantum computers threaten public-key code signing and network protocols, which protect software distribution integrity and encrypted connections across long-lived equipment.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'harvest-now-decrypt-later-satellite-aviation-data',
    question:
      'What is harvest now, decrypt later, and which satellite or aviation data is at risk today?',
    answer: [
      'Harvest now, decrypt later means attackers record encrypted communications today to decrypt them later once a sufficiently powerful quantum computer is built.',
      'In aerospace, this puts encrypted satellite links, airborne satellite communications, and ground operator networks at risk whenever they use vulnerable public-key exchange for long-lived secrets.',
      'NIST notes that sensitive data often keeps its value for many years, so traffic recorded today can still matter when it is decrypted later.',
      'Unencrypted links like ADS-B are already readable without a quantum computer, while data needing only immediate authentication does not face retroactive decryption.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'lattice-based-algorithms-like-ml-kem-ml',
    question:
      "How do lattice-based algorithms like ML-KEM and ML-DSA protect a satellite command link against Shor's algorithm?",
    answer: [
      "ML-KEM and ML-DSA protect satellite command links by replacing classical factoring and discrete-logarithm math with module-lattice problems believed to resist Shor's quantum algorithm.",
      "IETF RFC 9958 explains that Shor's algorithm efficiently solves integer factorization and discrete logarithms, which underpin widely used RSA and elliptic-curve cryptography.",
      'Under NIST FIPS 203, ML-KEM uses the Module Learning with Errors lattice problem to establish a shared secret key over a public channel for encryption.',
      'Under NIST FIPS 204, ML-DSA uses lattice-based digital signatures to verify data integrity and sender identity, which spacecraft can use to authenticate commands.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'post-quantum-cryptography-mean-airplanes-satellites-plain',
    question:
      'What does post-quantum cryptography mean for airplanes and satellites in plain English?',
    answer: [
      'Post-quantum cryptography means replacing vulnerable public-key math with new classical algorithms that run on ordinary electronics and resist attacks from future quantum computers.',
      'In practice, airplanes and satellites keep symmetric encryption like AES, while upgrading the public-key algorithms used to agree on session keys and verify digital signatures.',
      'Those upgrades protect encrypted satellite communications, spacecraft command authentication, and digitally signed aircraft software updates against future decryption and forgery.',
      'Because aerospace equipment flies for decades and cryptographic transitions historically take 10 to 20 years, planning starts well before large quantum computers exist.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'difference-satellite-quantum-encryption-post-quantum-cryptog',
    question:
      'What is the difference between satellite quantum encryption and post-quantum cryptography?',
    answer: [
      'Satellite quantum encryption usually means quantum key distribution (QKD), which uses quantum physics and specialized optical hardware, whereas post-quantum cryptography uses classical math on standard electronics.',
      'Satellite QKD relies on free-space optical links affected by weather and satellite motion, and the UK National Cyber Security Centre notes that QKD does not provide authentication.',
      'Post-quantum cryptography runs on conventional hardware over existing networks and provides both key agreement and digital signatures to verify communicating parties.',
      'The UK National Cyber Security Centre recommends post-quantum cryptography as the primary defense against quantum computers and states it will not support QKD for government or military use.',
    ],
  },
  {
    section: 'radiation-integrity',
    id: 'lattice-based-pqc-implementations-avionics-chips-vulnerable',
    question:
      'Are lattice-based PQC implementations on avionics chips vulnerable to power analysis or fault-injection attacks during ground maintenance?',
    answer: [
      'Yes, unprotected lattice-based ML-KEM and ML-DSA implementations on embedded chips and programmable hardware are vulnerable to power analysis and fault-injection attacks when attackers gain physical access.',
      'IETF RFC 9958 notes that lattice-based cryptography is vulnerable to side-channel attacks, including power analysis against hardware implementations of ML-KEM.',
      'A 2026 hardware study recovered an ML-KEM-768 secret key from a first-order masked FPGA using second-order power analysis, showing that basic masking alone can leak.',
      'Another 2026 study showed that fault injection during ML-DSA-44 signing can expose secret key coefficients, which researchers mitigate with hardened signature checks before releasing output.',
    ],
  },
]

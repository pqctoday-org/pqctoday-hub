// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'banking-key-management',
    id: 'hybrid-x25519mlkem768-key-exchange-work-tls-1',
    question:
      'How does a hybrid X25519MLKEM768 key exchange work in TLS 1.3 between a payment API gateway and an instant payment switch?',
    answer: [
      'In TLS 1.3, X25519MLKEM768 combines classical X25519 elliptic curve key agreement with the post-quantum ML-KEM-768 key encapsulation mechanism, a method for sharing encryption keys.',
      'The payment gateway client sends a 1,216-byte key share concatenating its 1,184-byte ML-KEM-768 encapsulation key and 32-byte X25519 share, which can exceed one packet.',
      'The switch server replies with a 1,120-byte share concatenating a 1,088-byte ML-KEM ciphertext and its 32-byte X25519 share.',
      'Both peers concatenate the two 32-byte shared secrets into a 64-byte shared secret used directly in the existing TLS 1.3 key schedule.',
    ],
  },
  {
    section: 'banking-key-management',
    id: 'online-card-authorization-upgrading-from-3des-aes',
    question:
      "In online card authorization, is upgrading from 3DES or AES-128 to AES-256 enough against Grover's algorithm, or is a new cipher needed?",
    answer: [
      "No new symmetric cipher is needed for online card authorization because AES is already quantum resistant against Grover's algorithm, a quantum brute-force search method.",
      "NIST explains that Grover's algorithm offers a theoretical quadratic speedup, yet practical limits mean AES-128 will remain secure for decades and AES-128, AES-192, and AES-256 remain usable.",
      'Legacy three-key Triple DES (3DES) should be replaced with AES because NIST disallowed three-key TDEA for encryption after December 31, 2023.',
      'EMVCo confirms that online card authorization cryptograms rely on symmetric ciphers and that AES has been included in EMV specifications since 2010.',
    ],
  },
  {
    section: 'card-auth',
    id: 'post-quantum-security-make-contactless-tap-pay',
    question:
      'Will post-quantum security make contactless tap-to-pay noticeably slower at the subway gate or grocery checkout?',
    answer: [
      'Online grocery payments should not slow down much because they use quantum-resistant symmetric cryptograms, whereas offline subway gates would slow down with current post-quantum signatures.',
      'EMVCo notes that most payments authenticate online using symmetric 3DES or AES, while transit turnstiles rely on offline public-key authentication where fast throughput is essential.',
      "In 2026 NFC benchmarks at 106 kilobits per second, sending most of the tested post-quantum certificate portions alone exceeded EMV's 400-millisecond card time budget.",
      'Another 2026 study found that sending a single ML-DSA-44 response takes about 184 milliseconds of that 400-millisecond budget before any computation.',
    ],
  },
  {
    section: 'card-auth',
    id: 'contactless-emv-transactions-fail-drop-out-mid',
    question:
      'Why do contactless EMV transactions fail or drop out mid-tap when testing multi-kilobyte post-quantum signatures over NFC?',
    answer: [
      "Multi-kilobyte post-quantum signatures and certificates exceed EMV's small Near Field Communication (NFC) message limits and split into dozens of frames that overrun tap times.",
      "A 2026 payment protocol study found that even the smallest ML-DSA-44 signature needs a response of at least 2,438 bytes against EMV's 256-byte short-form limit.",
      'Each ML-DSA-44 certificate needs at least 3,732 bytes against a 254-byte record limit, making protocol framing rather than computation the main obstacle.',
      "In ISO/IEC 14443-4 measurements at 106 kilobits per second, single blocks cap at 251 response bytes, so transferring 9,338 bytes spans 46 blocks and exceeds EMV's 400-millisecond budget.",
    ],
  },
  {
    section: 'interbank-rails',
    id: 'harvest-now-decrypt-later-attack-plain-english',
    question:
      'What is a harvest now, decrypt later attack in plain English, and what payment data would hackers bother saving?',
    answer: [
      'In a harvest now, decrypt later attack, adversaries record encrypted network traffic today and save it to decrypt once future quantum computers can break classical encryption.',
      'The UK National Cyber Security Centre notes that storing intercepted data is costly, so such attacks are mainly worthwhile for very high-value information.',
      'The Bank for International Settlements and the G7 Cyber Expert Group highlight sensitive financial institution communications and customer data that need confidentiality for years or decades.',
      'By contrast, EMVCo states that harvest now, decrypt later does not apply to EMV chip authentication because chip authentication does not require long-term confidentiality.',
    ],
  },
  {
    section: 'interbank-rails',
    id: 'could-larger-post-quantum-signatures-cause-message',
    question:
      'Could larger post-quantum signatures cause a message broker or counterparty bank to reject valid ISO 20022 payment messages?',
    answer: [
      'Yes, an un-upgraded gateway, message broker, or counterparty can reject valid post-quantum ISO 20022 messages if it lacks updated algorithm identifiers, libraries, or size capacity.',
      'In BIS Project Leap Phase 2, every participant had to reconfigure software or build new components, and failed signature validation triggered an admi.007 rejection message.',
      'IETF RFC 10073 similarly warns that only upgraded systems understand new post-quantum object identifiers, while BIS notes that version mismatches and larger key sizes affect infrastructure.',
      'Cloudflare also observed a steep rise in client and middlebox failures when adding more than 10 kilobytes to certificate chains.',
    ],
  },
  {
    section: 'interbank-rails',
    id: 'central-banks-payment-networks-choosing-software-based',
    question:
      'Why are central banks and payment networks choosing software-based PQC over fiber-optic Quantum Key Distribution (QKD) for interbank links?',
    answer: [
      'Central banks and payment networks prefer software-based post-quantum cryptography (PQC) because it runs on existing computers and has undergone rigorous global standardization.',
      'The Bank for International Settlements notes that Quantum Key Distribution (QKD) requires specialized hardware and dedicated optical fiber or satellite lines, raising costs and limiting interoperability.',
      'The UK National Cyber Security Centre emphasizes that QKD does not provide authentication and must be combined with separate quantum-resistant authentication services.',
      'The UK agency concludes that PQC is the best mitigation against quantum threats and does not support QKD for government or military applications.',
    ],
  },
  {
    section: 'migration-landscape',
    id: 'first-three-practical-steps-mid-sized-regional',
    question:
      'What are the first three practical steps a mid-sized regional bank with a small security team should take for PQC?',
    answer: [
      'Government agencies advise starting with a cryptographic inventory, a prioritized migration roadmap, and early vendor engagement.',
      'CISA, NSA, and NIST urge organizations to inventory where public-key encryption protects systems, run risk assessments, and engage vendors on their quantum-readiness roadmaps.',
      'The PCI Security Standards Council recommends cataloging key distribution, firmware signatures, and Transport Layer Security channels while adopting hybrid quantum-resistant methods.',
      'The UK National Cyber Security Centre sets 2028 as the target to define migration goals, finish discovery, and build an initial migration plan.',
    ],
  },
  {
    section: 'migration-landscape',
    id: 'crypto-agility-mean-banking-stack-beyond-swapping',
    question:
      'What does crypto-agility mean in a banking stack beyond swapping out an encryption library?',
    answer: [
      'In banking, crypto-agility means replacing encryption algorithms across protocols, applications, firmware, and hardware while keeping daily payment operations running securely.',
      'NIST notes that software libraries, hardware security modules (dedicated tamper-resistant key appliances), and public key infrastructure all need updates for post-quantum algorithms.',
      'The PCI Security Standards Council recommends message formats and protocols that handle changing algorithm and key sizes, plus methods to rotate working keys.',
      'PCI PTS HSM v5.0 also tightens hardware lifecycle controls, requiring stronger authentication and continuous vulnerability management across payment modules.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'consumers-need-cancel-their-current-credit-card',
    question:
      'Do consumers need to cancel their current credit card or switch to a quantum-safe bank right now?',
    answer: [
      'No, consumers do not need to cancel cards or switch banks today because no quantum computer can currently attack banking cryptography.',
      'EMVCo states that currently no quantum attacks exist and it does not expect quantum computing to threaten chip card infrastructure before 2040.',
      'Most chip card transactions also authenticate online using symmetric cryptography (shared-key ciphers such as AES), which EMVCo notes is already resistant to quantum attacks.',
      'Meanwhile, central banks are preparing for the transition, for example through BIS Project Leap, well before quantum threats materialize.',
    ],
  },
  {
    section: 'migration-landscape',
    id: 'bank-spend-budget-post-quantum-cryptography-today',
    question:
      'Why should a bank spend budget on post-quantum cryptography today if codebreaking quantum computers are ten years away?',
    answer: [
      'Banks budget now because replacing cryptography across complex financial systems takes many years, and attackers can already record encrypted data to decrypt later.',
      'NIST reports that moving new cryptographic standards into full system integration has historically taken 10 to 20 years across product design, procurement, and deployment.',
      'The Bank for International Settlements warns that long-lived financial data is already exposed to harvest-now, decrypt-later interception, requiring an early transition phase.',
      'The UK National Cyber Security Centre notes that total migration costs can be significant, advising organizations to budget for preparatory work alongside later upgrades.',
    ],
  },
  {
    section: 'card-auth',
    id: 'would-emv-offline-data-authentication-dda-cda',
    question:
      'How would EMV Offline Data Authentication (DDA and CDA) change if RSA certificates were replaced with lattice-based signatures?',
    answer: [
      'Replacing RSA with lattice-based signatures breaks current EMV message framing and record size limits, because post-quantum signatures lack RSA message recovery and are far larger.',
      'In a 2026 study of Combined DDA/Application Cryptogram Generation (CDA), ML-DSA-44 produces a GENERATE AC response of at least 2,438 bytes against a 256-byte short-form APDU limit.',
      'That study finds each ML-DSA-44 chip certificate needs at least 3,732 bytes against a 254-byte EMV record limit, making protocol framing the main obstacle.',
      'At the only contactless bit rate EMV allows, transmitting that single response takes about 184 milliseconds of the 400 milliseconds EMV allocates to the card.',
    ],
  },
  {
    section: 'banking-key-management',
    id: 'hybrid-certificate-banking-pki-banks-not-switch',
    question:
      'What is a hybrid certificate in banking PKI, and why can banks not switch straight to a pure post-quantum one?',
    answer: [
      'A hybrid certificate in public key infrastructure (PKI, the system issuing digital identity certificates) pairs a classical algorithm like RSA or ECDSA with a post-quantum algorithm like ML-DSA.',
      'IETF RFC 10073 defines composite ML-DSA for X.509 certificates so protocols can treat the paired keys and signatures as one operation, though only upgraded systems understand them.',
      'Banks do not jump straight to pure post-quantum certificates because IETF RFC 9958 notes new algorithms have had less maturing time against classical cryptanalysis and implementation bugs.',
      'IETF RFC 9958 explains that hybrid authentication keeps systems secure as long as either algorithm holds, while RFC 10073 notes pairings also meet regional regulatory guidelines.',
    ],
  },
  {
    section: 'sector-regulation',
    id: 'pci-dss-v4-0-1-requirement-12',
    question:
      'Does PCI DSS v4.0.1 Requirement 12.3.3 already require a post-quantum migration roadmap for a QSA audit?',
    answer: [
      'No, PCI DSS v4.0.1 Requirement 12.3.3 does not yet mandate a dedicated post-quantum migration roadmap, though it already requires cryptographic inventory, trend monitoring, and response planning.',
      'In December 2026, the PCI Security Standards Council stated it is not currently planning changes to its acceptable cryptographic minimums or algorithms in published standards.',
      'However, the Council states that under Requirement 12.3.3, validated entities must maintain an up-to-date inventory of all cryptographic cipher suites and protocols in use.',
      'Entities must also actively monitor industry trends on algorithm viability and keep a documented plan to respond to anticipated changes in cryptographic vulnerabilities.',
    ],
  },
  {
    section: 'card-auth',
    id: 'early-ml-dsa-implementations-smartcards-easier-break',
    question:
      'Are early ML-DSA implementations on smartcards easier to break with side-channel and fault-injection attacks?',
    answer: [
      'Yes, unprotected early ML-DSA implementations on embedded chips are vulnerable to side-channel attacks (extracting secret keys from power, timing, or electromagnetic leaks) and fault injection.',
      'Researchers show that the Number Theoretic Transform (a fast polynomial multiplication step) in Dilithium and ML-DSA has become a primary target for side-channel key recovery.',
      'A 2025 study further demonstrated practical ML-DSA private-key recovery by combining side-channel leakages from both valid and rejected signing attempts.',
      'To help mitigate side-channel attacks, NIST FIPS 204 defaults to hedged signing with fresh randomness, while researchers note full protection requires customized combined countermeasures.',
    ],
  },
  {
    section: 'migration-landscape',
    id: 'evidence-proves-card-processor-core-banking-vendor',
    question: 'What evidence proves a card processor or core banking vendor has a real PQC plan?',
    answer: [
      'CISA, NSA, and NIST advise requesting lists of embedded cryptography inside products alongside written post-quantum roadmaps charting testing and integration timelines.',
      'The Bank for International Settlements recommends aligning vendor roadmaps with institutional timelines and holding suppliers accountable through service-level agreements and procurement terms.',
      'For payment hardware security modules, dedicated machines protecting cryptographic keys, PCI PTS HSM v5.0 aligns with ANSI X9.143 and adds post-quantum cryptography considerations.',
      'For cryptographic interfaces, OASIS PKCS #11 version 3.2 specifies ML-KEM key encapsulation and ML-DSA digital signature mechanisms.',
    ],
  },
  {
    section: 'network-architecture',
    id: 'hybrid-ml-kem-tls-1-3-connections',
    question:
      'Why do hybrid ML-KEM TLS 1.3 connections hang or drop behind legacy firewalls and load balancers?',
    answer: [
      'Hybrid ML-KEM enlarges the ClientHello, the opening Transport Layer Security handshake message, so it no longer fits inside a single network packet.',
      'Cloudflare explains that splitting the ClientHello across two packets is valid in TLS, yet some middleboxes and load balancers tacitly assume it fits in one packet.',
      'Cloudflare notes that malfunctioning middleboxes, load balancers, or server software can drop connections or trip over large hybrid ClientHello messages.',
      'Cloudflare states that organizations and vendors need to patch broken network hardware and software, while HelloRetryRequest fallback can temporarily work around incompatible paths.',
    ],
  },
  {
    section: 'network-architecture',
    id: 'symmetric-card-cryptograms-mean-payment-teams-ignore',
    question:
      'Do symmetric card cryptograms mean payment teams can ignore post-quantum cryptography for years?',
    answer: [
      'No, because while online card cryptograms use quantum-resistant symmetric ciphers like AES, other payment layers still depend on vulnerable public-key cryptography.',
      'EMVCo explains that offline chip authentication uses public-key algorithms such as RSA and elliptic curve cryptography, which are vulnerable to a future quantum attack.',
      'The Bank for International Settlements notes that most payment systems rely on public-key cryptography and require long-term data confidentiality, making them vulnerable to quantum threats.',
      'NIST adds that past cryptographic migrations took over a decade and that this more complex transition will likely take at least that long.',
    ],
  },
  {
    section: 'pos-terminals',
    id: 'quantum-computer-guess-four-digit-debit-pin',
    question: 'Can a quantum computer guess a four-digit debit PIN or bypass SMS two-factor codes?',
    answer: [
      'No, online rate limits prevent a quantum computer from rapidly guessing a four-digit personal identification number or a one-time text code.',
      'NIST SP 800-63B requires verifiers to limit consecutive failed authentication attempts on an account to block online guessing attacks.',
      'Instead of quantum guessing, NIST notes that text-message authentication risks include interception in transit, SIM card swaps, device swaps, and number porting.',
    ],
  },
  {
    section: 'pos-terminals',
    id: 'post-quantum-cryptography-clauses-belong-seven-year',
    question:
      'What post-quantum cryptography clauses belong in a seven-year POS terminal lease RFP?',
    answer: [
      'CISA, NSA, and NIST urge contract terms ensuring new products ship with post-quantum cryptography built in or receive upgrades matching transition timelines.',
      'CISA advises procuring post-quantum-capable products whenever widely available, while the Bank for International Settlements recommends enforcing quantum-safe requirements through service-level agreements.',
      'NIST IR 8547 says hardware modules must be upgraded or redesigned for post-quantum algorithms with larger keys and different computational requirements, including firmware updates.',
      'For payment terminals, PCI PTS POI version 7.0 requires terminal security keys, including firmware authentication keys, to use at least 128-bit effective strength.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'could-powerful-quantum-computer-empty-checking-account',
    question: 'Could a powerful quantum computer empty a checking account overnight?',
    answer: [
      'No, a quantum computer would not automatically empty checking accounts overnight because symmetric banking ciphers and online authorization remain effective defenses.',
      'NIST IR 8547 explains that symmetric algorithms like AES are significantly less vulnerable to quantum attacks than public-key algorithms such as RSA and elliptic curves.',
      'EMVCo notes that most card payments use quantum-resistant symmetric online cryptograms verified by the issuer, whereas offline card authentication uses vulnerable public-key cryptography.',
      'Unmigrated public-key systems still carry real risks, since the UK National Cyber Security Centre warns a quantum attacker could forge digital signatures.',
    ],
  },
  {
    section: 'quantum-threats',
    id: 'post-quantum-cryptography-banks-mention-security-updates',
    question: 'What is post-quantum cryptography, and why do banks mention it in security updates?',
    answer: [
      'Post-quantum cryptography uses encryption methods based on mathematical problems that both classical and future quantum computers cannot solve efficiently.',
      'Banks mention it early because attackers can harvest encrypted financial data today and decrypt it years later once capable quantum computers exist.',
      'CISA, NSA, and NIST add that migrating complex infrastructure takes years of planning, inventorying systems, and coordinating upgrades with technology vendors.',
      'Financial authorities also expect early preparation, with the Bank for International Settlements emphasizing proactive quantum-readiness roadmaps and public communication across the financial system.',
    ],
  },
  {
    section: 'sector-regulation',
    id: 'dora-2030-european-pqc-roadmap-interact-multi',
    question: 'How do DORA and the 2030 European PQC roadmap interact for a multi-country EU bank?',
    answer: [
      'The Digital Operational Resilience Act applies directly across all European Union Member States, whereas the 2030 roadmap is a Member State coordination plan.',
      'Under DORA technical standards, financial entities must update cryptographic technology based on developments in cryptanalysis and follow a flexible approach covering threats from quantum advancements.',
      'The European Commission states that all Member States should begin transitioning by the end of 2026 and protect critical infrastructures no later than the end of 2030.',
      "Because Member States set national transition strategies while DORA strengthens supervisors' mandates, a multi-country bank can align its DORA risk management with national transition expectations.",
    ],
  },
]

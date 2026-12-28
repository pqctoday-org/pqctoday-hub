// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'pci-kmo',
    id: 'cloud-kms-cloud-hsms-replace-premises-payment',
    question:
      'Can cloud KMS or cloud HSMs replace on-premises payment HSMs for PCI DSS and post-quantum migration?',
    answer: [
      'General cloud key management services like AWS KMS work for PCI DSS data encryption, while PIN and P2PE processing need payment hardware security modules (HSMs), on-premises or cloud-hosted.',
      'AWS states that AWS KMS provides a PCI DSS Attestation of Compliance and protects post-quantum ML-KEM keys in FIPS 140-3 Level 3 hardware modules.',
      'For payment operations, AWS states that AWS Payment Cryptography uses PCI PTS HSM hardware to meet PCI PIN and P2PE rules without dedicated on-premises appliances.',
      'The PCI Key Management and Operations (KMO) Standard v1.0 also directly addresses cloud-based and remote HSMs and was created in alignment with the PCI HSM v5 requirements.',
    ],
  },
  {
    section: 'pci-operating-stack',
    id: 'pci-cryptography-post-quantum-obligations-apply-small',
    question:
      'What PCI cryptography or post-quantum obligations apply to a small SaaS company using Stripe Checkout?',
    answer: [
      'Using Stripe Checkout keeps raw card numbers off company servers and reduces PCI DSS compliance obligations, though annual compliance validation and website transport security still apply.',
      'Stripe states that PCI compliance is a shared responsibility where Stripe maintains Level 1 Service Provider certification while merchants must accept payments securely and attest annually.',
      'Under PCI DSS v4.0.1, Self-Assessment Questionnaire A (SAQ A) script-attack confirmation applies to embedded payment frames, not pages that redirect shoppers to a processor.',
      'For post-quantum cryptography, PCI SSC stated in December 2026 that its acceptable cryptographic minimums remain unchanged, while the urgency of planning a migration has increased.',
    ],
  },
  {
    section: 'pci-operating-stack',
    id: 'difference-pci-dss-pci-pts-pci-pin',
    question: 'What is the difference between PCI DSS, PCI PTS, PCI PIN, and PCI P2PE?',
    answer: [
      'PCI Data Security Standard (PCI DSS) sets the baseline technical and operational security rules for any organization that stores, processes, or transmits payment card data.',
      'PCI PIN Transaction Security (PCI PTS) sets hardware and device design rules for payment terminals, card readers, and hardware security modules that protect card data and PINs.',
      'PCI PIN Security governs how acquirers and payment processors securely manage, process, and transmit personal identification numbers (PINs) and their cryptographic keys across ATMs and terminals.',
      "PCI Point-to-Point Encryption (PCI P2PE) validates full encryption solutions that protect payment data from the merchant's card reader until secure decryption, reducing PCI DSS audit effort.",
    ],
  },
  {
    section: 'pci-pin-security',
    id: 'dukpt-work-payment-terminals-changes-migrating-aes',
    question:
      'How does DUKPT work in payment terminals, and what changes when migrating to AES DUKPT?',
    answer: [
      'Derived Unique Key Per Transaction (DUKPT) lets a payment terminal and receiving host independently derive a fresh, identical symmetric key for every transaction from an initial key.',
      'Because each message uses a different derived key, compromising one transaction key does not expose payment messages encrypted under other keys.',
      'Migrating from legacy Triple DES DUKPT to AES DUKPT under ANSI X9.24-3 replaces the older DES cipher with the stronger Advanced Encryption Standard (AES).',
      'ASC X9 states that AES DUKPT also expands capacity from about 1 million unique keys to 2.5 billion and derives keys for PINs, card data, or other keys.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'crypto-agility-pci-cryptography-guidance-look-like',
    question:
      'What does crypto-agility in the PCI Cryptography Guidance look like in architecture and code?',
    answer: [
      'PCI Cryptography Guidance translates crypto-agility (the ability to swap cryptography smoothly) into six architectural recommendations, labeled CA1 through CA6, covering planning, flexible formats, hybrid modes, and key lifecycle.',
      'In code and protocols, CA1 and CA2 call for documenting cryptography and designing message formats so algorithm types, key sizes, and data sizes can change cleanly.',
      'For network transitions, CA3 and CA4 recommend supporting hybrid cryptography (combining classical and post-quantum methods) and wrapping traffic in secure channels like TLS even for encrypted payloads.',
      'For key architecture, CA5 and CA6 recommend applying the highest possible security to top-level keys while rotating working keys and using forward-secret methods so past sessions stay protected.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'organizations-build-pci-dss-requirement-12-3',
    question:
      'How can organizations build a PCI DSS Requirement 12.3.3 cryptographic inventory on a legacy mainframe?',
    answer: [
      'Under PCI DSS Requirement 12.3.3, organizations must maintain an up-to-date inventory of cryptographic cipher suites and protocols, monitor their viability, and keep a documented response plan.',
      'On IBM z/OS mainframes, IBM documents using IBM Z Crypto Discovery and Inventory (zCDI) to collect cryptographic activity across logical partitions into a consolidated inventory.',
      'IBM notes that its Common Data Provider collects System Management Facilities (SMF) type 82 records, linked to the Integrated Cryptographic Service Facility (ICSF), from each participating z/OS system.',
      'For network traffic and non-ICSF workloads, IBM documents pairing z/OS Encryption Readiness Technology (zERT) for network TLS discovery with SMF type 30 counters for hardware encryption activity.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'long-encrypted-backups-settlement-files-audit-logs',
    question:
      'How long do encrypted backups, settlement files, and audit logs containing card data remain a quantum decryption target?',
    answer: [
      'Encrypted backups, settlement files, and audit logs remain a quantum target only while their card data stays valuable and only if vulnerable public-key cryptography protects them.',
      'Symmetric encryption like AES, which scrambles data using one shared secret key, is not significantly impacted by quantum computers when suitable key sizes are used.',
      'However, in a harvest now, decrypt later attack, adversaries collect data protected by vulnerable public-key key exchange today to decrypt it once quantum computers mature.',
      'The UK National Cyber Security Centre adds that storing large volumes of old data is costly, making retrospective decryption worthwhile mainly for very high-value information.',
    ],
  },
  {
    section: 'pci-pts-approval',
    id: 'existing-pci-pts-approved-hsms-support-ml',
    question:
      'Can existing PCI PTS-approved HSMs support ML-KEM and ML-DSA through firmware updates, or is new hardware required?',
    answer: [
      'Whether a PCI PTS-approved hardware security module (HSM), a dedicated tamper-resistant cryptographic appliance, needs firmware updates or new hardware depends on its resources and approval expiry.',
      'NIST states that cryptographic hardware modules must be upgraded or redesigned through firmware or hardware updates to handle larger post-quantum keys and different computational requirements.',
      'Utimaco notes that post-quantum algorithms add computational overhead and higher memory demands, while Futurex reports shipping generally available post-quantum firmware in August 2024.',
      'Lifecycle limits also matter because PCI SSC extended PTS HSM v3 device approvals only to April 2028 and PTS HSM v4 approvals to April 2033.',
    ],
  },
  {
    section: 'pci-operating-stack',
    id: 'organization-acquiring-bank-still-requires-tls-1',
    question:
      'What can an organization do if its acquiring bank still requires TLS 1.2 with older cipher suites?',
    answer: [
      "First, check whether the bank's TLS 1.2 cipher suites still meet PCI DSS strong cryptography rules, which allow negotiating mutually supported suites within minimum standards.",
      'PCI SSC states that TLS connections must negotiate the strongest cipher suites first and must not use symmetric ciphers with block sizes below 128 bits, like TDEA.',
      'If the acquiring bank forces suites that fail PCI DSS rules, organizations with a legitimate documented business or technical constraint can use compensating controls.',
      'PCI SSC explains that compensating controls cover legacy systems or processes that cannot yet be updated to meet a Defined Approach requirement as stated.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'where-public-key-algorithms-like-rsa-ecc',
    question:
      'Where are public-key algorithms like RSA and ECC used in a normal card payment flow?',
    answer: [
      'Public-key algorithms like RSA and Elliptic Curve Cryptography (ECC) appear at several points, including chip card authentication, network transport, and device firmware signing.',
      'EMVCo documents that EMV Contact Chip payments use RSA and ECC digital signatures so merchant terminals can cryptographically authenticate a chip card and its data.',
      'Across payment networks, PCI SSC says every Transport Layer Security (TLS) implementation must use a secure key exchange algorithm, which today is commonly based on elliptic curves.',
      'Inside payment hardware security modules, PCI PTS HSM v5.0 also governs device-security keys used for firmware authentication and tamper or storage protection.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'pci-sscs-cryptography-expectations-line-up-nists',
    question:
      "How do PCI SSC's cryptography expectations line up with NIST's 2030/2035 PQC deadlines and European DORA requirements?",
    answer: [
      "NIST sets explicit 2030 and 2035 cutoff dates for quantum-vulnerable public-key cryptography, whereas PCI SSC and Europe's Digital Operational Resilience Act (DORA) currently require risk-based monitoring and agility.",
      'NIST IR 8547 states that NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow its use under NIST standards and guidelines after 2035.',
      'By contrast, PCI SSC stated in December 2026 that its acceptable cryptographic minimums remain unchanged, while Requirement 12.3.3 requires cipher inventories, trend monitoring, and response plans.',
      'Similarly, DORA technical standards require financial entities to update cryptographic technology based on developments in cryptanalysis and follow a flexible monitoring approach covering quantum advancements.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'organization-use-pci-dss-v4-0-1',
    question:
      'Can an organization use the PCI DSS v4.0.1 Customized Approach to adopt post-quantum algorithms early?',
    answer: [
      'Yes, risk-mature organizations can use the PCI DSS Customized Approach to deploy new technologies, and PCI SSC already calls post-quantum ciphers in TLS a best practice.',
      "PCI SSC explains that the Customized Approach lets organizations design alternate controls meeting a requirement's Customized Approach Objective, backed by a Targeted Risk Analysis and assessor testing.",
      'In addition, PCI SSC notes that its published cryptographic standards represent acceptable minimums and explicitly recommends implementing hybrid cryptographic methods.',
      'PCI SSC FAQ 1491 further states that implementing TLS versions and cipher suites utilizing post-quantum cryptography for key exchange and authentication is considered best practice.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'pci-security-standards-council-warn-organizations-against',
    question:
      'Why does the PCI Security Standards Council warn organizations against rushing to swap in post-quantum algorithms today?',
    answer: [
      'PCI SSC warns against rushing cryptographic changes because actions taken without careful planning can cause mistakes that increase operational and security risks.',
      'In its December 2026 statement, PCI SSC urges organizations to plan migrations with due consideration and execute them securely rather than making hurried swaps.',
      'Instead of immediate algorithm replacement, PCI SSC emphasizes cryptographic inventories, threat monitoring, response plans, and crypto-agility steps like flexible message formats and hybrid support.',
      'Utimaco also noted on the PCI SSC blog that beyond algorithm standardization, lagging implementation standards and higher computational and memory overhead remain practical challenges.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'ml-kem-ml-dsa-add-noticeable-latency',
    question:
      'Will ML-KEM and ML-DSA add noticeable latency or CPU load to a high-TPS authorization switch?',
    answer: [
      'ML-KEM key exchange adds very little processor load on reused connections, while larger ML-DSA signatures mainly increase handshake data size and network round trips.',
      'Amazon Web Services reports that enabling hybrid ML-KEM in TLS lowered transactions per second by only 0.05 percent when connections are reused, or 2.3 percent without reuse.',
      'Cloudflare reports that ML-DSA-44 adds 17 kilobytes to a TLS handshake, which can trigger an extra network round trip and slow handshakes by more than 60 percent.',
      'EMVCo notes that most card payments are authenticated online with symmetric cryptography, so post-quantum overhead falls mainly on connection setup rather than on each transaction.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'could-larger-post-quantum-handshakes-break-older',
    question:
      'Could larger post-quantum handshakes break older POS terminals on slow or lossy links?',
    answer: [
      'Yes, larger post-quantum key exchanges and certificate chains can cause connection failures, extra round trips, and timeouts on older terminals or spotty cellular links.',
      'Cloudflare reports that adding ML-KEM splits the opening TLS handshake message across two network packets, which can fail on legacy servers or middleboxes.',
      'Cloudflare also reports that large certificate chains broke some connections and that extra handshake bytes can cause timeouts on spotty cellular connections.',
      'To mitigate handshake bloat, IETF RFC 8879 defines TLS 1.3 certificate compression, and Cloudflare notes servers can serve smaller classical chains to legacy clients while upgrading.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'moving-post-quantum-cryptography-require-rebuilding-internal',
    question:
      'Does moving to post-quantum cryptography require rebuilding an internal payment PKI from scratch?',
    answer: [
      'No, organizations do not have to rip out an existing public key infrastructure overnight, because NIST expects post-quantum certificate hierarchies to run alongside classical ones during transition.',
      'The UK National Cyber Security Centre notes that organizations can operate two parallel PKIs, one traditional and one post-quantum, for a phased rollout.',
      'NIST adds that hardware security modules and PKI components must be updated through firmware or hardware upgrades to issue, validate, and revoke larger post-quantum certificates.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'qsa-accept-vendors-quantum-safe-marketing-badge',
    question: "Will a QSA accept a vendor's quantum-safe marketing badge as PCI audit evidence?",
    answer: [
      'No, a Qualified Security Assessor validates adherence to PCI DSS requirements using formal assessment records rather than informal vendor marketing badges.',
      'For a payment gateway or service provider, official PCI DSS audit evidence is an Attestation of Compliance, the formal PCI SSC form documenting assessment results.',
      'For approved payment hardware, PCI SSC states that even its official post-quantum listing notation only shows support exists, with technical specifics documented in the Security Policy.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'pos-terminal-firmware-signing-higher-quantum-risk',
    question:
      'Why is POS terminal firmware signing a higher quantum risk than individual card swipes?',
    answer: [
      'Terminal firmware signing relies on long-lived public-key digital signatures that a future quantum computer could forge, whereas individual card transactions mainly rely on quantum-resistant symmetric keys.',
      'NIST explains that code signing prevents tampered software from spreading, and devices whose signature-verification code cannot be updated after manufacture need quantum-resistant signatures built in early.',
      'By contrast, EMVCo notes that online card transactions use quantum-resistant symmetric session keys, and PCI PTS uses unique per-transaction symmetric keys such as DUKPT.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'quantum-computer-steal-credit-card-number-during',
    question:
      'Can a quantum computer steal a credit card number during a contactless tap-to-pay purchase?',
    answer: [
      'No, tapping to pay at a shop is not an immediate quantum risk because no quantum computer can currently break payment cryptography.',
      'EMVCo explains that most contactless chip purchases authenticate online using a dynamic cryptogram, a one-time security code generated with quantum-resistant symmetric ciphers such as AES.',
      'Where EMV Payment Tokenisation is used, it also replaces the actual card number with a unique token, limiting the value of intercepted payment data.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'payments-industry-care-about-harvest-now-decrypt',
    question:
      'Why does the payments industry care about harvest-now-decrypt-later attacks if cards expire quickly?',
    answer: [
      "In a harvest-now-decrypt-later attack, adversaries collect encrypted traffic today to decrypt it once capable quantum computers exist, threatening financial records beyond a single card's expiry.",
      'The Bank for International Settlements notes that most payment systems rely on public-key cryptography and protect financial data with long-term sensitivity that needs advance transition planning.',
      'The PCI Security Standards Council similarly warns that the urgency of planning post-quantum migration has increased across systems such as secure channels, key distribution, and stored data.',
      'Because NIST observes that past cryptographic migrations took over a decade, payment organizations need to start transitioning well before quantum computers arrive.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'where-pci-dss-define-strong-cryptography-approved',
    question: 'Where does PCI DSS define strong cryptography and approved key lengths?',
    answer: [
      'PCI DSS does not list one fixed set of algorithms; instead, the PCI SSC Glossary defines strong cryptography using minimum effective key strengths and recognized industry standards.',
      'The glossary defines strong cryptography as industry-tested algorithms providing at least 112 bits of effective key strength, while recommending at least 128 bits for all new implementations.',
      'It points auditors to references such as NIST Special Publication 800-57 Part 1 and NIST SP 800-131A, where acceptable options include AES with 128-bit, 192-bit, or 256-bit keys.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'grovers-algorithm-require-upgrading-aes-128-aes',
    question:
      "Does Grover's algorithm require upgrading AES-128 to AES-256 in a PCI environment now?",
    answer: [
      'No, neither NIST nor the PCI Security Standards Council currently requires replacing AES-128 with AES-256 right now.',
      "Grover's algorithm, a quantum brute-force search method, theoretically cuts search steps quadratically, yet NIST notes that serial execution limits and hardware costs shrink its practical advantage.",
      'NIST concludes that AES-128 will remain secure for decades and that current applications can continue using 128-bit, 192-bit, or 256-bit AES keys.',
      'The PCI Security Standards Council also states that its acceptable cryptographic minimums remain unchanged, though NIST advises moving away from older 112-bit symmetric algorithms by 2030.',
    ],
  },
  {
    section: 'pci-pqc-truth',
    id: 'questions-payment-gateway-hsm-rfp-ask-about',
    question:
      'What questions should a payment gateway and HSM RFP ask about post-quantum roadmaps?',
    answer: [
      "A payment gateway and HSM request for proposal can use vendor-neutral post-quantum questions published by CISA, NSA, and Australia's cyber security agency.",
      'Those agencies advise checking whether a vendor understands quantum risks, maintains transparency over embedded cryptography, and supports a cost-effective, timely migration to NIST standards.',
      'For HSMs and gateways, CISA lists FIPS 203, 204, and 205 algorithms, while NIST highlights whether firmware updates or hardware replacements are needed.',
      'PCI SSC guidance also points to asking about hybrid cryptography, flexible message formats for changing key sizes, and the Security Policy details behind any PTS PQC listing.',
    ],
  },
  {
    section: 'pci-pts-approval',
    id: 'pci-dss-law-card-brand-rule',
    question: 'What is PCI DSS, and is it a law or a card brand rule?',
    answer: [
      'PCI DSS is the Payment Card Industry Data Security Standard, a private global baseline of security requirements for organizations that store, process, or transmit cardholder data.',
      'Five major payment brands, namely American Express, Discover, JCB International, Mastercard, and Visa, founded the PCI Security Standards Council in 2006 to develop and maintain these standards.',
      'PCI DSS is not a government law, and the Council does not enforce it; instead, payment brands and acquiring banks enforce compliance through their own programs.',
    ],
  },
]

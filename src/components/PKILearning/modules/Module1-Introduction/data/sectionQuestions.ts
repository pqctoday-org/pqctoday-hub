// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'algorithms',
    id: 'fips-vs-draft-changes',
    question: 'What changed in FIPS 203, 204, and 205 compared to Kyber, Dilithium, and SPHINCS+?',
    answer: [
      'FIPS 203 documents changes from CRYSTALS-Kyber to ML-KEM that alter the input and output behavior of its key generation, encapsulation, and decapsulation algorithms.',
      'Final FIPS 203 added domain separation, keeping inputs distinct so a key seed for one security level cannot be reused for another.',
      'Final FIPS 204 similarly added domain separation between signing a message directly and signing a pre-hashed message digest.',
      'For hash-based signatures, FIPS 205 approves only 12 of the 36 parameter sets from the original SPHINCS+ specification.',
    ],
  },
  {
    section: 'algorithms',
    id: 'lattice-math-basics',
    question:
      'What is a mathematical lattice problem like Module-LWE, and why is it hard for quantum computers?',
    answer: [
      'A mathematical lattice is a discrete geometric object that represents a high-dimensional grid of points.',
      'Given a basis made of long vectors for that grid, the shortest vector problem asks to find a grid point as close to the origin as possible.',
      "Algorithms like ML-KEM rely on Module Learning with Errors, a structured variant of the Learning with Errors problem, whose standard form connects to worst-case lattice problems like estimating the shortest vector's length.",
      'Experts assume that neither classical nor quantum computers can exploit the structure of these lattices to find short vectors, so ML-KEM is currently believed quantum-resistant.',
    ],
  },
  {
    section: 'algorithms',
    id: 'fips-206-timing',
    question:
      'When will NIST finalize FIPS 206 for FN-DSA and HQC, and should organizations wait for them?',
    answer: [
      'NIST advises organizations not to wait for future standards and to begin using FIPS 203, FIPS 204, and FIPS 205 now.',
      'In October 2026, NIST confirmed that both FIPS 206 for FN-DSA and the HQC standard remain under development, with HQC previously expected to be finalized in 2027.',
      'NIST notes that FN-DSA offers very small signatures and public keys, but its floating-point arithmetic makes secure constant-time implementations difficult.',
    ],
  },
  {
    section: 'algorithms',
    id: 'sig-algorithm-choice',
    question:
      'How do organizations choose between ML-DSA, SLH-DSA, and FN-DSA for digital signatures?',
    answer: [
      'NIST designates ML-DSA as the primary digital signature standard, and the UK NCSC recommends ML-DSA-65 for general-purpose use to balance security and efficiency.',
      'NIST intends hash-based SLH-DSA as a backup built on different math, and the UK NCSC notes it fits firmware and software signing when speed is not a bottleneck.',
      'Compared with ML-DSA and FN-DSA, SLH-DSA has smaller public keys but larger signatures, slower signing, and slower verification.',
      'The IETF notes that FN-DSA is designed for compactness to minimize the combined size of its public key and signature.',
    ],
  },
  {
    section: 'algorithms',
    id: 'ml-kem-parameter-sets',
    question: 'How do organizations choose between ML-KEM-512, ML-KEM-768, and ML-KEM-1024?',
    answer: [
      'FIPS 203 recommends ML-KEM-768 as the default parameter set because it provides a large security margin at a reasonable performance cost.',
      'NIST notes that other parameter sets may be used when ML-KEM-768 is impractical or when even higher security is required.',
      'FIPS 203 also advises using the strongest practical parameter set at the start to reduce the chance of costly future upgrades to higher security levels.',
      'For national security IPsec deployments, the CNSA 2.0 profile specifies ML-KEM-1024 for key establishment alongside ML-DSA-87 for digital signatures.',
    ],
  },
  {
    section: 'algorithms',
    id: 'future-quantum-resistance',
    question: 'Could a stronger future quantum computer break post-quantum algorithms too?',
    answer: [
      'Post-quantum algorithms rely on mathematical problems, such as structured lattices and hash functions, that experts believe are intractable for both classical and quantum computers.',
      'NIST offers more than one algorithm using varied mathematical approaches for each kind of application in case one proves vulnerable.',
      'The UK NCSC also advises building cryptographic agility, the ability to swap algorithms easily, into systems so organizations can update cryptography as threats develop.',
    ],
  },
  {
    section: 'building-blocks',
    id: 'kem-definition-naming',
    question:
      'Why do NIST standards use a key-encapsulation mechanism instead of public-key encryption like RSA?',
    answer: [
      'A key-encapsulation mechanism establishes a shared secret key over a public channel rather than encrypting messages directly, and a symmetric cipher then encrypts the actual data.',
      'Instead of encrypting an existing symmetric key with a public key like traditional RSA, modern schemes generate the symmetric key together with its encapsulation.',
      'NIST notes that real-world attackers can actively interfere with key establishment to uncover the shared secret.',
      'Most post-quantum KEMs are designed to meet a standard security level against active tampering (known as IND-CCA) by both classical and quantum attackers, whereas older RSA encryption (RSAES-PKCS1-v1_5) does not.',
    ],
  },
  {
    section: 'first-actions',
    id: 'crypto-discovery-cbom',
    question: 'How do teams find hidden RSA and elliptic-curve cryptography?',
    answer: [
      "CISA's quantum-readiness guidance includes assets on end-user systems and servers when inventorying where cryptography is used.",
      'That inventory scope covers applications and associated libraries, both within application functionality and in firmware and software updates.',
    ],
  },
  {
    section: 'first-actions',
    id: 'first-steps-smb',
    question:
      'What are the realistic first steps for a small IT team to prepare for post-quantum cryptography?',
    answer: [
      'CISA, NSA, and NIST urge organizations to start by building a quantum-readiness roadmap, running a cryptographic inventory, assessing risk, and engaging vendors early.',
      'CISA and partner agencies note that many organizations rely on third-party vendors, so early and structured engagement with those vendors is critical.',
      'The UK NCSC notes that smaller firms using standard browsers, operating systems, and mobile devices should receive many post-quantum updates seamlessly from vendors.',
    ],
  },
  {
    section: 'first-actions',
    id: 'crypto-agility-practice',
    question: 'What does crypto-agility look like in practice?',
    answer: [
      'In practice, one approach NIST highlights for crypto-agility is separating applications from cryptographic algorithm code through a cryptographic application programming interface (API).',
      'With this separation, administrators can prohibit outdated algorithms through configuration settings and introduce new ones or rotate keys with minimal service disruption.',
      'NIST also advises avoiding algorithm-specific assumptions in system design so buffers, memory, and storage can handle diverse cryptographic data sizes.',
    ],
  },
  {
    section: 'first-actions',
    id: 'migration-prioritization',
    question:
      'Which systems should organizations prioritize first: TLS, code signing, or encrypted databases?',
    answer: [
      'NIST identifies TLS as an early priority, while CISA, NSA, and NIST also prioritize high-impact systems, industrial control systems, and data needing long-term secrecy.',
      'TLS comes early because it protects data in transit across most services and is a primary target for harvest-now, decrypt-later collection.',
      'NIST adds that devices should be designed to require quantum-resistant signatures on executable code if they risk remaining in use after cryptanalytically relevant quantum computers become available.',
      'By contrast, for stored data such as encrypted databases protected with symmetric encryption like AES (with at least 128-bit keys), the UK NCSC states that quantum computers do not significantly weaken those algorithms and they can continue to be used.',
    ],
  },
  {
    section: 'first-actions',
    id: 'consumer-pqc-actions',
    question:
      'Do everyday users need to take action, or will software updates handle post-quantum cryptography?',
    answer: [
      'For everyday users of standard browsers and operating systems, the UK NCSC says post-quantum cryptography will arrive through routine software updates.',
      'The main step the UK NCSC recommends for device owners is keeping their devices and software up to date so those updates install when available.',
      'Apple Security Research reports that on supported Apple devices, iMessage conversations automatically move to its PQ3 post-quantum encryption protocol.',
    ],
  },
  {
    section: 'first-actions',
    id: 'cnsa-scope-applicability',
    question: "Do NSA's CNSA 2.0 deadlines apply to private banks and healthcare companies?",
    answer: [
      "No, not directly: CNSA 2.0 is for National Security Systems rather than typical private banks or healthcare companies, unless they operate such systems on a federal agency's behalf.",
      'Federal civilian agencies follow separate guidance under OMB Memorandum M-26-15, which explicitly excludes National Security Systems.',
      'For private critical infrastructure operators, Executive Order 14412 directs federal agencies to work with CISA to assist them with post-quantum migration plans.',
      'Executive Order 14412 also directs a proposed federal procurement rule requiring covered federal contractors to comply with NIST post-quantum standards by December 31, 2030.',
    ],
  },
  {
    section: 'first-actions',
    id: 'hybrid-vs-pure-pqc',
    question:
      'Should organizations deploy hybrid cryptography now or wait for pure post-quantum algorithms?',
    answer: [
      'For key establishment, NIST leaves the choice to each application based on whether it can afford the implementation cost, lower performance, and engineering complexity of a hybrid mode.',
      'IETF RFC 9954 notes that hybrid key exchange can protect against retroactive decryption while keeping traditional cryptography in place.',
      'When organizations choose a hybrid scheme, the UK NCSC recommends treating it as an interim step that allows a straightforward move to post-quantum-only algorithms later.',
    ],
  },
  {
    section: 'first-actions',
    id: 'non-upgradable-hardware-refresh',
    question:
      'How should organizations plan a refresh for hardware security modules and smart cards that cannot be patched?',
    answer: [
      'The UK NCSC notes that migration planning steps can include researching available technology options, procurement, commissioning, testing, data backup, and migration leading up to rollout.',
      'Because hardware research, design, and manufacturing have long lead times, NIST notes that vendors need to start building post-quantum hardware support immediately.',
      'The UK NCSC recommends budgeting early for both preparation and migration, while NIST expects legacy and post-quantum algorithms to coexist and remain validated during an extended transition.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'hndl-vs-hnfl-impact',
    question: 'Are recorded data or digital signatures at risk first from a quantum computer?',
    answer: [
      'Long-lived encrypted records face collection risk first, whereas NIST IR 8547 notes that digital signatures are not vulnerable to harvest-now, decrypt-later attacks.',
      'Even so, NIST IR 8547 states that migrating digital signatures is still urgent because signature transitions take longer and require more parties to coordinate.',
    ],
  },
  {
    section: 'quantum-threat',
    id: 'rsa-larger-keys',
    question:
      'Can organizations just double RSA key sizes instead of migrating to post-quantum algorithms?',
    answer: [
      "Doubling RSA key sizes does not protect against a quantum computer, because Shor's algorithm solves integer factoring efficiently.",
      "As the 2017 post-quantum RSA paper summarizes the conventional wisdom, Shor's algorithm factors an RSA public key almost as quickly as a legitimate user can decrypt.",
      'A research proposal called post-quantum RSA is far from lightweight, costing on the scale of $1 of computer time for each encryption or decryption.',
      "By contrast, IETF RFC 9958 notes that doubling key or digest lengths typically mitigates the smaller quantum threat from Grover's algorithm to symmetric ciphers and hashes.",
    ],
  },
  {
    section: 'readiness',
    id: 'blockchain-quantum-risk',
    question:
      'Does a quantum computer threaten Bitcoin wallets and blockchain transactions, or only HTTPS websites?',
    answer: [
      'Yes, a cryptographically relevant quantum computer threatens Bitcoin wallets and other vulnerable blockchain accounts.',
      "Running Shor's algorithm on a publicly known key could recover the private key, forge valid digital signatures, and let attackers steal funds.",
      'Long exposure attacks target blockchain data already exposed on-chain, including exposed public keys and the scripts of spent outputs.',
      'Bitcoin outputs are generally vulnerable to short exposure attacks as well, because most Bitcoin transactions require revealing the associated public key when spending.',
    ],
  },
  {
    section: 'timeline',
    id: 'nist-deprecation-disallowance',
    question:
      "What is the difference between NIST's 2030 deprecation date and its 2035 disallowance date in IR 8547?",
    answer: [
      'In NIST IR 8547, the 2030 deprecation date means an algorithm may still be used with some security risk, while the 2035 disallowance date means it is no longer allowed for the stated purpose.',
      'When an algorithm or key strength is deprecated, the data owner must examine the security risk before deciding whether to continue using it.',
      'NIST also defines legacy use, which limits an algorithm to processing already protected information such as decrypting ciphertext or verifying a digital signature.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'why-now',
    id: 'q-day-board-case',
    question:
      'Why should a board plan for post-quantum migration when nobody agrees when quantum computers will break encryption?',
    answer: [
      'NIST notes that moving from new cryptographic standards to full integration into information systems has historically taken 10 to 20 years.',
      'CISA, NSA, and NIST urge all organizations, especially those supporting critical infrastructure, to begin early migration planning by building a quantum-readiness roadmap.',
      'The UK National Cyber Security Centre states that focusing on headline migration dates, such as its 2035 target, is important for investment and cybersecurity planning.',
    ],
  },
  {
    section: 'why-now',
    id: 'pqc-urgency-not-hype',
    question:
      'Is the push to migrate to post-quantum cryptography genuine risk management or just vendor hype?',
    answer: [
      'NIST states that federal post-quantum deadlines leave little margin compared with past 10 to 20 year transitions and require immediate, sustained action.',
      'However, the UK National Cyber Security Centre notes that storing old encrypted data for decades is likely worthwhile only for very high-value information.',
      'The UK agency adds that upgrades can happen as systems are replaced, and providers will deliver migration routinely for many small and medium organizations.',
      'The UK agency also advises buyers to take additional steps to verify any claims made by prospective post-quantum cryptography suppliers.',
    ],
  },
  {
    section: 'algorithms',
    id: 'pqc-classical-hardware',
    question: 'Does post-quantum cryptography run on normal computers or on quantum hardware?',
    answer: [
      'Post-quantum cryptography runs on normal computers and devices today, and it does not require a quantum computer.',
      'These algorithms run on standard classical computer chips, such as regular processors, and work with existing communications protocols and networks.',
      'The name means the math is designed to resist attacks from both classical computers and future quantum computers.',
    ],
  },
  {
    section: 'algorithms',
    id: 'pqc-vs-qkd',
    question:
      'How does post-quantum cryptography differ from quantum key distribution, and why do agencies prefer PQC?',
    answer: [
      'Post-quantum cryptography runs math-based software on standard computers and networks, whereas quantum key distribution uses quantum physics over specialized optical hardware like single-photon detectors.',
      'Government cybersecurity agencies generally prefer post-quantum cryptography and advise against quantum key distribution because that specialized optical equipment is very costly to buy and maintain.',
      'Fiber-based quantum key distribution also loses signal over distance and needs trusted nodes, meaning intermediate stations that see keys, which prevents long-distance end-to-end security.',
      'Furthermore, quantum key distribution cannot create digital signatures or verify who is communicating, leaving links open to interception unless paired with separate quantum-safe authentication.',
    ],
  },
  {
    section: 'algorithms',
    id: 'trusting-nist-pqc-algorithms',
    question: 'After classical attacks broke SIKE and Rainbow, why trust ML-KEM and ML-DSA?',
    answer: [
      "SIKE and Rainbow were eliminated during NIST's open multi-year review because they relied on different, less-mature math problems than ML-KEM and ML-DSA.",
      'Rainbow used multivariate polynomial equations and SIKE used elliptic-curve isogenies, meaning special maps between curves, and classical attacks broke both designs during public testing.',
      'By contrast, ML-KEM and ML-DSA rely on lattice problems, which are geometric grid puzzles backed by decades of academic research and public scrutiny.',
      'To limit the risk of any future breakthrough, NIST standardized hash-based SLH-DSA and selected code-based HQC as backups, while hybrid modes combine classical and post-quantum keys.',
    ],
  },
  {
    section: 'building-blocks',
    id: 'symmetric-hash-quantum-impact',
    question: 'Can a quantum computer crack passwords and encrypted hard drives overnight?',
    answer: [
      'No, a quantum computer will not crack passwords or wipe out encrypted hard drives overnight.',
      'Full-disk encryption protects stored data with symmetric ciphers like AES, while password-based key derivation functions turn user passwords into storage keys using symmetric building blocks.',
      'NIST notes that symmetric encryption, hash functions, and key derivation functions are far less vulnerable to quantum attacks than public-key cryptography.',
      "NIST also explains that Grover's quantum search algorithm must run step by step in series, so it is likely to give little or no advantage in attacking AES.",
    ],
  },
  {
    section: 'building-blocks',
    id: 'symmetric-hash-quantum-impact-2',
    question: "Does Grover's algorithm mean AES-128, AES-256, and SHA-256 need to be replaced?",
    answer: [
      "No, Grover's algorithm does not force an immediate replacement of AES-128, AES-256, or SHA-256.",
      "Grover's algorithm is a quantum search method that gives a quadratic speedup, meaning a square-root reduction in steps that theoretically halves brute-force key strength.",
      "Because Grover's steps cannot easily run in parallel, NIST says AES-128, AES-192, and AES-256 remain usable, while AES-256 and SHA-256 keep strong security margins.",
      'However, because AES-128 has less margin than AES-256, government guidelines like BSI advise 256-bit symmetric keys and at least 384-bit hashes for long-term high-security systems.',
    ],
  },
  {
    section: 'building-blocks',
    id: 'symmetric-vs-asymmetric-quantum',
    question: 'Why are AES-256 and SHA-256 mostly safe while RSA-2048 breaks?',
    answer: [
      "Quantum algorithms weaken symmetric ciphers like AES-256 and hash functions like SHA-256 only modestly, while Shor's algorithm breaks public-key systems like RSA-2048 completely.",
      "Against symmetric ciphers and hashes, Grover's algorithm gives only a quadratic, or square-root, search speedup, so doubling key or output sizes preserves security.",
      'NIST also notes that an exponential speedup for search is impossible, so symmetric algorithms and hash functions should remain usable in a quantum era.',
      "By contrast, NIST reports that Shor's algorithm solves integer factoring efficiently on a large-scale quantum computer, rendering public-key systems like RSA insecure.",
    ],
  },
  {
    section: 'quantum-threat',
    id: 'kem-before-signatures',
    question: 'Why is post-quantum key exchange more urgent than digital signatures?',
    answer: [
      'Key exchange moves first because attackers can record encrypted traffic today and decrypt it later, while forging digital signatures requires holding a working quantum computer.',
      'The UK NCSC notes that key establishment faces future decryption of stored data, whereas signature forgery requires an adversary possessing a quantum computer to impersonate signers.',
      'Digital signatures also rely on public key infrastructures, which issue and verify certificates, where NCSC says changing one algorithm alone and coordinating decentralized upgrades are hard.',
    ],
  },
  {
    section: 'readiness',
    id: 'long-lived-firmware-signing',
    question:
      'Should makers of 15-year industrial devices already sign firmware with post-quantum cryptography?',
    answer: [
      'Yes, NSA treats long-lived firmware as an urgent priority and told vendors to begin transitioning firmware signing immediately.',
      'For constrained hardware, NSA calls LMS and XMSS natural choices because they use small hash-based signatures built on standard chip hashing.',
      'NIST notes that stateful hash-based schemes require strict tracking of used signature counts, making them suited for controlled firmware signing rather than general use.',
      'NSA mandates apply only to National Security Systems, though the agency notes that outside industries can follow the same guidance.',
    ],
  },
  {
    section: 'timeline',
    id: 'eu-vs-us-guidance',
    question:
      'Do European regulators like BSI, ANSSI, and the EU roadmap require different algorithms or earlier dates than the US?',
    answer: [
      'European target dates largely align with US 2030 and 2035 milestones, while European agencies also favor extra algorithms and combined classical and post-quantum modes.',
      'The EU roadmap sets the end of 2030 to stop standalone vulnerable cryptography for high-risk uses and the end of 2035 for medium-risk uses.',
      "Germany's BSI recommends only hybrid schemes, which combine classical and quantum-safe methods, and lists FrodoKEM as a more conservative key exchange than ML-KEM.",
      "France's ANSSI likewise allows developers to seek security visas for hybrid FrodoKEM products even though NIST did not standardize FrodoKEM.",
    ],
  },
  {
    section: 'timeline',
    id: 'hybrid-vs-pure-policy',
    question:
      'Do European agencies like BSI and ANSSI require hybrid mode, or will they accept pure post-quantum cryptography like NSA?',
    answer: [
      "During the current transition, Germany's BSI and France's ANSSI call for hybrid mode, which pairs classical and post-quantum algorithms, rather than pure post-quantum cryptography.",
      'BSI currently recommends only hybrid use because quantum-safe methods are newer and less tested for implementation security.',
      'ANSSI uses hybrid schemes during its phase starting in 2025 and expects optional standalone post-quantum cryptography probably no earlier than 2030.',
      'By contrast, NSA does not require hybrid products for security in National Security Systems, though interoperability or product availability can still lead to hybrid use.',
    ],
  },
  {
    section: 'algorithms',
    id: 'hqc-backup-rationale',
    question: 'Why did NIST also pick HQC if ML-KEM is already standardized?',
    answer: [
      'NIST selected HQC as a backup to ML-KEM, its main post-quantum algorithm for establishing shared encryption keys.',
      'HQC is based on different math than ML-KEM, which could be important if a weakness were ever discovered in ML-KEM.',
      'NIST says a standard based on HQC will augment its key-establishment portfolio, and that HQC rests on different security assumptions than ML-KEM.',
    ],
  },
  {
    section: 'algorithms',
    id: 'pqc-terminology',
    question: "Do 'quantum-safe,' 'quantum-resistant,' and 'post-quantum' mean different things?",
    answer: [
      'No. In practice, post-quantum, quantum-resistant, and quantum-safe cryptography all describe the same kind of cryptography.',
      "Both NIST and the NSA use the terms for algorithms meant to resist attacks from classical and quantum computers, and the NSA notes that they can run on today's computers.",
    ],
  },
  {
    section: 'quantum-threat',
    id: 'shors-algorithm-mechanics',
    question: "How does Shor's algorithm break RSA and elliptic curve cryptography?",
    answer: [
      'RSA is based on how hard it is to factor a large number, and elliptic-curve cryptography on a second hard problem, the discrete logarithm.',
      "On a quantum computer, Shor's algorithms solve both problems efficiently: the number of steps grows only polynomially with the number of digits, not explosively.",
      'To factor a number n, the quantum computer does not search for the factors directly. It finds how often another number must be multiplied by itself, keeping only the remainder after division by n, before the result is 1. This count is called the order.',
      "Two quantum building blocks do this work: modular exponentiation and the quantum Fourier transform. The factors are then worked out from the order. Shor's method for discrete logarithms, which threatens elliptic-curve cryptography, uses the same two building blocks.",
    ],
  },
]

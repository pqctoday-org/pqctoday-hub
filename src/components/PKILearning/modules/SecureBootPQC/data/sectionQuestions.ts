// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'firmware-signing',
    id: 'bsi-anssi-require-hybrid-firmware-signatures-pure',
    question: 'Do BSI and ANSSI require hybrid firmware signatures, or is pure ML-DSA acceptable?',
    answer: [
      "Germany's BSI recommends, and France's ANSSI requires in its security visa evaluations, hybrid classical and post-quantum signatures rather than standalone ML-DSA.",
      'BSI Technical Guideline TR-02102-1 recommends using a quantum-safe signature scheme only alongside a classical signature scheme, accepting it when both verify.',
      'Both agencies make an exception for stateful hash-based signatures like LMS and XMSS, whose security relies solely on cryptographic hash functions.',
      'BSI notes hash-based signatures can in principle be used alone, and ANSSI makes hybridization optional for XMSS and LMS software updates.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'composite-hybrid-firmware-signature-carry-two-signatures',
    question: 'What is a composite or hybrid firmware signature, and why carry two signatures?',
    answer: [
      'A hybrid firmware signature pairs a classical algorithm and a post-quantum algorithm on one image so an attacker would have to break both.',
      'In parallel dual signatures, two independent signatures are generated and attached separately to the firmware image for simpler integration with existing bootloaders.',
      'In a composite signature, both algorithms are bound into one single logical signature operation where every component signature has to pass verification.',
      'IETF RFC 10073 explains that hedging with two algorithms keeps data protected if a flaw appears in either the classical or post-quantum scheme.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'verifier-stop-attacker-from-stripping-ml-dsa',
    question:
      'How does a verifier stop an attacker from stripping the ML-DSA signature from a dual-signed boot image?',
    answer: [
      'A verifier stops signature stripping by requiring both classical ECDSA and post-quantum ML-DSA signatures to pass, or by trusting a bound composite key.',
      'IETF RFC 9955 defines a stripping attack as submitting only one component of a hybrid signature so security drops to that single algorithm.',
      'BSI TR-02102-1 notes that a robust hybrid verifier accepts a concatenated signature only when all individual component signatures verify successfully.',
      'RFC 10073 adds that composite signatures offer weak non-separability, and it warns that key reuse must be avoided to prevent new vulnerabilities.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'immutable-silicon-root-trust-pure-post-quantum',
    question:
      'For an immutable silicon root of trust, is a pure post-quantum key safer than a hybrid root?',
    answer: [
      'Neither option is automatically safer for an immutable silicon root of trust, the permanent hardware anchor verifying boot code, because both trade off risks.',
      'In a hybrid root combining classical and post-quantum checks, the UK NCSC notes the system stays secure even if one implementation proves insecure.',
      'However, the UK NCSC warns that hybrid schemes cost more, run less efficiently, and are more complex to implement and maintain.',
      'NIST leaves the choice to each application, while BSI notes that standalone hash-based signatures can work alone because they rely only on hash functions.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'team-size-lms-tree-height-parameter-set',
    question:
      'How should a team size an LMS tree height and parameter set for a 15-year product lifecycle?',
    answer: [
      'Pick a Merkle hash tree height h so that 2^h one-time signature keys exceed every planned firmware release, patch, and safety margin over 15 years.',
      'IRTF RFC 8554 explains that a binary tree of height h holds 2^h one-time key pairs, and taller single trees take longer to generate.',
      'Next, choose the Winternitz parameter w from 1, 2, 4, or 8, which sets how many hash bits each hash chain processes.',
      'RFC 8554 notes that setting w to 8 minimizes signature size while increasing computation time, trading smaller updates for slower signing and verification.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'team-pick-stateful-lms-over-stateless-ml',
    question: 'When should a team pick stateful LMS over stateless ML-DSA for firmware signing?',
    answer: [
      'IETF RFC 10033 states that most applications, especially those producing unrestricted signature counts, should use stateless schemes like ML-DSA instead of stateful LMS.',
      'Stateless ML-DSA needs no key counter, while NIST SP 800-208 restricts validated stateful LMS signing to hardware modules that forbid exporting private keys.',
      'RFC 10033 notes stateful LMS fits tightly controlled signing environments when stateless code size, runtime, or key and signature sizes are prohibitive.',
      "An IETF constrained-device draft adds that cryptographers hold even stronger confidence in hash-based LMS security than in ML-DSA's lattice math.",
    ],
  },
  {
    section: 'firmware-signing',
    id: 'nists-ml-dsa-standard-make-stateful-lms',
    question: "Did NIST's ML-DSA standard make stateful LMS and XMSS signatures obsolete?",
    answer: [
      "No, NIST's lattice-based ML-DSA standard did not make stateful hash-based LMS and XMSS obsolete, because firmware teams still value hash-only security and compact verifiers.",
      'An IETF constrained-device draft explains that LMS and XMSS rely solely on well-understood hash functions, giving cryptographers higher confidence than lattice assumptions.',
      "Germany's BSI and France's ANSSI therefore allow standalone LMS and XMSS without classical hybridization for suitable uses like software updates.",
      'IETF RFC 10033 notes stateful schemes remain practical for tightly controlled firmware signing where stateless verifier code size, runtime, or key sizes are too large.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'ml-dsa-plain-english-same-as-crystals',
    question: 'What is ML-DSA in plain English, and is it the same as CRYSTALS-Dilithium?',
    answer: [
      "ML-DSA is NIST's stateless post-quantum digital signature standard built on lattice math to prove data integrity and signer identity against quantum computers.",
      'It is derived from CRYSTALS-Dilithium Version 3.1, but finalized FIPS 204 introduced small technical changes so the two are not identical.',
      'Compared with Dilithium Version 3.1, FIPS 204 defaults to a hedged signing procedure combining fresh and precomputed randomness to mitigate side-channel attacks.',
      'NIST also restored a malformed input check during hint unpacking so signatures remain strongly unforgeable.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'teams-give-up-by-choosing-ml-dsa',
    question:
      'What do teams give up by choosing ML-DSA-87 instead of ML-DSA-65 for firmware signing?',
    answer: [
      'The UK NCSC recommends ML-DSA-65 for most use cases, and stepping up to ML-DSA-87 increases verification time, memory usage, and certificate size.',
      'On an ARM Cortex-M0+ microcontroller, researchers measured mean ML-DSA-87 verification at 120.31 milliseconds versus 72.20 milliseconds for ML-DSA-65.',
      'wolfSSL reports that default small-code builds use 140,336 bytes of total stack and heap memory for ML-DSA-87 versus 95,392 bytes for ML-DSA-65.',
      'Cisco reports that a self-signed binary DER X.509 digital certificate grows from 5,516 bytes with ML-DSA-65 to 7,474 bytes with ML-DSA-87.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'nist-sp-800-208-forbid-software-lms',
    question:
      'Does NIST SP 800-208 forbid software LMS or XMSS keys for internal development builds?',
    answer: [
      'No, NIST SP 800-208 governs federal FIPS cryptographic module validation rather than banning unvalidated software keys in isolated internal development builds.',
      'Section 8.1 specifies that stateful hash-based LMS and XMSS key generation and signing algorithms shall only be validated inside FIPS 140 Level 3 hardware modules.',
      'Those hardware rules exist to prevent reusing a one-time signature key, requiring modules to save the incremented leaf counter in nonvolatile storage before exporting signatures.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'happens-restoring-hsm-backup-reuses-lms-xmss',
    question: 'What happens if restoring an HSM backup reuses an LMS or XMSS leaf index?',
    answer: [
      'Reusing a one-time signature leaf index on two different messages breaks security and lets an attacker forge signatures on arbitrary messages.',
      'NIST SP 800-208 prohibits exporting stateful private keying material from validated hardware cryptographic modules because copying or restoring state risks key reuse.',
      'If index reuse occurs, NIST SP 800-208 notes that key revocation procedures are arguably even more important for stateful hash-based schemes, though timely revocation is often difficult.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'signing-server-prevent-xmss-index-reuse-after',
    question: 'How does a signing server prevent XMSS index reuse after a sudden power loss?',
    answer: [
      'A signing module prevents index reuse by updating the private key state in permanent nonvolatile memory before exporting any signature.',
      'NIST SP 800-208 warns that cached operating system writes can vanish during a crash, and notes that hardware monotonic counters, which always increment when read, help prevent reuse.',
      'RFC 10033 also describes reserving a block of one-time keys in nonvolatile memory ahead of time so power loss abandons unused reserved keys rather than reusing old ones.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'makes-lms-xmss-stateful-rsa-keys-have',
    question: 'What makes LMS and XMSS stateful, and why do RSA keys have no state?',
    answer: [
      'LMS and XMSS are stateful because each private key holds a finite set of one-time signature keys and tracks which ones have already been used.',
      'Every signing operation must update that counter so no one-time key signs two different messages, because double-signing makes signature forgeries computationally feasible.',
      'Conventional stateless schemes like RSA keep no changing key state because one private key has no single-use leaves, so copies create no one-time key reuse risk.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'lms-xmss-sign-millions-builds-without-gigabyte',
    question: 'How do LMS and XMSS sign millions of builds without a gigabyte public key?',
    answer: [
      'LMS and XMSS place all one-time signature public keys at the leaves of a binary Merkle hash tree and hash pairs upward into one compact root value.',
      'The device only stores that single root hash as the public key instead of every individual one-time public key.',
      'Each signature carries the one-time signature plus an authentication path, which is the list of sibling hashes needed to recompute and match the stored root.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'hss-xmss-mt-speed-up-key-generation',
    question: 'How do HSS and XMSS^MT speed up key generation without losing signature capacity?',
    answer: [
      'HSS and XMSS^MT replace one huge Merkle tree with a stacked hierarchy of smaller trees, called a hypertree, where upper trees sign the roots of lower trees.',
      'Only the lowest layer signs actual messages, and when a bottom tree runs out of leaves, the signer generates a fresh lower tree on demand.',
      'Because the top public key depends only on the top tree, initial key generation finishes much faster while preserving the combined capacity across all lower trees.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'power-analysis-fault-injection-bypass-embedded-ml',
    question: 'Can power analysis or fault injection bypass embedded ML-DSA boot verifiers?',
    answer: [
      'Embedded ML-DSA boot verifiers can be vulnerable to fault injection that bypasses signature checks, while power analysis cannot extract a signing key because verification uses only public inputs.',
      'NIST FIPS 204 defines ML-DSA verification as taking only a public key, message, signature, and context string, with no private key processed.',
      'Siemens researchers showed in simulations that fault injection on Dilithium, the predecessor of ML-DSA, can make a verifier accept forged signatures for arbitrary messages.',
      'To resist these glitches, OpenTitan documents hardware and software countermeasures such as double-checking security-critical branches and verifying instruction counts on its cryptographic coprocessor.',
    ],
  },
  {
    section: 'secure-boot-fundamentals',
    id: 'hardware-root-trust-differ-from-bios-settings',
    question: 'What is a hardware root of trust, and how does it differ from BIOS settings?',
    answer: [
      'A hardware root of trust is a trusted starting anchor, often unchangeable silicon read-only memory, that verifies the next firmware stage before it runs.',
      'NIST SP 800-193 explains that a root of trust must always behave as expected because its misbehavior cannot be detected and it anchors the whole chain of trust.',
      'By contrast, BIOS and UEFI settings are mutable configuration data, such as UEFI runtime variables, that software or administrators can change through firmware-controlled interfaces.',
    ],
  },
  {
    section: 'secure-boot-fundamentals',
    id: 'cant-2030-bios-update-retrofit-existing-pcs',
    question: "Why can't a 2030 BIOS update retrofit existing PCs for post-quantum Secure Boot?",
    answer: [
      'A late BIOS update often cannot retrofit older laptops and servers because hardware roots of trust and firmware storage layouts are fixed at manufacture.',
      'NIST CSWP 39 explains that cryptographic functions built into an integrated circuit chip cannot change after manufacture, so the chip needs to be replaced when algorithms change.',
      'Microsoft also states that post-quantum Secure Boot requires more than a new algorithm, including at least 256 KB of nonvolatile storage for UEFI variables.',
      'NIST IR 8547 adds that when signature verification code cannot be updated after manufacture, long-lived devices need quantum-resistant signatures built in before shipping.',
    ],
  },
  {
    section: 'secure-boot-fundamentals',
    id: 'uefi-secure-boot-variables-handle-larger-ml',
    question:
      'How do UEFI Secure Boot variables handle larger ML-DSA certificates, and how do TBS hashes help?',
    answer: [
      'The plan for larger post-quantum certificates in Unified Extensible Firmware Interface (UEFI) variables is more nonvolatile storage plus compact To-Be-Signed (TBS) certificate hashes.',
      'Microsoft specifies that post-quantum Windows platforms require at least 256 kilobytes of nonvolatile storage for UEFI variables and a 128-kilobyte maximum variable size.',
      "A TBS certificate hash is a compact cryptographic fingerprint of a certificate's unsigned body, avoiding storage of full multi-kilobyte post-quantum certificates.",
      'Microsoft documents that planned UEFI 2.12 rules introduce TBS certificate hashes in the allowed database (db) and forbidden database (dbx) to reduce variable storage.',
    ],
  },
  {
    section: 'secure-boot-fundamentals',
    id: 'uefi-secure-boot-actually-check-before-windows',
    question: 'What does UEFI Secure Boot actually check before Windows or Linux loads?',
    answer: [
      'Before an operating system loads, UEFI Secure Boot checks the digital signature or cryptographic image hash of each early boot program against firmware databases.',
      'Microsoft documents that firmware verifies every UEFI firmware driver, also called an Option ROM on expansion hardware, every EFI application, and the operating system loader.',
      'Firmware allows software whose signer or image hash matches the authorized signature database (db) and blocks anything listed in the revoked signatures database (dbx).',
      'If an image hash appears in both databases, the revoked signatures database (dbx) takes precedence and prevents that software from running.',
    ],
  },
  {
    section: 'secure-boot-fundamentals',
    id: 'secure-boot-signatures-need-post-quantum-upgrades',
    question:
      'Why do Secure Boot signatures need post-quantum upgrades if SHA-256 hashes are already quantum-resistant?',
    answer: [
      'Secure Boot still needs post-quantum signatures because SHA-256 only creates a digest, while quantum-vulnerable RSA or ECDSA keys actually authenticate that digest.',
      "NIST explains that Grover's algorithm only offers a quadratic search speedup against symmetric ciphers and hashes, so existing hash functions remain safe without replacement.",
      'In contrast, the UK National Cyber Security Centre notes that public-key cryptography like RSA relies on math problems that large quantum computers can break.',
      'Because Microsoft requires Secure Boot firmware to verify boot images using public-key signatures like RSA-2048 with SHA-256, breaking that key lets attackers sign malicious code.',
    ],
  },
  {
    section: 'supply-chain-firmware-integrity',
    id: 'rfps-require-today-so-newly-bought-servers',
    question:
      'What should RFPs require today so newly bought servers and switches support post-quantum firmware?',
    answer: [
      'Requests for proposals (RFPs) for servers and network switches should require post-quantum firmware verification, ample UEFI storage, validated cryptographic code, and modern hardware roots of trust.',
      'CISA lists switches and computers as transitioning categories that should implement NIST post-quantum standards for both core features and secondary functions like software updates.',
      'For UEFI platforms, Microsoft specifies at least 256 kilobytes of nonvolatile NVRAM, a 128-kilobyte maximum variable size, UEFI 2.12 capabilities, and TBS certificate hashes.',
      'Buyers can also ask for Trusted Platform Module (TPM) 2.0 Library Version 185 support and NIST Cryptographic Algorithm Validation Program (CAVP) testing of the cryptographic code.',
    ],
  },
  {
    section: 'supply-chain-firmware-integrity',
    id: 'multi-factory-ci-cd-signing-pipelines-work',
    question:
      'How should multi-factory CI/CD signing pipelines work when HSMs cannot share one active-active LMS key?',
    answer: [
      'Multi-factory signing pipelines avoid sharing one active LMS state counter by giving each factory HSM its own independent key, subordinate tree, or disjoint leaf partition.',
      'RFC 10033 explains that NIST SP 800-208 supports generating multiple separate stateful key pairs so devices can trust signatures from independent HSMs without copying private keys.',
      'RFC 10033 also describes distributed multi-trees, where an offline root HSM signs subordinate tree roots held on separate factory HSMs that sign firmware locally.',
      "Alternatively, RFC 10033 describes sectorization, which splits one tree's signature space into non-overlapping leaf partitions distributed across separate cryptographic devices.",
    ],
  },
  {
    section: 'vendor-roadmaps',
    id: 'fips-140-3-validated-hsms-currently-support',
    question:
      'Which FIPS 140-3 validated HSMs currently support both NIST SP 800-208 LMS/XMSS and FIPS 204 ML-DSA?',
    answer: [
      'Active NIST Cryptographic Module Validation Program (CMVP) FIPS 140-3 Level 3 hardware modules supporting both LMS and ML-DSA include Thales Luna T7 and TASS Crypto Engine.',
      "NIST CMVP Certificate #5450 lists Thales Trusted Cyber Technologies' Luna T7 hardware module as active at Level 3 with validated LMS and ML-DSA key generation, signing, and verification.",
      "NIST CMVP Certificate #5567 lists Beijing JN TASS Technology's TASS Crypto Engine hardware module as active at Level 3 with validated LMS and ML-DSA algorithms.",
      'Because validations change, buyers should check active certificates, firmware versions, and XMSS or LMS coverage in the NIST CMVP Validated Modules Search database.',
    ],
  },
]

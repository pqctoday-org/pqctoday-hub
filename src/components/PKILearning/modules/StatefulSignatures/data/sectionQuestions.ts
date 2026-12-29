// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'lms',
    id: 'hash-based-signatures-mathematically-unbreakable-would-break',
    question:
      'Are hash-based signatures mathematically unbreakable, or would a break in SHA-256 compromise them?',
    answer: [
      'No, hash-based signatures are not mathematically unbreakable, because breaking key security properties of SHA-256 would compromise LMS and XMSS parameter sets using it.',
      'RFC 8391 explains that XMSS remains secure even if collision resistance, where two different inputs share one hash, is broken.',
      'However, RFC 8554 requires the hash function in LMS to provide second-preimage resistance, meaning attackers cannot find a second message matching an existing digest.',
      'RFC 8391 adds that an attacker must break at least one of certain security properties of the hash and pseudorandom functions to forge an XMSS signature.',
    ],
  },
  {
    section: 'lms',
    id: 'teams-adding-lms-xmss-device-bootloaders-years',
    question:
      'Why are teams adding LMS or XMSS to device bootloaders years before quantum computers exist?',
    answer: [
      'Security teams add LMS or XMSS to bootloaders early because long-lived devices often cannot replace their signature verification code after manufacture.',
      'NIST IR 8547 warns that devices still operating when cryptanalytically relevant quantum computers arrive need quantum-resistant code-signing verification built in beforehand.',
      'NIST SP 800-208 similarly targets constrained devices staying in service for decades where transitioning to another signature scheme after deployment is impractical.',
    ],
  },
  {
    section: 'lms',
    id: 'hash-based-signature-protect-router-car-ecu',
    question:
      'How does a hash-based signature protect a router or car ECU across a 20-year field lifetime?',
    answer: [
      'A device stores a hash-based root public key in protected storage to verify signed firmware updates across its decades-long field lifetime.',
      'NIST SP 800-193 explains that a Root of Trust for Update holds verification code and a protected public key to check each firmware update.',
      'RFC 10033 notes that verifiers require no state management, so the router or controller only checks signatures without writing counters to memory.',
      'Meanwhile, NIST SP 800-208 requires the vendor to keep the private key and signing state inside a hardware cryptographic module.',
    ],
  },
  {
    section: 'lms',
    id: 'winternitz-one-time-signatures-lm-ots-wots',
    question:
      'How do Winternitz one-time signatures (LM-OTS and WOTS+) compress a signature using hash chains?',
    answer: [
      'LM-OTS and WOTS+ compress signatures by grouping multiple digest bits into each Winternitz chain instead of using one chain per single bit.',
      'RFC 8554 defines the Winternitz width w as how many bits from the hash or checksum map to one hash chain.',
      'Increasing that bit width shortens signatures by using fewer chains, though RFC 8554 notes each chain then requires more hash computations.',
      'To verify, RFC 8554 and RFC 8391 specify that the receiver hashes each revealed value the remaining chain steps to recompute and match the public key.',
    ],
  },
  {
    section: 'state',
    id: 'breaks-existing-tooling-certificates-switching-code-signing',
    question:
      'What breaks in existing tooling and certificates when switching code signing from RSA-4096 to LMS?',
    answer: [
      'Switching from RSA-4096 to LMS introduces larger signatures, new certificate and signing formats, hardware state tracking, and non-exportable private keys.',
      'NIST IR 8547 notes that larger post-quantum sizes and new interfaces can require significant changes to protocols, libraries, hardware modules, and applications.',
      'X.509 certificates and Cryptographic Message Syntax (CMS, a standard signed-data format) tools must support new LMS encodings defined in RFC 9802 and RFC 9708.',
      'NIST SP 800-208 also requires hardware modules that forbid exporting private keys, which breaks signing workflows that rely on key backup or cloning.',
    ],
  },
  {
    section: 'state',
    id: 'must-commercial-companies-outside-united-states-defense',
    question:
      'Must commercial companies outside United States defense contracts follow NIST SP 800-208, or can they skip stateful schemes?',
    answer: [
      'Commercial companies outside United States defense contracts are not required to follow NIST SP 800-208 and can skip stateful schemes for stateless alternatives.',
      'NIST SP 800-208 states that stateful hash-based schemes are not suitable for general use because careful state management is difficult to assure.',
      'RFC 10033 recommends that most applications use stateless schemes (algorithms without a signing counter) like ML-DSA or SLH-DSA, reserving stateful schemes for tightly controlled environments.',
    ],
  },
  {
    section: 'state',
    id: 'two-parallel-ci-cd-jobs-hitting-same',
    question:
      'Can two parallel CI/CD jobs hitting the same HSM key cause a race condition that reuses a leaf?',
    answer: [
      'No, a compliant NIST SP 800-208 hardware security module serializes signing requests so parallel jobs cannot receive the same one-time leaf twice.',
      'NIST SP 800-208 requires the module to increment and store the leaf index in permanent nonvolatile storage before exporting a signature or accepting another request.',
      'By contrast, RFC 10033 warns that concurrent or forked software processes without strict isolation can interfere and cause dangerous state reuse.',
      'For high concurrency across multiple signers, RFC 10033 describes partitioning keys using multiple public keys, distributed multi-trees, or separate tree sectors.',
    ],
  },
  {
    section: 'state',
    id: 'happens-signing-machine-loses-power-after-emitting',
    question:
      'What happens if a signing machine loses power after emitting a signature before the index flushes to disk?',
    answer: [
      'If power fails after emitting a signature but before the index flushes to disk, restarting reads the stale index and risks reusing that one-time key.',
      'NIST SP 800-208 warns that cached operating system file writes can vanish during a crash, allowing an attacker who sees two signatures from one leaf to forge.',
      'To prevent reuse, NIST SP 800-208 requires storing the incremented index in nonvolatile storage before exporting any signature, ensuring a crash cannot repeat a used index.',
    ],
  },
  {
    section: 'state',
    id: 'hsm-vendors-currently-hold-fips-validated-nist',
    question:
      'Which HSM vendors currently hold FIPS-validated NIST SP 800-208 support for LMS and XMSS?',
    answer: [
      "Active NIST FIPS 140-3 Level 3 hardware modules with validated LMS support include Thales Trusted Cyber Technologies' Luna T7 and Luna M7, plus TASS Crypto Engine.",
      'NIST CMVP certificates 5450, 5300, and 5567 list validated LMS key generation and signature generation for those hardware security modules.',
      'No hardware module currently holds FIPS 140-3 validation for XMSS because NIST FIPS 140-3 Implementation Guidance C.N notes CAVP algorithm tests exist for LMS but not XMSS.',
      'Organizations can check newly validated hardware modules and algorithm coverage anytime through the NIST Cryptographic Module Validation Program (CMVP) search database.',
    ],
  },
  {
    section: 'state',
    id: 'specialized-hsm-needed-instead-storing-lms-counter',
    question:
      'Why is a specialized HSM needed instead of storing the LMS counter in a PostgreSQL database?',
    answer: [
      'A software database like PostgreSQL cannot prevent silent counter rollbacks or state duplication caused by backups, virtual machine snapshots, caches, or process cloning.',
      'RFC 10033 warns that modern abstraction layers, caches, and virtual machine cloning make guaranteeing a single software state version very difficult.',
      'RFC 10033 therefore recommends dedicated cryptographic hardware to enforce rollback-resistant counters and handle stateful signing complexity safely.',
      'For federal compliance, NIST SP 800-208 requires stateful key and signature generation to run inside hardware cryptographic modules that forbid exporting private keying material.',
    ],
  },
  {
    section: 'state',
    id: 'safest-way-plan-key-rollover-before-lms',
    question:
      'What is the safest way to plan a key rollover before an LMS or XMSS tree hits exhaustion?',
    answer: [
      'The safest rollover plan monitors remaining signatures with early alerts and provisions a successor public key well before the current tree runs out.',
      'RFC 10033 recommends configuring a warning threshold that alerts operators when a set number of signatures remain and requires explicit acknowledgment.',
      'RFC 10033 notes operators can either pre-install multiple public keys in devices or use the active key to endorse a newly generated successor key.',
      'PKCS #11 version 3.2 also exposes a remaining-keys attribute and returns a key-exhausted error if an application tries to sign past the limit.',
    ],
  },
  {
    section: 'state',
    id: 'pkcs-11-support-stateful-hash-based-signatures',
    question:
      'Does PKCS #11 support stateful hash-based signatures natively, or are vendor extensions required?',
    answer: [
      'PKCS #11 (a standard hardware cryptography interface) version 3.2, approved in June 2026, defines native mechanisms for HSS (covering LMS), XMSS, and XMSS^MT without vendor extensions.',
      'Section 6.65 specifies standard HSS key generation and signing mechanisms following RFC 8554 and NIST SP 800-208, plus a remaining-keys attribute and exhaustion error.',
      'Section 6.66 similarly defines standard XMSS and XMSS^MT mechanisms following RFC 8391 for single-part signing and verification on cryptographic tokens.',
    ],
  },
  {
    section: 'state',
    id: 'lms-just-temporary-stopgap-discarded-once-ml',
    question:
      'Is LMS just a temporary stopgap that will be discarded once ML-DSA and SLH-DSA are widely deployed?',
    answer: [
      'No, standards bodies continue to position LMS alongside ML-DSA and SLH-DSA for tightly controlled, long-lived uses like firmware signing and secure boot.',
      'RFC 10033 states that while most applications should use stateless ML-DSA or SLH-DSA, stateful schemes remain appropriate when stateless signature sizes or run times are prohibitive.',
      'RFC 9802 notes that stateful hash-based schemes rely only on hash function security, providing a conservative option distinct from lattice-based algorithms like ML-DSA.',
      'The UK National Cyber Security Centre likewise notes that LMS and XMSS retain niche applications such as signing firmware rather than general-purpose use.',
    ],
  },
  {
    section: 'state',
    id: 'checks-minimal-c-lms-verifier-need-immutable',
    question: 'What checks does a minimal C LMS verifier need in an immutable boot ROM?',
    answer: [
      'A minimal Leighton-Micali Signature (LMS) verifier in boot ROM must reject unknown typecodes, mismatched public key types, out-of-range leaf indices, and wrong signature lengths.',
      'RFC 8554 requires returning INVALID if the leaf index q is at least 2^h or if the signature length differs from the exact expected byte count.',
      'After checking those bounds, the verifier reconstructs the candidate one-time public key and hashes up the authentication path to match the stored root.',
      'For NIST SP 800-208 compliance, the verifier must support at least one approved one-time parameter set paired with an LMS set using the same hash.',
    ],
  },
  {
    section: 'state',
    id: 'key-still-compromised-same-firmware-file-signed',
    question:
      'Is a key still compromised if the same firmware file is signed twice with the same index?',
    answer: [
      'Yes for LMS, because each signing call draws a fresh randomizer C, a random byte string hashed with the message, so two signatures produce different digests.',
      'In deterministic XMSS, the randomizer r is derived from a secret key and the leaf index, so signing the same file twice recreates the identical signature.',
      'NIST SP 800-208 warns that even recreating the same signature exposes implementations to fault injection attacks, and requires never using a one-time key more than once.',
    ],
  },
  {
    section: 'state',
    id: 'nist-change-sp-800-208-no-private',
    question: 'Did NIST change the SP 800-208 no private key export rule to allow state backups?',
    answer: [
      'No final revision has replaced the October 2020 edition of NIST SP 800-208, which still forbids exporting secret keying material even in encrypted form.',
      'NIST published a November 2024 presentation outlining plans to revise SP 800-208 to address hardware security module failures and stateful backup recovery.',
      'That NIST outline explored provisioning new signing modules from stored top-level keys or per-subtree seeds alongside procedural defenses against key reuse.',
    ],
  },
  {
    section: 'state',
    id: 'nist-sp-800-208-legally-require-fips',
    question:
      'Does NIST SP 800-208 legally require a FIPS 140-3 Level 3 HSM for LMS and XMSS signing?',
    answer: [
      'No, NIST SP 800-208 is not a general law for private companies, because nongovernmental organizations may use it on a voluntary basis.',
      'NIST developed SP 800-208 under federal information security statute for U.S. federal systems, and it applies to national security systems only when federal policy officials approve it.',
      'However, to earn FIPS validation for LMS or XMSS key and signature generation, the module must be a hardware cryptographic module with Level 3 or higher physical security.',
    ],
  },
  {
    section: 'state',
    id: 'restoring-vm-snapshot-storage-backup-silently-destroy',
    question:
      'Why can restoring a VM snapshot or storage backup silently destroy LMS private key security?',
    answer: [
      'Restoring a virtual machine snapshot or backup rolls the LMS private key state back to an earlier counter value where already spent one-time keys appear unused.',
      'If the signer then signs a new message with a reused one-time key while an earlier signature exists, an attacker can forge signatures on arbitrary messages.',
      'This failure happens without alerting verifiers because verifiers keep no state, and reuse is only detectable when someone inspects all signatures ever issued by that signer.',
    ],
  },
  {
    section: 'state',
    id: 'firmware-signing-textbook-fit-lms-xmss-rather',
    question:
      'Why is firmware signing a textbook fit for LMS and XMSS rather than everyday document signing?',
    answer: [
      'Firmware signing fits LMS and XMSS because updates need a small, predictable number of signatures generated inside a tightly controlled signing environment.',
      'NIST SP 800-208 notes that constrained devices deployed for decades need quantum-resistant firmware verification when updating their verification code later is impractical.',
      'Everyday document signing is a general-purpose workload that can produce unrestricted signature counts, where IETF RFC 10033 advises stateless schemes like SLH-DSA or ML-DSA instead.',
    ],
  },
  {
    section: 'state',
    id: 'lms-xmss-unsuitable-website-tls-certificates',
    question: 'Why are LMS and XMSS unsuitable for website TLS certificates?',
    answer: [
      'LMS and XMSS are unsuitable for website TLS certificates because stateful keys are not designed for general-purpose, high-volume, or distributed server authentication.',
      'IETF RFC 9802 states that stateful hash-based public keys are generally not appropriate for end-entity certificates, the leaf certificates web servers present to browsers.',
      'IETF RFC 10033 advises stateless schemes like ML-DSA or SLH-DSA for applications with unrestricted signature counts, noting that cloud virtual machine cloning easily causes catastrophic state reuse.',
    ],
  },
  {
    section: 'xmss',
    id: 'generating-height-20-height-25-lms-keypair',
    question:
      'Why does generating a height-20 or height-25 LMS keypair take so long, and how can you speed it up?',
    answer: [
      'Generating a height-20 or height-25 LMS keypair takes a long time because a binary tree of height h holds 2^h one-time keys hashed upward into one root.',
      "Each leaf's one-time public key takes more hash work as the Winternitz parameter w grows, so picking a smaller w speeds up key generation with larger signatures.",
      'Using the Hierarchical Signature System (HSS), a multi-level stack of smaller Merkle trees, also speeds up initial key generation because only active trees need instantiation.',
    ],
  },
  {
    section: 'xmss',
    id: 'make-sense-use-multi-tree-hss-xmss',
    question: 'When does it make sense to use multi-tree HSS or XMSS^MT instead of a single tree?',
    answer: [
      'Multi-tree Hierarchical Signature System (HSS) and XMSS^MT make sense when a key pair needs faster key generation, lower key storage, or more than one million signatures.',
      'RFC 8391 recommends single-tree XMSS as the default for up to 2^20 messages, while suggesting XMSS^MT when users need faster key generation or more signatures.',
      'RFC 8554 explains that building only active subtrees saves generation time and key storage, but multilevel signatures grow larger and take longer to verify.',
      'RFC 8391 adds that adding tree layers cuts key generation time exponentially and speeds up signing, at the cost of linearly larger signatures.',
    ],
  },
  {
    section: 'xmss',
    id: 'lms-xmss-public-key-contain-besides-root',
    question: 'What does an LMS or XMSS public key contain besides the root hash?',
    answer: [
      'No, neither LMS nor XMSS uses just a bare hash, because both public keys pair the Merkle tree root hash with metadata.',
      'RFC 8554 encodes an LMS public key as the LMS type code, the one-time signature parameter code, a 16-byte key identifier I, and the root hash T[1].',
      'RFC 8391 defines an XMSS public key structure containing the root node alongside a public seed, called SEED, used to generate bitmasks for randomized hashing.',
    ],
  },
  {
    section: 'xmss',
    id: 'nist-sp-800-208-allow-all-rfc',
    question: 'Does NIST SP 800-208 allow all RFC 8554 and RFC 8391 parameter sets?',
    answer: [
      'NIST SP 800-208 approves all SHA-256 parameter sets from RFC 8554, but only a subset of RFC 8391, while adding its own 192-bit and SHAKE256 sets.',
      "Specifically, NIST SP 800-208 excludes the RFC 8391 parameter sets that use SHA-512, SHAKE128, and RFC 8391's original SHAKE256 definitions.",
      'For LMS and HSS, NIST SP 800-208 requires every Leighton-Micali One-Time Signature (LM-OTS) key in a tree to share the same parameter set and hash function.',
      'Beyond the RFC 8554 SHA-256 sets, NIST SP 800-208 defines additional approved parameter sets using truncated SHA-256/192, SHAKE256/256, and SHAKE256/192.',
    ],
  },
  {
    section: 'xmss',
    id: 'signing-server-use-sha-256-shake256-192',
    question:
      'Should a signing server use SHA-256 or SHAKE256, and 192-bit or 256-bit LMS parameters?',
    answer: [
      'NIST SP 800-208 approves both SHA-256 and SHAKE256 at 192-bit and 256-bit output lengths, so the choice balances interoperability, collision margin, and compliance preferences.',
      'Only the SHA-256 parameter sets come from RFC 8554, while NIST SP 800-208 defines the truncated SHA-256/192 and SHAKE256 parameter sets separately.',
      'NSA states in its Commercial National Security Algorithm (CNSA) 2.0 guidance that it prefers LMS with SHA-256/192, although any SP 800-208 LMS parameter set satisfies CNSA 2.0.',
      'However, NIST SP 800-208 warns that 192-bit hashes offer less resistance to collision searches, weakening assurance that a signer cannot swap a signed message later.',
    ],
  },
]

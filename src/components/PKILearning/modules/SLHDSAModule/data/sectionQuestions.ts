// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'advanced',
    id: 'single-fault-grafting-trees-attack-break-slh',
    question:
      'Can a single fault or Grafting Trees attack break SLH-DSA signing, and how is it prevented?',
    answer: [
      'Yes, fault-injection attacks such as Grafting Trees, which disturb a device during signing, let an attacker forge any message from a single faulted signature.',
      'Later research on SPHINCS+, the scheme standardized as SLH-DSA, shows a single random bit flip still weakens security even when randomized hedged signing is enabled.',
      'Because the resulting faulted signature still passes normal verification, checking the signature before output does not catch this attack.',
      'FIPS 205 warns implementations to guard against fault attacks, and fault-attack research recommends adding redundancy checks, which repeat computations to detect errors.',
    ],
  },
  {
    section: 'advanced',
    id: 'was-fips-205-finalized-fips-140-3',
    question:
      'When was FIPS 205 finalized, and are FIPS 140-3 validated SLH-DSA modules already available?',
    answer: [
      'NIST published and finalized FIPS 205, the stateless hash-based digital signature standard for SLH-DSA, on August 13, 2024.',
      "Yes, at least one active module validated under FIPS 140-3, the federal cryptographic module standard, already supports SLH-DSA on NIST's validation list.",
      'For example, the OpenSSL FIPS Provider received active FIPS 140-3 Certificate #5586 on November 13, 2026 with validated SLH-DSA key generation, signing, and verification.',
      'For modules still in validation, NIST notes the timeline depends on CMVP, the testing laboratory, and the vendor, and directs buyers to ask the vendor for schedules.',
    ],
  },
  {
    section: 'advanced',
    id: 'weak-random-number-generator-break-slh-dsa',
    question:
      'Does a weak random number generator break SLH-DSA, and how does hedged signing help?',
    answer: [
      'A weak random number generator during hedged SLH-DSA signing does not leak the private key like insufficient randomness does in ECDSA, an elliptic curve signature scheme.',
      'Hedged signing combines optional randomness with a secret pseudorandom function key, which turns inputs into unpredictable outputs, and the message to create a message randomizer.',
      'If that signing randomness has little entropy, or unpredictability, the SPHINCS+ specification notes that the randomizer stays a pseudorandom value and falls back safely to deterministic security.',
      'Key generation is different because NIST FIPS 205 requires fresh secret and public seed values from an approved random bit generator.',
    ],
  },
  {
    section: 'advanced',
    id: 'hsms-cloud-kms-services-pkcs-11-versions',
    question: 'Which HSMs, cloud KMS services, and PKCS#11 versions support SLH-DSA in production?',
    answer: [
      'OASIS standardized SLH-DSA key generation and signing in PKCS #11 version 3.2, a common programming interface for hardware security modules, in June 2026.',
      'Entrust states that nShield Security World supports SLH-DSA key generation, signing, and verification with firmware version 13.8 or later.',
      'Securosys states that its Primus hardware security modules support SLH-DSA alongside stateful hash-based signature schemes.',
      'Google Cloud states that Cloud KMS, its managed key service, supports SLH-DSA signing for software keys, whereas AWS KMS lists ML-DSA without SLH-DSA.',
    ],
  },
  {
    section: 'overview',
    id: 'sphincs-implementation-interoperate-fips-205-slh-dsa',
    question: 'Will a SPHINCS+ implementation interoperate with a FIPS 205 SLH-DSA verifier?',
    answer: [
      'No, a Round 3 SPHINCS+ signature will not interoperate with a FIPS 205 SLH-DSA verifier because the encoding changed.',
      'NIST states that the FIPS 205 method for extracting signature indices is incompatible with the Round 3 SPHINCS+ reference implementation submitted to NIST.',
      'Final FIPS 205 also adds domain separation, prepending a domain byte and an optional context string (application label) to every message before signing and verifying.',
      'In addition, FIPS 205 approves only 12 of the 36 SPHINCS+ parameter sets, so unapproved vendor parameter sets will not verify.',
    ],
  },
  {
    section: 'overview',
    id: 'happens-backup-restore-vm-rollback-reuses-lms',
    question: 'What happens if a backup restore or VM rollback reuses an LMS or XMSS leaf index?',
    answer: [
      'Reusing a stateful leaf index after a backup restore or virtual machine rollback breaks security and lets an attacker forge new signatures.',
      'Each leaf holds a one-time signature key made of secret hash chains (repeated one-way hashes), and signing reveals intermediate chain values matching the message digest digits.',
      'Normally a single signature stays safe because an attacker can only hash revealed values forward, while a checksum (error-checking value) forces at least one digit downward.',
      'Signing two different messages with the same one-time key exposes additional chain positions across both signatures, making it computationally feasible for an attacker to create forgeries.',
    ],
  },
  {
    section: 'overview',
    id: 'chrome-firefox-tls-1-3-use-slh',
    question:
      'Will Chrome, Firefox, and TLS 1.3 use SLH-DSA certificates for normal HTTPS websites?',
    answer: [
      'Neither Chrome nor Firefox plans to use traditional SLH-DSA X.509 (standard web) certificates for public HTTPS websites, choosing Merkle Tree Certificates (compact hash-tree proofs) instead.',
      'Google states that Chrome has no immediate plan to add traditional post-quantum X.509 certificates to its root store, developing Merkle Tree Certificates instead.',
      'Mozilla says no publicly trusted post-quantum certificate authorities exist yet and that Merkle Tree Certificates are the right path for post-quantum authentication on the web.',
      'An IETF TLS 1.3 draft notes that all SLH-DSA variants produce much larger signatures than traditional ones, and finds it well suited to root and intermediate certificates.',
    ],
  },
  {
    section: 'overview',
    id: 'slh-dsa-recommended-root-cas-firmware-trust',
    question:
      'Why is SLH-DSA recommended for root CAs and firmware trust anchors instead of everyday web traffic?',
    answer: [
      'SLH-DSA fits long-lived root certificates and firmware trust anchors because it relies only on hash functions, while slow signing and large signatures hinder everyday web traffic.',
      'The UK National Cyber Security Centre states that hash-based signatures use different assumptions than ML-DSA and are unsuitable for general-purpose use due to size and speed.',
      'That agency highlights protecting high-value trust anchors with long lifetimes early, and notes SLH-DSA fits firmware and software signing where speed is not a bottleneck.',
      'NIST likewise standardized SLH-DSA as a backup built on different math from ML-DSA, with security relying solely on its internal hash functions.',
    ],
  },
  {
    section: 'parameters',
    id: 'you-decide-slh-dsa-small-fast-variants',
    question:
      'How do you decide between SLH-DSA small and fast variants and security levels 128, 192, or 256?',
    answer: [
      'The small or fast variant depends on signature size versus signing speed, while security level 128, 192, or 256 depends on key lifetime and sensitivity.',
      'IETF RFC 9909 notes that fast parameter sets optimize for key generation and signing speed, while small parameter sets produce smaller signatures and actually verify faster.',
      'Levels 128, 192, and 256 match breaking 128-bit, 192-bit, or 256-bit block ciphers, and the UK National Cyber Security Centre says all suffice for personal and enterprise use.',
      'That UK agency adds that higher security levels trade extra bandwidth and processing for larger security margins, which can fit long-lived keys like a root of trust.',
    ],
  },
  {
    section: 'parameters',
    id: 'grovers-algorithm-force-using-slh-dsa-256',
    question: "Does Grover's algorithm force using SLH-DSA-256 instead of SLH-DSA-128?",
    answer: [
      "No, Grover's algorithm, a quantum search method, does not force switching from SLH-DSA-128 to SLH-DSA-256 for most uses.",
      'NIST assigns SLH-DSA-128 to Security Category 1, matching the resources needed to break a 128-bit block cipher like AES-128.',
      "NIST explains that Grover's algorithm needs long serial runs, so parallel attacks and limits on circuit depth (sequential steps) reduce its practical quantum speedup.",
      'Because of these limits, NIST expects AES-128 and Category 1 parameters to provide sufficient security for the foreseeable future.',
    ],
  },
  {
    section: 'parameters',
    id: 'much-faster-sha2-shake-variants-slh-dsa',
    question:
      'How much faster do SHA2 and SHAKE variants of SLH-DSA get with SHA-NI, AVX2, or hardware hash accelerators?',
    answer: [
      'Measured SLH-DSA speedups range from modest gains with CPU instructions to two orders of magnitude with a dedicated hardware hash accelerator.',
      'Combining Intel SHA-NI (hardware SHA-256 instructions) with AVX2 (vector instructions) sped up SPHINCS+-128f-simple by 70 percent over unoptimized code and 8 to 23 percent over AVX2.',
      'On microcontrollers, one study found only a 1.16x speedup for SLH-DSA-SHA2-128s on ESP32-C6, while another made verification 3.4x to 7.8x faster on ESP32-C3.',
      'By contrast, the SLotH hardware prototype accelerated SLH-DSA by two orders of magnitude using one hash unit, with SHA2 at roughly half the speed of SHAKE.',
    ],
  },
  {
    section: 'parameters',
    id: 'letters-numbers-slh-dsa-parameter-set-names',
    question: 'What do the letters and numbers in SLH-DSA parameter set names mean?',
    answer: [
      'SLH-DSA stands for Stateless Hash-Based Digital Signature Algorithm, and each parameter name lists the hash family, bit security level, and size or speed suffix.',
      'The middle label, SHA2 or SHAKE, identifies whether the parameter set uses the SHA-2 hash family or SHAKE256 internally.',
      'The numbers 128, 192, and 256 denote security levels matching a 128-bit, 192-bit, or 256-bit block cipher, corresponding to NIST security categories 1, 3, and 5.',
      'The trailing letter s means small signatures with faster verification, while f means fast key generation and signing with larger signatures and slower verification.',
    ],
  },
  {
    section: 'parameters',
    id: 'you-pick-sha2-shake-family-slh-dsa',
    question:
      'Should you pick the SHA2 or SHAKE family of SLH-DSA for better interoperability and speed?',
    answer: [
      'Neither family wins everywhere, because major standards support both SHA2 and SHAKE while speed depends on which hash function your target hardware accelerates.',
      'NIST FIPS 205 approves both families across twelve parameter sets, and IETF RFC 9909 defines X.509 identifiers for every SHA2 and SHAKE combination.',
      'An IETF draft for JOSE and COSE signing formats registers both families and notes platforms can pick whichever hash function they support and accelerate.',
      'In practice, SHA2 benefits from common microcontroller SHA-256 hardware engines and CPU extensions like Intel SHA-NI, whereas the SLotH hardware accelerator ran SHAKE twice as fast.',
    ],
  },
  {
    section: 'advanced',
    id: 'where-official-oids-encoding-formats-slh-dsa',
    question:
      'Where are the official OIDs and encoding formats for SLH-DSA in X.509, CMS, and COSE?',
    answer: [
      "Official SLH-DSA object identifiers, the numeric tags that name algorithms, are listed in NIST's Computer Security Objects Register for both pure and pre-hash modes.",
      'For X.509 public-key certificates, IETF RFC 9909 defines the ASN.1, a standard data-encoding notation, for SLH-DSA signatures, public keys, and private keys.',
      'For Cryptographic Message Syntax, the standard format for signed messages, IETF RFC 9814 defines the SLH-DSA algorithm identifiers, public-key syntax, and signed-data rules.',
      'For COSE, a compact binary message format, IETF draft-ietf-cose-sphincs-plus specifies CBOR serializations and requests entries in the IANA COSE Algorithms registry rather than using ASN.1.',
    ],
  },
  {
    section: 'advanced',
    id: 'buyers-ask-vendor-claiming-hash-based-quantum',
    question: 'What should buyers ask a vendor claiming hash-based quantum safety?',
    answer: [
      'Buyers can first ask whether the product implements final FIPS 205 SLH-DSA, an incompatible Round 3 SPHINCS+ version, or stateful LMS or XMSS under NIST SP 800-208.',
      'For FIPS 205, buyers can ask which of the 12 approved parameter sets are supported, and whether signing uses pure mode or pre-hash mode on a digest.',
      'For stateful LMS or XMSS, NIST SP 800-208 requires a Level 3 hardware module that saves the updated leaf index in nonvolatile storage before exporting signatures.',
      'Buyers can also check for both NIST algorithm validation through ACVTS and separate FIPS 140 module validation, because algorithm validation alone does not meet module requirements.',
    ],
  },
  {
    section: 'internals',
    id: 'adrs-address-structure-slh-dsa-needed',
    question: 'What does the ADRS address structure do in SLH-DSA, and why is it needed?',
    answer: [
      'ADRS is a 32-byte public address passed into SLH-DSA hash and pseudorandom function calls to mark the exact position of each computed value.',
      'It encodes the hypertree layer, tree position, and one of seven address types separating WOTS+, XMSS tree, and FORS operations.',
      'Depending on that type, the final 12 bytes specify component fields such as key pair index, hash chain position, or tree height and node index.',
      'SLH-DSA uses a different ADRS in every call so one seed produces many distinct secrets and the hash functions mitigate multi-target attacks.',
    ],
  },
  {
    section: 'internals',
    id: 'fors-hypertree-let-slh-dsa-avoid-tracking',
    question: 'How do FORS and the hypertree let SLH-DSA avoid tracking state?',
    answer: [
      'SLH-DSA avoids tracking state by hashing each message with randomness and using part of that digest to pseudorandomly pick a FORS key from a huge hypertree.',
      'Each bottom-layer WOTS+ one-time key only ever signs one fixed FORS public key, while higher layers sign only the XMSS tree roots directly below them.',
      'Because FORS is a few-time signature scheme, security decreases slightly rather than collapsing if two messages happen to select the same FORS key.',
      'The hypertree then authenticates that FORS public key up to the single trusted top root, removing the need for a signer counter.',
    ],
  },
  {
    section: 'internals',
    id: 'hash-based-signature-different-from-just-hashing',
    question: 'How is a hash-based signature different from just hashing a file with SHA-256?',
    answer: [
      'A plain SHA-256 hash only condenses a file into a fixed message digest, whereas a hash-based digital signature also uses a secret private key.',
      'In a hash-based signature scheme, the signer generates random secret values as the private key and hashes them repeatedly to derive a shared public key.',
      'Only the user holding that private key can generate a valid signature, while anyone using the public key can verify origin authentication and data integrity.',
    ],
  },
  {
    section: 'internals',
    id: 'role-merkle-tree-play-inside-hash-based',
    question: 'What role does a Merkle tree play inside a hash-based signature scheme?',
    answer: [
      'A Merkle tree combines many one-time or few-time public keys into a single short root hash that acts as the long-term public key.',
      'Each leaf holds a hashed public key, and pairs of nodes are hashed together repeatedly up the binary tree until one root value remains.',
      'When signing, the signer attaches an authentication path of sibling nodes from the chosen leaf to the root so any verifier can recompute and check the root.',
    ],
  },
  {
    section: 'internals',
    id: 'wots-fors-each-slh-dsa-both-needed',
    question: 'What do WOTS+ and FORS each do in SLH-DSA, and why are both needed?',
    answer: [
      'FORS (Forest of Random Subsets) signs the actual message digest, while WOTS+ (Winternitz One-Time Signature Plus) authenticates keys inside the layered hypertree of smaller trees.',
      'Stateless signing picks a bottom leaf pseudorandomly without a counter, so two messages can occasionally land on the same leaf.',
      'One-time WOTS+ keys become forgeable if used twice, whereas few-time FORS keys degrade gradually and tolerate occasional reuse safely.',
      'Using WOTS+ inside the hypertree to certify fixed child keys and FORS at the leaves shrinks the total tree height to a practical size.',
    ],
  },
  {
    section: 'overview',
    id: 'nist-standardize-slh-dsa-alongside-smaller-faster',
    question: 'Why did NIST standardize SLH-DSA alongside the smaller, faster ML-DSA?',
    answer: [
      'NIST standardized SLH-DSA as a backup digital signature built on different math in case a future weakness breaks ML-DSA.',
      'ML-DSA relies on mathematical grids called lattices, so NIST standardized SLH-DSA to avoid relying entirely on lattice security.',
      'Even though SLH-DSA is larger and slower than lattice signatures, NIST states this fallback helps prevent a single code-breaking breakthrough from leaving it without a viable signature.',
    ],
  },
  {
    section: 'overview',
    id: 'hash-based-signatures-considered-most-conservative-post',
    question: 'Why are hash-based signatures considered the most conservative post-quantum option?',
    answer: [
      'Hash-based signatures are viewed as the most conservative option because their security rests only on cryptographic hash functions, which scramble data into fixed-size fingerprints.',
      'IETF RFC 8391 explains that these assumptions are minimal because every general-purpose signature already depends on hash functions, and hash-based schemes add no extra math problems.',
      'Hash-based designs have been studied since 1979, and Cloudflare notes that SLH-DSA security is much better understood than newer schemes like ML-DSA.',
    ],
  },
  {
    section: 'overview',
    id: 'much-larger-slower-slh-dsa-rsa-2048',
    question: 'How much larger and slower is SLH-DSA than RSA-2048 and Ed25519?',
    answer: [
      'SLH-DSA signatures span 7,856 to 49,856 bytes, roughly 31 to 195 times larger than 256-byte RSA-2048 signatures and 123 to 779 times larger than 64-byte Ed25519 signatures.',
      "Cloudflare's benchmark table puts small 128-bit SLH-DSA signing at 175 times slower than RSA-2048 and about 93,000 times slower than Ed25519.",
      'Cloudflare lists the faster 128-bit SLH-DSA variant as 9 times slower to sign than RSA-2048 and 4,800 times slower than Ed25519, with 17,088-byte signatures.',
      "Cloudflare's same table reports 128-bit SLH-DSA verification as 100 to 275 times slower than RSA-2048 and roughly 31 to 85 times slower than Ed25519.",
    ],
  },
  {
    section: 'overview',
    id: 'firmware-updates-bootloaders-first-places-deploying-hash',
    question:
      'Why are firmware updates and bootloaders the first places deploying hash-based signatures?',
    answer: [
      'Firmware updates and bootloaders come first because constrained hardware can stay in service for decades without practical ways to replace its verification code.',
      'Hash-based schemes provide small public keys and simple, compact verifiers without large integer math, making them well suited to constrained devices.',
      'NIST also approved the stateful hash-based schemes LMS and XMSS in October 2020, for applications where use of the private key can be carefully controlled.',
      'The UK National Cyber Security Centre reports that some vendors have already developed secure boot solutions based on LMS and XMSS.',
    ],
  },
  {
    section: 'overview',
    id: 'slh-dsa-compare-fn-dsa-signature-size',
    question:
      'How does SLH-DSA compare with FN-DSA on signature size and implementation simplicity?',
    answer: [
      'FN-DSA, the NIST name for Falcon, produces much smaller signatures and faster verification than SLH-DSA, but it is significantly harder to implement safely.',
      'NIST lists Falcon signatures at 666 and 1,280 bytes, and its designers credit NTRU lattices, a structured grid math problem, for that compactness.',
      'However, NIST notes that Falcon signing uses floating-point arithmetic and complex structures, making constant-time signing, where timing hides secrets, difficult to implement.',
      'By contrast, SLH-DSA signatures start around 8 kilobytes with slower signing, yet resisting side-channel leaks, which expose secrets through hardware signals, mainly means protecting hash code.',
    ],
  },
  {
    section: 'overview',
    id: 'could-grovers-algorithm-break-sha-256-make',
    question: "Could Grover's algorithm break SHA-256 and make hash-based signatures useless?",
    answer: [
      "No, Grover's quantum search algorithm gives at most a quadratic speedup, meaning a square-root reduction in steps, which does not make hash-based signatures useless.",
      "NIST notes that Grover's algorithm requires long serial computations, so running attacks in parallel across machines reduces its practical quantum speedup.",
      "When hardware speed and parallelization limits are counted, NIST says Grover's algorithm may offer no practical advantage for attacks completed over years or decades.",
      'Even against quantum attackers, FIPS 205 sets SLH-DSA hash output lengths of 16, 24, and 32 bytes to reach NIST security categories 1, 3, and 5.',
    ],
  },
  {
    section: 'overview',
    id: 'hash-based-signatures-unbreakable-happens-sha-256',
    question:
      'Are hash-based signatures unbreakable, and what happens if SHA-256 has a major flaw?',
    answer: [
      'Hash-based signatures are computationally secure rather than mathematically unbreakable, so a major break in SHA-256 would compromise parameter sets that depend on it.',
      'Specifically, pure SLH-DSA does not require collision resistance, where two inputs share one hash, but relies on preimage and related resistance properties of its hash functions.',
      "During NIST's third round, two attacks even challenged SHA-256 parameter sets claiming category 5 security because of SHA-256's 256-bit internal state.",
      'Because FIPS 205 also standardizes parameter sets built on SHAKE256, an unrelated hash family, organizations can switch away from SHA-2 if a flaw appears.',
    ],
  },
  {
    section: 'overview',
    id: 'hybrid-certificate-code-signing-rollout-pair-ecdsa',
    question:
      'How can a hybrid certificate or code-signing rollout pair ECDSA or RSA with SLH-DSA?',
    answer: [
      'To pair ECDSA or RSA with SLH-DSA in certificates, IETF RFC 9763 links separate traditional and post-quantum certificates using a RelatedCertificate extension containing a hash.',
      'For non-negotiated formats such as Cryptographic Message Syntax code signing, RFC 9763 explains that signers can apply the traditional key, the post-quantum key, or both.',
      'Verification policy determines whether both signatures or at least one needs to pass, though RFC 9763 warns that hybrid deployments face downgrade attacks to weaker algorithms.',
      'The UK National Cyber Security Centre recommends treating hybrid authentication as a temporary step inside a flexible framework that enables a straightforward move to post-quantum only.',
    ],
  },
  {
    section: 'overview',
    id: 'low-ram-iot-microcontroller-verify-slh-dsa',
    question: 'Can a low-RAM IoT microcontroller verify an SLH-DSA firmware signature during boot?',
    answer: [
      'Yes, a constrained microcontroller can verify an SLH-DSA firmware signature because verification is lightweight and the public key is only 32 bytes at the 128-bit level.',
      'The main memory hurdle on constrained devices is receiving and buffering the large signature, which can exceed receive buffers sized for traditional algorithms.',
      'Researchers demonstrated on an ARM Cortex-M4 microcontroller that streaming a SPHINCS+ signature, the basis of SLH-DSA, avoids storing the full signature and lowers stack memory.',
      'IETF RFC 9909 notes that streaming a message for pure SLH-DSA verification requires the signature before the message, while HashSLH-DSA pre-hashing shrinks the buffered data.',
    ],
  },
  {
    section: 'overview',
    id: 'slh-dsa-ml-dsa-compare-key-size',
    question: 'How do SLH-DSA and ML-DSA compare on key size, signature size, speed, and security?',
    answer: [
      'Compared with ML-DSA, SLH-DSA uses much smaller keys, produces much larger signatures, and runs slower for both signing and verification.',
      'SLH-DSA public keys are 32 to 64 bytes and private keys are 64 to 128 bytes, while signatures run from 7,856 to 49,856 bytes.',
      'ML-DSA public keys are 1,312 to 2,592 bytes and private keys are 2,560 to 4,896 bytes, with signatures from 2,420 to 4,627 bytes.',
      'ML-DSA relies on module lattices, which are structured geometric math problems, whereas NIST intends hash-only SLH-DSA as a backup using established hash assumptions.',
    ],
  },
  {
    section: 'overview',
    id: 'power-analysis-timing-side-channels-leak-slh',
    question:
      'Can power analysis or timing side channels leak an SLH-DSA private key during signing?',
    answer: [
      "Yes, correlation power analysis, which tracks tiny power draw changes during signing, can recover an SLH-DSA private key's secret seed even though it uses only hashes.",
      'Researchers recovered full secret seeds on microcontrollers across all SHA-2 and SHAKE parameter sets by attacking the pseudorandom function and WOTS+ one-time signature steps.',
      'Earlier work called algorithmic timing attacks on hash-based schemes unpromising, yet C implementations can still leak timing through secret-dependent branches or memory accesses.',
      'NIST FIPS 205 states that implementations must be protected against side-channel attacks, and researchers propose constant-time screening and power-resistant signing designs.',
    ],
  },
  {
    section: 'overview',
    id: 'big-slh-dsa-signatures-they-affect-bandwidth',
    question: 'How big are SLH-DSA signatures, and how do they affect bandwidth and storage?',
    answer: [
      'SLH-DSA signatures run from 7,856 to 49,856 bytes, raising bandwidth and storage costs far more on small messages than on large files.',
      'An IETF draft notes that signature size stays fixed regardless of content length, dominating small payloads while adding minor relative overhead to large firmware images.',
      'The same draft adds that base64url text encoding stretches a 7,856-byte signature to 10,475 characters, raising storage needs in token stores, audit logs, and transparency services.',
      'In multi-signature protocols, Cloudflare calculates that a TLS handshake carries at least five signatures and two public keys, adding 39 kilobytes with SLH-DSA.',
    ],
  },
  {
    section: 'overview',
    id: 'slh-dsa-encrypt-confidential-files-against-quantum',
    question:
      'Can SLH-DSA encrypt confidential files against quantum computers, or only sign data?',
    answer: [
      'SLH-DSA only signs data and does not encrypt files to keep them confidential.',
      'NIST FIPS 205 defines SLH-DSA as a digital signature algorithm used to detect unauthorized data modifications and authenticate the identity of the signer.',
      'To encrypt data against quantum computers, NIST FIPS 203 specifies ML-KEM, a key-encapsulation mechanism that establishes a shared secret key for symmetric encryption.',
      'An IETF draft notes that symmetric encryption algorithms like AES remain secure against quantum attacks, and standards such as CNSA 2.0 recommend AES-256.',
    ],
  },
  {
    section: 'overview',
    id: 'sphincs-slh-dsa-same-algorithm-nist-change',
    question: 'Are SPHINCS+ and SLH-DSA the same algorithm, or did NIST change it?',
    answer: [
      'No, NIST modified SPHINCS+ when standardizing it as FIPS 205 SLH-DSA, making the two schemes incompatible.',
      'NIST FIPS 205 kept only 12 of the 36 SPHINCS+ parameter sets, approving only simple SHA2 and SHAKE instances while dropping Haraka and robust variants.',
      'NIST also added domain separation, context strings, and a pre-hash HashSLH-DSA mode so direct signatures cannot verify as pre-hashed message digest signatures.',
      'In addition, FIPS 205 changed internal hashing and bit extraction methods, and IETF RFC 9909 confirms that SLH-DSA and SPHINCS+ are not compatible.',
    ],
  },
]

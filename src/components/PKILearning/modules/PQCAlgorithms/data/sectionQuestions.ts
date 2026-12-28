// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'hash-based-signatures-in-brief',
    id: 'much-slower-slh-dsa-signing-ml-dsa',
    question:
      'How much slower is SLH-DSA signing than ML-DSA, and is verification fast enough for web traffic?',
    answer: [
      'SLH-DSA signs hundreds to thousands of times slower than ML-DSA, and its verification overhead and signature size make it impractical for high-volume web traffic.',
      "Cloudflare's comparison table at the AES-128 security level lists SLH-DSA-128f signing at 720 times ML-DSA-44 and SLH-DSA-128s signing at 14,000 times ML-DSA-44.",
      'In that same Cloudflare table, SLH-DSA verification takes 40 times longer than ML-DSA-44 for the small variant and 110 times longer for the fast variant.',
      'Cloudflare reports that SLH-DSA adds 39 kilobytes plus significant CPU overhead to TLS handshakes, and the UK NCSC deems hash-based signatures unsuitable for general use.',
    ],
  },
  {
    section: 'hash-based-signatures-in-brief',
    id: 'small-versus-fast-slh-dsa-variants-chosen',
    question:
      'When should small versus fast SLH-DSA variants be chosen, and does SHA2 versus SHAKE matter?',
    answer: [
      'Small SLH-DSA variants fit use cases prioritizing smaller signatures and faster verification, whereas fast variants fit use cases prioritizing faster key generation and signing.',
      'IETF RFC 9909 explains that fast variants optimize for key generation and signing speed, but they verify slower and produce larger signatures than small variants.',
      'In FIPS 205, SHA2 and SHAKE variants share identical public key and signature sizes across all three security categories, changing only the internal hash family.',
      'Because both hash families provide the same sizes and security categories, organizations can choose SHA2 or SHAKE based on which hash function their hardware and software support.',
    ],
  },
  {
    section: 'how-standards-bodies-map-use-cases-to-algorithms',
    id: 'organizations-deploy-hybrid-x25519-ml-kem-now',
    question:
      'Should organizations deploy hybrid X25519+ML-KEM now or wait for universal pure ML-KEM support?',
    answer: [
      'Deploying hybrid X25519MLKEM768 now for TLS makes more sense than waiting, because it counters harvest-now-decrypt-later collection while preserving classical security.',
      'IETF RFC 10024 defines X25519MLKEM768 for TLS 1.3 and describes it as widely deployed and often the most practical hybrid choice for securing connections today.',
      'The UK NCSC notes that hybrid schemes let systems with differing policies interoperate while guarding against early post-quantum implementation bugs, though they cost more than single algorithms.',
      'NIST IR 8547 typically expects hybrids to be temporary measures that lead to a second transition to tools using only post-quantum algorithms.',
    ],
  },
  {
    section: 'how-standards-bodies-map-use-cases-to-algorithms',
    id: 'security-difference-nist-categories-1-3-5',
    question:
      'What is the security difference between NIST Categories 1, 3, and 5, and does ML-KEM-512 have a weakness?',
    answer: [
      'NIST Categories 1, 3, and 5 match the work required to break AES-128, AES-192, and AES-256, and ML-KEM-512 has no known practical weakness breaking Category 1.',
      'In its Kyber-512 FAQ, NIST estimates the best known attack against ML-KEM-512 takes about 2^147 gates, above the roughly 2^143 gates for brute-forcing AES-128.',
      'NIST explains that the simplified coreSVP formulas give much lower numbers for Kyber512 than more refined estimates, so they should not be read as concrete gate counts.',
      'Even though ML-KEM-512 meets Category 1, the UK NCSC recommends ML-KEM-768 for most uses because larger parameter sets provide a higher security margin against future attacks.',
    ],
  },
  {
    section: 'ml-dsa-fips-204',
    id: 'ml-dsa-use-rejection-sampling-during-signing',
    question:
      'Why does ML-DSA use rejection sampling during signing, and does that make signing time variable?',
    answer: [
      'ML-DSA uses rejection sampling, discarding candidate signatures that fall outside safe bounds, to remove statistical bias that would otherwise leak information about the private key.',
      'FIPS 204 explains that ML-DSA follows the Fiat-Shamir With Aborts framework, where the signer aborts and starts over with a new masking value whenever range checks fail.',
      'Because each signing call loops until a candidate passes those checks, signing time is variable rather than fixed.',
      'FIPS 204 Table 1 lists the expected number of loop repetitions as 4.25 for ML-DSA-44, 5.1 for ML-DSA-65, and 3.85 for ML-DSA-87.',
    ],
  },
  {
    section: 'ml-dsa-fips-204',
    id: 'much-extra-latency-bandwidth-ml-kem-768',
    question:
      'How much extra latency and bandwidth do ML-KEM-768 and ML-DSA-65 chains add to TLS handshakes?',
    answer: [
      'ML-KEM-768 adds 2,272 bytes for its key share and ciphertext, while ML-DSA-65 adds 1,952 bytes per public key and 3,309 bytes per signature across a certificate chain.',
      'Cloudflare notes that Chrome measured a 4% TLS handshake slowdown from post-quantum key agreement alone, which adds about 1.2 kilobytes client-to-server and 1.1 kilobytes server-to-client.',
      'For certificates, Cloudflare reports that adding more than about 10 kilobytes with a typical congestion window likely costs an extra round trip, which could slow handshakes over 60%.',
      "Total peak bandwidth scales with a server's handshake rate, and Cloudflare found that even smaller ML-DSA-44 chains already add 14.7 kilobytes to each TLS handshake.",
    ],
  },
  {
    section: 'ml-kem-fips-203',
    id: 'ml-kem-faster-rsa-2048-cpu-yet',
    question:
      'Why is ML-KEM faster than RSA-2048 on CPU yet able to exhaust microcontroller stack memory?',
    answer: [
      'ML-KEM runs much faster than RSA-2048 on CPU because its polynomial math uses the fast Number Theoretic Transform, yet its temporary matrices and keys require more stack RAM.',
      'wolfSSL benchmarks on an STM32 ARM Cortex-M4 microcontroller measured ML-KEM-768 decapsulation at 8.333 milliseconds compared to 324.500 milliseconds for an RSA-2048 private operation.',
      'However, wolfSSL reports that default ML-KEM builds consume roughly 23 to 42 kilobytes of stack memory across parameter sets, which can overflow small microcontroller stacks.',
      'wolfSSL shows that enabling its WOLFSSL_SMALL_STACK option moves large buffers off the call stack, cutting ML-KEM stack usage down to 2,112 bytes while shifting memory to the heap.',
    ],
  },
  {
    section: 'ml-kem-fips-203',
    id: 'adding-noise-module-lwe-secure-ml-kem',
    question:
      'How does adding noise in Module-LWE secure ML-KEM while letting the receiver recover the exact key?',
    answer: [
      'Adding small random error values turns easily solved linear equations into the hard Module Learning With Errors problem, while keeping the error small enough for rounding to remove.',
      'Cloudflare explains that without noise an attacker can solve the linear equations using Gaussian elimination, so both the public key and ciphertext include small random error vectors.',
      'NIST IR 8413 describes how the receiver multiplies the ciphertext by the secret key, leaving the encoded message bits plus only a small combined error term.',
      'Because the secret key and error polynomials are short, the receiver then rounds each polynomial coefficient to strip away the small remaining noise and recover the exact bits.',
    ],
  },
  {
    section: 'ml-kem-fips-203',
    id: 'number-theoretic-transform-inside-ml-kem-ml',
    question:
      'What does the Number Theoretic Transform do inside ML-KEM and ML-DSA to make them fast?',
    answer: [
      'The Number Theoretic Transform, or NTT, is an exact finite-field version of the discrete Fourier transform that makes polynomial multiplication inside ML-KEM and ML-DSA much faster.',
      'FIPS 203 explains that the NTT maps degree-255 polynomials into an NTT representation where multiplication splits into many small independent operations instead of one costly full product.',
      'Cloudflare notes that the NTT massively reduces the multiplications and additions required, which is a major reason ML-KEM can run faster on CPU than elliptic-curve key exchange.',
      'FIPS 204 likewise uses module-structured polynomial matrices specifically to enable fast NTT-based polynomial multiplication across ML-DSA key generation, signing, and verification.',
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'code-based-algorithms-like-hqc-classic-mceliece',
    question:
      'What are code-based algorithms like HQC and Classic McEliece, and how do error-correcting codes protect secrets?',
    answer: [
      'Code-based algorithms like HQC and Classic McEliece are post-quantum key-encapsulation mechanisms that protect secrets by hiding them inside an error-correcting codeword mixed with intentional random errors.',
      'The Classic McEliece authors explain that a ciphertext is a codeword plus random errors, and only the private key enables efficient decoding to remove those errors.',
      'NIST IR 8545 notes that HQC likewise relies on the hardness of decoding random quasi-cyclic codes, using a specialized decoder with the private key to recover the message.',
      "NIST selected HQC in March 2025 as a code-based backup to ML-KEM, and its quasi-cyclic structure enables small public keys and ciphertexts, though noticeably larger than ML-KEM's.",
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'fn-dsa-falcon-harder-implement-safely-ml',
    question:
      'Why is FN-DSA (Falcon) harder to implement safely than ML-DSA, and why does floating-point math matter?',
    answer: [
      'FN-DSA, based on Falcon, is harder to implement safely than integer-only ML-DSA because its signing relies on high-precision floating-point math, complex tree structures, and discrete Gaussian sampling.',
      "NIST IR 8413 states that Falcon's trapdoor preimage sampling requires floating-point arithmetic and the complex Falcon tree, making constant-time signing significantly harder to implement than Dilithium.",
      'Cloudflare notes that fast Falcon signing needs fast floating-point hardware that is hard to secure, while emulating floating-point math safely makes signing roughly twenty times slower.',
      'NIST IR 8413 adds that on chips lacking floating-point hardware, such as the ARM Cortex-M4, Falcon signing runs much slower and needs significantly more RAM than Dilithium.',
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'fips-206-finalized-using-falcon-today-fail',
    question: 'Is FIPS 206 finalized, and does using Falcon today fail compliance audits?',
    answer: [
      'No, FIPS 206 for FN-DSA is not finalized yet, so Falcon is not an approved algorithm for security functions in a FIPS 140-3 approved mode of operation.',
      'NIST states that Falcon was selected for ongoing standardization and that the standardization process is still underway.',
      'Under NIST FIPS 140-3 guidance, operators must not use a non-approved algorithm in an approved mode of operation unless it has no security-relevant role.',
      'However, NIST notes that FIPS 140 validation can accommodate dual signatures, meaning two signatures on one message, when paired with a NIST-approved scheme.',
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'hash-based-lattice-based-signatures-explained-general',
    question: 'How can hash-based and lattice-based signatures be explained to a general audience?',
    answer: [
      'Lattice-based signatures rely on a high-dimensional grid of points, whereas hash-based signatures rely on one-way functions that turn data into fixed-length digital fingerprints.',
      'Cloudflare describes a lattice as an infinite grid of points in high-dimensional space resembling garden lattice work.',
      'NIST describes a hash function as a fingerprint of a file or message with a fixed-length output that is computationally infeasible to reverse.',
      'In practice, Cloudflare notes that lattice-based ML-DSA is light on the CPU, whereas hash-based SLH-DSA trades much larger signatures and heavier computation for better-understood security.',
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'could-attacker-exploit-hqcs-decryption-failure-rate',
    question: "Could an attacker exploit HQC's decryption failure rate to recover a private key?",
    answer: [
      "No, NIST reports that HQC's standard parameters keep its decryption failure rate low enough to achieve chosen-ciphertext security and prevent key recovery.",
      'A decryption failure rate is the chance a valid ciphertext fails to decode, which must stay low to prevent key-recovery attacks when keys are reused.',
      "NIST states that HQC's chosen-ciphertext security has not been broken since May 2020, when HQC removed parameter sets with failure rates above 2^-lambda for lambda-bit security.",
      'Furthermore, NIST SP 800-227 requires ephemeral key pairs, which are single-use session keys, to be used for only one key-establishment exchange and then destroyed.',
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'hqc-hide-message-noisy-codewords-risk-decryption',
    question: 'How does HQC hide a message with noisy codewords and risk decryption failure?',
    answer: [
      'HQC encodes a message using a public generator matrix for an error-correcting code and masks it with three randomly sampled low-weight noise polynomials.',
      'To decrypt, the receiver uses the secret key and runs the public RMRS error-correcting decoding algorithm to strip the remaining noise.',
      "A tiny chance of decryption failure remains because an HQC ciphertext can occasionally contain an error that exceeds the decoder's fixed error-correction capability.",
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'ml-dsa-fn-dsa-slh-dsa-compare',
    question: 'How do ML-DSA, FN-DSA, and SLH-DSA compare on sizes and verification speed?',
    answer: [
      'FN-DSA has the smallest signatures and fastest verification, ML-DSA offers balanced sizes and fast verification, and SLH-DSA has tiny public keys with large, slow signatures.',
      "Cloudflare's 128-bit comparison lists ML-DSA-44 with 1,312-byte public keys and 2,420-byte signatures as the baseline for signing and verification speed.",
      'The Falcon team reports that Falcon, the basis for FN-DSA, uses 897-byte or 1,793-byte public keys and 666-byte or 1,280-byte signatures.',
      "In Cloudflare's 128-bit table, Falcon-512 verifies faster than ML-DSA-44, while SLH-DSA has 32-byte public keys, 7,856-byte or 17,088-byte signatures, and 40 to 110 times slower verification.",
    ],
  },
  {
    section: 'the-families-at-a-glance',
    id: 'post-quantum-signature-closest-ed25519s-64-byte',
    question:
      "Which post-quantum signature is closest to Ed25519's 64-byte size without losing speed?",
    answer: [
      "FN-DSA-512 (Falcon-512) comes closest to Ed25519's 64-byte signatures at 666 bytes, while ML-DSA-44 is the closest finalized general-purpose NIST standard at 2,420 bytes.",
      'RFC 8032 notes that EdDSA uses small 32-byte or 57-byte public keys and 64-byte or 114-byte signatures.',
      'Cloudflare reports that Falcon-512 verifies faster than ML-DSA-44, but fast signing needs floating-point arithmetic that is hard to secure, and safe emulation is roughly twenty times slower.',
      "Because NIST's standardization of Falcon as FIPS 206 is still underway, Cloudflare calls standardized ML-DSA the most viable general-purpose post-quantum signature today.",
    ],
  },
]

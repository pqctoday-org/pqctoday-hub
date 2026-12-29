# The PQC Algorithms: How They Work and How to Choose

Intermediate-level module (40 min, 3 workshop steps) in the Foundations track (`pqc-algorithms`, `LM-088`).

## Overview

The PQC Algorithms: How They Work and How to Choose module reads the standardized post-quantum algorithms from the documents that define and guide their use, one sentence at a time. Each sentence below comes from a named document; the lesson shows the document, its edition and the place in it beside every sentence. The workshop runs ML-KEM and ML-DSA in the browser and compares sizes across ML-KEM, ML-DSA, SLH-DSA, single-tree LMS, and classical RSA/ECDSA.

## Key Concepts

### Two jobs, new tools

**Key establishment and key derivation**

- NIST SP 800-227 explains that after a KEM establishes a shared secret key, an application may use key derivation to produce multiple symmetric keys from that initial key.
- NIST SP 800-227 states that when an application needs a different amount of keying material than a KEM outputs, the shared secret key may be supplied to an approved key-derivation method from SP 800-108 or SP 800-56C.
- NIST SP 800-56C Rev. 2 requires that derived keying material be computed in full before output and used only as secret keying material, such as symmetric keys for data encryption or message integrity.
- NIST SP 800-108 Rev. 1 specifies approved pseudorandom-function key-derivation families—including counter mode and feedback mode using HMAC or CMAC, and a separate KDF using KMAC—for deriving additional symmetric keys from a shared key-derivation key.

**Authentication and digital signatures**

- NIST SP 800-227 states that most applications require authentication and cryptographic integrity checking, for example to prevent machine-in-the-middle attacks, typically using additional elements such as digital signatures and certificates.
- NIST SP 800-227 requires that an encapsulating party obtaining another party's static encapsulation key (one reused for many connections over time) have assurance of the other party's ownership before or during key establishment, such as from a trusted party like a certificate authority or from proof of possession combined with verification of real-world identity.
- According to FIPS 204, digital signatures detect unauthorized modifications to data, authenticate the signatory's identity, and provide non-repudiation by giving recipients evidence for a third party that the claimed signatory generated the signature.

**Symmetric algorithms in the transition**

- NIST IR 8547 states that existing symmetric-cryptography standards, including hash functions, are significantly less vulnerable to known quantum attacks than public-key standards; NIST does not expect to need to transition away from them as part of the PQC migration, although applications should move away from 112-bit symmetric standards.
- The NSA CNSA 2.0 FAQ specifies the Advanced Encryption Standard (AES) with 256-bit keys and Secure Hash Algorithm (SHA) SHA-384 or SHA-512 for all classification levels.

### The families at a glance

**Mathematical families**

- NIST IR 8413 states that NIST aims to standardize schemes from different cryptographic families so a single advance in cryptanalysis does not leave the world without a viable standard.
- NIST IR 8413 explains that NIST selected hash-based SPHINCS+ so its signature standards do not rely entirely on lattices, providing a fallback against unforeseen cryptanalytic attacks.
- NIST IR 8413 describes CRYSTALS-Kyber as a module-learning-with-errors-based KEM and notes that CRYSTALS-Dilithium and Falcon are both based on structured lattices.
- NIST IR 8413 describes SPHINCS+ as a stateless hash-based signature scheme whose cryptographic security relies only on the security of its underlying hash functions.
- NIST IR 8413 explains that Regev asymptotically related the quantum security of his encryption scheme, based on learning with errors (LWE), to the worst-case hardness of finding short vectors in lattices, known as the approximate Shortest Vector Problem (SVP).

**FALCON and HQC**

- Although Dilithium and Falcon are based on structured lattices, NIST decided to standardize Falcon as well because some applications cannot work as designed when signatures and signed data exceed one internet packet.
- On March 11, 2025, NIST announced that HQC, like ML-KEM, is a key encapsulation mechanism, built around error-correcting codes rather than structured lattices.
- NIST's announcement explains that HQC will serve as a backup to ML-KEM using different mathematics in case a weakness is discovered in ML-KEM, while ML-KEM remains the recommended choice.
- NIST IR 8545 records the close of the fourth round of the NIST PQC standardization process in March 2025, selecting HQC as the only fourth-round key-establishment algorithm for standardization.
- NIST's March 2025 announcement projected releasing a draft HQC standard for public comment in about a year, followed by a 90-day comment period and a finalized standard in 2027; as of December 2026, NIST has not yet published a draft HQC FIPS.
- NIST IR 8547 states that NIST is developing a FIPS specifying a digital signature algorithm derived from FALCON as an additional alternative to its other digital signature standards.

### ML-KEM (FIPS 203)

**What ML-KEM is and how KEMs compare to classical methods**

- FIPS 203 standardizes ML-KEM, a key-encapsulation mechanism that is believed to be secure even against adversaries who possess a quantum computer.
- FIPS 203 states that ML-KEM is derived from the round-three version of the CRYSTALS-KYBER KEM submitted in the NIST Post-Quantum Cryptography Standardization effort.
- FIPS 203 states that ML-KEM's security is based on the presumed hardness of the Module Learning with Errors (MLWE) problem, which rests on computational problems in module lattices.
- In FIPS 203, a key-encapsulation mechanism is a set of algorithms that two parties can use, under certain conditions, to establish a shared secret key over a public channel.
- NIST SP 800-227 explains that in key agreement such as Diffie-Hellman both parties contribute to the shared secret key, whereas in key transport one party selects the key and transmits it.
- NIST SP 800-227 notes that a KEM can be viewed as either key agreement or key transport depending on its encapsulation function; ML-KEM's shared secret depends on both Bob's randomness and Alice's encapsulation key.
- NIST's post-quantum FAQ says that in its most widely used applications, Diffie-Hellman can be replaced by any secure KEM with an efficient key generation algorithm.
- The same FAQ says that some properties of Diffie-Hellman, such as a secure exchange between two fixed (static) keys, appear difficult to reach with post-quantum methods.

**How key generation, encapsulation, and decapsulation work**

- NIST SP 800-227 states that using a KEM should produce a shared secret key that is random, unknown to adversaries, and identical for both parties with high probability.
- In a KEM, the receiving party begins by running KeyGen to generate a public encapsulation key and a private decapsulation key.
- Using the encapsulation key, the other party runs Encaps to produce a copy of the shared secret key and an associated ciphertext, then sends the ciphertext back.
- The first party completes key establishment by running Decaps with the decapsulation key and the received ciphertext to produce a copy of the shared secret key.
- In FIPS 203, when a re-encrypted ciphertext does not match the provided ciphertext, decapsulation performs an implicit rejection: instead of reporting an error, it outputs a hash of the ciphertext with a secret random value as the shared secret key.

**What IND-CCA2 security means**

- IND-CCA2 is the security goal for ML-KEM: a ciphertext must still protect its shared secret when an attacker can have other ciphertexts of their choice decapsulated.
- FIPS 203 says that the step from its inner public-key encryption scheme, K-PKE, to ML-KEM is crucial for reaching IND-CCA2 security, and that K-PKE, which lacks that security, must not be used on its own.

**Parameter sets and sizes**

- FIPS 203 specifies three ML-KEM parameter sets in order of increasing security strength and decreasing performance: ML-KEM-512, ML-KEM-768, and ML-KEM-1024.
- FIPS 203 states that ML-KEM-512 is claimed for security category 1, ML-KEM-768 for security category 3, and ML-KEM-1024 for security category 5.
- In FIPS 203, ML-KEM-512 uses an 800 B encapsulation key, a 1632 B decapsulation key, and a 768 B ciphertext.
- In FIPS 203, ML-KEM-768 uses an 1184 B encapsulation key, a 2400 B decapsulation key, and a 1088 B ciphertext.
- In FIPS 203, ML-KEM-1024 uses a 1568 B encapsulation key, a 3168 B decapsulation key, and a 1568 B ciphertext.
- In FIPS 203, ML-KEM-512, ML-KEM-768, and ML-KEM-1024 all produce a shared secret key that is 32 B long.

**Input checks, rejection handling, and key formats** (for developers)

- FIPS 203 requires that ML-KEM.Encaps must not run with an unchecked encapsulation key; checking verifies its byte length and that its encoded integers fall in the valid range.
- FIPS 203 requires that ML-KEM.Decaps must not run unless both the decapsulation key and ciphertext have been checked, and ciphertext checking must be performed on every execution.
- FIPS 203 requires implementations to destroy the implicit-reject comparison flag before decapsulation terminates and prohibits returning that flag as an output in any form.
- FIPS 203 permits storing the key-generation seed (d, z) for later expansion with ML-KEM.KeyGen_internal, and requires that it be protected with the same safeguards as a decapsulation key.
- NIST SP 800-227 states that a cryptographic module may store, import, or export keys in alternative formats, such as a short seed or an expanded format that allows faster computations.

**Randomness and intermediate data requirements** (for validation engineers)

- FIPS 203 requires random bytes to be generated using an approved RBG with at least 128 bits of security strength for ML-KEM-512, 192 bits for ML-KEM-768, and 256 bits for ML-KEM-1024.
- FIPS 203 requires implementers to destroy intermediate data as soon as it is no longer needed and, except for specified storage exceptions, retain only the designated output in memory after an ML-KEM algorithm terminates.

### ML-DSA (FIPS 204)

**What ML-DSA is and how it works**

- FIPS 204 specifies ML-DSA, a set of algorithms for generating and verifying digital signatures that is believed to be secure even against adversaries with a large-scale quantum computer.
- After three rounds of evaluation and analysis, NIST selected four algorithms for standardization, and FIPS 204 states that ML-DSA is derived from one of those schemes, CRYSTALS-DILITHIUM.
- FIPS 204 states that ML-DSA's security is based on the Module Learning With Errors (MLWE) problem and SelfTargetMSIS, a nonstandard variant of the Module Short Integer Solution (MSIS) problem.
- FIPS 204 specifies three main ML-DSA algorithms covering key generation (ML-DSA.KeyGen), signature generation (ML-DSA.Sign), and signature verification (ML-DSA.Verify).
- Only the user who possesses the private key can generate a signature that verifies under the corresponding public key, while anyone can verify the signature using the signatory's public key.

**Parameter sets and sizes**

- FIPS 204 defines three ML-DSA parameter sets with different claimed security strength categories: ML-DSA-44 in category 2, ML-DSA-65 in category 3, and ML-DSA-87 in category 5.
- In the names ML-DSA-44, ML-DSA-65, and ML-DSA-87, FIPS 204 explains that the numerical suffix refers to the dimensions of the matrix A, such as a 6 × 5 matrix in ML-DSA-65.
- In FIPS 204, ML-DSA-44 has a private key of 2560 B, a public key of 1312 B, and a signature size of 2420 B.
- In FIPS 204, ML-DSA-65 has a private key of 4032 B, a public key of 1952 B, and a signature size of 3309 B.
- In FIPS 204, ML-DSA-87 has a private key of 4896 B, a public key of 2592 B, and a signature size of 4627 B.
- NIST IR 8413 reports that structured lattice finalists for KEMs and signatures could replace existing public-key algorithms in widely used protocols like TLS, IPSec, and SSH, and in certificates, with relatively small or no performance loss.
- NIST IR 8413 notes that some applications will not work as currently designed if a signature and signed data cannot fit in a single internet packet, so modifying them for Dilithium’s larger signature size may create a transition barrier.

**Hedged and deterministic signing** (for developers)

- By default, FIPS 204 specifies a hedged signing variant that uses both fresh signing-time randomness to help mitigate side-channel attacks and precomputed randomness stored in the private key to protect against flaws in the signer's random number generator.
- For hedged signing in ML-DSA and HashML-DSA, FIPS 204 states that the signing randomness should ideally be generated by an approved RBG, though other methods for generating fresh random values may be used.
- FIPS 204 also permits a fully deterministic signing variant when the signer has no access to fresh randomness at signing time, and states that implementing only the hedged variant suffices for interoperability because the same verification algorithm verifies both.
- Because the lack of randomness in deterministic signing makes side-channel attacks, particularly fault attacks, harder to mitigate, FIPS 204 states this variant should not be used on platforms where side-channel attacks are a concern and cannot be otherwise mitigated.

**Context strings, pre-hashing, and seed storage** (for developers)

- In FIPS 204, both ML-DSA signing and verification take a context string as input, encoded as a byte string of 255 or fewer bytes.
- By default in FIPS 204, the context string is the empty string, though applications may specify a non-empty context string, which should be indicated by the signature's identifier or by the application.
- FIPS 204 defines a pre-hash variant called HashML-DSA that signs a message digest with domain separation information rather than signing the message directly, though FIPS 204 states that pure ML-DSA is generally preferred.
- HashML-DSA is domain-separated from ML-DSA and shares the same ML-DSA.KeyGen algorithm for key generation, but adds a pre-hashing step before signing through its separate HashML-DSA.Sign and HashML-DSA.Verify algorithms.
- To reduce private-key storage space, FIPS 204 notes that an implementation can store only the 32 B key-generation seed, which is sufficient to generate the other parts of the private key.
- Because the seed generated during ML-DSA.KeyGen can be stored for later expansion into the private key, FIPS 204 requires that it be treated with the same safeguards as a private key.

### Hash-based signatures in brief

**SLH-DSA**

- FIPS 205 specifies SLH-DSA, a stateless hash-based digital signature algorithm used to detect unauthorized modifications to data and authenticate identity.
- FIPS 205 bases SLH-DSA on SPHINCS+, which was selected for standardization as part of the NIST Post-Quantum Cryptography Standardization process.
- The security of SLH-DSA relies on the presumed difficulty of finding preimages for hash functions and related hash-function properties, and it is designed to resist attacks from a large-scale quantum computer.
- In FIPS 205 parameter set names, the suffix 's' indicates relatively small signatures, whereas 'f' indicates relatively fast signature generation.

**LMS and XMSS**

- NIST SP 800-208 specifies two stateful hash-based signature schemes, the Leighton-Micali Signature (LMS) system and the eXtended Merkle Signature Scheme (XMSS), along with their multi-tree variants, HSS and multi-tree XMSS.
- RFC 8391 states that XMSS can sign a potentially large but fixed number of messages, using a tree of height h to produce a key pair that can sign 2^h messages.
- NIST SP 800-208 states that stateful hash-based signature schemes are not suitable for general use because they require careful state management (never using a one-time key for a second message) that is often difficult to assure.
- NIST SP 800-208 says stateful HBS schemes are primarily intended where a signature scheme is needed soon, the implementation will have a long lifetime, and post-deployment transition is impractical; constrained-device firmware-update authentication may fit this profile.

**SLH-DSA parameter sets and signature sizes** (for developers)

- FIPS 205 approves 12 parameter sets for SLH-DSA, instantiated using either the SHA2 or SHAKE hash function family.
- In FIPS 205 Table 2, the parameter set SLH-DSA-SHA2-128s has a 32 B public key and a 7,856 B signature.
- In FIPS 205 Table 2, the parameter set SLH-DSA-SHA2-256f has a 64 B public key and a 49,856 B signature.

**Validation and hardware-module requirements** (for validation engineers)

- FIPS 205 states that parameter sets with n = 16 (the security parameter, in bytes) are claimed to be in security category 1, those with n = 24 in category 3, and those with n = 32 in category 5.
- NIST SP 800-208 requires that key and signature generation be performed in hardware cryptographic modules that do not allow secret keying material to be exported.

### How standards bodies map use cases to algorithms

**Security categories**

- NIST IR 8547 explains that post-quantum security is described using broad security categories, each defined by a symmetric-cryptography reference primitive whose security serves as a floor.
- In NIST IR 8547 Table 1, Categories 1, 3, and 5 correspond to key search on block ciphers with 128-bit, 192-bit, and 256-bit keys, exemplified by AES-128, AES-192, and AES-256.
- In NIST IR 8547 Table 1, Categories 2 and 4 correspond to collision search on 256-bit and 384-bit hash functions, exemplified by SHA-256 and SHA3-384.

**NIST**

- NIST IR 8547 is dated October 2026. The NIST Editorial Review Board approved it on October 21, 2026.
- FIPS 203 states that NIST recommends ML-KEM-768 as the default parameter set because it provides a large security margin at a reasonable performance cost, while other parameter sets may be used when needed.
- For post-quantum digital signatures, NIST IR 8547 names FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), and SP 800-208 for stateful hash-based signature schemes, and notes a Falcon-based FIPS is under development.

**NSA CNSA 2.0**

- The NSA CNSA 2.0 FAQ is Version 2.2, dated October 2026.
- The NSA CNSA 2.0 FAQ states that CNSA 2.0 requirements are for National Security System (NSS) owners, operators, and vendors, and are not mandated outside NSS, though they may serve as guidance.
- The NSA CNSA 2.0 FAQ lists ML-KEM (previously CRYSTALS-Kyber) as the asymmetric algorithm for key establishment, using ML-KEM-1024 for all classification levels.
- The NSA CNSA 2.0 FAQ lists ML-DSA (previously CRYSTALS-Dilithium) for digital signatures in any use case, using ML-DSA-87 for all classification levels.
- For software and firmware signing, the NSA CNSA 2.0 FAQ also approves single-tree Leighton-Micali Signature (LMS) and eXtended Merkle Signature Scheme (XMSS) parameters from NIST SP 800-208 using all parameter sets for all classification levels (LMS with SHA-256/192 recommended).

**BSI**

- BSI TR-02102-1, Version 2026-01, is dated January 23, 2026.
- BSI TR-02102-1 recommends ML-KEM with the parameter sets ML-KEM-768 and ML-KEM-1024, corresponding to NIST Security Strength Categories 3 and 5, for long-term protection of confidential information. BSI recommends it only in hybrid form, combined with a classical method.
- BSI TR-02102-1 recommends the hedged variant of ML-DSA with parameter sets ML-DSA-65 and ML-DSA-87, corresponding to NIST Security Strength Categories 3 and 5. BSI recommends it only in a hybrid signature together with a classical scheme.

**ANSSI**

- ANSSI's follow-up paper, titled ANSSI views on the Post-Quantum Cryptography transition, is dated December 21, 2023.
- ANSSI's 2023 follow-up paper does not give a closed list of recommended algorithms, and names CRYSTALS-Kyber (ML-KEM) and FrodoKEM as appropriate post-quantum KEMs, preferring NIST security level 5 or level 3.
- In its non-exhaustive list of post-quantum digital signatures, ANSSI's 2023 follow-up paper names CRYSTALS-Dilithium (ML-DSA), Falcon (FN-DSA), XMSS/LMS, and SPHINCS+ (SLH-DSA) as appropriate choices.
- ANSSI’s guide ANSSI-PG-083 (version 3.00, March 2026) states that ML-KEM and ML-DSA used without hybridization do not meet its security rules, whatever the parameter set, so each must be combined with a classical mechanism; SLH-DSA may be used on its own.

**UK NCSC**

- The UK NCSC white paper was first published in November 2023 and updated on 14 August 2024.
- The UK NCSC white paper states that ML-KEM and ML-DSA are suitable for general-purpose use and recommends ML-KEM-768 and ML-DSA-65 for most use cases.

**TLS 1.3**

- RFC 10024 defines three hybrid key agreement mechanisms for TLS 1.3—X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024—that combine post-quantum ML-KEM with ephemeral elliptic curve Diffie-Hellman (ECDHE).
- The draft-ietf-tls-mlkem-11 specification (in the RFC Editor queue as of late 2026, intended status Informational) defines standalone ML-KEM-512, ML-KEM-768, and ML-KEM-1024 as NamedGroups in the IANA TLS Supported Groups registry for pure post-quantum key establishment in TLS 1.3.

### Implementation considerations

**Pre-standard Kyber and Dilithium differences**

- FIPS 203 lists differences between CRYSTALS-KYBER and ML-KEM that change input-output behavior and make the two incompatible, including fixing the shared secret key to 256 bits and no longer including a hash of the ciphertext in ML-KEM.Encaps’s shared-secret derivation.
- FIPS 203 also adds explicit input checking that was not part of the third-round specification, and introduces domain separation in K-PKE.KeyGen to prevent a saved seed from being misused across security levels.
- Unlike Version 3.1 of the CRYSTALS-DILITHIUM submission, where signing was deterministic by default, FIPS 204 makes ML-DSA signing hedged by default by incorporating a 256-bit random string.
- Compared with CRYSTALS-DILITHIUM Version 3.1, ML-DSA increases tr (the hash of the public key) to 512 bits and c-tilde (the commitment hash in the signature) to 384 and 512 bits for ML-DSA-65 and ML-DSA-87; the final standard also adds direct-versus-pre-hash domain separation.

**KEM key confirmation and ephemeral key handling**

- NIST SP 800-227 recommends using key confirmation during KEM usage because confirming successful establishment of the shared secret key can address transmission or decapsulation errors.
- NIST SP 800-227 requires that an ephemeral KEM key pair be used for only one key-establishment execution and destroyed as soon as possible afterward.

**Stateful key reuse and compliance pitfalls** (for developers)

- NIST SP 800-208 says that signatures on two messages using the same one-time signature (OTS) key make forgery computationally feasible; if the private key is stored in nonvolatile memory, its state must mark that OTS key unavailable before its signature is exported.
- Comparing final FIPS standards against pre-standard Round 3 drafts, the NSA CNSA 2.0 FAQ states that only final ML-KEM and ML-DSA—not pre-standard CRYSTALS-Kyber or CRYSTALS-Dilithium implementations that do not adhere to FIPS 203 or 204—are CNSA 2.0 compliant, alongside the suite’s approved SP 800-208 firmware-signing schemes.

## Workshop

ML-KEM Round Trip: generate a key pair, encapsulate, decapsulate, then change one byte of the ciphertext and decapsulate again.

ML-DSA Sign and Verify: generate a key pair, sign in the hedged or deterministic mode with or without a context string, and verify against the same or a changed message or context.

Size Comparator: compare key, signature and ciphertext sizes from the algorithm registry across ML-KEM-512/768/1024, ML-DSA-44/65/87, SLH-DSA-SHA2-128s, SLH-DSA-SHA2-256f, single-tree LMS-SHA256 (H20/W8), RSA-2048, and ECDSA P-256, with source sentences for the ML-KEM, ML-DSA and SLH-DSA rows. The LMS public key and signature sizes include HSS framing (56 and 1,772 bytes without it); RSA key sizes are typical DER-encoded lengths; the LMS private key length depends on the implementation.

## Common Questions

- **How much slower is SLH-DSA signing than ML-DSA, and is verification fast enough for web traffic?** — SLH-DSA signs hundreds to thousands of times slower than ML-DSA, and its verification overhead and signature size make it impractical for high-volume web traffic. Cloudflare's comparison table at the AES-128 security level lists SLH-DSA-128f signing at 720 times ML-DSA-44 and SLH-DSA-128s signing at 14,000 times ML-DSA-44. In that same Cloudflare table, SLH-DSA verification takes 40 times longer than ML-DSA-44 for the small variant and 110 times longer for the fast variant. Cloudflare reports that SLH-DSA adds 39 kilobytes plus significant CPU overhead to TLS handshakes, and the UK NCSC deems hash-based signatures unsuitable for general use.
- **When should small versus fast SLH-DSA variants be chosen, and does SHA2 versus SHAKE matter?** — Small SLH-DSA variants fit use cases prioritizing smaller signatures and faster verification, whereas fast variants fit use cases prioritizing faster key generation and signing. IETF RFC 9909 explains that fast variants optimize for key generation and signing speed, but they verify slower and produce larger signatures than small variants. In FIPS 205, SHA2 and SHAKE variants share identical public key and signature sizes across all three security categories, changing only the internal hash family. Because both hash families provide the same sizes and security categories, organizations can choose SHA2 or SHAKE based on which hash function their hardware and software support.
- **Should organizations deploy hybrid X25519+ML-KEM now or wait for universal pure ML-KEM support?** — Deploying hybrid X25519MLKEM768 now for TLS makes more sense than waiting, because it counters harvest-now-decrypt-later collection while preserving classical security. IETF RFC 10024 defines X25519MLKEM768 for TLS 1.3 and describes it as widely deployed and often the most practical hybrid choice for securing connections today. The UK NCSC notes that hybrid schemes let systems with differing policies interoperate while guarding against early post-quantum implementation bugs, though they cost more than single algorithms. NIST IR 8547 typically expects hybrids to be temporary measures that lead to a second transition to tools using only post-quantum algorithms.
- **What is the security difference between NIST Categories 1, 3, and 5, and does ML-KEM-512 have a weakness?** — NIST Categories 1, 3, and 5 match the work required to break AES-128, AES-192, and AES-256, and ML-KEM-512 has no known practical weakness breaking Category 1. In its Kyber-512 FAQ, NIST estimates the best known attack against ML-KEM-512 takes about 2^147 gates, above the roughly 2^143 gates for brute-forcing AES-128. NIST explains that the simplified coreSVP formulas give much lower numbers for Kyber512 than more refined estimates, so they should not be read as concrete gate counts. Even though ML-KEM-512 meets Category 1, the UK NCSC recommends ML-KEM-768 for most uses because larger parameter sets provide a higher security margin against future attacks.
- **Why does ML-DSA use rejection sampling during signing, and does that make signing time variable?** — ML-DSA uses rejection sampling, discarding candidate signatures that fall outside safe bounds, to remove statistical bias that would otherwise leak information about the private key. FIPS 204 explains that ML-DSA follows the Fiat-Shamir With Aborts framework, where the signer aborts and starts over with a new masking value whenever range checks fail. Because each signing call loops until a candidate passes those checks, signing time is variable rather than fixed. FIPS 204 Table 1 lists the expected number of loop repetitions as 4.25 for ML-DSA-44, 5.1 for ML-DSA-65, and 3.85 for ML-DSA-87.
- **How much extra latency and bandwidth do ML-KEM-768 and ML-DSA-65 chains add to TLS handshakes?** — ML-KEM-768 adds 2,272 bytes for its key share and ciphertext, while ML-DSA-65 adds 1,952 bytes per public key and 3,309 bytes per signature across a certificate chain. Cloudflare notes that Chrome measured a 4% TLS handshake slowdown from post-quantum key agreement alone, which adds about 1.2 kilobytes client-to-server and 1.1 kilobytes server-to-client. For certificates, Cloudflare reports that adding more than about 10 kilobytes with a typical congestion window likely costs an extra round trip, which could slow handshakes over 60%. Total peak bandwidth scales with a server's handshake rate, and Cloudflare found that even smaller ML-DSA-44 chains already add 14.7 kilobytes to each TLS handshake.
- **Why is ML-KEM faster than RSA-2048 on CPU yet able to exhaust microcontroller stack memory?** — ML-KEM runs much faster than RSA-2048 on CPU because its polynomial math uses the fast Number Theoretic Transform, yet its temporary matrices and keys require more stack RAM. wolfSSL benchmarks on an STM32 ARM Cortex-M4 microcontroller measured ML-KEM-768 decapsulation at 8.333 milliseconds compared to 324.500 milliseconds for an RSA-2048 private operation. However, wolfSSL reports that default ML-KEM builds consume roughly 23 to 42 kilobytes of stack memory across parameter sets, which can overflow small microcontroller stacks. wolfSSL shows that enabling its WOLFSSL_SMALL_STACK option moves large buffers off the call stack, cutting ML-KEM stack usage down to 2,112 bytes while shifting memory to the heap.
- **How does adding noise in Module-LWE secure ML-KEM while letting the receiver recover the exact key?** — Adding small random error values turns easily solved linear equations into the hard Module Learning With Errors problem, while keeping the error small enough for rounding to remove. Cloudflare explains that without noise an attacker can solve the linear equations using Gaussian elimination, so both the public key and ciphertext include small random error vectors. NIST IR 8413 describes how the receiver multiplies the ciphertext by the secret key, leaving the encoded message bits plus only a small combined error term. Because the secret key and error polynomials are short, the receiver then rounds each polynomial coefficient to strip away the small remaining noise and recover the exact bits.
- **What does the Number Theoretic Transform do inside ML-KEM and ML-DSA to make them fast?** — The Number Theoretic Transform, or NTT, is an exact finite-field version of the discrete Fourier transform that makes polynomial multiplication inside ML-KEM and ML-DSA much faster. FIPS 203 explains that the NTT maps degree-255 polynomials into an NTT representation where multiplication splits into many small independent operations instead of one costly full product. Cloudflare notes that the NTT massively reduces the multiplications and additions required, which is a major reason ML-KEM can run faster on CPU than elliptic-curve key exchange. FIPS 204 likewise uses module-structured polynomial matrices specifically to enable fast NTT-based polynomial multiplication across ML-DSA key generation, signing, and verification.
- **What are code-based algorithms like HQC and Classic McEliece, and how do error-correcting codes protect secrets?** — Code-based algorithms like HQC and Classic McEliece are post-quantum key-encapsulation mechanisms that protect secrets by hiding them inside an error-correcting codeword mixed with intentional random errors. The Classic McEliece authors explain that a ciphertext is a codeword plus random errors, and only the private key enables efficient decoding to remove those errors. NIST IR 8545 notes that HQC likewise relies on the hardness of decoding random quasi-cyclic codes, using a specialized decoder with the private key to recover the message. NIST selected HQC in March 2025 as a code-based backup to ML-KEM, and its quasi-cyclic structure enables small public keys and ciphertexts, though noticeably larger than ML-KEM's.
- **Why is FN-DSA (Falcon) harder to implement safely than ML-DSA, and why does floating-point math matter?** — FN-DSA, based on Falcon, is harder to implement safely than integer-only ML-DSA because its signing relies on high-precision floating-point math, complex tree structures, and discrete Gaussian sampling. NIST IR 8413 states that Falcon's trapdoor preimage sampling requires floating-point arithmetic and the complex Falcon tree, making constant-time signing significantly harder to implement than Dilithium. Cloudflare notes that fast Falcon signing needs fast floating-point hardware that is hard to secure, while emulating floating-point math safely makes signing roughly twenty times slower. NIST IR 8413 adds that on chips lacking floating-point hardware, such as the ARM Cortex-M4, Falcon signing runs much slower and needs significantly more RAM than Dilithium.
- **Is FIPS 206 finalized, and does using Falcon today fail compliance audits?** — No, FIPS 206 for FN-DSA is not finalized yet, so Falcon is not an approved algorithm for security functions in a FIPS 140-3 approved mode of operation. NIST states that Falcon was selected for ongoing standardization and that the standardization process is still underway. Under NIST FIPS 140-3 guidance, operators must not use a non-approved algorithm in an approved mode of operation unless it has no security-relevant role. However, NIST notes that FIPS 140 validation can accommodate dual signatures, meaning two signatures on one message, when paired with a NIST-approved scheme.
- **How can hash-based and lattice-based signatures be explained to a general audience?** — Lattice-based signatures rely on a high-dimensional grid of points, whereas hash-based signatures rely on one-way functions that turn data into fixed-length digital fingerprints. Cloudflare describes a lattice as an infinite grid of points in high-dimensional space resembling garden lattice work. NIST describes a hash function as a fingerprint of a file or message with a fixed-length output that is computationally infeasible to reverse. In practice, Cloudflare notes that lattice-based ML-DSA is light on the CPU, whereas hash-based SLH-DSA trades much larger signatures and heavier computation for better-understood security.
- **Could an attacker exploit HQC's decryption failure rate to recover a private key?** — No, NIST reports that HQC's standard parameters keep its decryption failure rate low enough to achieve chosen-ciphertext security and prevent key recovery. A decryption failure rate is the chance a valid ciphertext fails to decode, which must stay low to prevent key-recovery attacks when keys are reused. NIST states that HQC's chosen-ciphertext security has not been broken since May 2020, when HQC removed parameter sets with failure rates above 2^-lambda for lambda-bit security. Furthermore, NIST SP 800-227 requires ephemeral key pairs, which are single-use session keys, to be used for only one key-establishment exchange and then destroyed.
- **How does HQC hide a message with noisy codewords and risk decryption failure?** — HQC encodes a message using a public generator matrix for an error-correcting code and masks it with three randomly sampled low-weight noise polynomials. To decrypt, the receiver uses the secret key and runs the public RMRS error-correcting decoding algorithm to strip the remaining noise. A tiny chance of decryption failure remains because an HQC ciphertext can occasionally contain an error that exceeds the decoder's fixed error-correction capability.
- **How do ML-DSA, FN-DSA, and SLH-DSA compare on sizes and verification speed?** — FN-DSA has the smallest signatures and fastest verification, ML-DSA offers balanced sizes and fast verification, and SLH-DSA has tiny public keys with large, slow signatures. Cloudflare's 128-bit comparison lists ML-DSA-44 with 1,312-byte public keys and 2,420-byte signatures as the baseline for signing and verification speed. The Falcon team reports that Falcon, the basis for FN-DSA, uses 897-byte or 1,793-byte public keys and 666-byte or 1,280-byte signatures. In Cloudflare's 128-bit table, Falcon-512 verifies faster than ML-DSA-44, while SLH-DSA has 32-byte public keys, 7,856-byte or 17,088-byte signatures, and 40 to 110 times slower verification.
- **Which post-quantum signature is closest to Ed25519's 64-byte size without losing speed?** — FN-DSA-512 (Falcon-512) comes closest to Ed25519's 64-byte signatures at 666 bytes, while ML-DSA-44 is the closest finalized general-purpose NIST standard at 2,420 bytes. RFC 8032 notes that EdDSA uses small 32-byte or 57-byte public keys and 64-byte or 114-byte signatures. Cloudflare reports that Falcon-512 verifies faster than ML-DSA-44, but fast signing needs floating-point arithmetic that is hard to secure, and safe emulation is roughly twenty times slower. Because NIST's standardization of Falcon as FIPS 206 is still underway, Cloudflare calls standardized ML-DSA the most viable general-purpose post-quantum signature today.

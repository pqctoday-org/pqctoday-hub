// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'families',
    id: 'cryptographers-worry-about-relying-almost-entirely-lattice',
    question: 'Why do cryptographers worry about relying almost entirely on lattice-based math?',
    answer: [
      "Cryptographers worry about concentration risk because NIST's primary key exchange, ML-KEM, and two of its selected signature schemes, ML-DSA and FN-DSA, all rely on structured lattices.",
      'Structured lattices are lattices with extra algebraic patterns that improve efficiency, and NIST notes that general NP-hardness results are not known to apply to them.',
      'Because these standards share related mathematical assumptions, a single cryptanalytic breakthrough could threaten both key establishment and digital signatures at once.',
      'To avoid relying entirely on lattices, NIST standardized hash-based SLH-DSA, selected code-based HQC for key establishment, and sought additional non-lattice signature schemes.',
    ],
  },
  {
    section: 'families',
    id: 'slh-dsa-create-quantum-resistant-signatures-using',
    question:
      'How does SLH-DSA create quantum-resistant signatures using only ordinary hash functions?',
    answer: [
      'SLH-DSA builds quantum-resistant signatures solely from standard hash functions, one-way data scrambles from the SHA2 or SHAKE families, by layering simpler hash-based signature schemes.',
      'To sign a message, it hashes the message with random data and signs that digest with FORS, a few-time signature scheme meant for a few messages.',
      'It then authenticates the FORS public key using XMSS, a multi-time scheme that combines WOTS+ one-time public keys into a Merkle hash tree.',
      'Stacking layers of XMSS trees forms a hypertree, letting one top public root verify a very large number of signatures without tracking which keys were already used.',
    ],
  },
  {
    section: 'families',
    id: 'candidates-remain-nists-additional-signatures-round-happened',
    question:
      "Which candidates remain in NIST's additional signatures round, and what happened to BIKE and Classic McEliece?",
    answer: [
      "Eight candidates remain in Round 3 of NIST's additional digital signatures competition: FAEST, MAYO, MQOM, QR-UOV, SDitH, SNOVA, SQIsign, and UOV.",
      'NIST initially advanced nine candidates in May 2026, but the submission team later withdrew the lattice candidate HAWK from the standardization process.',
      "In NIST's fourth-round key-encapsulation competition, which selects algorithms for securely exchanging encryption keys, NIST selected only HQC in March 2025, leaving BIKE and Classic McEliece unselected.",
      "NIST judged BIKE's decryption failure analysis less mature than HQC's, while Classic McEliece drew limited interest and was already under consideration at ISO at that time.",
    ],
  },
  {
    section: 'families',
    id: 'organizations-care-about-non-lattice-backups-like',
    question:
      'Why should organizations care about non-lattice backups like HQC or SLH-DSA if ML-KEM and ML-DSA are finalized?',
    answer: [
      'Non-lattice backups protect organizations if future attacks weaken structured lattice math, the single mathematical family behind both ML-KEM and ML-DSA.',
      'NIST advises continuing migration to the finished 2024 standards today while treating code-based HQC as a future fallback if ML-KEM proves vulnerable.',
      'For digital signatures today, the UK NCSC notes that hash-based SLH-DSA fits firmware and software signing when speed is not a bottleneck.',
      'To adopt backups like HQC smoothly later, the UK NCSC emphasizes cryptographic agility, the ability to adopt new algorithms and retire weaker ones without disrupting operations.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'nist-still-running-additional-signatures-competition-ml',
    question:
      'Why is NIST still running an additional signatures competition when ML-DSA, SLH-DSA, and FN-DSA already exist?',
    answer: [
      'NIST continues its additional signatures competition because ML-DSA and FN-DSA both rely on structured lattices, leaving only hash-based SLH-DSA outside that math family.',
      'The UK NCSC notes that SLH-DSA has large signatures and runs much slower than ML-DSA, making it unsuitable for general-purpose use.',
      'Through candidates like MAYO, SQIsign, and UOV, NIST seeks non-lattice general-purpose signatures and short, fast-verifying signatures that offer at least one large performance advantage over SLH-DSA.',
    ],
  },
  {
    section: 'validation',
    id: 'happens-lms-xmss-state-reused-hqc-risk',
    question:
      'What happens if an LMS or XMSS state is reused, and does HQC risk decryption failures?',
    answer: [
      'Reusing a state in LMS or XMSS signs two messages with one single-use key, making signature forgeries computationally feasible for an attacker.',
      'HQC is a code-based key exchange that has a very small chance of decryption failure, where a valid ciphertext fails to decode.',
      'NIST explains that keeping this decryption failure rate sufficiently low is required to prevent key recovery attacks when a key pair is reused.',
      'NIST reports that HQC failure rate estimates stayed stable and are low enough to achieve IND-CCA2 security, which resists chosen ciphertext attacks.',
    ],
  },
  {
    section: 'validation',
    id: 'ml-kem-structured-module-lattices-differ-from',
    question:
      'How do ML-KEM structured module lattices differ from FrodoKEM unstructured lattices, and why do some researchers prefer unstructured?',
    answer: [
      'ML-KEM uses structured module lattices built on polynomial rings and noisy linear equations, giving significant efficiency advantages over unstructured lattice schemes.',
      'FrodoKEM instead relies on plain Learning with Errors over a completely unstructured random matrix, avoiding any extra algebraic ring structure.',
      'NIST reports that this conservative choice gives FrodoKEM the worst performance among lattice schemes, while structured lattices achieve quadratic efficiency savings.',
      'Some researchers prefer unstructured lattices because NIST notes that FrodoKEM could remain secure even if future attacks break structured lattices.',
    ],
  },
  {
    section: 'worldwide',
    id: 'bsi-anssi-accept-nist-algorithms-still-push',
    question:
      'Do BSI and ANSSI accept NIST algorithms or still push FrodoKEM and Classic McEliece?',
    answer: [
      "Both Germany's BSI and France's ANSSI accept NIST's main standards and still support FrodoKEM, while BSI now advises against Classic McEliece for new applications.",
      "In its 2026 guideline TR-02102-1, BSI recommends NIST's ML-KEM for key agreement, ML-DSA and SLH-DSA for digital signatures, and FrodoKEM as a more conservative choice.",
      'In September 2026, BSI stated that Classic McEliece should no longer be used in new developments, advising FrodoKEM, ML-KEM, or future HQC for key agreement instead.',
      "In its 2023 position paper, France's ANSSI expected ML-KEM, then called CRYSTALS-Kyber, to be the primary post-quantum key exchange, listed ML-DSA, and encouraged FrodoKEM for high-security applications.",
    ],
  },
  {
    section: 'rolling-process',
    id: 'nist-select-hqc-run-another-signature-contest',
    question: 'Why did NIST select HQC and run another signature contest?',
    answer: [
      'NIST selected HQC and opened another signature contest so its post-quantum standards do not rely almost entirely on one family of math called structured lattices.',
      'HQC is a key-encapsulation mechanism, meaning a method for establishing shared secret keys, built on error-correcting codes as a backup if lattice-based ML-KEM ever weakens.',
      'For digital signatures, NIST already had hash-based SLH-DSA as a non-lattice backup, but its signatures are large and much slower than ML-DSA.',
      'NIST therefore asked for additional non-lattice general-purpose signature schemes, as well as designs offering short signatures and fast verification.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'ml-kem-ml-dsa-slh-dsa-fn',
    question: 'What do ML-KEM, ML-DSA, SLH-DSA, FN-DSA, and HQC stand for, and what does each do?',
    answer: [
      'ML-KEM and HQC establish shared secret keys rather than directly encrypting bulk data, while ML-DSA, SLH-DSA, and FN-DSA create and verify digital signatures.',
      'ML-KEM stands for Module-Lattice-Based Key-Encapsulation Mechanism and HQC stands for Hamming Quasi-Cyclic, both of which establish a shared secret key that symmetric encryption algorithms then use.',
      'For digital signatures, ML-DSA stands for Module-Lattice-Based Digital Signature Algorithm and SLH-DSA stands for Stateless Hash-Based Digital Signature Algorithm.',
      'FN-DSA, the signature algorithm planned for FIPS 206, stands for FFT over NTRU-Lattice-Based Digital Signature Algorithm, where FFT means fast-Fourier transform.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'ml-kem-ml-dsa-slh-dsa-fn-2',
    question:
      'Are ML-KEM, ML-DSA, SLH-DSA, and FN-DSA just renamed versions of Kyber, Dilithium, SPHINCS+, and Falcon?',
    answer: [
      'They are derived from Kyber, Dilithium, SPHINCS+, and Falcon rather than being completely new designs, but NIST changed them enough that they are not simple renames.',
      'IETF specifications state that standardized ML-KEM is not compatible with pre-standard Kyber, and ML-DSA is not compatible with pre-standard Dilithium.',
      'NIST added domain separation, which tags inputs so different modes or security levels cannot collide, along with algorithmic updates across FIPS 203, 204, and 205.',
      'For the coming FIPS 206, NIST outlined further changes from the submitted Falcon in 2025, including randomized-only signing and an extra limit on signature values.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'stateless-mean-slh-dsa-compared-lms-xmss',
    question: 'What does stateless mean in SLH-DSA compared to LMS and XMSS?',
    answer: [
      'Stateless means an SLH-DSA signer does not have to track or update a record of which signing keys have already been used.',
      'Older hash-based schemes like LMS and XMSS are stateful, meaning the signer must record every used one-time signature key so none is ever reused.',
      'If a stateful signer accidentally reuses the same one-time key on two messages, the scheme loses its security and attackers can forge signatures.',
      'Because SLH-DSA avoids keeping signer state, the IETF and UK NCSC describe it as much less fragile and more robust when key reuse is hard to prevent.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'hqc-nist-select-ml-kem-was-already',
    question: 'What is HQC, and why did NIST select it when ML-KEM was already standardized?',
    answer: [
      'HQC, short for Hamming Quasi-Cyclic, is a key encapsulation mechanism for establishing shared encryption keys that is built on error-correcting codes.',
      'NIST selected HQC as a backup to ML-KEM because ML-KEM relies on structured lattices while HQC uses a different mathematical foundation.',
      'Maintaining different hardness assumptions lowers the risk that a single cryptanalytic breakthrough could leave no viable standard for key establishment.',
      'NIST states that HQC will not replace ML-KEM, which remains the recommended choice for general encryption.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'hqc-compare-ml-kem-public-key-size',
    question: 'How does HQC compare to ML-KEM in public key size, ciphertext size, and CPU cost?',
    answer: [
      'Switching from ML-KEM to HQC brings roughly three to five times larger public keys, six to nine times larger ciphertexts, and higher CPU costs.',
      'At NIST security level 3, ML-KEM-768 uses a 1,184-byte public key and 1,088-byte ciphertext, whereas the HQC team lists 4,514 B and 8,978 B for HQC-3.',
      'The CRYSTALS-Kyber team reports 67,624 CPU cycles to encapsulate a key and 53,156 to decapsulate it for Kyber-768 with AVX2 on an Intel Core i7-4770K (Haswell), while the HQC team reports about 349,000 and 812,000 cycles for HQC-3 with AVX2 on an Intel Core i7-11850H.',
      'Because the processors differ, these cycle counts show only the rough scale of the gap, but NIST also says that HQC demands more computing resources than ML-KEM.',
    ],
  },
  {
    section: 'rolling-process',
    id: 'constrained-iot-ota-firmware-signing-devices-use',
    question:
      'For constrained IoT OTA firmware signing, should devices use LMS/XMSS, ML-DSA, or wait for FN-DSA?',
    answer: [
      'NIST advises not waiting for future standards like FN-DSA, so constrained firmware teams today choose between stateful hash-based LMS or XMSS and lattice-based ML-DSA.',
      'NIST says LMS and XMSS may fit firmware updates for constrained devices, giving small public keys, compact verifiers, and fast verification, but larger signatures and strict key tracking.',
      'NIST reported that signature verification for Dilithium and FALCON, the designs behind ML-DSA and FN-DSA, could each be implemented with less than 8 KiB of RAM and less than 8 KiB of code, and Dilithium avoids floating-point math.',
      "FALCON-512 (security level 1) has an 897-byte public key and a 666-byte signature, against 1,312 and 2,420 bytes for the smallest Dilithium set (security level 2), and FALCON has the smallest combined size among NIST's third-round signature schemes.",
    ],
  },
  {
    section: 'rolling-process',
    id: 'key-encapsulation-mechanism-like-ml-kem-differ',
    question:
      'What is a Key Encapsulation Mechanism like ML-KEM, and how does it differ from public-key encryption or Diffie-Hellman?',
    answer: [
      'A key encapsulation mechanism, or KEM, establishes a fresh random shared secret key over a public channel rather than encrypting chosen messages directly.',
      "Using the recipient's public encapsulation key, the sender outputs a shared secret key and ciphertext, and the recipient uses a private key to recover that secret.",
      'Unlike traditional public-key encryption, a KEM only creates the symmetric key, which a separate symmetric cipher then uses to encrypt arbitrarily long messages.',
      "Unlike Diffie-Hellman key agreement, where both parties contribute information to derive a secret together, a KEM lets one sender generate a secret under the recipient's public key.",
    ],
  },
  {
    section: 'families',
    id: 'organizations-choose-ml-dsa-44-ml-dsa',
    question:
      'How do organizations choose between ML-DSA-44, ML-DSA-65, and ML-DSA-87 for certificates and code signing?',
    answer: [
      'Neither NIST nor the IETF assigns fixed ML-DSA digital signature levels to leaf certificates, intermediate authorities, or code signing, leaving the choice to organizational policy.',
      'FIPS 204 places ML-DSA-44 in security category 2, ML-DSA-65 in category 3, and ML-DSA-87 in category 5, with public keys from 1,312 to 2,592 B.',
      'Their signatures grow from 2,420 B for ML-DSA-44 to 3,309 B for ML-DSA-65 and 4,627 B for ML-DSA-87.',
      "The UK NCSC recommends ML-DSA-65 for most uses and smaller sets when size or device performance matters, while NSA's CNSA 2.0 national security suite specifies ML-DSA-87.",
    ],
  },
  {
    section: 'rolling-process',
    id: 'nist-rename-crystals-kyber-dilithium-falcon-sphincs',
    question:
      'Why did NIST rename CRYSTALS-Kyber, Dilithium, Falcon, and SPHINCS+ when standardizing them?',
    answer: [
      "NIST says it changed the names to specify the versions that appear in its finalized standards, and the new names also describe each algorithm's underlying math and role.",
      'CRYSTALS-Kyber became ML-KEM for Module-Lattice-Based Key-Encapsulation Mechanism, CRYSTALS-Dilithium became ML-DSA for Module-Lattice-Based Digital Signature Algorithm, and SPHINCS+ became SLH-DSA for Stateless Hash-Based Digital Signature Algorithm.',
      'NIST also named the Falcon standard FN-DSA, short for Fast-Fourier Transform over NTRU-Lattice-Based Digital Signature Algorithm, for its upcoming FIPS 206 specification.',
      'New standard names also distinguish the finalized specifications from earlier competition submissions, since FIPS 203 and FIPS 204 document differences that change algorithm inputs, outputs, or parameters.',
    ],
  },
  {
    section: 'families',
    id: 'numbers-ml-kem-512-768-1024-ml',
    question: 'What do the numbers in ML-KEM-512, 768, 1024 and ML-DSA-44, 65, 87 measure?',
    answer: [
      'The numbers describe the size of the math inside each algorithm, a lattice dimension for ML-KEM and matrix dimensions for ML-DSA, rather than bits of security.',
      'In ML-KEM, polynomials have 256 coefficients and the module rank is set to 2, 3, or 4, giving dimensions 512, 768, and 1024.',
      'In ML-DSA, the two digits state the matrix dimensions directly: 4 by 4 for ML-DSA-44, 6 by 5 for ML-DSA-65, and 8 by 7 for ML-DSA-87.',
      'ML-KEM-512, 768, and 1024 map to NIST security categories 1, 3, and 5, while ML-DSA-44, 65, and 87 map to categories 2, 3, and 5.',
    ],
  },
  {
    section: 'families',
    id: 'organizations-decide-ml-kem-768-ml-kem',
    question:
      'How do organizations decide between ML-KEM-768 and ML-KEM-1024, or ML-DSA-65 and ML-DSA-87?',
    answer: [
      'Organizations weigh security margin, compliance mandates, and bandwidth or speed limits when choosing between Category 3 defaults and Category 5 parameter sets.',
      'NIST recommends ML-KEM-768 as its default for a large security margin at reasonable performance cost, and the UK NCSC recommends ML-KEM-768 and ML-DSA-65 for most use cases.',
      'Stepping up to Category 5 increases sizes, moving ML-KEM public keys from 1,184 to 1,568 B and ML-DSA signatures from 3,309 to 4,627 B.',
      "NSA's CNSA 2.0 national security suite specifies ML-KEM-1024 and ML-DSA-87, while NIST notes that some parameter sets may be unacceptably slow or large for an application.",
    ],
  },
  {
    section: 'families',
    id: 'slh-dsa-worth-using-root-certificates-firmware',
    question:
      'When is SLH-DSA worth using for root certificates or firmware signing instead of ML-DSA?',
    answer: [
      'SLH-DSA is worth choosing over ML-DSA for long-lived, low-frequency tasks like firmware signing or trust roots where signing speed is not a bottleneck.',
      'NIST designates lattice-based ML-DSA as the primary general signature standard, while hash-based SLH-DSA uses different math as a backup if ML-DSA proves vulnerable.',
      'Because SLH-DSA relies only on cryptographic hash functions, its tradeoff is much larger signatures and slower signing than ML-DSA, making it unsuitable for general use.',
    ],
  },
  {
    section: 'families',
    id: 'happens-backup-restore-reuses-lms-xmss-state',
    question:
      'What happens if a backup restore reuses an LMS or XMSS state index, and does SLH-DSA avoid that?',
    answer: [
      'Reusing a state index in stateful LMS or XMSS breaks signature security by enabling forgeries, and stateless SLH-DSA completely avoids this state-management risk.',
      'Stateful hash-based schemes track which one-time signing keys have been used, and RFC 10033 warns that signing two different messages with one key makes forgeries computationally feasible.',
      'Restoring an older backup can roll back that counter to already-used keys, so the UK NCSC notes SLH-DSA provides a robust alternative when guaranteeing no reuse is impossible.',
    ],
  },
  {
    section: 'families',
    id: 'ml-kem-ml-dsa-slh-dsa-needed',
    question: 'Why are ML-KEM, ML-DSA, and SLH-DSA needed instead of one RSA replacement?',
    answer: [
      'Post-quantum standards separate key establishment and digital signatures into dedicated algorithms instead of relying on one multi-purpose algorithm like RSA.',
      'Traditional algorithms such as RSA handled both key establishment, which agrees on a shared secret key, and digital signatures, which prove identity on a network.',
      'NIST standardized ML-KEM in FIPS 203 for general encryption and key establishment, and lattice-based ML-DSA in FIPS 204 as the primary digital signature standard.',
      'NIST also standardized hash-based SLH-DSA in FIPS 205 as a backup signature standard built on different math in case ML-DSA proves vulnerable.',
    ],
  },
  {
    section: 'worldwide',
    id: 'germanys-bsi-frances-anssi-recommend-frodokem-classic',
    question:
      "Why do Germany's BSI and France's ANSSI recommend FrodoKEM or Classic McEliece when NIST did not standardize them?",
    answer: [
      "Germany's BSI and France's ANSSI favor FrodoKEM as a conservative choice because it uses unstructured lattices, avoiding extra algebraic structure that future attacks might exploit.",
      'BSI also historically recommended Classic McEliece for long-term confidentiality because its binary Goppa codes, an error-correcting code family, are as old as RSA and thoroughly analyzed.',
      'Following 2026 cryptanalysis advances, BSI now advises against using Classic McEliece in new developments or planned cryptographic applications.',
      'ANSSI expects ML-KEM to serve as the primary key exchange while encouraging FrodoKEM as a conservative option in high-security applications where its bandwidth cost is acceptable.',
    ],
  },
  {
    section: 'families',
    id: 'classic-mceliece-public-keys-hundreds-kilobytes-use',
    question:
      'Why are Classic McEliece public keys hundreds of kilobytes, and what use cases can tolerate them?',
    answer: [
      'Classic McEliece public keys are hundreds of kilobytes because each key stores a large binary parity-check matrix, a bit table defining an error-correcting Goppa code.',
      'NIST lists Classic McEliece public keys from 261,120 to 1,357,824 B across security levels, while its encrypted ciphertexts are only 96 to 208 B.',
      'NIST notes this profile fits applications sensitive to ciphertext size where a static public key is reused many times and rarely transmitted.',
    ],
  },
  {
    section: 'validation',
    id: 'nist-not-select-classic-mceliece-everyday-internet',
    question: 'Why did NIST not select Classic McEliece for everyday internet encryption?',
    answer: [
      'NIST did not select Classic McEliece for everyday internet encryption because its very large public keys and slow key generation make it undesirable in most common settings.',
      'In NIST benchmarks, Classic McEliece public keys reach 261,120 to 1,357,824 B, and its key generation is three orders of magnitude more costly than HQC.',
      'Because of those size and speed trade-offs, NIST remained skeptical that Classic McEliece would see widespread general use and did not find standardization compelling.',
    ],
  },
  {
    section: 'validation',
    id: 'hqc-have-non-zero-decryption-failure-rate',
    question:
      'Does HQC have a non-zero decryption failure rate or side-channel pitfalls compared with ML-KEM?',
    answer: [
      'Yes, HQC has both a tiny non-zero decryption failure rate and documented side-channel pitfalls, though ML-KEM also has a tiny non-zero failure rate.',
      'NIST reports that HQC bounds its decryption failure rate at 2^-λ for λ bits of security, while FIPS 203 lists ML-KEM failure rates from 2^-138.8 to 2^-174.8.',
      'For side-channel safety, where hardware leaks secrets through timing or power use, NIST notes HQC needed implementation changes to avoid timing attacks on its earlier code.',
      "A 2026 study further shows HQC's fixed-weight vector sampling remains highly susceptible to power analysis even when masked, requiring both masking and hiding countermeasures.",
    ],
  },
  {
    section: 'validation',
    id: 'was-kyberslash-timing-bug-ml-kem-ml',
    question:
      'What was the KyberSlash timing bug, and are ML-KEM and ML-DSA especially vulnerable to side-channel attacks?',
    answer: [
      'KyberSlash was a timing side-channel bug in Kyber software libraries, where execution time leaked secret data rather than a flaw in the math.',
      'The KyberSlash researchers report that affected libraries divided a secret numerator by a public denominator, causing CPU division timing to vary with secret inputs.',
      'NIST found that the difficulty of protecting post-quantum finalists against side-channel attacks differs little across schemes, and noted that Dilithium, now ML-DSA, avoids floating-point arithmetic.',
      'NIST FIPS 204 adds that fresh signing randomness helps mitigate side-channel attacks, while its deterministic variant makes them, particularly fault attacks, more difficult to mitigate.',
    ],
  },
  {
    section: 'validation',
    id: 'ml-dsas-hedged-deterministic-signing-modes-work',
    question:
      "How do ML-DSA's hedged and deterministic signing modes work, and when should randomness be turned off?",
    answer: [
      "By default, ML-DSA uses a hedged signing mode that mixes fresh randomness with a precomputed random value stored in the signer's private key.",
      'NIST FIPS 204 states that fresh randomness helps mitigate side-channel attacks, which leak secrets through physical clues, while precomputed randomness guards against flawed random number generators.',
      'The deterministic mode omits fresh randomness, and FIPS 204 permits it when a signer has no access to a fresh randomness source at signing time.',
      'Because removing randomness makes side-channel and fault attacks harder to mitigate, FIPS 204 states that deterministic mode should not be used where such attacks remain unmitigated.',
    ],
  },
  {
    section: 'validation',
    id: 'ml-kem-512-insecure-broken-just-below',
    question: 'Is ML-KEM-512 insecure or broken, or just below CNSA 2.0 requirements?',
    answer: [
      'ML-KEM-512 is not broken, and NIST approves all three ML-KEM parameter sets to protect sensitive, non-classified U.S. federal communication systems.',
      "FIPS 203 places ML-KEM-512 in security category 1, the level NIST ties to AES-128, and NIST's FAQ says it has not announced plans to deprecate AES-128.",
      'NSA chose the higher category 5 parameter set ML-KEM-1024 for CNSA 2.0 to protect national security information based on data value, retention, and advanced threat actors.',
    ],
  },
  {
    section: 'validation',
    id: 'nist-choose-hqc-over-bike-classic-mceliece',
    question: 'Why did NIST choose HQC over BIKE and Classic McEliece in Round 4?',
    answer: [
      'NIST chose HQC over BIKE because HQC has a more mature analysis of decryption failure rates, meaning rare decoding errors that affect strong chosen ciphertext security.',
      'NIST also noted that HQC is not believed to need extra modifications to achieve the desired security properties, unlike BIKE.',
      'NIST passed over Classic McEliece because its large public key sizes make it unattractive for most common applications, despite its small ciphertexts.',
      'NIST added that Classic McEliece saw limited interest and that standardizing it alongside an ongoing ISO effort risked creating incompatible standards.',
    ],
  },
  {
    section: 'validation',
    id: 'ml-dsa-slh-dsa-fn-dsa-compare',
    question:
      'How do ML-DSA, SLH-DSA, and FN-DSA compare on signature size, signing speed, and verification speed?',
    answer: [
      'ML-DSA offers medium signatures from 2,420 to 4,627 B with fast signing and verification, whereas FN-DSA has compact signatures and SLH-DSA has large ones.',
      'The Falcon team reports 666 or 1,280-byte signatures and verification five to ten times faster than signing, while NIST noted in 2022 its floating-point math complicates secure signing.',
      'In 2022 NIST found that Dilithium, now ML-DSA, signs slightly faster than Falcon on desktop processors and much faster on small chips without floating-point support.',
      'SLH-DSA has 7,856 to 49,856-byte signatures and 32 to 64-byte public keys, and signs orders of magnitude slower than ML-DSA but verifies much faster than it signs.',
    ],
  },
  {
    section: 'validation',
    id: 'twelve-slh-dsa-parameter-sets-compare-across',
    question:
      'How do the twelve SLH-DSA parameter sets compare across SHA2, SHAKE, small, and fast variants?',
    answer: [
      'FIPS 205 defines twelve SLH-DSA parameter sets across NIST security categories 1, 3, and 5, combining two hash families with small and fast size versus speed tradeoffs.',
      'Small variants, marked s, produce smaller signatures from 7,856 to 29,792 B and verify faster, while fast variants, marked f, sign faster with 17,088 to 49,856-byte signatures.',
      'Choosing SHA2 or SHAKE selects the internal hash function family without changing key or signature sizes, so platforms can pick whichever hash function they support or accelerate.',
    ],
  },
  {
    section: 'validation',
    id: 'changes-under-hood-slh-dsa-small-fast',
    question:
      'What changes under the hood between SLH-DSA small and fast variants and between SHA2 and SHAKE?',
    answer: [
      'The small and fast variants reshape the hypertree, a stacked tree of smaller hash trees, while SHA2 and SHAKE swap the internal hash functions used throughout SLH-DSA.',
      'The SPHINCS+ authors explain that adding more layers shrinks each subtree to speed up signing, but adds more one-time signatures to every output, making fast variants larger.',
      'In FIPS 205, small variants use 7 or 8 layers of taller subtrees, whereas fast variants use 17 or 22 layers of shorter subtrees.',
      'SHAKE variants use SHAKE256 for their internal hash functions, whereas SHA2 variants use the SHA-2 family with SHA-256 and SHA-512.',
    ],
  },
  {
    section: 'validation',
    id: 'slow-slh-dsa-signing-practice-used-jwts',
    question:
      'How slow is SLH-DSA signing in practice, and can it be used for JWTs, OCSP responses, or high-throughput APIs?',
    answer: [
      'SLH-DSA signing runs orders of magnitude slower than ML-DSA or elliptic curve signing, so an IETF draft calls it a poor match for high-rate or latency-constrained services.',
      'That IETF draft notes that even the smallest SLH-DSA JSON Web Token reaches 10,475 base64url characters, often exceeding default HTTP header and URI size limits.',
      'On constrained devices like microcontrollers and smart cards, one signature can take seconds to minutes, while RFC 9909 notes fast variants speed up signing with larger signatures.',
      'The IETF draft states SLH-DSA fits infrequent offline signing such as firmware updates, while ML-DSA is likely more appropriate for high-rate or latency-constrained services.',
    ],
  },
  {
    section: 'validation',
    id: 'slh-dsa-signatures-so-large-slow-generate',
    question:
      'Why are SLH-DSA signatures so large and slow to generate, and what hardware or bandwidth penalties do they create?',
    answer: [
      'SLH-DSA signatures are large and slow because each signature packs a randomization value, a message signature, and one-time signatures with tree paths up to the root.',
      'Generating one signature requires a very large number of hash function calls, producing outputs from 7,856 to 49,856 B across FIPS 205 parameter sets.',
      'Because even the smallest signature exceeds a typical Internet packet limit, it cannot fit in one packet and adds substantial time and energy cost on low-bandwidth networks.',
      'On constrained hardware such as microcontrollers and smart cards, heavy hashing can push signing to seconds or minutes, and on-demand signers face high CPU load from triggered requests.',
    ],
  },
]

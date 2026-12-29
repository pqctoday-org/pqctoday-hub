// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'constant-time-pqc',
    id: 'cross-vm-timing-attacks-practical-risk-post',
    question:
      'Are cross-VM timing attacks a practical risk for post-quantum TLS handshakes in a shared public cloud?',
    answer: [
      'Cross-virtual-machine timing attacks are harder against post-quantum Transport Layer Security handshakes that use fresh one-time keys, yet constant-time libraries still matter.',
      'RFC 8446 notes that fresh cryptographic material on each connection prevents timing attacks that require multiple trials against one key.',
      'However, the KyberSlash researchers warn that single-use keys do not guarantee safety because some side channels eventually allow single-trace attacks.',
      'In shared clouds, disabling simultaneous multithreading, which runs two threads on one core, or using Linux core scheduling reduces sibling-thread leakage.',
    ],
  },
  {
    section: 'constant-time-pqc',
    id: 'falcon-much-harder-implement-constant-time-ml',
    question: 'Why is Falcon much harder to implement in constant time than ML-DSA?',
    answer: [
      'Falcon is much harder to implement in constant time than ML-DSA because Falcon relies on floating-point math and discrete Gaussian sampling.',
      'NIST notes that unlike the other selected post-quantum algorithms, Falcon uses floating-point arithmetic, decimal-like approximations that can differ across processors.',
      "Falcon's designers also rely on a true Gaussian sampler, which draws random integers from a bell-curve distribution, during signature generation.",
      'By contrast, the Dilithium designers behind ML-DSA avoided Gaussian sampling because it is hard to implement securely and used only uniform integer sampling.',
    ],
  },
  {
    section: 'constant-time-pqc',
    id: 'kyberslash-attack-recover-secret-keys-from-division',
    question: 'How did the KyberSlash attack recover secret keys from a division instruction?',
    answer: [
      'KyberSlash recovered Kyber secret keys by timing decapsulation, the key-unwrapping step, when software divided a secret-dependent integer by the public modulus 3329.',
      'On processors like Arm Cortex-A7 and Cortex-M4, hardware division instructions or branching software division helpers take different cycle counts depending on the secret numerator.',
      'By sending attacker-chosen ciphertexts whose secret numerators ranged across different timing thresholds, researchers observed timing differences during decryption and re-encryption inside decapsulation.',
      'Those timing measurements reliably recovered full Kyber secret keys within minutes for KyberSlash2 and within a few hours for KyberSlash1.',
    ],
  },
  {
    section: 'constant-time-pqc',
    id: 'timing-attacks-break-post-quantum-software-before',
    question: 'Why can timing attacks break post-quantum software before quantum computers exist?',
    answer: [
      'Timing attacks exploit physical leaks in how software runs on ordinary computers, not flaws in the quantum-resistant math.',
      'A side-channel attack uses indirect clues like execution time, and KyberSlash showed that secret-dependent division timings leak keys from real Kyber libraries.',
      'Researchers recovered full Kyber secret keys within minutes to a few hours on Arm processors using only timing measurements.',
    ],
  },
  {
    section: 'fo-implicit-rejection',
    id: 'ephemeral-ml-kem-keypairs-per-tls-handshake',
    question:
      'Do ephemeral ML-KEM keypairs per TLS handshake eliminate decapsulation side-channel risks?',
    answer: [
      'No, using a fresh ephemeral keypair for every handshake blocks current multi-trace demos but does not guarantee safety against single-trace side channels.',
      'A single-trace attack extracts secrets from just one observation, and researchers demonstrated full key recovery from one trace of lattice decryption.',
      'For hybrid TLS 1.3 key exchange, the Internet Engineering Task Force encourages using implementations that resist side-channel attacks, especially remote ones.',
    ],
  },
  {
    section: 'fo-implicit-rejection',
    id: 'happens-attacker-faults-fujisaki-okamoto-re-encryption',
    question:
      'What happens if an attacker faults the Fujisaki-Okamoto re-encryption comparison in ML-KEM?',
    answer: [
      'Faulting the re-encryption comparison turns the Fujisaki-Okamoto transform into an oracle, a yes-or-no leak that lets attackers recover the private key.',
      'Normally, FIPS 203 forbids revealing the implicit-rejection flag and requires destroying that secret comparison result before decapsulation ends.',
      'Researchers showed that faulting inputs to ciphertext comparison or re-encryption steps produces linear inequalities that recover secret keys even on masked Kyber.',
    ],
  },
  {
    section: 'fo-implicit-rejection',
    id: 'x25519-protect-hybrid-x25519-plus-ml-kem',
    question:
      'Does X25519 protect a hybrid X25519 plus ML-KEM deployment if ML-KEM leaks via timing or faults?',
    answer: [
      'A well-built hybrid keeps security as long as X25519 remains secure, even if the ML-KEM component is compromised.',
      'However, NIST encourages using key combiners that preserve chosen-ciphertext security, protection against active tampering, whenever at least one component remains secure.',
      'NIST also cautions that composite schemes add implementation and protocol complexity, which can introduce new security vulnerabilities of their own.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'masking-ml-kem-require-switching-arithmetic-boolean',
    question: 'Why does masking ML-KEM require switching between arithmetic and Boolean shares?',
    answer: [
      'Masking splits secret data into random shares, and ML-KEM mixes linear modular polynomial math with non-linear bitwise operations.',
      'Linear steps like the Number-Theoretic Transform process arithmetic shares separately, whereas one-bit compression, ciphertext comparison, and Keccak hashing rely on bitwise Boolean masking.',
      'Because neither share format handles every step efficiently, masked lattice KEMs face costly conversions between arithmetic and Boolean masking.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'field-deployed-smartcards-iot-devices-more-exposed',
    question:
      'Why are field-deployed smartcards and IoT devices more exposed to power and EM attacks than cloud servers?',
    answer: [
      'Smartcards and Internet of Things devices face higher exposure because attackers can obtain direct physical access to measure power and electromagnetic signals.',
      'NIST notes that side-channel exposure varies sharply by application and that protective countermeasures are often costly.',
      'On constrained microcontrollers like the Cortex-M4F, adding first-order masking to Kyber decapsulation raises execution time by a factor of 3.5.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'deterministic-ml-dsa-signing-more-dangerous-under',
    question:
      'Why is deterministic ML-DSA signing more dangerous under fault attacks than hedged signing?',
    answer: [
      'Deterministic signing omits fresh per-signature randomness, so a single random fault during signing can cause nonce reuse and expose the secret key.',
      'In clock-glitching experiments on an ARM Cortex-M4, researchers found up to 65.2 percent of deterministic Dilithium signing time vulnerable to key recovery.',
      'FIPS 204 defaults to hedged signing, which mixes fresh randomness to hinder side-channel attacks, and advises against deterministic mode when faults remain unmitigated.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'masked-post-quantum-implementations-use-far-more',
    question:
      'Why do masked post-quantum implementations use far more RAM and randomness than masked AES?',
    answer: [
      'Masked lattice implementations consume far more RAM and randomness than masked AES because their working states are much larger and require complex masked hashing.',
      'AES transforms data in compact 128-bit blocks, whereas ML-KEM operates on polynomials of 256 coefficients modulo 3329 and repeatedly runs the 1,600-bit Keccak sponge.',
      'Masking splits secret data into multiple random shares, multiplying memory needs across large polynomial vectors and requiring fresh hardware randomness for masked Keccak and Arithmetic-to-Boolean conversions.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'plain-english-difference-masking-hiding-post-quantum',
    question:
      'What is the plain-English difference between masking and hiding for post-quantum chips?',
    answer: [
      'Masking splits secret data into multiple random shares so power measurements do not directly depend on the secret value.',
      'Hiding leaves the secret intact and instead equalizes power use or scrambles timing so the leaking signal is harder to separate from background noise.',
      'Common hiding methods include noise injection, dual-rail logic that balances bit-switching power, and shuffling the execution order of independent operations.',
      'BSI notes that reducing observable side-channel effects forces attackers to use costlier equipment and collect far more traces to separate signal from noise.',
    ],
  },
  {
    section: 'masking-and-faults',
    id: 'severe-single-fault-during-signing-expose-root',
    question:
      'How severe is a single fault during signing, and can it expose a root CA private key?',
    answer: [
      'Yes, a single fault during signing can allow secret-key recovery in ML-DSA or universal signature forgery in SLH-DSA, endangering a root certificate authority key.',
      'In deterministic Dilithium, standardized as ML-DSA, Bruinderink and Pessl show a single random fault can trigger nonce reuse, extract a secret key element, and sign any message.',
      'In SPHINCS+, standardized as SLH-DSA, Castelnovi and colleagues show a single faulted signature enables forging any message while passing normal verification.',
      'NIST FIPS 204 warns against deterministic signing where fault attacks remain unmitigated, and Genêt recommends redundancy checks for deployed SLH-DSA signers.',
    ],
  },
  {
    section: 'tvla-and-certification',
    id: 'fips-140-3-require-side-channel-fault',
    question:
      'Does FIPS 140-3 require side-channel or fault-injection testing for ML-KEM and ML-DSA software modules?',
    answer: [
      'No, FIPS 140-3 does not currently mandate side-channel or fault-injection testing for ML-KEM or ML-DSA software modules.',
      'The NIST FIPS 140-3 Management Manual states that physical security must be marked not applicable for software-only modules and non-invasive security is not applicable by default.',
      'NIST Special Publication 800-140F currently lists no additional approved non-invasive attack mitigation test metrics.',
      'Until SP 800-140F defines metrics, FIPS 140-3 Implementation Guidance places claimed invasive or non-invasive mitigations under Section 7.12, which testing labs verify only when documented.',
    ],
  },
  {
    section: 'tvla-and-certification',
    id: 'side-channel-fault-testing-evidence-rfp-require',
    question:
      'What side-channel and fault-testing evidence should an RFP require for a PQC-capable HSM or secure element?',
    answer: [
      "An RFP can require Common Criteria AVA_VAN vulnerability reports and FIPS 140-3 Section 7.12 documentation that explicitly cover the product's post-quantum algorithms.",
      'Under the Joint Interpretation Library smartcard methodology, fault-analysis testing evaluates non-invasive perturbations such as power glitching and semi-invasive methods such as laser fault injection.',
      'Common Criteria certification reports like BSI-DSZ-CC-1249-2024 verify both physical tampering and non-invasive attack resistance for a specific hardware and firmware version.',
      'Under FIPS 140-3 Implementation Guidance, testing laboratories verify invasive or non-invasive attack mitigations only when vendors explicitly document those claims under Section 7.12.',
    ],
  },
  {
    section: 'tvla-and-certification',
    id: 'difference-failing-tvla-t-test-key-recovery',
    question:
      'What is the difference between failing a TVLA t-test and a key-recovery attack using CPA or deep learning?',
    answer: [
      'Failing a Test Vector Leakage Assessment (TVLA) t-test detects data-dependent physical leakage, whereas Correlation Power Analysis (CPA) and deep learning actually recover secret keys.',
      "Standaert shows that TVLA is a qualitative detection tool whose Welch's t-test outcome can be totally disconnected from an implementation's real security level.",
      'In CPA, an attacker predicts power consumption for candidate key guesses and uses Pearson correlation against measured traces to identify the correct key.',
      'In deep-learning side-channel attacks, neural networks are trained during a profiling phase to classify raw measurements and map leakage directly to sensitive values.',
    ],
  },
]

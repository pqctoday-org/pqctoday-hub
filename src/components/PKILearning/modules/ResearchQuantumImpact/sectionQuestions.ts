// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'i-use-albrechts-lattice-estimator-sagemath-ring',
    question: "How do I use Albrecht's lattice-estimator in SageMath for Ring-LWE or Module-LWE?",
    answer: [
      "In SageMath, import Albrecht's lattice-estimator, place your Learning with Errors (LWE) parameters in an LWEParameters object, and call LWE.estimate to get bit-security estimates.",
      "Albrecht's lattice-estimator represents Ring-LWE and Module-LWE schemes as plain LWEParameters using total dimension n, modulus q, secret distribution Xs, and error distribution Xe.",
      'The lattice-estimator documentation states that LWE.estimate evaluates security against all supported attacks, including primal and dual methods, using default lattice reduction cost models.',
      "Albrecht's documentation also notes that LWE.estimate.rough is a faster check of only the usually most efficient attacks, using a cost model common in the literature for comparison.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'minrank-gr-bner-basis-attacks-break-multivariate',
    question: 'How do MinRank and Gröbner basis attacks break multivariate signature schemes?',
    answer: [
      'Multivariate signature schemes like Rainbow and Unbalanced Oil and Vinegar (UOV) hide a secret shortcut, or trapdoor, inside a system of quadratic, meaning degree-two, polynomial equations.',
      'MinRank attacks recover this hidden structure by finding a low-rank linear combination of matrices built from the public key, which dropped Rainbow below NIST security targets.',
      'Algebraic attacks instead solve the polynomial equations directly, using Gröbner basis algorithms such as F4 and F5 or linearization algorithms such as XL.',
      "Because the trapdoor makes these equations structured rather than random, Rainbow Band Separation exploits that structure, while the wedge attack uses exterior products to expose UOV's secret subspace.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'researchers-still-seeking-new-post-quantum-signature',
    question:
      'Why are researchers still seeking new post-quantum signature schemes beyond ML-DSA and SLH-DSA?',
    answer: [
      'NIST and researchers are seeking new post-quantum signatures to diversify away from structured lattices, which are geometric grid problems used by both ML-DSA and FN-DSA.',
      'Building standards on different mathematical hardness assumptions reduces the risk that a single cryptanalytic breakthrough could undermine all practical signature options.',
      'NIST also sought non-lattice general-purpose schemes and algorithms with short signatures and fast verification, since hash-based SLH-DSA produces very large signatures.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-pqc-forum-researchers-debate-flaws-there',
    question:
      'What is the NIST PQC forum, and do researchers debate flaws there before standardization?',
    answer: [
      'Yes, the NIST PQC forum is a public email mailing list where researchers, implementers, and NIST debate attacks, errors, and specifications before standards are finalized.',
      'NIST states that the pqc-forum mailing list is used to discuss the standardization and adoption of secure, interoperable, and efficient post-quantum algorithms.',
      'During earlier rounds, researchers publicly reported parameter errors in Saber and SHA-256 attacks on SPHINCS+ on pqc-forum, leading submitters to update estimates and propose patches.',
      'NIST also forwards official comments from pqc-forum subscribers to the list and posts updates there while the community evaluates Round 3 signature candidates.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'branch-free-memory-safe-c-code-enough',
    question:
      'Is branch-free and memory-safe C code enough to protect ML-KEM from side-channel attacks?',
    answer: [
      'No, avoiding secret-dependent branches and memory accesses in C code does not automatically protect an ML-KEM implementation from side-channel attacks.',
      'Compilers can still emit variable-time machine instructions or secret-dependent helper functions, as seen in KyberSlash, where integer division leaked ML-KEM secret keys through execution timing.',
      'Even constant-time software remains exposed to physical side-channel attacks, such as Simple Power Analysis and Differential Power Analysis, which measure power use to recover Kyber secrets.',
      'NIST SP 800-227 adds that key-encapsulation implementations should also guard against memory leakage and physical device exposure, which vary by deployment environment.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'post-quantum-cryptanalysis-use-normal-computers-quantum',
    question: 'Does post-quantum cryptanalysis use normal computers or quantum ones?',
    answer: [
      'Post-quantum cryptanalysis, the study of breaking encryption math, uses both normal classical computers and theoretical quantum algorithms to test security margins.',
      'NIST explains that classical attacks remain central because they deepen understanding of underlying math structures and may stay the most practical attacks.',
      'On the quantum side, researchers measure generic speedups such as Grover search, quantum walks, and amplitude amplification applied to classical attacks.',
      "For lattice schemes, cryptanalysts make precise estimates of the quantum resources needed by sieving algorithms that use Grover's search to solve the shortest vector problem.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-post-quantum-algorithms-mathematically-proven-unbreakab',
    question:
      'Are NIST post-quantum algorithms mathematically proven unbreakable by future quantum computers?',
    answer: [
      'No, NIST post-quantum standards are not mathematically proven unbreakable, and a future attack or quantum algorithm could still defeat them.',
      'Instead, they rely on math problems like Module Learning with Errors, the lattice puzzle behind ML-KEM, believed hard for both classical and quantum computers.',
      'Because future weaknesses remain possible, NIST also standardized hash-based SLH-DSA and selected code-based HQC as backups built on different mathematical foundations.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'number-theoretic-transforms-rejection-sampling-masked-agains',
    question:
      'How are Number Theoretic Transforms and rejection sampling masked against power leaks?',
    answer: [
      'Because the Number Theoretic Transform (NTT), a fast polynomial multiplication step, is linear, engineers mask it by running arithmetic shares separately without fresh randomness.',
      "In contrast, non-linear steps like rejection sampling, which checks a candidate vector's size bound, combine arithmetic shares with Boolean bit masking.",
      'Implementers therefore convert between Boolean and arithmetic shares using secure conversion gadgets and dedicated masked rejection sampling gadgets so power traces do not leak secrets.',
      'Newer ML-DSA countermeasures such as SUCRE avoid complex mask conversions by randomly permuting vector coefficients while unmasking, preserving the norm check securely.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'researchers-formally-prove-security-quantum-random-oracle',
    question: 'How do researchers formally prove security in the Quantum Random Oracle Model?',
    answer: [
      'Researchers formally prove security in the Quantum Random Oracle Model using specialized quantum proof methods built for attackers who query hash functions in quantum superposition.',
      'Zhandry’s compressed oracle method overcomes the quantum recording barrier by viewing queries in the Fourier domain so a proof can record query information.',
      'For proofs that reprogram the oracle, researchers use the one-way to hiding theorem, which bounds an attacker’s advantage using semi-classical oracles that partially measure queries.',
      'Key encapsulation mechanisms, which securely establish shared keys, apply these quantum tools to the Fujisaki-Okamoto transform to upgrade weak encryption into strong chosen-ciphertext security.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'quantum-random-oracle-model-classical-proofs-fail',
    question: 'What is the Quantum Random Oracle Model, and why do classical proofs fail?',
    answer: [
      'In the Quantum Random Oracle Model, a hash function acts as an ideal random function that a quantum attacker can query on quantum states in superposition.',
      'Classical random oracle proofs cannot simply be reused because researchers proved that schemes secure against classical oracle queries can still be broken by quantum queries.',
      'Many classical proofs rely on recording an attacker’s queries during a security proof, which fails because standard quantum proof techniques hit a recording barrier.',
      'Proving post-quantum security therefore requires dedicated quantum proof methods designed for superposition queries rather than classical random oracle arguments.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'could-better-quantum-algorithm-grover-s-break',
    question: 'Could a better quantum algorithm than Grover’s break lattice cryptography?',
    answer: [
      'Yes, a future quantum algorithm better than Grover’s search could threaten lattice cryptography, because its security relies on problems currently believed to be hard.',
      'So far, known quantum speedups for lattice problems like the shortest vector problem, finding the shortest nonzero grid vector, rely on Grover’s search.',
      'Resource estimates for quantum lattice sieving find little to no practical quantum speedup at cryptographic sizes without major theoretical and hardware breakthroughs.',
      'Because future cryptanalysis could still uncover new attacks, NIST selected the HQC algorithm as a backup defense in case ML-KEM proves vulnerable.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nists-timeline-additional-digital-signatures-round-2',
    question: "What is NIST's timeline for the Additional Digital Signatures Round 2 candidates?",
    answer: [
      'NIST ran Round 2 from October 24, 2024 to May 14, 2026, narrowing fourteen candidates to nine Round 3 schemes including MAYO, SQIsign, UOV, and FAEST.',
      'NIST eliminated CROSS at the end of the second round, so it is no longer under consideration for standardization.',
      'Third-round submitters faced an August 14, 2026 deadline for updated packages, and NIST plans another standardization conference in the first half of 2027.',
      'For multivariate schemes like MAYO and UOV, which rely on systems of quadratic equations, NIST expects a longer timeline and likely another evaluation round before standardization.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-round-2-signature-families-trade-off',
    question:
      'How do NIST Round 2 signature families trade off key size, signature size, and speed?',
    answer: [
      'Isogeny-based SQIsign, using elliptic curve maps, achieves the smallest combined key and signature sizes for constrained networks, though signing is slower than verification.',
      'Multivariate schemes using quadratic equations, like UOV and MAYO, deliver very short signatures and fast verification, while UOV requires expanded public keys over 200 kilobytes.',
      'Code-based schemes split the trade-off: CROSS pairs small public keys with very large signatures, while LESS has small signatures, very large public keys, and slower operations.',
      'Lattice-based HAWK offers 555-byte signatures using integer math, while Multi-Party Computation in the Head schemes like MQOM gained major performance improvements and competitive signing speeds.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'researchers-test-post-quantum-implementations-power-timing',
    question: 'How do researchers test post-quantum implementations for power and timing leaks?',
    answer: [
      'Researchers test post-quantum code for timing leaks using statistical tools like dudect, which checks whether execution time stays constant across inputs on the target platform.',
      'To catch secret-dependent branches, memory accesses, or variable-latency instructions, automated pipelines combine Valgrind dynamic checks, assembly scans, and tests across compiler optimization levels.',
      'For physical leaks, labs measure power consumption and electromagnetic emissions on target hardware using Test Vector Leakage Assessment (TVLA), a statistical test adopted in ISO 17825.',
      'Evaluators also test whether secret keys can be recovered through Differential Power Analysis (DPA) and Correlation Power Analysis (CPA), which correlate power traces with secret data.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'was-kyberslash-mathematical-security-proofs-miss',
    question: 'What was KyberSlash, and why did mathematical security proofs miss it?',
    answer: [
      'KyberSlash was a timing side-channel in Kyber (ML-KEM) libraries where dividing a secret value by a public number took variable processor cycles depending on input.',
      'Researchers showed that exploiting these secret-dependent division timings reliably recovered Kyber secret keys within minutes to a few hours on common Arm processors.',
      'Standard mathematical security proofs missed KyberSlash because they evaluate algorithms in an abstract black-box model without physical leakage, rather than checking compiled code for timing leaks.',
      'Whether a source-code division becomes a variable-time instruction or a branching helper function depends on the processor, compiler, and optimization flags rather than the abstract math.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'laser-glitching-rowhammer-extract-keys-from-lattice',
    question: 'Can laser glitching or Rowhammer extract keys from lattice implementations?',
    answer: [
      'Yes, physical fault-injection attacks can extract secret keys from unprotected lattice implementations such as ML-KEM (Kyber) and ML-DSA (Dilithium).',
      'Using laser fault injection on a microcontroller to corrupt a random seed pointer during polynomial sampling, researchers achieved full ML-KEM key recovery and ML-DSA signature forgery.',
      'Both clock glitches that skip instructions and Rowhammer, a memory attack that flips bits in nearby rows, have recovered full secret keys during signing or key generation.',
      'Defenders mitigate these attacks with masking, custom fault countermeasures, and error-detecting checks on the Number Theoretic Transform (NTT), the core algorithm used for fast polynomial multiplication.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'side-channel-masking-double-ml-kem-ml',
    question:
      'Does side-channel masking double ML-KEM or ML-DSA runtime, and what overhead should buyers plan for?',
    answer: [
      'Adding side-channel masking, which splits secrets into random shares to resist physical leakage attacks, often more than doubles runtime and adds large hardware or memory costs.',
      'For Kyber, the scheme standardized as ML-KEM, first-order masked decapsulation took 3.5 times longer than unprotected code on an ARM Cortex-M4F microcontroller.',
      'For ML-DSA, masking overhead varies widely by design, from about 6 times the chip area in Caliptra hardware to 378 times slower execution in one FPGA design.',
      'Buyers budgeting for masked devices also face latency stalls when secret shares spill into external memory, while randomized Dilithium signing masks far more efficiently than deterministic signing.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'castryck-decru-attack-break-sike-regular-computer',
    question:
      'How did the Castryck-Decru attack break SIKE on a regular computer, and does it affect SQIsign or CSIDH?',
    answer: [
      'Cryptanalysts broke SIKE classically in minutes on a single computer core without any quantum computer, and the attack does not apply to SQIsign or CSIDH.',
      "Wouter Castryck and Thomas Decru used Kani's reducibility criterion on products of elliptic curves to exploit extra curve points, called torsion-point images, shared during the SIDH protocol.",
      'Their Magma software broke SIKEp434, the NIST security level 1 parameter set, in about ten minutes on a single processor core.',
      'Follow-up research confirmed that this attack family targets schemes publishing point images under a secret isogeny, a map between elliptic curves, leaving CSIDH and SQIsign unaffected.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'sqisign-signing-so-slow-much-faster-have',
    question:
      'Why is SQIsign signing so slow, and how much faster have recent isogeny improvements made it?',
    answer: [
      'SQIsign signing is orders of magnitude slower than competing post-quantum schemes mainly because it translates algebraic objects called quaternion ideals into elliptic-curve maps called isogenies.',
      'In the original 2020 paper, a C implementation on a modern workstation took 2.5 seconds to create a NIST level 1 signature and 50 milliseconds to verify it.',
      'Recent two-dimensional isogeny designs such as SQIsign2D-West cut NIST level 1 signing to 80 milliseconds and verification to 4.5 milliseconds on an Intel Ice Lake processor.',
      'A separate two-dimensional ideal-to-isogeny algorithm also doubled SQIsign key generation and signing speed at NIST level 1, with larger gains at higher security levels.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'have-researchers-found-real-weaknesses-module-lwe',
    question:
      'Have researchers found real weaknesses in Module-LWE compared to plain unstructured LWE?',
    answer: [
      'Researchers have found a concrete security gap from algebraic ring structure in some settings, though the loss for standardized ML-KEM parameters is only around one bit.',
      'Module-LWE and Ring-LWE add polynomial ring structure to the Learning With Errors lattice problem to shrink key sizes and improve speed compared with unstructured LWE.',
      'In a 2026 study, researchers exploited ring symmetries to build hybrid attacks that reduced the concrete hardness of standardized Kyber and ML-KEM parameters by around one bit.',
      'For sparse-secret Ring-LWE used in homomorphic encryption, these attacks gave gaps up to 14.2 bits; a separate 2026 attack pushed 12 of 16 parameter sets below 128-bit security.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'structured-lattices-like-module-lwe-differ-from',
    question:
      'How do structured lattices like Module-LWE differ from unstructured LWE in algebraic risk?',
    answer: [
      'Unstructured Learning With Errors (LWE) uses generic mathematical grids, whereas structured variants like Ring-LWE and Module-LWE add polynomial ring structure to shrink keys and improve efficiency.',
      'That algebraic structure introduces potential risk because security proofs for Ring-LWE only cover special ideal lattices rather than general worst-case lattices.',
      'Module-LWE acts as a middle ground bridging unstructured LWE and Ring-LWE, basing its security on module lattices that generalize both arbitrary and ideal lattices.',
      'Researchers actively test these algebraic surfaces, and a 2026 paper showed that ring structure can accelerate hybrid decoding attacks against Module-LWE and Ring-LWE.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-threshold-signatures-zero-knowledge-proofs',
    question:
      'Why are post-quantum threshold signatures and zero-knowledge proofs slower than classical ones, and is research closing the gap?',
    answer: [
      'Post-quantum threshold signatures split a signing key across multiple parties, but lattice schemes face high communication rounds and heavy traffic because rejection sampling checks thousands of secret coefficients.',
      'Classical folding zero-knowledge proofs rely on discrete-logarithm commitments, whereas post-quantum hash and lattice proofs historically produced larger proofs and need extra techniques to keep secret witnesses small.',
      "LatticeFold's authors report that their lattice folding scheme matches classical Hypernova performance, while LaBRADOR's authors report proofs an order of magnitude smaller than prior quantum-safe proofs.",
      "Waltz's authors report cutting two-party ML-DSA online traffic by 25 to 29 times in three rounds, while Triptych's authors report scaling threshold ML-DSA to 64 parties.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nist-standardization-mean-post-quantum-cryptography-research',
    question:
      'Does NIST standardization mean post-quantum cryptography research is solved for new students?',
    answer: [
      "No, NIST's first three standards released in 2024 do not mean the field is solved, because NIST continues developing backup standards and conducting foundational cryptographic research.",
      'NIST selected the backup encryption algorithm HQC with a finalized standard expected in 2027 and advanced nine additional digital signature candidates to Round 3 in May 2026.',
      'NIST is also running a Multi-Party Threshold Cryptography call with package submissions due in March 2027 covering threshold signatures, fully homomorphic encryption, and zero-knowledge proofs.',
      'Active research also continues on physical implementation security and cryptanalysis, such as side-channel leakage attacks that can recover secret keys from standardized schemes like ML-DSA.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'counts-as-open-problem-post-quantum-cryptography',
    question:
      "What counts as an open problem in post-quantum cryptography after NIST's first standards?",
    answer: [
      "Open problems after NIST's first standards include non-lattice diversity, concrete cryptanalysis, advanced cryptographic protocols, quantum security proofs, and physical implementation hardening.",
      'To diversify beyond structured lattices, NIST is standardizing the backup algorithm HQC (using different math than ML-KEM) and evaluating nine Round 3 additional signature candidates.',
      "Researchers also study concrete cryptanalysis of algebraic lattice structures and design advanced post-quantum protocols under NIST's Multi-Party Threshold Cryptography call covering threshold signatures, homomorphic encryption, and zero-knowledge proofs.",
      'Foundational and hardware challenges remain open, including quantum random oracle proofs (where attackers query hashes in superposition) and defending standardized schemes like ML-DSA against side-channel leakage.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'side-channel-fault-injection-attacks-bigger-immediate',
    question:
      'Why are side-channel and fault-injection attacks a bigger immediate threat to post-quantum cryptography than quantum computers?',
    answer: [
      'Side-channel and fault-injection attacks threaten deployed post-quantum software and hardware today, whereas a quantum computer capable of breaking cryptography does not exist yet.',
      'NIST notes that cryptographically relevant quantum computers do not exist yet, and the UK National Cyber Security Centre says current quantum devices are small and error-prone.',
      'By contrast, timing side-channel attacks, which measure how long operations take, already leak secrets from real Kyber software libraries through variable CPU division times.',
      'Fault-injection attacks, which disrupt running chips to trigger errors, can already recover ML-KEM secret keys on microcontrollers using clock-glitching hardware like ChipWhisperer-Lite.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'breakthrough-solving-shortest-vector-problem-matter-outside',
    question:
      'Why does a breakthrough in solving the Shortest Vector Problem matter outside academia?',
    answer: [
      "A breakthrough in the Shortest Vector Problem matters outside academia because NIST's main post-quantum standards rely on closely related lattice problems to protect real systems.",
      "NIST's ML-KEM encryption standard and ML-DSA signature standard both depend on the Module Learning with Errors problem over structured mathematical grids called lattices.",
      'NIST reports that most known attacks on lattice-based cryptography depend on the cost of finding short vectors, known as the Shortest Vector Problem.',
      'Faster lattice attacks lower estimated security margins and can push organizations toward larger parameter sets or non-lattice backups like HQC to keep deployed systems safe.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'post-quantum-threshold-signatures-blind-signatures-zero',
    question:
      'Why are post-quantum threshold signatures, blind signatures, and zero-knowledge proofs still so hard to build compared to basic KEMs?',
    answer: [
      'Although basic lattice encryption and signatures are already standardized, advanced privacy and multi-party protocols remain harder because lattice constructions carry inherent correctness errors and secret-leaking outputs.',
      "The Threshold Raccoon authors note that NIST's Dilithium signature cannot easily become a threshold scheme because partial signatures risk leaking shares of the secret signing key.",
      'For lattice blind signatures, researchers found subtle proof flaws and attacks caused by the inherent correctness error and aborting techniques required in lattice schemes.',
      'Lattice zero-knowledge proofs also historically faced megabyte-scale proof sizes and complex, instance-dependent internal parameters, though newer designs have brought typical proofs under 50 kilobytes.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'some-researchers-still-prefer-conservative-hash-based',
    question:
      'Why do some researchers still prefer conservative hash-based signatures like SPHINCS+ over faster lattice or isogeny schemes like SQIsign?',
    answer: [
      'Researchers value stateless hash-based signatures like SPHINCS+ because their security rests on hash functions rather than structured math problems like lattices or elliptic curve isogenies.',
      'NIST standardized SPHINCS+ as SLH-DSA specifically as a backup in case lattice schemes like ML-DSA prove vulnerable, even though its signatures are larger and slower.',
      'By contrast, the isogeny-based scheme SQIsign produces much smaller keys and signatures, but uses a complex signing procedure and relies on a new computational assumption.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-standardize-code-based-kems-like-hqc',
    question:
      'Why does NIST standardize code-based KEMs like HQC and non-lattice signatures alongside ML-KEM and ML-DSA?',
    answer: [
      'NIST standardizes code-based key encapsulation mechanisms, which establish shared secret keys, and non-lattice signatures so security does not rely entirely on structured lattice math.',
      'NIST states that HQC, a scheme built on error-correcting codes, will serve as a backup for ML-KEM if a weakness is ever discovered in ML-KEM.',
      'For digital signatures, NIST standardized hash-based SPHINCS+, now SLH-DSA, as a fallback so a single cryptanalytic breakthrough will not leave NIST without a viable signature.',
      'NIST also called for additional non-lattice signature proposals to diversify its portfolio and add schemes offering short signatures and fast verification.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'bkz-lattice-reduction-work-core-svp-cost',
    question:
      'How does BKZ lattice reduction work, and why is its core-SVP cost model controversial?',
    answer: [
      'The Block Korkine-Zolotarev, or BKZ, algorithm reduces a large lattice basis by repeatedly calling a shortest vector oracle on smaller sublattices of block size beta.',
      'Each round gradually improves the basis by finding vectors that are shorter and more nearly orthogonal to one another.',
      'NIST notes that the core-SVP model simplifies BKZ to a single shortest vector call in dimension beta, which necessarily underestimates the full cost of running BKZ.',
      'Researchers debate this model because BKZ relies on heuristic parameters, skips polynomial call counts, and leaves open how to price massive memory access costs.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'much-compute-memory-state-art-darmstadt-svp',
    question:
      'How much compute and memory do state-of-the-art Darmstadt SVP Challenge lattice sieving records take?',
    answer: [
      'Published Darmstadt Shortest Vector Problem challenge records near dimension 180 require weeks of server compute and roughly one terabyte of memory.',
      'Ducas, Stevens, and van Woerden solved dimension 180 in 51.6 days on a server with four NVIDIA Turing graphics processors and 1.5 terabytes of RAM.',
      'Zhao, Ding, and Yang later solved dimension 183 in 30 days on a 112-core server using 0.87 terabytes of RAM.',
      'The Darmstadt Hall of Fame now lists sieving records up to dimensions 200 and 210, though exponential memory growth remains a major scaling challenge.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'bkz-lattice-reduction-paired-sieving-find-short',
    question:
      'How does BKZ lattice reduction paired with sieving find short vectors, and where do memory bottlenecks appear?',
    answer: [
      'The Block Korkine-Zolotarev, or BKZ, algorithm repeatedly calls a shortest vector subroutine on smaller sublattices of block size beta to shorten the full lattice basis.',
      'Lattice sieving runs that subroutine by storing an exponentially large database of lattice vectors and combining vector pairs into shorter sums and differences.',
      'Basic pairwise sieving needs a stored database of roughly 2 to the power of 0.2075 times the sieving dimension in vectors to keep finding reductions.',
      'Severe memory bottlenecks kick in at cryptographic dimensions because random memory accesses across huge storage arrays add heavy time and energy costs.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'open-cryptanalysis-problems-code-based-schemes-like',
    question:
      'How do the open cryptanalysis problems in code-based schemes like Classic McEliece and HQC compare with lattice schemes?',
    answer: [
      'Code-based cryptanalysis centers on information set decoding, which recovers low-weight errors without using code structure, whereas lattice cryptanalysis centers on Block Korkine-Zolotarev reduction and sieving.',
      'NIST reports that improvements to information set decoding since 1962 have been modest, while lattice sieving algorithms have improved actively even as hash-based speedups hit limits.',
      'Within code-based schemes, HQC relies on compact quasi-cyclic codes, whereas Classic McEliece uses binary Goppa codes studied for distinguishers from random linear codes.',
      'NIST reported in 2022 that BKZ ignores algebraic structure and that no evidence showed better practical algorithms for structured lattices, though researchers study quantum algorithms on ideal lattices.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'information-set-decoding-work-against-classic-mceliece',
    question: 'How does Information Set Decoding work against Classic McEliece and HQC?',
    answer: [
      'Information Set Decoding attacks code-based schemes like Classic McEliece and HQC by guessing error-free ciphertext positions and solving linear equations to recover the error vector.',
      "In Prange's baseline method, an attacker picks an information set, meaning positions whose submatrix is invertible, checks whether the result matches the expected error weight, and repeats.",
      'Later variants such as Stern and Becker-Joux-May-Meurer speed up attacks with meet-in-the-middle searches and subset-sum representation techniques for finding error positions.',
      'NIST reports that Information Set Decoding is the most effective known attack setting Classic McEliece parameters and is similar to the best-known attacks against HQC.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'cryptographers-still-rely-concrete-cryptanalysis-despite-wor',
    question:
      'Why do cryptographers still rely on concrete cryptanalysis despite worst-case to average-case reductions?',
    answer: [
      'Cryptographers still rely on concrete cryptanalysis because worst-case to average-case reductions only prove asymptotic hardness, meaning security as problem sizes grow without bound.',
      'Micciancio and Regev explain that using those reductions to pick concrete parameters gives overly conservative estimates, so designers instead set parameters from the best known attacks.',
      'NIST adds that practical lattice schemes fall outside the regime proven NP-hard and that those NP-hardness results are not known to apply to structured lattices.',
      'NIST therefore states that choosing secure concrete parameters requires understanding and estimating the cost of the best-known attacks.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'researchers-debate-ram-model-versus-memory-access',
    question: 'Why do researchers debate RAM-model versus memory-access costs for lattice attacks?',
    answer: [
      'Researchers debate these cost models because the Random Access Machine (RAM) model assumes constant memory-access cost regardless of memory size, which underestimates large-memory lattice attacks.',
      'NIST notes that estimating the concrete hardness of lattice sieving algorithms, which find short lattice vectors, requires accounting for the large amount of memory they need.',
      'Because randomly accessing larger physical memories increases latency and energy costs, some researchers argue more aggressive parameters can still meet their targeted security levels.',
      'However, NIST cautions that limited cryptanalysis under realistic memory models leaves open whether attacks are fully optimized, and the Kyber team notes physical constants lack consensus.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'core-svp-methodology-relate-ml-kem-ml',
    question:
      'What is the core-SVP methodology, and how does it relate to ML-KEM and ML-DSA bit security?',
    answer: [
      'The core-SVP methodology estimates lattice attack cost by counting one call to a Shortest Vector Problem (SVP) solver inside the BKZ lattice-reduction algorithm at block size beta.',
      'NIST explains that real BKZ attacks require a polynomial number of solver calls, so core-SVP necessarily underestimates full attack cost while remaining useful for comparing schemes.',
      'The Kyber and Dilithium teams, whose designs became ML-KEM and ML-DSA, used core-SVP hardness to derive NIST security levels for their parameter sets.',
      'However, the Kyber team states that core-SVP is too coarse for accurate security estimates, so both teams also provide refined gate-count analyses beyond core-SVP.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'decryption-failure-attacks-failure-boosting-work-against',
    question:
      'How do decryption failure attacks and failure boosting work against lattice and code-based KEMs like HQC or BIKE?',
    answer: [
      'Decryption failure attacks exploit rare errors where valid ciphertexts decrypt incorrectly, leaking secret-key information in lattice and code-based key encapsulation mechanisms (KEMs), which wrap shared keys.',
      'In code-based schemes using iterative decoding, such as QC-MDPC designs like BIKE, decoding failures depend on the secret key and allow attackers to recover it.',
      'Failure boosting raises the chance of triggering failures, and directional failure boosting uses previously found failing ciphertexts to speed up finding new ones.',
      'NIST notes that early HQC parameter sets and BIKE weak keys with high failure rates enabled attacks, forcing tighter failure limits.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'decryption-failures-lattice-code-based-kems-create',
    question:
      'Why do decryption failures in lattice and code-based KEMs create a security hazard, and how do researchers bound that failure probability?',
    answer: [
      'Decryption failures create a security hazard because incorrectly decrypted valid ciphertexts leak secret-key information and enable key-recovery attacks when a static key pair is reused.',
      'Because finding one failing ciphertext accelerates finding more, researchers design schemes so obtaining even a single decryption failure is hard.',
      "To bound the decryption failure rate, researchers model the probability that total noise exceeds the decoder's error-correction limit using closed-form probability analysis.",
      'NIST lists ML-KEM decapsulation failure rates from 2^-138.8 to 2^-174.8, and notes that HQC targets failure rates below 2^-λ for λ bits of security.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'fujisaki-okamoto-transform-turn-ind-cpa-lattice',
    question:
      'How does the Fujisaki-Okamoto transform turn an IND-CPA lattice scheme into an IND-CCA2 KEM without leaking decryption failures?',
    answer: [
      'The Fujisaki-Okamoto transform converts a basic public-key encryption scheme secure against passive eavesdropping (IND-CPA) into a key encapsulation mechanism secure against active ciphertext tampering (IND-CCA2).',
      'During encapsulation, it hashes the random message and encapsulation key to derive both the shared secret key and the encryption randomness.',
      'During decapsulation, the receiver decrypts the ciphertext, hashes the plaintext to re-derive the randomness, and re-encrypts it to check whether the ciphertexts match.',
      'If they do not match, implicit rejection outputs a hash of the ciphertext and a stored secret random value, never returning an error flag.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'fn-dsa-fips-206-based-falcon-taking',
    question:
      'Why is FN-DSA (FIPS 206, based on Falcon) taking longer to finalize than ML-KEM and ML-DSA?',
    answer: [
      'FN-DSA (FIPS 206, based on Falcon) is taking longer because NIST prioritized the simpler ML-DSA design first and needed extra work to specify Falcon safely.',
      "NIST notes that Falcon's trapdoor sampling over NTRU lattices is complex and uses the Falcon tree data structure alongside floating-point arithmetic, meaning decimal-like approximations.",
      'In September 2025, NIST reported working with the Falcon team for years because floating-point operations in key generation and signing complicate validation and side-channel protection.',
      "NIST's provisional FIPS 206 design therefore fixes floating-point operation order without fused multiply-add and restricts signing to randomized mode to prevent key leakage.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'falcon-fn-dsa-hard-implement-without-floating',
    question:
      'Why is Falcon (FN-DSA) hard to implement without floating-point precision bugs or Gaussian sampling side channels?',
    answer: [
      'Falcon is hard to implement safely because signing relies on 53-bit floating-point Fast Fourier Transform (FFT) math and discrete Gaussian sampling, which draws random bell-curve integers.',
      'The Falcon specification notes that C compilers and processors vary in IEEE 754 floating-point support, and chips without a floating-point unit require integer emulation.',
      "Researchers showed that Falcon's Gaussian sampler is sensitive to small floating-point errors, which can yield two different lattice points on one input and expose the secret key.",
      'Electromagnetic and power side-channel attacks, which measure physical chip emissions, have also extracted Falcon secret keys from FFT floating-point multiplications and the base Gaussian sampler.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'hybrid-classical-plus-pqc-design-security-hedge',
    question: 'Is a hybrid classical-plus-PQC design a security hedge or just compliance?',
    answer: [
      'A hybrid design combining a traditional algorithm with a post-quantum algorithm serves primarily as a security hedge rather than just a compliance checkbox.',
      'NIST explains that a well-designed multi-algorithm scheme stays secure if at least one component remains secure, helping protect against vulnerabilities discovered after deployment.',
      'IETF RFC 9794 notes that if the post-quantum component breaks, the hybrid still protects against classical computers, though not against a large quantum computer.',
      'Hybrid modes also ease transitional compliance because NIST accommodates them in FIPS 140 validation when suitably combined with a NIST-approved scheme.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'caused-kyberslash-constant-time-reviews-miss',
    question: 'What caused KyberSlash and why did constant-time reviews miss it?',
    answer: [
      'KyberSlash occurred because Kyber software divided a secret integer by the public modulus 3329, and many processors execute division instructions in variable time depending on the inputs.',
      'These timing leaks appeared during decryption and re-encryption steps inside decapsulation, letting attackers recover secret keys from timing measurements on platforms like Arm microprocessors.',
      'The bug slipped past constant-time reviews because the source code avoided secret-dependent branches and memory accesses, and programmers assumed compilers would replace constant divisions with multiplications.',
      'In practice, common compiler settings such as optimizing for code size with gcc -Os disable that optimization and emit variable-time division instructions or branching software division calls.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'happened-2024-quantum-algorithm-paper-claimed-break',
    question:
      'What happened to the 2024 quantum algorithm paper that claimed to break lattice cryptography?',
    answer: [
      'Yilei Chen withdrew the main claim of his April 2024 preprint after researchers found an unfixable bug in the algorithm, leaving lattice cryptography unbroken.',
      'The paper claimed a fast quantum algorithm for Learning with Errors, a core lattice math problem, using a windowed quantum Fourier transform, a quantum frequency tool.',
      'On April 18, 2024, Hongxun Wu and Thomas Vidick independently found a bug in Step 9 that Chen stated he did not know how to fix.',
      'Chen updated the Cryptology ePrint Archive notice to state that the claim of solving Learning with Errors in polynomial quantum time no longer holds.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'difference-concrete-security-estimates-asymptotic-proofs-lat',
    question:
      'What is the difference between concrete security estimates and asymptotic proofs for lattice schemes?',
    answer: [
      'Asymptotic proofs show theoretical hardness as problem sizes grow arbitrarily large, whereas concrete security estimates count the actual resources needed to break specific finite parameter sets.',
      'In lattice cryptography, asymptotic proofs link average problem difficulty to worst case lattice hardness through mathematical reductions, without fixing exact key sizes.',
      'Concrete security estimates instead model known lattice reduction attacks and estimate the expected operations, gates, and memory required for real parameter choices.',
      'NIST notes that practical lattice schemes use problem instances outside the regime known to be NP-hard, so designers rely on concrete estimates to compare security.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nists-maxdepth-limits-categories-1-3-5',
    question:
      "How do NIST's MAXDEPTH limits and Categories 1, 3, and 5 gate-count rules constrain quantum attack estimates?",
    answer: [
      "NIST's MAXDEPTH parameter caps a quantum attack's circuit depth, meaning its sequential running time, because extremely long serial computations are difficult to execute.",
      'NIST defines Categories 1, 3, and 5 using block ciphers like AES and measures quantum attack complexity by total circuit size.',
      "Under this depth cap, Grover's algorithm, a quantum search method needing long serial runs, has to run in parallel, making its quadratic speedup smaller.",
      'To meet a category, NIST requires any attack to match or exceed these resource thresholds across all metrics relevant to practical security.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'grovers-algorithm-really-halve-security-aes-128',
    question:
      "Does Grover's algorithm really halve the security of AES-128 and SHA-256 in practice once circuit depth is counted?",
    answer: [
      'No, halving the practical security of AES-128 and SHA-256 is overstated once circuit depth, meaning sequential gate steps, and parallel limits are counted.',
      "Grover's algorithm, a quantum brute-force search method, theoretically cuts search steps quadratically, but Zalka proved its full speedup requires running all steps in series.",
      'NIST notes that practical attacks on AES and SHA do not parallelize well under a MAXDEPTH serial gate cap, shrinking the quantum advantage.',
      "Because quantum hardware is also expected to be costlier than classical hardware, NIST says Grover's algorithm will likely give little or no advantage against AES-128.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'single-fault-injection-rowhammer-bit-flip-during',
    question:
      'How can a single fault injection or Rowhammer bit-flip during ML-DSA signing recover the secret key?',
    answer: [
      'In ML-DSA, standardized from CRYSTALS-Dilithium, a single fault injection during deterministic signing can force reuse of the signing nonce, a one-time random value.',
      'When a random fault causes nonce reuse, an attacker can apply linear algebra and lattice-basis reduction to extract a secret key element.',
      'Even against randomized Dilithium, the Signature Correction Attack uses single bit-flips from Rowhammer, a fault method needing no physical access, to produce faulty signatures.',
      "Using only those faulty signatures and the public key, the attacker exploits Dilithium's mathematical structure to recover secret key bits.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'mpc-head-vole-head-signatures-new-nist',
    question:
      'What are MPC-in-the-head and VOLE-in-the-head signatures, and why are new NIST candidates using them?',
    answer: [
      'MPC-in-the-head and VOLE-in-the-head build interactive zero-knowledge proofs, which prove secret knowledge without revealing it, and make them non-interactive signatures via Fiat-Shamir.',
      'Both methods compute over secret shares of the signing key, while VOLE-in-the-head uses a two-party primitive called Vector Oblivious Linear Evaluation for smaller signatures.',
      'NIST candidates use these designs because NIST sought non-lattice signature schemes to diversify beyond its standardized structured-lattice algorithms.',
      'These in-the-head schemes can rely on symmetric-key or coding assumptions and offer very small public keys with intermediate-sized signatures.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'went-wrong-rainbow-gemss-these-multivariate-schemes',
    question:
      'What went wrong with Rainbow and GeMSS, and why did these multivariate schemes collapse so suddenly?',
    answer: [
      'Rainbow and GeMSS collapsed because improved algebraic attacks suddenly exposed the hidden mathematical structure inside their multivariate quadratic trapdoor functions.',
      'Rainbow added layered oil and vinegar variables for smaller signatures, creating extra structure; a 2022 attack broke its second-round level 1 parameters in 53 hours on a laptop.',
      'GeMSS relied on Hidden Field Equations with vinegar and minus modifiers (HFEv-) to block older MinRank attacks, which find low-rank matrix combinations.',
      'Earlier MinRank attacks were exponential in those modifiers, until a new attack that is polynomial in the number of vinegar variables showed they add no substantial security.',
    ],
  },
]

// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'fhe-cost',
    id: 'fhe-performance-cost',
    question: 'How much slower is FHE than plaintext today, and how does it affect cloud bills?',
    answer: [
      'AWS reports that FHE machine learning inference can be up to 100,000 times slower than plaintext inference depending on the model.',
      'AWS notes that adding virtual CPUs (vCPUs) reduces that slowdown, and SageMaker FHE endpoints incur ongoing charges based on instance type, training duration, and uptime.',
      'AWS also states that FHE ciphertexts can exceed SageMaker AI query size limits, requiring clients and services to exchange them outside standard API calls.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'hardware-memory-bottleneck',
    question:
      'Why do FHE hardware accelerators stall on memory bandwidth even with plenty of compute?',
    answer: [
      'Research shows that existing FHE workloads gain only marginal speedups from custom high-throughput arithmetic units tailored to FHE.',
      'Doubling the throughput of existing FHE accelerators can require over 3 TB/s of off-chip memory bandwidth, even when chips include up to 512 MB of on-chip storage.',
      'Even large on-chip storage still suffers frequent off-chip data transfers because cache misses occur when handling the large working set of FHE data.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'fhe-vs-mpc',
    question:
      'When is FHE a better fit than secure multiparty computation (MPC), and when is MPC better?',
    answer: [
      'Studies note that secure multiparty computation (MPC) fits cross-party tasks because cooperating parties jointly compute over distributed inputs without revealing them to each other.',
      'MPC naturally supports multiple input and output parties, whereas FHE natively serves one party and has been adapted to multi-party settings using threshold FHE.',
      'By contrast, a 2026 comparison reports that FHE is easier to deploy because one server runs all calculations while clients handle encryption and decryption.',
      'Because MPC is decentralized across participants, its computation is heavily affected by network delay, packet loss, and limited bandwidth.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'fhe-vs-dp-se',
    question: 'How is FHE different from differential privacy and searchable encryption?',
    answer: [
      'They solve different problems because FHE targets general computation on encrypted data without extra communication, though private database comparisons remain expensive.',
      'NIST defines differential privacy as a mathematical framework that quantifies privacy loss to people or entities when their data appears in a dataset.',
      'Searchable symmetric encryption instead lets a data owner store encrypted documents on a cloud server while still searching and retrieving matches.',
      'Even though searchable encryption encrypts queries and documents, the server still learns which documents are accessed and which queries are identical.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'hardware-acceleration-readiness',
    question: 'Can GPUs or FPGAs deploy FHE today, or are custom ASIC chips still needed?',
    answer: [
      'Commercial GPUs are already used for FHE because researchers note they offer scalability, programmability, and widespread availability, whereas custom ASICs face long time-to-market and high costs.',
      'Zama benchmarks TFHE-rs integer operations on H100 GPUs, and the CAT framework authors report their GPU implementation passed stability testing for commercial GPU deployment.',
      'However, GPU units like Tensor Cores are poorly suited for the wide-integer modulo arithmetic required by FHE schemes such as CKKS.',
      'Most FPGA efforts speed up isolated math operations, while ASICs deliver the highest performance with bootstrapping at the cost of limited flexibility as algorithms evolve.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'fhe-vs-searchable-fpe',
    question:
      'How does FHE differ from searchable encryption and format-preserving encryption for database fields?',
    answer: [
      'Format-preserving encryption preserves legacy database field formats while searchable encryption enables queries over encrypted databases, though both can reveal information about stored records.',
      'NIST explains that format-preserving encryption keeps field lengths and formats unchanged for legacy databases, but identical values encrypted with the same tweak produce matching ciphertexts.',
      'Searchable encryption allows queries over encrypted databases while admitting leakages such as access and volume patterns, and some prior Boolean schemes also neglect search and access pattern privacy.',
      'Research on leakage-abuse attacks shows that a passive attacker with partial prior database knowledge can recover encrypted queries by exploiting that admitted leakage.',
    ],
  },
  {
    section: 'fhe-fundamentals',
    id: 'he-hierarchy',
    question:
      'What is the difference between partial, somewhat, leveled, and fully homomorphic encryption?',
    answer: [
      'Partial, somewhat, leveled, and fully homomorphic encryption differ in which operations they allow and how many times they can run, with higher utility costing more computation.',
      'Partially homomorphic encryption supports only one operation an unlimited number of times, such as RSA allowing homomorphic multiplication of ciphertexts but not addition.',
      'Somewhat homomorphic encryption supports some types of operations, though only for a limited number of uses.',
      'Leveled fully homomorphic encryption runs without bootstrapping and evaluates homomorphic operations only up to a preset circuit depth, whereas full (unleveled) FHE uses bootstrapping to support arbitrary operations without a fixed depth limit.',
    ],
  },
  {
    section: 'fhe-fundamentals',
    id: 'data-in-use',
    question:
      'Why use fully homomorphic encryption when TLS protects data in transit and AES protects data at rest?',
    answer: [
      'Traditional encryption protects stored or transmitted data, whereas fully homomorphic encryption protects sensitive data while it is in use.',
      'According to the UK NCSC, the only useful operation on ciphertext in traditional encryption is decrypting it back to the original plaintext.',
      'Fully homomorphic encryption removes that decryption step by allowing arbitrary calculations directly on encrypted data without holding the secret key.',
    ],
  },
  {
    section: 'fhe-fundamentals',
    id: 'fhe-vs-zkp',
    question:
      'How do fully homomorphic encryption and zero-knowledge proofs differ, and when are they combined?',
    answer: [
      'Fully homomorphic encryption hides data during computation, whereas a zero-knowledge proof lets a prover show that a statement is true or a computation was run correctly without revealing secret knowledge.',
      'Because homomorphic encryption does not guarantee that operations ran correctly, verifiable schemes pair it with succinct proofs of correct homomorphic computation.',
      'Zama reports that in TFHE-rs the client creates a zero-knowledge proof during encryption so the server can validate ciphertexts before computing.',
      'Threshold homomorphic encryption protocols seeking security against malicious parties also use zero-knowledge proofs to verify that generated cryptographic materials are well formed.',
    ],
  },
  {
    section: 'fhe-fundamentals',
    id: 'fhe-side-channels',
    question:
      'Are fully homomorphic encryption implementations vulnerable to timing, cache, or power side-channel attacks during client or server operations?',
    answer: [
      'Yes, published research demonstrates power, electromagnetic, and timing side-channel attacks against homomorphic encryption libraries, and also addresses microarchitectural leakage on GPUs.',
      "A single power trace has extracted full plaintext messages during Microsoft SEAL encryption, and single power or electromagnetic traces have stolen secret key coefficients from SEAL's NTT implementation.",
      'Timing leaks in code that does not run in constant time can reduce ring learning with errors hardness from 2^128 to 2^104.',
      'To reduce microarchitectural leakage in GPU-based homomorphic encryption, recent work formulates control flow, memory-access schedules, and execution geometry to depend on public parameters rather than ciphertext or evaluation-key values.',
    ],
  },
  {
    section: 'fhe-keys-operations',
    id: 'threshold-multikey-fhe',
    question:
      'How can multiple organizations run FHE computations together without one party holding the secret key?',
    answer: [
      'Threshold FHE lets multiple organizations generate one shared public key while splitting the secret key so no single entity holds full decryption authority.',
      'One party or an external server can evaluate the computation on public ciphertexts, and the parties then decrypt cooperatively while learning only the plaintext.',
      'Multi-key homomorphic encryption works differently by allowing arithmetic computations directly on ciphertexts encrypted under separate keys.',
      'OpenFHE supports threshold FHE for the BGV, BFV, and CKKS schemes.',
    ],
  },
  {
    section: 'fhe-quantum',
    id: 'fhe-quantum-security',
    question:
      'Could a future quantum algorithm or cryptanalytic breakthrough still weaken lattice-based FHE?',
    answer: [
      'Yes, cryptanalytic advances can reduce the assumed security of post-quantum schemes, and researchers already factor quantum algorithms into lattice security estimates.',
      'Researchers routinely use quantum variants of lattice sieve algorithms to assess the security of lattice-based cryptographic constructions.',
      "During NIST's post-quantum standardization rounds, new cryptanalytic results dramatically reduced the assumed security of some submitted schemes and undermined confidence in others.",
      'NIST therefore treats diversity of computational hardness assumptions as an important long-term security goal for its standards.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'ciphertext-noise-bootstrapping',
    question:
      'Why is noise added to FHE ciphertexts, and why does multiplication exhaust it faster than addition?',
    answer: [
      'Ciphertext noise is added to encrypted data for security, and sequential multiplications compound the loss of noise budget much faster than additions.',
      'Microsoft SEAL documents that in BFV, encrypted additions use almost no noise budget compared with multiplications.',
      'Because sequential multiplications compound that noise budget loss, multiplicative depth, meaning the longest chain of multiplications, is the main factor in choosing parameters.',
      'In CKKS, the original paper treats that security noise as part of the approximation error and reduces it alongside the message during rescaling.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-poc-adoption',
    question:
      'Where should a small team start before running an FHE proof of concept on a cloud pipeline?',
    answer: [
      'The UK NCSC advises checking first whether traditional tools like TLS, SSH, encrypted databases, or public key infrastructure can already solve the problem.',
      'If gaps remain, the UK NCSC notes that advanced cryptography fits only when higher computation cost, bandwidth, or processing time is acceptable.',
      'The UK NCSC also recommends verifying that the proposed design meets operational needs and running a pilot exercise to test its viability.',
      'When comparing alternatives, NIST SP 800-226 notes that existing hardware enclaves have faced attacks capable of extracting sensitive data.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-compilers',
    question:
      'Can FHE compilers like HEIR or Concrete translate ordinary Python or C++ code without cryptography experts?',
    answer: [
      'Not yet for general production code, because current compilers accept restricted inputs and publicly described production systems still rely on cryptography experts.',
      'According to the HEIR authors, all publicly described production homomorphic encryption systems use hand-optimized routines for relatively simple circuits.',
      "HEIR's Python frontend accepts a restricted subset where loop bounds must not depend on secrets, while C++ and ONNX frontends are described as future possibilities.",
      'Zama documents that Concrete allows intermediate floats while inputs and outputs must be integers, and recent research shows automated optimizations can sometimes beat hand-optimized code.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'parameter-selection',
    question:
      'How do you choose and verify ring dimension and modulus parameters for 128-bit security?',
    answer: [
      'You match the ring dimension, secret distribution, and security level against library bounds and published parameter tables rather than guessing values.',
      "OpenFHE's standard lattice parameter table gives the maximum total modulus allowed for a chosen ring dimension, secret distribution, and target security level.",
      'Microsoft SEAL documents that a larger coefficient modulus provides more noise budget and rescaling levels, but the polynomial degree sets a strict upper bit-length limit.',
      'For ready-made choices, the 2024 Security Guidelines for Implementing Homomorphic Encryption list complete parameter sets covering security, correctness, and performance together.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-implementation-pitfalls',
    question:
      'What common security mistakes occur when implementing FHE, such as timing side channels or missing integrity checks?',
    answer: [
      'Common FHE security pitfalls include timing leaks, tampered ciphertexts, missing integrity protection, and weak randomness during encryption.',
      'Researchers found that non-constant-time extra reductions using a ternary operator created a timing side channel that leaks secret key information.',
      'An IACR study also showed attackers can alter cloud-stored ciphertexts to trigger decryption errors, and the UK NCSC cautions that FHE provides confidentiality without built-in data integrity.',
      'In addition, the Homomorphic Encryption Standard notes that encryption generally needs to be randomized with random or pseudo-random values to meet its security properties.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-sql-databases',
    question:
      'Can an FHE proxy or middleware layer run an existing PostgreSQL or Python app unchanged on encrypted data?',
    answer: [
      'No, FHE cannot be dropped in transparently in front of an existing database or application because only certain encrypted operations are practical.',
      'Microsoft SEAL documents that branching on encrypted data is impossible, and encrypted data is many times larger than plaintext, making full-database encryption impractical.',
      'Traditional databases are designed for changeable records and query plans made at run time, whereas FHE runs static circuits on ciphertexts that cannot be changed in place.',
      'Research on encrypted SQL systems adds that indexing encrypted columns is infeasible, forcing iterative scans with high latency and limited query flexibility.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-relinearization',
    question:
      'What does relinearization do after ciphertext multiplication, and what happens if it is skipped?',
    answer: [
      'Multiplying ciphertexts of sizes M and N produces a larger ciphertext of size M+N-1; relinearization reduces the ciphertext to a smaller size, and skipping it lets ciphertexts keep growing.',
      'Microsoft SEAL notes that operating on larger ciphertexts consumes much more noise budget and is significantly more expensive computationally than operating on smaller ones.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'ckks-nonlinear-activations',
    question:
      'How are neural network activations like ReLU and softmax evaluated in CKKS when it only supports polynomials?',
    answer: [
      'Researchers evaluate non-polynomial activations like ReLU and softmax using approximation methods or scheme switching to lookup tables, and may add specialized stabilization methods for softmax.',
      'A 2021 deep neural network study uses approximation methods to evaluate ReLU and softmax with sufficient precision instead of replacing them with simple arithmetic functions.',
      'PEGASUS switches between packed CKKS ciphertexts and FHEW ciphertexts without decryption, running arithmetic in CKKS and lookup tables in FHEW.',
      'For transformer models like BERT, Tricycle adds statistical max estimation to stabilize softmax inside a GPU-accelerated CKKS pipeline.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'tfhe-rs-vs-concrete',
    question:
      "How do Zama's TFHE-rs and Concrete ML work together, and how stable is TFHE-rs across versions?",
    answer: [
      'Zama reports that Concrete ML v1.9 added support for the TFHE-rs ciphertext format so machine learning models can integrate into Rust-based TFHE-rs pipelines.',
      'Zama warns that TFHE-rs default parameters may change in future releases and break compatibility, so it recommends pinning a fixed parameter set in production.',
      'Zama also notes that since v0.6.4, TFHE-rs supports versioned data types through the tfhe-versionable crate so stored ciphertexts can be loaded in future versions.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'decryption-failure-probability',
    question:
      'Can decryption failures happen silently in BFV or TFHE, and why do heuristic noise bounds create security risks?',
    answer: [
      'Yes, in BFV once ciphertext noise crosses its threshold, decryption can fail to return the right result, and heuristic correctness bounds that allow noticeable failure probabilities create security risks.',
      'Microsoft SEAL documents that in BFV, once the noise budget reaches zero, decryption cannot be expected to return the right answer.',
      'A 2024 ACM CCS paper found that most competitive exact FHE implementations analyze correctness heuristically, leaving noticeable probabilities of incorrect decryption.',
      'A 2026 ACM CCS paper on IND-CPA-D attacks against BFV and BGV showed that an attack implemented in OpenFHE can fully recover the secret key in a few minutes to a few hours, depending on the parameters.',
    ],
  },
  {
    section: 'fhe-standards',
    id: 'evaluating-vendor-claims',
    question: 'How can a buyer evaluate a vendor claiming to use homomorphic encryption?',
    answer: [
      'Buyers cannot rely on certification programs to verify vendor claims, so NCSC guidance recommends pilot testing and scalability reassurance, while SEAL documentation notes that only the data owner can decrypt results.',
      'The UK National Cyber Security Centre recommends asking for a small-scale pilot demonstration and seeking reassurance about scalability on operational-sized workloads.',
      "Microsoft's SEAL documentation notes that a cloud service cannot read insights from homomorphically encrypted data because only the data owner can decrypt the results.",
    ],
  },
  {
    section: 'fhe-use-cases',
    id: 'apple-he-library',
    question:
      "What is Apple's swift-homomorphic-encryption library used for, and can non-Apple server teams build on it?",
    answer: [
      'Apple uses swift-homomorphic-encryption in iOS 18 for Live Caller ID Lookup and spam blocking, and its authors state that teams outside Apple can build on it.',
      "Apple's package authors write that developers can use it for standalone privacy applications outside the Apple ecosystem, including private set intersection, secure aggregation, and machine learning.",
      "Apple's library implements the Brakerski-Fan-Vercauteren (BFV) scheme based on the ring learning with errors (RLWE) problem, configurable for post-quantum 128-bit security.",
      'Apple also publishes a working example Private Information Retrieval (PIR) server backend for testing features such as Live Caller ID Lookup.',
    ],
  },
  {
    section: 'fhe-use-cases',
    id: 'fhe-pir-tradeoffs',
    question:
      'Why use FHE for private information retrieval instead of sending the database to the client?',
    answer: [
      'Shipping an entire database to the client hides user queries, but it only works for small databases that rarely change.',
      'Apple reports that its homomorphic-encryption Private Information Retrieval (PIR) implementation syncs only small, infrequently changing metadata, allowing efficient handling of very large databases with high update volumes.',
      'Apple also documents Symmetric PIR, a variant that ensures the client learns nothing about database entries it did not request.',
    ],
  },
  {
    section: 'fhe-cost',
    id: 'fhe-performance-overhead',
    question: 'How many times slower is FHE than plaintext for logistic regression or a small CNN?',
    answer: [
      'Researchers report that FHE often runs from hundreds to a million times slower than plaintext computation.',
      'In one benchmark using Microsoft SEAL, logistic regression prediction on 10,000 records took five minutes, about 300 times slower than scikit-learn on plaintext.',
      'For a small image model like ResNet-20, bootstrapping, which reduces the noise built up in a ciphertext, runs more than 1,000 times per image, and encrypted operations can be tens of thousands of times slower.',
    ],
  },
  {
    section: 'fhe-fundamentals',
    id: 'fhe-math-mechanics',
    question:
      'How is it mathematically possible to add and multiply encrypted numbers and still decrypt correctly?',
    answer: [
      'Homomorphic encryption works by hiding each message inside an algebraic structure where adding or multiplying encrypted values produces an encryption of their sum or product.',
      "In Craig Gentry's integer scheme, each ciphertext is close to a multiple of a secret number p, and its small distance from that multiple is called noise.",
      'When ciphertexts are added or multiplied, both the hidden messages and the noise combine, so decryption recovers the right answer while the noise stays small.',
    ],
  },
  {
    section: 'fhe-implementations',
    id: 'fhe-patents-licensing',
    question:
      'Do active patents or commercial licensing limits affect TFHE, CKKS, or OpenFHE in enterprise use?',
    answer: [
      'Yes, patents can apply: a United States patent assigned to Crypto Lab covers methods for processing approximately encrypted messages, the approach behind CKKS.',
      'Zama states that companies must purchase its commercial patent license for any commercial use of its open source TFHE software.',
      "The license for Zama's TFHE library explicitly states that it grants no express or implied rights to any party's patents.",
      'OpenFHE is released under the BSD 2-Clause license, which permits use with or without modification and contains no express patent grant.',
    ],
  },
  {
    section: 'fhe-implementations',
    id: 'library-selection',
    question:
      'How do OpenFHE, TFHE-rs, Lattigo, and Microsoft SEAL compare for starting a new project?',
    answer: [
      'OpenFHE covers BFV for integer arithmetic, CKKS for real-number arithmetic with approximate bootstrapping, and switching between CKKS and FHEW/TFHE.',
      'Lattigo is a Go module that implements ring-based homomorphic encryption and multiparty protocols built on it.',
      'Zama states that TFHE-rs is free only for development, research, prototyping, and experimentation, and that companies must buy its commercial patent license for any commercial use.',
      'Microsoft SEAL is an MIT licensed C++ library that is easy to compile and run in many environments.',
    ],
  },
  {
    section: 'fhe-implementations',
    id: 'openfhe-vs-seal',
    question:
      'How do OpenFHE and Microsoft SEAL compare for a new C++ project, and is SEAL still maintained?',
    answer: [
      'Microsoft SEAL and OpenFHE are both open-source C++ libraries that still receive releases, with version 4.7.3 listed for SEAL and version 1.6.2 for OpenFHE.',
      'Microsoft states that SEAL is MIT licensed, has no required external dependencies, and implements BFV and BGV for encrypted integers plus CKKS for approximate real numbers.',
      'OpenFHE states that it includes approximate bootstrapping for CKKS, and switching between CKKS and FHEW/TFHE to evaluate functions such as comparison.',
      'OpenFHE also states that it includes threshold FHE for shared decryption and proxy re-encryption, which changes a ciphertext to another key without decrypting.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'ckks-packing-approximation',
    question: 'How does SIMD packing work in CKKS, and why are results approximate?',
    answer: [
      'CKKS uses a structure-preserving map called the canonical embedding to link a vector of numbers to a single polynomial, so one operation acts on every slot.',
      'Microsoft SEAL explains that CKKS provides half the polynomial degree as parallel slots, where each slot holds one real or complex number.',
      'Results are approximate because CKKS adds security noise after the significant figures of the message and treats it as part of the calculation error.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'encrypted-database-queries',
    question: 'How do database indexing, range queries, and SQL joins work under FHE?',
    answer: [
      'Standard database indexes give no speedup when every operation has to process all ciphertexts, so designs such as NSHEDB scan the whole table and process many values in parallel.',
      'Range queries and filters evaluate encrypted comparison circuits across the rows to select matching records before aggregating the results.',
      'In the NSHEDB research database, an SQL join works in two steps: it computes a ciphertext of matching indexes, then multiplies it with the joining column.',
    ],
  },
  {
    section: 'fhe-schemes',
    id: 'fhe-scheme-selection',
    question: 'What do BFV, BGV, CKKS, and TFHE stand for, and why are there multiple schemes?',
    answer: [
      'BFV stands for Brakerski, Fan, and Vercauteren, BGV for Brakerski, Gentry, and Vaikuntanathan, and CKKS for Cheon, Kim, Kim, and Song.',
      "TFHE stands for Fast Fully Homomorphic Encryption over the Torus and is also known by its authors' initials, CGGI.",
      'OpenFHE separates these schemes by workload: BFV and BGV for integer arithmetic, CKKS for real-number arithmetic, and TFHE for Boolean circuits and functions stored as lookup tables.',
    ],
  },
  {
    section: 'fhe-standards',
    id: 'fhe-legal-anonymization',
    question: 'Does FHE anonymize personal data under GDPR or HIPAA for cross-border processing?',
    answer: [
      'No, encrypting personal data with fully homomorphic encryption, which allows computing on scrambled data, does not by itself anonymize it under GDPR or de-identify it under HIPAA.',
      'Under the European General Data Protection Regulation, known as GDPR, encryption is meant to be reversible, so encrypted records stay personal data while someone with access could reasonably decrypt them.',
      'Under the American Health Insurance Portability and Accountability Act, known as HIPAA, de-identification requires removing listed identifiers or having a qualified expert make the data not individually identifiable.',
      'Sending encrypted personal data abroad still triggers GDPR transfer rules, where keeping the keys under the control of the exporter can act as a supplementary safeguard.',
    ],
  },
  {
    section: 'fhe-standards',
    id: 'fips-export-compliance',
    question: 'Does a non-FIPS FHE library block FIPS 140-3 audits or trigger export controls?',
    answer: [
      'Using a non-validated fully homomorphic encryption library outside a certified module does not invalidate that module, though export rules can apply depending on distribution.',
      'Under FIPS 140-3, the federal standard for cryptographic modules, validation covers the defined cryptographic boundary, and non-approved security functions cannot run in approved mode.',
      'Under United States Export Administration Regulations, encryption software can be classified under ECCN 5D002, which can make non-public encryption libraries subject to export rules.',
      'However, publicly available encryption source code under ECCN 5D002 is outside those export rules once any email notice required for non-standard cryptography is sent.',
    ],
  },
  {
    section: 'fhe-standards',
    id: 'gdpr-hipaa-compliance',
    question: 'Does FHE avoid GDPR cross-border transfer rules on a US cloud?',
    answer: [
      'No, sending records scrambled with fully homomorphic encryption, which allows computing on encrypted data, to an American cloud still triggers European cross-border transfer rules.',
      "Under Europe's General Data Protection Regulation, known as GDPR, encryption is meant to be reversible and differs from anonymization, so sending encrypted personal records abroad still counts as a transfer.",
      'Keeping decryption keys solely under the control of the exporter can serve as a supplementary technical measure alongside a GDPR transfer tool, rather than bypassing the rules.',
    ],
  },
  {
    section: 'fhe-use-cases',
    id: 'fhe-ai-inference',
    question: 'Can neural networks or LLMs run on encrypted inputs in under a minute?',
    answer: [
      'Small neural networks can finish encrypted inference in seconds on graphics processors, while modern large language models still take minutes per query.',
      'An early GPU system classified one encrypted handwritten digit in about five seconds, while a single image from a harder dataset took over five minutes.',
      'For an eight billion parameter language model, a 2026 system needed over six minutes for one encrypted evaluation.',
      'Large models are slow because encrypted language models have to run many nonlinear blocks one after another.',
    ],
  },
  {
    section: 'fhe-use-cases',
    id: 'private-ai-search',
    question: 'Could FHE let people query an AI assistant or search engine privately?',
    answer: [
      'Not for everyday AI assistants or full web search today, because encrypted computing is still too heavy and does not hide all metadata.',
      'One encrypted evaluation of an eight billion parameter language model still takes over six minutes.',
      'A research search engine called Tiptoe, which uses a simpler form than full FHE, privately searched over 360 million web pages in 2.7 seconds, but needed 45 servers and 56.9 MiB of traffic per query.',
      'Even when encryption hides the question itself, the UK cybersecurity agency warns that traffic flow analysis, such as watching request patterns, can still leak sensitive information.',
    ],
  },
]

// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'documentation-source-code-must-vendor-give-cstl',
    question:
      'What documentation and source code must a vendor give a CSTL before a PQC FIPS 140-3 review?',
    answer: [
      'For a FIPS 140-3 cryptographic module review, a vendor submits the module, source code, and required documentation to an accredited Cryptographic and Security Testing Laboratory (CSTL).',
      'NIST specifies vendor documentation including the Security Policy describing approved services, Finite State Model of module states, user guidance, and entropy reports.',
      'Because Cryptographic Algorithm Validation Program (CAVP) testing is a prerequisite, vendors also supply operational environment details and any test harness for lab review.',
      "For Entropy Source Validation (ESV), the lab submits entropy source outputs and supporting SP 800-90B randomness documentation through NIST's Entropy Validation Server.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'skills-certifications-required-become-post-quantum-cryptogra',
    question:
      'What skills and certifications are required to become a post-quantum cryptography certification engineer?',
    answer: [
      'NIST requires laboratory testing staff to hold a technical degree, a similar technical discipline, or equivalent experience such as a professional certification.',
      'Testers must know relevant Federal Information Processing Standards (FIPS), NIST Special Publications, approved cryptographic algorithm families, system and physical security, and mandated testing tools.',
      'For non-invasive attack testing without opening the hardware, NIST requires proficiency in side-channel analysis of both symmetric and asymmetric cryptography.',
      'To test independently or sign reports, a tester must pass the closed-book Cryptographic Validation Program (CVP) Certified Tester exam with at least 75 percent every four years.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'fips-140-3-minor-update-compare-full',
    question:
      'How does a FIPS 140-3 minor update compare to a full revalidation when adding post-quantum cryptography?',
    answer: [
      'Under FIPS 140-3, NIST replaces numbered FIPS 140-2 update scenarios with named submission scenarios including Algorithm Update (ALG), Update (UPDT), and Full Submission (FS).',
      'Adding new post-quantum code cannot use ALG, because NIST prohibits code or configuration changes under the Algorithm Update scenario.',
      'UPDT covers security changes affecting up to 30 percent of algorithms, parameters, services, self-tests, and finite state model states individually, while larger changes require FS.',
      'NIST queues FS and UPDT submissions together on a first-come, first-serve basis, and both must meet all current requirements as of the submission date.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'firmware-update-add-certified-ml-kem-fips',
    question:
      'Can a firmware update add certified ML-KEM to a FIPS 140-3 HSM, or is new hardware needed?',
    answer: [
      'A firmware update can add certified ML-KEM to an existing hardware security module only if the hardware supports it and passes CMVP revalidation.',
      'NIST notes that hardware modules must be upgraded or redesigned to support post-quantum algorithms, which can mean updating firmware or hardware.',
      'If security changes stay under 30 percent, a lab submits a CMVP Update with an updated Security Policy; larger changes require a full submission.',
      'Certified ML-KEM also requires CAVP algorithm tests, IG 10.3.A cryptographic algorithm self-tests, and an Entropy Source Validation certificate when the hardware boundary holds the entropy source.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'test-labs-verify-hybrid-x25519-ml-kem',
    question:
      'How do test labs verify that a hybrid X25519 and ML-KEM key exchange is FIPS approved?',
    answer: [
      'Test labs verify hybrid X25519 and ML-KEM key exchange under NIST FIPS 140-3 Implementation Guidance D.S Scenario 2, which pairs approved ML-KEM with an approved key combiner.',
      'Labs confirm the module uses an approved SP 800-56C or TLS 1.3 key combiner and restricts non-approved X25519 strictly to pre-defined hybrid sets like X25519MLKEM768.',
      'Labs verify CAVP algorithm testing for ML-KEM and approved combiner algorithms, and check non-testable combiner logic like shared secret ordering via code review or functional testing.',
      'Finally, labs verify that the module Security Policy documents the approved hybrid service as KEM-Hybrid or KEM-Hybrid-Full and demonstrates Scenario 2 compliance in the test report.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nvlap-accredit-lab-add-ml-kem-ml',
    question:
      'How does NVLAP accredit a lab to add ML-KEM, ML-DSA, and SLH-DSA to its testing scope?',
    answer: [
      'Under NVLAP, a lab does not accredit ML-KEM, ML-DSA, and SLH-DSA individually because one 17ACVT scope covers Automated Cryptographic Validation Testing for all FIPS-approved algorithms.',
      'To add 17ACVT or cryptographic module testing to its Scope of Accreditation, a lab submits a written request and meets ISO/IEC 17025 and Handbook 150-17 requirements.',
      'NVLAP decides case by case whether added tests need an on-site assessment or proficiency testing, and its accreditation exam requires a score of at least 75 percent.',
      'For 17ACVT, the lab must also demonstrate a working Automated Cryptographic Validation Protocol test environment with NIST servers before NVLAP grants the updated accreditation scope.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'documentation-self-tests-must-vendor-prepare-before',
    question:
      'What documentation and self-tests must a vendor prepare before submitting an ML-DSA firmware module to a CST lab?',
    answer: [
      'Before lab testing, the vendor prepares design documents, source code, a finite state model, and a Security Policy defining the module boundary, modes, and services.',
      'For a firmware module, NIST requires an approved cryptographic integrity test covering every firmware component inside the defined cryptographic boundary.',
      'NIST also requires cryptographic algorithm self-tests, which are built-in known-answer checks, for each implemented ML-DSA function including key generation, signing, and verification.',
      'In addition, the module must run a pairwise consistency test, which checks that newly generated public and private ML-DSA keys match, for every created key pair.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'accredited-cryptography-test-lab-validate-post-quantum',
    question:
      'What does an accredited cryptography test lab do to validate a post-quantum algorithm and module?',
    answer: [
      'An accredited testing laboratory independently tests the algorithm and module against federal security standards, then submits a test report to government validators who issue the certificate.',
      "First, the lab runs test vectors from NIST's Automated Cryptographic Validation Test System, a server checking algorithm math against expected outputs, to validate each algorithm.",
      "Next, the lab reviews the module's source code and documentation, verifies compliance with required security levels, and works with the vendor to fix discrepancies.",
      'Once the module conforms to every requirement, the lab submits its written report to the Cryptographic Module Validation Program, which reviews the findings and issues the certificate.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'certifying-post-quantum-cryptographic-software-take-much',
    question:
      'Why does certifying post-quantum cryptographic software take much longer than running a quick unit test?',
    answer: [
      'Formal certification takes months or years because it requires full documentation, independent lab testing, waiting in a government review queue, and resolving technical review comments.',
      'Before submitting to NIST, an accredited laboratory must complete algorithm validation, inspect source code and documentation, and resolve any discrepancies with the vendor.',
      'After payment of NIST cost recovery fees and initial triage checks, submissions enter a first-come, first-served queue awaiting available government reviewers.',
      'During review and coordination, reviewers send technical questions requiring revised documents or resubmission, and NIST may drop modules unfinished two years after entering review.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'certification-labs-distinguish-deterministic-hedged-signing',
    question:
      'Why do certification labs distinguish between deterministic and hedged signing modes in ML-DSA evaluations?',
    answer: [
      'Certification labs focus on this choice because deterministic signing makes fault and side-channel attacks harder to stop, whereas hedged signing adds fresh randomness to resist them.',
      'In FIPS 204, hedged signing mixes fresh random bytes with precomputed key randomness, while deterministic signing skips fresh randomness for systems lacking a random generator.',
      'NIST advises against deterministic signing on platforms exposed to side-channel or fault attacks when those threats cannot be mitigated another way.',
      'In automated testing, the NIST server supplies the random inputs for hedged mode and uses deterministic internal tests to cover all rejection outcomes.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'electromagnetic-laser-fault-injection-attacks-break-ml',
    question:
      'How do electromagnetic or laser fault-injection attacks break ML-DSA signing loops, and how do labs test for them?',
    answer: [
      'Electromagnetic and laser fault-injection attacks disrupt a chip during ML-DSA signing to skip checks or corrupt random seeds, allowing attackers to forge signatures or extract secret keys.',
      'Researchers used electromagnetic pulses on deterministic Dilithium, the predecessor of ML-DSA, to skip instructions during signing and recover secret key data, enabling arbitrary signature forgery.',
      'Other researchers used laser fault injection on a microcontroller to corrupt the random seed pointer during ML-DSA polynomial sampling, achieving signature forgery with high success rates.',
      'To catch these weaknesses, smartcard evaluation labs inspect designs for vulnerable configurations and run perturbation tests, which physically disturb a chip to see whether faults leak keys.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'european-common-criteria-labs-under-eucc-bsi',
    question:
      'Do European Common Criteria labs under EUCC and BSI follow the same PQC rules as NIST CMVP?',
    answer: [
      "No, European Common Criteria labs under EUCC, the European Union Cybersecurity Certification Scheme, and Germany's BSI enforce different post-quantum rules than NIST's CMVP.",
      'ECCG Agreed Cryptographic Mechanisms for EUCC state that lattice key encapsulation mechanisms must be combined with classical algorithms in hybrid mode, whereas NIST CMVP approves standalone ML-KEM.',
      'BSI TR-02102-1 also recommends non-NIST algorithms including FrodoKEM and Classic McEliece alongside ML-KEM-768 and ML-KEM-1024, while NIST CMVP approves ML-KEM-512, ML-KEM-768, and ML-KEM-1024.',
      'In addition, EUCC labs evaluate products against harmonized State-of-the-Art documents and product-specific Protection Profiles rather than FIPS 140-3 module requirements.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'happens-bug-found-certified-pqc-algorithm-math',
    question: 'What happens if a bug is found in a certified PQC algorithm or math library?',
    answer: [
      "When a security flaw or vulnerability is found inside a validated module's boundary, the vendor must address it and have an accredited lab verify the fix.",
      'Under the FIPS 140-3 CMVP Management Manual, discovering a security flaw or leaving published Common Vulnerabilities and Exposures unaddressed can cause CMVP to revoke the certificate.',
      'A revoked certificate is no longer valid for FIPS 140-3 compliance, whereas modules using algorithms no longer approved after a transition date move to the Historical list.',
      'To patch a security-relevant bug or vulnerability quickly, a vendor contracts a CSTL for a Scenario CVE revalidation, which may remove the vulnerable version upon completion.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'lab-evaluators-verify-drbg-entropy-requirements-internal',
    question:
      'How do lab evaluators verify DRBG entropy requirements for internal HSM ML-KEM seeds?',
    answer: [
      'Evaluators verify that internal ML-KEM key-encapsulation seeds come from an approved random bit generator (RBG) following NIST SP 800-90A, SP 800-90B, and SP 800-90C.',
      'Under FIPS 203, that generator must provide at least 128 bits of security strength for ML-KEM-512, 192 bits for ML-KEM-768, and 256 bits for ML-KEM-1024.',
      'Labs verify the SP 800-90C construction and confirm that the validated randomness source supplies enough entropy to seed the deterministic random bit generator (DRBG).',
      'Evaluators must also verify that continuous health tests inside the entropy source detect every vendor-identified noise source failure mode.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'moving-post-quantum-algorithms-remove-fips-140',
    question:
      'Does moving to post-quantum algorithms remove FIPS 140-3 physical security or tamper tests?',
    answer: [
      'No, moving to post-quantum algorithms does not remove FIPS 140-3 physical security or tamper testing requirements for hardware modules.',
      'Post-quantum standards such as FIPS 203 aim to resist attacks from quantum computers rather than physical intrusion into a device.',
      'FIPS 140-3 still requires physical security as a core validation area alongside algorithm and software requirements.',
      'At higher security levels, testing labs must verify physical protections such as tamper-evident seals, hard coatings, and tamper response mechanisms.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'power-up-self-tests-conditional-pairwise-consistency',
    question:
      'How are power-up self-tests and conditional pairwise consistency tests defined for FIPS 203, 204, and 205?',
    answer: [
      'Under FIPS 140-3 Implementation Guidance 10.3.A, modules must run a cryptographic algorithm self-test (CAST) for each implemented FIPS 203, 204, and 205 function before first operational use.',
      'These self-tests commonly use known-answer tests with fixed inputs, including ML-KEM decapsulation tests covering both implicit rejection and non-rejection paths, plus key generation tests.',
      'When generating a new key pair, modules must also run a conditional pairwise consistency test (PCT) to confirm that the public and private keys work together.',
      'FIPS 203 PCTs encapsulate and decapsulate a matching shared secret, FIPS 204 follows signature PCT rules, and FIPS 205 allows confirming a shared key identifier.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'hybrid-x25519-ml-kem-build-not-ship',
    question:
      'Why can a hybrid X25519+ML-KEM build not ship as validated during FIPS 140-3 review?',
    answer: [
      'A build still under test lab or Cryptographic Module Validation Program review is not FIPS 140-3 validated, and being listed in process does not guarantee final validation.',
      'A product only counts as validated after independent testing by an accredited laboratory is verified by the Cryptographic Module Validation Program.',
      'For U.S. Federal agencies, NIST states that non-validated cryptography is viewed as providing no protection to data.',
      'Changing any module code also leaves that portion untested, because validation assurances apply only to the exact tested configuration listed on the certificate.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'slh-dsa-acvp-test-vector-runs-take',
    question: 'Why do SLH-DSA ACVP test vector runs take much longer than ECDSA?',
    answer: [
      'Automated Cryptographic Validation Protocol runs for SLH-DSA take much longer than ECDSA because each stateless hash-based signature runs many hash chains across many parameter sets.',
      'In SLH-DSA signing, nearly all execution time goes into computing one-time signature public keys across long hash chains, making small-signature parameter sets especially slow.',
      'NIST FIPS 205 approves twelve SLH-DSA parameter sets across small and fast variants using SHA-2 or SHAKE hash functions.',
      'For every supported capability combination, the validation server requires at least ten key generation tests, thirteen signature generation tests, and fourteen verification tests.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'certifying-pure-software-pqc-library-much-easier',
    question:
      'Is certifying a pure software PQC library much easier than validating a Level 3 HSM?',
    answer: [
      'Validating a Level 1 pure software post-quantum library avoids physical tamper testing, yet it still requires formal algorithm, self-test, operational environment, and entropy evidence.',
      'Under FIPS 140-3, the federal cryptographic module standard, physical security rules apply to hardware and firmware modules, while NIST lists no approved non-invasive side-channel test metrics yet.',
      'Pure software modules must still pass algorithm validation testing on each tested operating system, platform, and processor, plus post-quantum self-tests and, where applicable, SP 800-90B entropy documentation.',
      'By contrast, a Level 3 hardware security module adds hardened enclosures, tamper response and zeroisation checks, identity-based operator authentication, and hardware entropy validation inside its boundary.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'lms-xmss-state-management-under-sp-800',
    question: 'Why is LMS and XMSS state management under SP 800-208 so hard for hardware labs?',
    answer: [
      'Leighton-Micali Signatures (LMS) and eXtended Merkle Signature Scheme (XMSS) are stateful hash-based signature schemes where reusing one single-use signing key lets attackers forge signatures.',
      'Under NIST Special Publication 800-208, hardware modules must advance and save the key index in permanent nonvolatile memory before releasing a signature or accepting another signing request.',
      'Labs face difficult testing because operating system write caches can lose state updates during a crash or power cut, risking key reuse after a restart.',
      'Under FIPS 140-3 Implementation Guidance C.N, labs cannot rely on paperwork alone and must verify anti-reuse code plus blocks on key export, import, and internal copying.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'happens-lab-audit-hsms-lms-key-index',
    question:
      "What happens in a lab audit if an HSM's LMS key index desynchronizes after failover or power loss?",
    answer: [
      'If a power cut or failover lets a hardware module reuse a one-time Leighton-Micali Signature (LMS) key, it violates NIST SP 800-208 and fails FIPS 140-3.',
      'NIST SP 800-208 warns that losing a cached state update during a crash or power failure can cause key reuse on restart, making signature forgeries feasible.',
      'To prevent reuse, modules must increment and store the leaf index in permanent nonvolatile memory before exporting a signature or accepting another signing request.',
      'During audits, labs must also verify through implementation review or functional testing that modules block exporting, importing, backup restoring, or internally copying stateful private keys.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'labs-audit-stateful-lms-xmss-signatures-prevent',
    question: 'How do labs audit stateful LMS and XMSS signatures to prevent one-time key reuse?',
    answer: [
      'Under FIPS 140-3 Implementation Guidance C.N, labs must audit stateful LMS and XMSS hash-based signature modules through implementation review or functional testing, not documentation review alone.',
      "Labs must review the vendor's anti-reuse strategy and verify the underlying algorithm and code that stop one-time signature keys from signing more than once.",
      'When keys reside in permanent nonvolatile storage, testers must confirm the module updates and saves the leaf index before exporting a signature or accepting another request.',
      'Testers must also confirm that the module blocks private key export, backup import, internal key copying, and any bypass feature that disables SP 800-208 controls.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'vendor-pqc-compliant-attestation-letter-carry-any',
    question:
      'Does a vendor PQC-compliant attestation letter carry any weight compared to an accredited lab report?',
    answer: [
      'A vendor self-attestation letter has no formal standing under FIPS 140-3, the federal cryptographic module standard, and cannot replace accredited lab testing or an active government certificate.',
      'Under NIST rules, federal conformance testing must be performed by an independent Cryptographic and Security Testing Laboratory accredited under the National Voluntary Laboratory Accreditation Program (NVLAP).',
      'Only test reports from an accredited laboratory can be submitted to the Cryptographic Module Validation Program (CMVP) to earn an official FIPS 140-3 validation certificate.',
      'NIST treats unvalidated cryptography as unprotected plaintext and states that buyers should check any vendor compliance claim against an active CMVP validation certificate number.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'nist-implementation-under-test-modules-process-lists',
    question:
      'How do NIST Implementation Under Test and Modules In Process lists work, and can unvalidated PQC products be deployed?',
    answer: [
      'Neither list grants a valid certificate, and federal agencies must use validated cryptographic modules whenever cryptography is required to protect federal data.',
      'NIST explains that the Implementation Under Test (IUT) list is a marketing service showing a vendor has contracted an accredited laboratory to test a module.',
      'Once the laboratory submits its test report, the module moves to the Modules In Process (MIP) list for active review, without guaranteeing final validation.',
      'NIST treats non-validated cryptography as unprotected plaintext and states that if an agency requires cryptography, then that cryptography must be validated.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'cmvp-review-queue-so-long-adding-pqc',
    question:
      'Why is the CMVP review queue so long, and will adding PQC algorithms worsen turnaround times?',
    answer: [
      'NIST attributes Cryptographic Module Validation Program (CMVP) delays to manual review steps, limited resources during the Federal Information Processing Standard (FIPS) 140-3 transition, and multi-party comment cycles.',
      'In its September 2026 automation report, NIST warned that migrating to post-quantum cryptography (PQC) creates a significant risk of continued validation backlog without automation.',
      'Adding approved algorithms also requires prerequisite testing under the Cryptographic Algorithm Validation Program (CAVP) before a laboratory can submit the module to CMVP.',
      'To counter these delays, NIST states in its October 2026 transition report that it is revising CMVP processes to accelerate validating modules implementing PQC algorithms.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'current-fips-140-3-certificates-become-invalid',
    question:
      'Do current FIPS 140-3 certificates become invalid once NIST standardizes HQC or FN-DSA?',
    answer: [
      'No, standardizing newer post-quantum algorithms like HQC or FN-DSA does not immediately invalidate active FIPS 140-3 cryptographic module certificates.',
      'NIST selected HQC as an alternative key-establishment method to ML-KEM, meaning it becomes an additional approved option after publication rather than replacing existing standards.',
      'Under NIST Cryptographic Module Validation Program rules, a certificate stays active until its five-year sunset date unless it fails current guidance or a formal transition.',
      'Even when a certificate moves to the historical list after five years or a programmatic transition, NIST states that the certificate has not been revoked.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'government-agencies-worried-about-bottleneck-at-cryptography',
    question: 'Why are government agencies worried about a bottleneck at cryptography test labs?',
    answer: [
      'Government agencies expect validation delays because fixed deadlines for retiring older modules and adopting post-quantum cryptography are colliding with limited review capacity.',
      'NIST moved active FIPS 140-2 certificates to its historical list in September 2026 and noted that limited resources cause the review queue for validation submissions to increase.',
      'Executive Order 14412 also directed a proposed acquisition rule requiring covered federal contractors to comply with NIST post-quantum standards by December 31, 2030.',
      'To handle that surge, Executive Order 14412 directed NIST to revise Cryptographic Module Validation Program processes to accelerate validations of cryptographic modules.',
    ],
  },
  {
    section: 'what-to-learn',
    // claims-lint-allow: a fixed identifier, never shown to readers
    id: 'openssl-3-5-releases-have-acvp-validated',
    question: 'Which OpenSSL 3.5+ releases have validated ML-KEM, ML-DSA, and SLH-DSA?',
    answer: [
      'OpenSSL FIPS Provider 3.5.9 is the OpenSSL 3.5 series release with validated ML-KEM key encapsulation, ML-DSA lattice signatures, and SLH-DSA hash-based signatures.',
      'The OpenSSL Project lists version 3.5.9 as its FIPS 140-3 validated release in the 3.5 series, holding NIST module certificate 5586.',
      'Under NIST Cryptographic Algorithm Validation Program (CAVP) automated testing, version 3.5.9 holds algorithm certificate A9077 for ML-KEM, ML-DSA, and SLH-DSA.',
      'NIST lists certificate A9077 as tested on Debian, Ubuntu, FreeBSD, macOS, and Windows operational environments.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'fips-140-3-certificate-ml-kem-mean',
    question:
      'Does a FIPS 140-3 certificate with ML-KEM mean a module is permanently quantum-proof?',
    answer: [
      'No, a FIPS 140-3 cryptographic module certificate with ML-KEM key encapsulation does not make a module permanently quantum-proof or exempt from future revalidation.',
      'NIST explains that accredited laboratories verify whether a module meets testable cryptographic and security requirements rather than certifying permanent security.',
      'Every active FIPS 140-3 validation carries a sunset date and leaves the active list once it exceeds five years or misses programmatic transitions.',
      'NIST guidance also triggers revalidation when vendors make security-relevant software or firmware changes, modify tested operational environments, or follow new algorithm transitions.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'cryptographic-security-testing-lab-vendors-not-self',
    question:
      'What is a Cryptographic and Security Testing lab, and why can vendors not self-certify?',
    answer: [
      "A Cryptographic and Security Testing (CST) lab is an independent laboratory accredited by NIST's National Voluntary Laboratory Accreditation Program (NVLAP) to test cryptographic modules.",
      "Vendors cannot self-certify because NIST's Cryptographic Module Validation Program (CMVP) requires independent third-party testing by an accredited CST lab before CMVP verifies the results and issues a certificate.",
      'When a vendor only asserts Federal Information Processing Standard (FIPS) 140-3 compliance without lab testing, NIST treats that claim as unvalidated rather than a validated module.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nist-acvp-server-generate-check-ml-kem',
    question:
      'How does the NIST ACVP server generate and check ML-KEM encapsulation and decapsulation test vectors?',
    answer: [
      "For Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) encapsulation, NIST's Automated Cryptographic Validation Protocol (ACVP) server runs an Algorithm Functional Test using a random seed and encapsulation key.",
      'The tested module must return the matching ciphertext and shared secret for that encapsulation test case.',
      'For decapsulation, the ACVP server runs a Validation Test supplying a decapsulation key with either valid or modified invalid ciphertexts to test FIPS 203 implicit rejection.',
      'The module returns the derived shared secret for each case, and the ACVP server sends back a validation response confirming whether the outputs are correct.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nists-acvp-server-test-ml-kem-ml',
    question:
      "How does NIST's ACVP server test ML-KEM and ML-DSA without seeing the vendor's source code?",
    answer: [
      "NIST's Automated Cryptographic Validation Test System (ACVTS) tests implementations as a black box, so vendors never send their implementation or source code to NIST.",
      'Using the Automated Cryptographic Validation Protocol (ACVP), a client registers the algorithm capabilities it supports, and the server replies with JSON test prompts.',
      'The implementation under test runs those inputs locally, such as seeds for ML-KEM key generation or keys and messages for ML-DSA signing.',
      "The client returns the computed outputs in JSON responses, and NIST's ACVP server checks them against expected results before returning a verdict.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'vendor-claims-product-pqc-certified-certificate-they',
    question:
      'When a vendor claims a product is PQC certified, what certificate are they actually holding?',
    answer: [
      'NIST states that validated is the correct term for FIPS 140 modules, and advises requesting the validation certificate number behind any certification claim.',
      'A vendor might hold only a NIST algorithm validation record or an entropy validation certificate rather than an active FIPS 140-3 cryptographic module certificate.',
      "Even with an active FIPS 140-3 module certificate, NIST states that users should consult the module's Security Policy to confirm it runs in an approved mode.",
      "Alternatively, a claim may refer to a separate assurance scheme such as Common Criteria, which independently evaluates a product's security features against recognized criteria.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'acvp-algorithm-testing-differ-from-full-cmvp',
    question:
      'How does ACVP algorithm testing differ from full CMVP module validation for post-quantum cryptography?',
    answer: [
      'Algorithm testing checks only the math implementation, whereas full module validation evaluates the entire cryptographic product and its security controls.',
      "Under NIST's algorithm program, Automated Cryptographic Validation Test Systems verify approved algorithms and components as a prerequisite for module validation.",
      'Full module validation under FIPS 140-3 also evaluates module specification, interfaces, roles, services, key and sensitive parameter management, physical security, operating environment, and self-tests.',
      'Independent accredited testing laboratories verify that each module meets those testable security requirements and submit validation evidence for NIST review.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'vendors-openssl-3-5-fips-provider-count',
    question:
      "Does a vendor's OpenSSL 3.5 FIPS provider count as post-quantum validated for a custom build?",
    answer: [
      'No, a validated OpenSSL 3.5 FIPS provider counts only when used unmodified under its Security Policy and operating environment rules.',
      'NIST rules state that a user may not modify a validated module and that any user modification invalidates the module validation.',
      'NIST allows users to recompile unmodified source code only when the Security Policy specifies exact recompilation methods that are followed without modification.',
      "For operating environments not listed on the certificate, NIST makes no statement about the module's correct operation or the strength of its generated keys.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'common-criteria-protection-profiles-post-quantum-smart',
    question:
      'What do Common Criteria Protection Profiles for post-quantum smart cards or HSMs require labs to evaluate?',
    answer: [
      'Smart card and cryptographic module Protection Profiles require labs to evaluate random number generation, claimed cryptographic functions, and resistance to physical and side-channel attacks.',
      'Under the European scheme, approved cryptographic mechanisms include post-quantum algorithms such as ML-KEM and ML-DSA alongside strict random number generation quality requirements.',
      'Both the Security IC Platform profile and the EN 419 221-5 module profile require Evaluation Assurance Level 4 augmented with high-level vulnerability analysis called AVA_VAN.5.',
      'Under AVA_VAN.5, laboratories evaluate resistance against side-channel leakage, tampering, and fault-induced malfunctions while ensuring the device preserves a secure state.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nist-post-quantum-certificate-guarantee-underlying-math',
    question:
      'Does a NIST post-quantum certificate guarantee the underlying math cannot be broken later?',
    answer: [
      'No, a NIST certificate verifies only that an implementation conforms to published standards and security requirements, not that the math can never be broken.',
      "NIST's FIPS 140-3 standard explicitly states that conformance to the standard is not sufficient to ensure that a particular cryptographic module is secure.",
      "Independent accredited laboratories verify testable conformance requirements, leaving the operator responsible for judging whether the module's security is acceptable.",
      'Mathematical breaks can still emerge through public cryptanalysis, as happened when published attacks broke the fourth-round candidate SIKE and led NIST to remove it.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'operations-team-verify-vendors-post-quantum-firmware',
    question:
      "How can an operations team verify that a vendor's post-quantum firmware update is covered by an active FIPS 140-3 certificate?",
    answer: [
      'An operations team verifies coverage by checking the active Cryptographic Module Validation Program (CMVP) database rather than the Historical or Modules In Process lists.',
      'The NIST validation entry lists the exact validated firmware version and operational environment, and if it disagrees with vendor claims, the product is not validated.',
      'The Security Policy, the public document describing module rules, contains the approved security functions table showing which algorithms support approved services.',
      'Algorithms listed under other algorithms are not approved under FIPS 140-3, the United States cryptographic module standard, and were not tested by CMVP.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'changes-fips-140-3-cmvp-submission-adding',
    question:
      'What changes in a FIPS 140-3 CMVP submission when adding ML-KEM and ML-DSA to a cryptographic module?',
    answer: [
      'Adding ML-KEM, a post-quantum key encapsulation scheme, and ML-DSA, a post-quantum signature scheme, requires an accredited lab to submit a revalidation or full submission package.',
      "Before module listing, both algorithms must pass the Cryptographic Algorithm Validation Program (CAVP), in which NIST's automated test system generates test cases, the implementation runs them, and its outputs are sent back for checking.",
      'The submission updates the Security Policy, approved security services, sensitive security parameters, self-tests, design documentation, source code, and the Revalidation Change Document.',
      'Under the FIPS 140-3 Management Manual, an Update revalidation applies only when each security change category stays below 30 percent, otherwise a Full Submission is required.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'some-vendors-advertise-kyber-dilithium-while-test',
    question:
      'Why do some vendors advertise Kyber or Dilithium while test labs only issue certificates for ML-KEM and ML-DSA?',
    answer: [
      'Kyber and Dilithium were candidate names in the NIST post-quantum standardization process, whereas test labs only certify finalized standards named ML-KEM and ML-DSA.',
      'Final FIPS 203, the ML-KEM standard, changed the original CRYSTALS-KYBER design by adding domain separation during key generation to prevent cross-level seed misuse.',
      'Final FIPS 204, the ML-DSA standard, modified CRYSTALS-DILITHIUM by changing internal parameter sizes to fix a third-round collision security flaw and strengthen signing properties.',
      'Accredited test labs generate certificates only through the NIST Automated Cryptographic Validation Test System (ACVTS) for approved algorithms listed in NIST guidance, not draft submissions.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'european-agencies-like-bsi-anssi-insist-hybrid',
    question:
      'Why do European agencies like BSI and ANSSI insist on hybrid post-quantum certification while NIST focuses on pure FIPS algorithms?',
    answer: [
      "Germany's Federal Office for Information Security (BSI) and France's ANSSI recommend hybrid schemes, combining classical and post-quantum algorithms, because newer quantum-safe methods have less implementation maturity.",
      'European certification guidelines explain that hybrid modes require breaking both algorithms simultaneously, providing assurance against quantum computers and potential flaws in newer post-quantum mechanisms.',
      'In contrast, NIST treats hybrid schemes as temporary transition measures toward cryptographic tools that rely exclusively on standardized post-quantum algorithms.',
      'NIST still accommodates hybrid key establishment and dual signatures in FIPS 140 validation, leaving each application to weigh the added engineering complexity and performance cost.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'eucc-eidas-qualified-signature-creation-device-rules',
    question:
      'How do EUCC and eIDAS Qualified Signature Creation Device rules treat post-quantum signatures like ML-DSA and SLH-DSA?',
    answer: [
      'Under the European Union Common Criteria scheme (EUCC), Qualified Signature Creation Devices (QSCDs) for eIDAS must use algorithms listed in the Agreed Cryptographic Mechanisms catalogue.',
      'Version 3.0 of that EUCC catalogue includes both ML-DSA, a lattice-based signature, and SLH-DSA, a stateless hash-based signature, with recommended parameter sets.',
      'EUCC rules state that ML-DSA should be combined with a classical signature in hybrid mode, while hash-based SLH-DSA can be used standalone or in hybrid mode.',
      'ETSI TS 119 312, the cryptographic suite standard for eIDAS trust services, aligns with this rule by recommending hybrid ML-DSA and allowing standalone or hybrid SLH-DSA.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'fips-140-3-implementation-guidance-allow-hybrid',
    question:
      'Does FIPS 140-3 Implementation Guidance allow hybrid key establishment in approved mode?',
    answer: [
      'Yes, FIPS 140-3 Implementation Guidance D.S allows hybrid key encapsulation mechanisms, which pair an approved post-quantum key exchange with another method, in approved mode.',
      'Under Scenario 2, a module must combine an approved ML-KEM algorithm with one or more non-ML-KEM methods using a predefined set and controlled secret ordering.',
      'The module must join the shared secrets through an approved key combiner from SP 800-227, using either an SP 800-56C key derivation function or SP 800-133.',
      'If the non-ML-KEM method is non-approved, the module must restrict it strictly to the hybrid scheme rather than offering it as an independent approved service.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'fips-203-fips-204-fips-205-they',
    question: 'What are FIPS 203, FIPS 204, and FIPS 205, and how do they tie into FIPS 140-3?',
    answer: [
      "FIPS 203, FIPS 204, and FIPS 205 are NIST's post-quantum algorithm standards for ML-KEM key encapsulation, ML-DSA lattice signatures, and SLH-DSA stateless hash-based signatures.",
      "To list those approved algorithms on a FIPS 140-3 module certificate, the implementation must first pass Automated Cryptographic Validation Test System testing under NIST's CAVP.",
      'Inside the module, FIPS 140-3 Implementation Guidance 10.3.A requires built-in cryptographic algorithm self-tests and pair-wise consistency tests for ML-KEM, ML-DSA, and SLH-DSA.',
      'The validated module must also document its approved security functions and boundary in a public Security Policy under the Cryptographic Module Validation Program.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'practical-difference-fips-140-3-common-criteria',
    question:
      'What is the practical difference between FIPS 140-3 and Common Criteria for a post-quantum product?',
    answer: [
      "FIPS 140-3 validates a cryptographic module's boundary, approved algorithms, self-tests, and entropy sources, whereas Common Criteria evaluates a complete product's broader security properties.",
      'Under the U.S. and Canadian Cryptographic Module Validation Program, accredited labs verify algorithm validation under CAVP and SP 800-90B entropy documentation for federal agencies.',
      'Common Criteria evaluates a Target of Evaluation, meaning the IT product under test, against a Protection Profile and Security Target using defined Evaluation Assurance Levels.',
      'For hardware devices under schemes like EUCC, Common Criteria evaluations also test resistance to physical side-channel and perturbation fault attacks.',
    ],
  },
]

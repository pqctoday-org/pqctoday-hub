// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'algorithm-vs-module',
    id: 'passing-acvp-prove-implementation-resists-side-channel',
    question: 'Does passing ACVP prove an implementation resists side-channel attacks?',
    answer: [
      'No, passing ACVP (Automated Cryptographic Validation Protocol) test vectors does not prove resistance to timing leaks or other side-channel attacks that extract secrets from physical behavior.',
      'NIST states that ACVTS (Automated Cryptographic Validation Testing System) testing is entirely black-box, meaning NIST never receives the implementation and only compares outputs against expected answers.',
      'In FIPS 140-3 module validation, non-invasive security has no SP 800-140F test metrics yet and instead falls under Mitigation of Other Attacks.',
      'When a vendor claims a non-invasive mitigation for a module, an accredited testing laboratory inspects the design and documentation to verify that claim separately from ACVP.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'happens-production-compliance-cavp-module-certificate-become',
    question:
      'What happens to production compliance if a CAVP or module certificate becomes historical or revoked?',
    answer: [
      'FIPS 140 production compliance depends on the CMVP (Cryptographic Module Validation Program) module certificate rather than standalone CAVP certificates, and CMVP assigns Historical and Revoked statuses.',
      'CMVP moves a module certificate to the Historical list when an algorithm in its approved mode passes a transition date that CMVP identified for that move.',
      'Federal agencies should not include Historical modules in new systems, though agencies can procure them for legacy systems and make a risk determination on continuing production use.',
      'If CMVP marks a module certificate Revoked, the validation is no longer valid and may not be referenced to demonstrate FIPS 140 compliance.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'prefixed-cavp-certificate-number-like-a1234-prove',
    question: 'What is an A-prefixed CAVP certificate number like A1234, and what does it prove?',
    answer: [
      'An A-prefixed validation number identifies a NIST Cryptographic Algorithm Validation Program (CAVP) entry on CSRC, which serves as the official validation posting instead of a paper certificate.',
      'It proves an accredited laboratory tested an algorithm implementation with black-box Automated Cryptographic Validation Test System (ACVTS) vectors and NIST validated the outputs.',
      'The entry records the vendor, implementation name, version number, validation date, algorithm details, and the tested operational environment (the operating system and processor).',
      'It does not prove FIPS 140 cryptographic module compliance, because acquiring algorithm validations alone does not meet module validation requirements.',
    ],
  },
  {
    section: 'prompt-response-lifecycle',
    id: 'acvp-client-test-harness-teams-need-build',
    question: 'What is an ACVP client or test harness, and do teams need to build one?',
    answer: [
      'An ACVP client handles the Automated Cryptographic Validation Protocol with the server, while a test harness connects that client to a cryptographic module.',
      'NIST defines an ACVP client as software that exchanges JavaScript Object Notation (JSON) test vectors and results with the server using product specific methods.',
      "Teams do not need to build the protocol client from scratch because open source tools such as Google's BoringSSL ACVP client already communicate with ACVP servers.",
      'Developers instead adapt or write a wrapper, meaning thin adapter code, that feeds parsed test vectors into the cryptographic module interface and returns outputs.',
    ],
  },
  {
    section: 'prompt-response-lifecycle',
    id: 'team-get-access-nist-acvp-demo-server',
    question: 'How can a team get access to the NIST ACVP demo server?',
    answer: [
      'NIST makes its ACVTS Demo server available at no cost to any interested party for testing algorithm implementations and ACVP clients before hiring a laboratory.',
      "To request access, users email NIST's demo address, follow instructions to submit a Certificate Signing Request (CSR, a certificate application file), and receive a signed client certificate.",
      'Connecting to demo.acvts.nist.gov requires a client Transport Layer Security (TLS) certificate and a Time-based One-Time Password (TOTP, a rotating login code) from a shared secret.',
    ],
  },
  {
    section: 'prompt-response-lifecycle',
    id: 'hex-encoding-byte-ordering-bit-length-padding',
    question:
      'Why do hex-encoding, byte-ordering, and bit-length padding bugs happen when parsing ACVP JSON?',
    answer: [
      'Parsing bugs happen because ACVP JSON encodes bit strings as hexadecimal text with explicit bit lengths and algorithm-dependent byte ordering, which often differs from byte-oriented cryptographic libraries.',
      "NIST's ACVP specification states that bit strings default to big-endian order, meaning the most significant bits come first, unless an algorithm specification defines another order.",
      'For example, NIST specifies big-endian hexadecimal strings for SHA-1 and SHA-2, whereas SHA-3 uses little-endian bit order where a single-bit message is written as 01.',
      'When a bit length is not a full byte, NIST takes the most significant bits and drops lesser significant bits, whereas many libraries only hash complete bytes.',
    ],
  },
  {
    section: 'prompt-response-lifecycle',
    id: 'nist-replace-email-based-cavs-text-files',
    question: 'Why did NIST replace email-based CAVS text files with the automated ACVP protocol?',
    answer: [
      'NIST replaced the older Cryptographic Algorithm Validation System (CAVS), which used emailed and uploaded files, because growing algorithm volume outstripped available human testing resources.',
      'NIST explains that rapid cryptographic growth created a need for consistent test reporting and faster validation turnaround when products ship security vulnerability fixes.',
      "NIST's Automated Cryptographic Validation Protocol (ACVP) specification adds that the protocol enables automated testing with minimal human interaction and extensibility for new algorithms.",
    ],
  },
  {
    section: 'prompt-response-lifecycle',
    id: 'cst-laboratory-actually-during-automated-cavp-algorithm',
    question: 'What does a CST laboratory actually do during automated CAVP algorithm validation?',
    answer: [
      "NIST's testing server generates and checks test vectors automatically, but NIST does not run the tests and restricts the production server to accredited laboratories.",
      'Under NIST Handbook 150-17, the Cryptographic and Security Testing laboratory uses an independent tester outside the development team and controls the NIST-issued server key.',
      'The laboratory documents all hardware and software defining the test configuration, proves tests ran on the stated operational environment, and must be able to reproduce results.',
      'It then submits the passing test results to NIST for validation and keeps validation test records for at least five years.',
    ],
  },
  {
    section: 'test-types',
    id: 'acvp-monte-carlo-tests-execute-chained-iterations',
    question:
      'How do ACVP Monte Carlo Tests execute chained iterations and return checkpoint results?',
    answer: [
      'In an ACVP Monte Carlo Test, the client starts from an initial condition and runs chained inner computations, outputting one checkpoint per outer round.',
      'In the response JSON, the client returns those checkpoints inside a resultsArray field containing one JSON object for each outer iteration.',
      'For SHA-1 and SHA-2, each of the 100 outer rounds runs 1,000 chained hashes, outputs the message digest (md), and uses that digest as the next seed.',
      'For block ciphers, separate encryption and decryption tests start from a key, plaintext or ciphertext, and optional initialization vector (IV), recording those values in resultsArray each round.',
    ],
  },
  {
    section: 'test-types',
    id: 'difference-aft-mct-val-test-types-acvp',
    question: 'What is the difference between AFT, MCT, and VAL test types in ACVP?',
    answer: [
      'In ACVP, AFT checks normal operations, MCT runs repeated chained rounds, and VAL checks whether an implementation detects invalid data.',
      'An Algorithm Functional Test, or AFT, exercises normal operations such as encryption or decryption on single, multiple, or partial data blocks.',
      'A Monte Carlo Test, or MCT, feeds outputs into chained calculations under heavy load to expose memory leaks, resource allocation faults, and error handling bugs.',
      'In key agreement testing, a Validation Test, or VAL, supplies complete key agreements, some with deliberate errors such as changed keys, and the implementation must judge their validity.',
    ],
  },
  {
    section: 'test-types',
    id: 'rsa-key-generation-prime-testing-acvp-vectors',
    question:
      'Why do RSA key generation and prime-testing ACVP vectors take longer than symmetric ciphers?',
    answer: [
      'Public-key algorithms like RSA run much slower than symmetric-key ciphers because generating keys requires heavy arithmetic on very large numbers.',
      'Under NIST FIPS 186-5, an RSA modulus is at least 2048 bits long, built from two large prime factors of at least 1024 bits each.',
      'When RSA key generation uses probable primes, FIPS 186-5 checks candidates with repeated rounds of the probabilistic Miller-Rabin test, optionally followed by a single Lucas test.',
      'RSA operations rely on modular exponentiation, raising large integers to high powers modulo a huge number, which takes far more computation than symmetric cipher operations.',
    ],
  },
  {
    section: 'test-types',
    id: 'sha-3-shake-vectors-acvp-produce-bit',
    question: 'Why do SHA-3 and SHAKE vectors in ACVP produce bit-ordering or padding mismatches?',
    answer: [
      'SHA-3 and SHAKE ACVP vectors often fail because they use little-endian bit ordering, specific domain separation suffixes, and variable output lengths.',
      'In ACVP, every SHA-3 and SHAKE hexadecimal message uses little-endian bit order, meaning the least significant bit comes first, so a single-bit message is written as 01.',
      'NIST FIPS 202 also requires appending a two-bit 01 suffix for SHA-3 hashes and a four-bit 1111 suffix for SHAKE to separate their input domains before padding.',
      'For SHAKE extendable-output functions, which can produce outputs of any desired length, ACVP Variable Output Tests also check that implementations generate digests matching each requested output length.',
    ],
  },
  {
    section: 'test-types',
    id: 'cryptographic-test-vectors-they-called-known-answer',
    question: 'What are cryptographic test vectors, and why are they called Known Answer Tests?',
    answer: [
      'Cryptographic test vectors are fixed input sets paired with expected outputs that testers feed into an algorithm implementation to verify its accuracy.',
      'In validation testing, a testing system supplies the inputs, runs them through the implementation under test, and checks whether the returned outputs match the expected results.',
      'They are called Known Answer Tests, or KATs, because the algorithm runs on data whose correct output is already known beforehand.',
      'FIPS 140-2, the predecessor of FIPS 140-3, says the test compares the calculated output with that known answer and fails if the two do not match.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'cavp-required-common-criteria-evaluations-only-us',
    question: 'Is CAVP required for Common Criteria evaluations or only US federal FIPS?',
    answer: [
      'No, CAVP validation is not strictly a United States federal FIPS requirement, because other security assurance programs also rely on it.',
      'In Common Criteria, an international product evaluation standard, security requirement profiles from the National Information Assurance Partnership require CAVP certificates under NIAP Policy #5.',
      'Those NIAP rules specify that at least one product instance must be fully tested on a platform with cryptography mapped to a CAVP certificate.',
      'Outside the United States, the Canadian Centre for Cyber Security also recommends testing and validating cryptographic algorithm implementations under CAVP.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'passing-acvp-testing-matter-customers-outside-us',
    question: 'Does passing ACVP testing matter for customers outside the US federal government?',
    answer: [
      'Yes, passing ACVP algorithm testing can still matter outside the United States federal government for Canadian, Common Criteria, and commercial markets.',
      'The Canadian Centre for Cyber Security recommends validating cryptographic algorithm implementations under CAVP, and Canada accepts joint FIPS 140-3 module validations.',
      'Common Criteria product evaluations under the National Information Assurance Partnership also require CAVP certificates, and NIST makes FIPS 140-3 available to private and commercial organizations.',
      'Even without a formal mandate, engineering teams can use the free NIST Demo ACVTS server to verify that their algorithm implementations produce correct outputs.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'using-cavp-validated-algorithm-guarantee-entire-systems',
    question:
      "Does using a CAVP-validated algorithm guarantee that an entire system's encryption is secure?",
    answer: [
      'No, using a CAVP validated algorithm does not guarantee that the encryption of an entire application or system is secure.',
      'NIST states that CAVP does not test communication protocols for compliance, and only tests the underlying approved algorithms.',
      'NIST key management guidance warns that overall security depends on key strength, protocols, key protection, and application choices, and poor key management can compromise strong algorithms.',
      'Operational rules like unique initialization vectors, which are starting values used in authenticated encryption modes such as GCM, also matter because repeating one can enable forgery attacks.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'cavp-certificate-actually-prove-about-cryptographic-library',
    question: 'What does a CAVP certificate actually prove about a cryptographic library?',
    answer: [
      'A CAVP certificate proves only that an algorithm implementation returned correct outputs for its registered capabilities in the operational environments that were tested.',
      'For software or firmware, NIST states that the validation applies specifically to the tested binary executable file and the algorithm details listed on the validation page.',
      'Because ACVTS only checks outputs without seeing the code and NIST never receives the implementation, the certificate does not prove the overall security of the entire library.',
      'Instead, NIST describes CAVP algorithm validation as a prerequisite for broader cryptographic module validation rather than a complete security evaluation.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'difference-cavp-acvp',
    question: 'What is the difference between CAVP and ACVP?',
    answer: [
      'CAVP is the NIST Cryptographic Algorithm Validation Program, whereas ACVP is the Automated Cryptographic Validation Protocol used to run automated algorithm tests.',
      'Through CAVP, NIST validates implementations of approved cryptographic algorithms and posts passing results on its public algorithm validation lists.',
      'ACVP defines the HTTP or HTTPS transport and JavaScript Object Notation (JSON) message exchanges used to request tests and return algorithm outputs.',
      'NIST operates the Automated Cryptographic Validation Testing System (ACVTS), which implements ACVP across a free demo environment and a laboratory production environment.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'cavp-differ-from-cmvp-both-always-required',
    question: 'How does CAVP differ from CMVP, and are both always required?',
    answer: [
      'The Cryptographic Algorithm Validation Program (CAVP) tests individual cryptographic algorithms, while the Cryptographic Module Validation Program (CMVP) validates whole modules against FIPS 140-3.',
      'Both are not always required, because a vendor can obtain standalone CAVP algorithm validations without pursuing a CMVP module validation certificate.',
      'Algorithm validations alone do not satisfy FIPS 140 module requirements, though separate security evaluations such as Common Criteria can accept standalone CAVP certificates.',
      'In the reverse direction, NIST requires approved algorithms used in a module to complete CAVP validation before submitting the module to CMVP.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'cavp-validation-required-before-fips-140-3',
    question: 'Why is CAVP validation required before FIPS 140-3 module validation?',
    answer: [
      'NIST requires Cryptographic Algorithm Validation Program (CAVP) validation first because it increases assurance that each approved algorithm works correctly before the module is submitted.',
      'CAVP builds that assurance by running test inputs through the algorithm and comparing the implementation outputs with known or expected answers.',
      'To list an algorithm as an approved security function on a FIPS 140-3 module certificate, the implementation must first complete CAVP validation.',
      'The completed Cryptographic Module Validation Program (CMVP) certificate and its public Security Policy then reference those CAVP certificates as records of algorithm testing.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'nist-cavp-testing-overlap-common-criteria-cryptographic',
    question: 'Does NIST CAVP testing overlap with Common Criteria cryptographic testing?',
    answer: [
      'They overlap in practice, because U.S. Common Criteria evaluations under the National Information Assurance Partnership (NIAP) accept NIST Cryptographic Algorithm Validation Program (CAVP) certificates.',
      'Under NIAP Policy 5, CAVP certificates can satisfy specific cryptographic testing activities in a Protection Profile without repeating Common Criteria laboratory tests.',
      'However, CAVP testing does not replace other Common Criteria evaluation work, including mandatory documentation such as the product Security Target and entropy documentation.',
      'Outside the U.S. scheme, each national Common Criteria certification body decides whether NIST CAVP certificates are acceptable to show compliance.',
    ],
  },
  {
    section: 'algorithm-vs-module',
    id: 'nvlap-accredited-cstl-role-play-algorithm-validation',
    question:
      'What is an NVLAP-accredited CSTL and what role does it play in algorithm validation?',
    answer: [
      "An NVLAP-accredited Cryptographic and Security Testing Laboratory (CSTL) is an independent testing lab accredited by NIST's National Voluntary Laboratory Accreditation Program (NVLAP) to test cryptographic implementations.",
      'NVLAP provides third-party accreditation to testing and calibration laboratories, and labs must obtain accreditation under its Cryptographic and Security Testing program to participate.',
      "During algorithm validation, only NVLAP-accredited laboratories can access NIST's Production Automated Cryptographic Validation Testing System (ACVTS) server, which is the only path to official validation certificates.",
      'The laboratory performs conformance testing using ACVTS, verifies that vendor test results came from the stated operating environment, and submits the results to NIST for validation.',
    ],
  },
  {
    section: 'capability-registration',
    id: 'acvp-test-vectors-inside-prompt-json-file',
    question: 'What are ACVP test vectors and what is inside a prompt JSON file?',
    answer: [
      'Automated Cryptographic Validation Protocol (ACVP) test vectors are server-generated input datasets that a client processes and returns to the server for validation.',
      'A prompt is the JSON file sent from the server to the client defining one test vector set as inputs for testing without expected outputs.',
      'Its top level holds metadata including acvVersion, a unique numeric vsId, algorithm, mode, revision, and a testGroups array.',
      'Each test group carries shared group properties such as tgId and testType, plus a tests array of individual test cases identified by tcId.',
    ],
  },
  {
    section: 'capability-registration',
    id: 'schema-validation-errors-http-400-responses-fixed',
    question:
      'How are schema validation errors and HTTP 400 responses fixed during ACVP capability registration?',
    answer: [
      'Under the ACVP specification, server registration errors return an HTTP 400 response with a JSON message describing the formatting problem or missing field.',
      "Each algorithm entry must use lower camelCase JSON keywords and include the required properties defined in that algorithm's ACVP sub-specification.",
      'Domain fields must list valid literal values or range objects with min, max, and increment values, while prerequisites must appear in prereqVals with algorithm and valValue strings.',
      'Both error responses and HTTP 200 replies can carry JSON troubleshooting details, so checking those messages against the sub-specification identifies which fields or revisions need correction.',
    ],
  },
  {
    section: 'cross-implementation-limits',
    id: 'minor-compiler-upgrade-security-patch-require-re',
    question: 'Does a minor compiler upgrade or security patch require re-testing with ACVP?',
    answer: [
      'Yes, if a compiler upgrade or patch changes the binary file containing a software algorithm, NIST CAVP requires re-testing even when algorithm source code is unchanged.',
      'Under the NIST FIPS 140-3 Management Manual, a security patch for a vulnerability or bug requires new CAVP algorithm testing whenever the fix touches an algorithm implementation.',
      'By contrast, module changes that do not affect FIPS 140-3 security-relevant items can use the Non-Security Relevant (NSRL) revalidation path without CAVP testing.',
      "When software is recompiled without source code changes, NIST also lets vendors affirm continued module compliance in the Security Policy at the user's risk.",
    ],
  },
  {
    section: 'cross-implementation-limits',
    id: 'nists-rules-testing-one-binary-across-multiple',
    question:
      "What are NIST's rules for testing one binary across multiple CPUs and operational environments?",
    answer: [
      'NIST requires a separate CAVP (Cryptographic Algorithm Validation Program) test run for every operational environment, meaning operating system and processor combination, that will appear on the certificate.',
      'Within one processor family and microarchitecture, NIST requires more specific processor listings only when software executes differently across chips, and testing never transfers across different bit widths.',
      'When a binary uses hardware acceleration instructions like AES-NI on supported chips and software fallback elsewhere, NIST requires two test vector sets, one for each execution path.',
      "For untested processors, NIST's module program allows vendors to affirm compatibility under porting rules without retesting, though NIST makes no statement about correct operation there.",
    ],
  },
  {
    section: 'cross-implementation-limits',
    id: 'upgrading-os-kernel-compiler-without-changing-crypto',
    question:
      'Does upgrading an OS kernel or compiler without changing crypto code invalidate a CAVP certificate?',
    answer: [
      'Rebuilding with a newer compiler requires CAVP (Cryptographic Algorithm Validation Program) retesting, whereas an operating system kernel upgrade may not if the listed operating system family still applies.',
      'NIST states that software CAVP validation covers the entire binary executable or dynamic library, so any change to that binary requires retesting even when source code stays unchanged.',
      "For operating systems, NIST's CAVP FAQ requires listing the vendor and operating system family or major version, needing narrower detail only if the software executes differently.",
      "Adding a new or modified operational environment to a certificate requires new CAVP testing, though NIST's module program permits vendor affirmation on compatible operating systems without NIST assurance.",
    ],
  },
  {
    section: 'cross-implementation-limits',
    id: 'operational-environments-recorded-cavp-certificate-cpu-os',
    question:
      'How are Operational Environments recorded on a CAVP certificate, and why do CPU and OS details matter?',
    answer: [
      'A CAVP (Cryptographic Algorithm Validation Program) operational environment records the processor vendor, family, and microarchitecture together with the operating system vendor and family or major version.',
      'When virtualization or containers are used, NIST requires listing the virtual machine, hypervisor (virtualization software), or container runtime together with the host operating system and processor.',
      'The exact processor matters because software can take different execution paths for hardware acceleration instructions like AES-NI, and subtle differences can exist across processors or bit widths.',
      'The operating system matters because software implementations can behave differently across operating systems, and NIST does not allow claiming untested operating systems from a single test run.',
    ],
  },
  {
    section: 'deterministic-randomized',
    id: 'acvp-test-probabilistic-signature-algorithms-like-ecdsa',
    question:
      'How does ACVP test probabilistic signature algorithms like ECDSA or RSA-PSS when outputs vary?',
    answer: [
      'For probabilistic algorithms like ECDSA (Elliptic Curve Digital Signature Algorithm) and RSA-PSS (Probabilistic Signature Scheme), the ACVP server mathematically verifies each returned signature instead of matching fixed bytes.',
      'In ECDSA signature generation tests, the implementation signs a server message using its own randomness and returns the curve, public key, and signature for the server to validate.',
      'In RSA signature generation tests, including RSA-PSS with a configured salt length, the client generates a key pair, signs the message, and sends back signature and public key.',
      'ACVP also runs separate signature verification tests where the server sends generated signatures and the implementation must report whether each signature is valid.',
    ],
  },
  {
    section: 'evidence-provenance',
    id: 'formal-cavp-testing-needed-library-already-passes',
    question:
      'Why is formal CAVP testing needed when a library already passes unit tests and RFC vectors?',
    answer: [
      'Formal Cryptographic Algorithm Validation Program (CAVP) testing is required for FIPS 140 module validation because NIST requires every listed Approved security function to complete algorithm validation.',
      'Only testing run through an accredited laboratory on the Production Automated Cryptographic Validation Test System (ACVTS) can produce an official NIST algorithm validation certificate.',
      "Rather than relying on fixed vectors alone, ACVTS generates test cases matching the implementation's declared capabilities to check both correctness and robustness.",
      'NIST then records the validated implementation on a public validation list tied to the vendor, operational environment, validation date, and algorithm details.',
    ],
  },
  {
    section: 'negative-testing',
    id: 'aes-gcm-ecdsa-responses-fail-acvp-validation',
    question: 'Why can AES-GCM or ECDSA responses fail ACVP validation when local unit tests pass?',
    answer: [
      'ACVP validation can fail even when local unit tests pass because ACVP tests expected failure cases and edge values across every registered capability.',
      'For AES-GCM authenticated encryption, the server tests predetermined or random lengths on or off block boundaries across registered payload, initialization vector, additional authenticated data, and tag domains.',
      'For Elliptic Curve Digital Signature Algorithm (ECDSA) tests, implementations must detect invalid keys and signatures, handle pre-hashed messages in component mode, and follow deterministic nonce rules for DetECDSA.',
      'In addition, ACVP treats hexadecimal values as big endian bit strings and drops trailing lesser significant bits when only part of a byte is used.',
    ],
  },
]

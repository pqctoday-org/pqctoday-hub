// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'registry-independent',
    id: 'you-propose-new-algorithm-curve-cyclonedx-cryptography',
    question:
      'How do you propose a new algorithm or curve for the CycloneDX cryptography registry?',
    answer: [
      'Anyone can propose a new cryptographic algorithm family or elliptic curve by opening an issue or pull request in the CycloneDX specification repository on GitHub.',
      'Algorithm family requests list the family name, standardization references with URLs, naming variant patterns, the cryptographic primitive type, and usage examples.',
      'Elliptic curve requests include the curve name, standardization body, object identifier (OID), mathematical curve form, known aliases, and an authoritative specification reference.',
      'OWASP CycloneDX states that every submission undergoes community review for accuracy, consistency with existing entries, and adherence to naming conventions before publication.',
    ],
  },
  {
    section: 'registry-independent',
    id: 'cyclonedx-cryptography-registry-official-government-list-mai',
    question:
      'Is the CycloneDX cryptography registry an official government list, or who maintains it?',
    answer: [
      'No, the CycloneDX Cryptography Registry is not a government list, because it is maintained as an open industry standard rather than by a government agency.',
      'The OWASP Foundation holds copyright on the CycloneDX specification and collaborates with Ecma International, a non-governmental standards body, to advance it.',
      'Ecma International publishes CycloneDX v1.7 as the international standard ECMA-424, while Ecma Technical Committee 54 (TC54) governs ongoing standardization for software and system transparency.',
    ],
  },
  {
    section: 'registry-independent',
    id: 'cyclonedx-cryptography-registry-free-commercial-use-there',
    question:
      'Is the CycloneDX cryptography registry free for commercial use, or are there licensing fees?',
    answer: [
      'Yes, the CycloneDX Cryptography Registry data and schemas are free to use commercially without licensing fees.',
      'OWASP CycloneDX publishes the official JSON Schemas, which define the structured data rules, under the permissive Apache License 2.0.',
      'Ecma International also publishes the ECMA-424 standard under a royalty-free patent policy, allowing commercial adoption without patent royalties.',
      'However, third-party tools vary in licensing, because the CycloneDX Tool Center lists both free open-source tools and proprietary commercial products.',
    ],
  },
  {
    section: 'registry-pqc',
    id: 'cyclonedx-cbom-model-hybrid-post-quantum-schemes',
    question:
      'How does a CycloneDX CBOM model hybrid post-quantum schemes combining a classical algorithm with ML-KEM?',
    answer: [
      'A CycloneDX Cryptography Bill of Materials (CBOM) models a hybrid scheme by creating separate cryptographic-asset components for the classical algorithm, the ML-KEM algorithm, and a combiner.',
      'In CycloneDX, a combiner is an algorithm primitive that aggregates multiple candidate cryptographic primitives to produce a combined mechanism.',
      'For example, the OWASP CycloneDX CBOM guide pairs an ECDH key-agreement component and an ML-KEM-1024 key-encapsulation component with a combiner component.',
      'The BOM then links the combiner component to both constituent algorithms through a dependsOn entry in the dependencies array.',
    ],
  },
  {
    section: 'registry-pqc',
    id: 'nistquantumsecuritylevel-assigned-classical-post-quantum-alg',
    question:
      'How is nistQuantumSecurityLevel assigned for classical and post-quantum algorithms in a CycloneDX CBOM?',
    answer: [
      'The CycloneDX Cryptography Registry does not assign nistQuantumSecurityLevel; instead, CBOM producers set this integer field from 0 to 6 on each algorithm component.',
      "OWASP CycloneDX defines nistQuantumSecurityLevel using NIST's post-quantum security strength categories, where 0 means an algorithm meets none of those categories.",
      'NIST anchors categories 1 through 5 to reference symmetric and hash strengths, starting at AES-128 for category 1 and SHA-256 collision resistance for category 2.',
      'In OWASP CycloneDX CBOM examples, quantum-vulnerable public-key algorithms like ECDH receive 0, while AES-128 receives 1 and ML-KEM-1024 or ML-DSA-87 receive 5.',
    ],
  },
  {
    section: 'registry-pqc',
    id: 'matching-every-algorithm-cyclonedx-registry-make-cryptograph',
    question:
      'Does matching every algorithm to the CycloneDX registry make cryptography automatically secure and compliant?',
    answer: [
      'No, matching every algorithm to the CycloneDX Cryptography Registry only standardizes naming and classification, without guaranteeing cryptographic security or regulatory compliance.',
      'The registry intentionally includes weak and legacy algorithms such as 3DES, DES, MD5, and A5/1 so inventories can report everything actually deployed.',
      'OWASP CycloneDX explains that compliance verification requires checking approved algorithms, correct implementation, certifications, and supporting evidence such as test results or code reviews.',
    ],
  },
  {
    section: 'registry-practice',
    id: 'you-validate-cbom-algorithm-curve-names-match',
    question:
      'How do you validate that CBOM algorithm and curve names match the CycloneDX registry schema?',
    answer: [
      'Validating a CBOM against the CycloneDX 1.7 JSON Schema automatically checks algorithmFamily and ellipticCurve values against the official Cryptography Registry enumerations.',
      'In CycloneDX 1.7, both fields reference the cryptography-defs.schema.json subschema, so any specified algorithm family or elliptic curve must match an enumerated registry identifier.',
      'OWASP CycloneDX provides the cyclonedx-cli validate command, which defaults to specification version 1.7 and supports a fail-on-errors flag to break automated builds on invalid BOMs.',
    ],
  },
  {
    section: 'registry-practice',
    id: 'open-source-scanners-like-cdxgen-cbomkit-already',
    question:
      'Which open-source scanners like cdxgen or CBOMkit already emit CycloneDX 1.7 registry-compliant algorithm names?',
    answer: [
      "Both OWASP cdxgen and PQCA's CBOMkit toolset already target CycloneDX 1.7 by default when generating Cryptography Bills of Materials.",
      'OWASP cdxgen defaults to CycloneDX 1.7 and documents unified algorithm identities with post-quantum parameter sets across its source, certificate, and configuration scanners.',
      "PQCA's Sonar Cryptography plugin defaults its specVersion property to 1.7 and emits CycloneDX 1.7 algorithmFamily fields such as AES and ML-DSA in its output.",
      "PQCA's CBOMkit-theia scanner for directories and container images likewise writes CycloneDX 1.7 CBOMs by default.",
    ],
  },
  {
    section: 'registry-scope',
    id: 'curve-name-like-secp256r1-fail-cyclonedx-schema',
    question: 'Why does a curve name like secp256r1 fail CycloneDX schema validation?',
    answer: [
      'In CycloneDX 1.6 and 1.7 JSON schemas, the old curve field is an unrestricted string, so putting secp256r1 in curve does not fail schema validation itself.',
      'Validation fails when a bare name like secp256r1 is placed in the new CycloneDX 1.7 ellipticCurve field instead of a category-prefixed registry identifier.',
      'The CycloneDX 1.7 schema marks curve as deprecated and requires ellipticCurve values to match the ellipticCurvesEnum list in cryptography-defs.schema.json.',
      'In cryptography-defs.schema.json, valid entries include secg/secp256r1, nist/P-256, and x962/prime256v1 rather than an unprefixed curve name.',
    ],
  },
  {
    section: 'registry-scope',
    id: 'registry-standardize-elliptic-curve-names-like-nist',
    question:
      'How does the registry standardize elliptic curve names like NIST P-256, Curve25519, and Brainpool?',
    answer: [
      'The CycloneDX Cryptography Registry prefixes each curve name with its standardization category, writing nist/P-256, other/Curve25519, and brainpool/brainpoolP256r1 in cryptography-defs.schema.json.',
      'Rather than collapsing aliases into one single allowed value, the registry lists nist/P-256, secg/secp256r1, and x962/prime256v1 as separate valid identifiers.',
      'In cryptography-defs.json, each of those equivalent entries carries the same Object Identifier 1.2.840.10045.3.1.7 and cross-references the other two names in its aliases array.',
      "OWASP CycloneDX states that its elliptic curve definitions are sourced from the Standard Curve Database and include each curve's category, OID, algebraic form, and aliases.",
    ],
  },
  {
    section: 'registry-why',
    id: 'cyclonedx-cryptography-registry-browsed-online',
    question: 'What is the CycloneDX Cryptography Registry, and can it be browsed online?',
    answer: [
      'The CycloneDX Cryptography Registry is both a browsable webpage at cyclonedx.org/registry/cryptography and a downloadable pair of machine-readable JSON files.',
      'OWASP CycloneDX publishes the registry as authoritative algorithm family and elliptic curve definitions alongside a JSON Schema, cryptography-defs.schema.json, containing standardized enumerations.',
      'The webpage lets readers browse algorithm naming patterns, standardization references, and elliptic curve tables, while tools download cryptography-defs.json and its schema directly.',
      'OWASP CycloneDX states that both resources are designed for universal applicability and may be used independently of CycloneDX in other specifications and analysis tools.',
    ],
  },
  {
    section: 'registry-why',
    id: 'ecma-424-mean-cyclonedx-cryptography-registry-international',
    question:
      'What does ECMA-424 mean for CycloneDX, and is the Cryptography Registry an international standard?',
    answer: [
      'ECMA-424 is the Ecma International standard that ratifies the CycloneDX Bill of Materials specification, with the second edition in December 2025 defining CycloneDX v1.7.',
      'OWASP CycloneDX states that Ecma ratification aligns CycloneDX with formal international standards, following the first edition of ECMA-424 for version 1.6 in June 2024.',
      'Although ECMA-424 requires populated algorithmFamily and ellipticCurve fields to match cryptography-defs.schema.json, the Cryptography Registry itself is maintained separately rather than ratified as a separate standard.',
      'OWASP CycloneDX states that the registry evolves independently of the CycloneDX specification so new algorithms and curves can be added without specification updates.',
    ],
  },
  {
    section: 'registry-why',
    id: 'cyclonedx-create-own-cryptography-registry-instead-using',
    question:
      'Why did CycloneDX create its own Cryptography Registry instead of using IANA, NIST CSOR, or OpenSSL?',
    answer: [
      'Existing catalogs each cover only one slice of cryptography, so none provides a single unified naming list across all libraries, protocols, and curves.',
      'NIST states that its Computer Security Objects Register (CSOR) registers only NIST-approved cryptographic algorithms and skips algorithms with externally assigned OIDs.',
      "IANA states that its protocol registries track codes and numbers for Internet protocols, while OpenSSL's default provider documents implementations specific to OpenSSL.",
      'OWASP CycloneDX created the Cryptography Registry to fix inconsistent naming across tools and organizations, combining algorithm families with Standard Curve Database curves in one machine-readable schema.',
    ],
  },
  {
    section: 'registry-why',
    id: 'could-inconsistent-algorithm-naming-hide-broken-cipher',
    question: 'Could inconsistent algorithm naming hide a broken cipher during a breach or audit?',
    answer: [
      'Yes, inconsistent algorithm naming can hide weak or broken ciphers during audits or incident response because automated policy checks miss unnormalized aliases.',
      'OWASP CycloneDX states that inconsistent naming and classification across tools and organizations hindered policy enforcement, post-quantum readiness assessments, and meaningful cross-organizational analysis.',
      'OWASP CycloneDX explains that security level depends on knowing the exact algorithm variant rather than only a family name, distinguishing weak SHA1 from HMAC-SHA1.',
      'Consistent variant names and properties allow automated CBOM analysis to identify deprecated algorithms and weak implementations that could compromise security.',
    ],
  },
]

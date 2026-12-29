// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PqcImplementationSecurity module (LM-081).
 * New module: do not set lastReviewed until an editorial review entry exists in revisions.jsonl.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0, NIST_DEPRECATION } from '@/data/regulatoryTimelines'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'pqc-implementation-security',
  version: '1.0.0',
  lastEdited: '2026-12-28',

  standards: [
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('FIPS 202'),
    getStandard('FIPS-140-3-STANDARD'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('NIST-SP-800-140F'),
    getStandard('ISO-IEC-19790-2012'),
    getStandard('CIR-EU-2024-482-EUCC-Cybersecurity-Certification-Scheme'),
    getStandard('NIST IR 8547'),
    getStandard('NIST SP 800-227'),
    getStandard('PROACT-2025-SCA-Lattice-PQC'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ACVP-ML-KEM-JSON-Specification'),
    getStandard('Application-Specific-Power-Side-Channel-Attacks-and-Counterm'),
    getStandard('CMVP-MGMT-MANUAL'),
    getStandard('Differential-Fault-Attacks-on-Deterministic-Lattice-Signatur'),
    getStandard('FIPS-197'),
    getStandard('KyberSlash-Exploiting-secret-dependent-division-timings-in-K'),
    getStandard('Masking-Kyber-First-and-Higher-Order-Implementations'),
    getStandard('NIST-Cryptographic-Algorithm-Validation-Program-CAVP'),
    getStandard('Navigating-Floating-Point-Challenges-in-the-Post-Quantum-Dig'),
    getStandard('RFC-10024'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    {
      label:
        'FIPS 140-2 moved to Historical status; US federal agencies should not use these modules in new systems',
      year: 2026,
      source: 'NIST CMVP (Sept 2026)',
    },
    {
      label: 'CNSA 2.0 required in new NSS acquisitions',
      year: CNSA_2_0.networkingRequired,
      source: 'CNSA 2.0 FAQ v2.2 (Oct 2026)',
    },
    {
      label: 'NIST: deprecate quantum-vulnerable public-key cryptography (RSA, ECC)',
      year: NIST_DEPRECATION.deprecateClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
    {
      label: 'NIST: disallow classical public-key cryptography',
      year: NIST_DEPRECATION.disallowClassical,
      source: 'NIST IR 8547 (final, Oct 2026)',
    },
  ],

  narratives: {
    overview:
      'PQC Implementation Security & Side-Channel Resistance equips developers, cryptographic researchers, and certification engineers to identify and mitigate physical and microarchitectural leakage in FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA) implementations. Passing ACVP functional known-answer tests only proves mathematical correctness — production security requires constant-time execution, compliant Fujisaki-Okamoto implicit rejection, appropriately budgeted masking and fault countermeasures, and rigorous TVLA, FIPS 140-3, and EUCC evaluation evidence.',
    constantTimePqc:
      'Post-quantum lattice schemes introduce distinct timing side channels compared to RSA and ECC. KyberSlash showed that dividing by q = 3329 during ML-KEM message compression can leak secret key bits over many decapsulation calls, when the compiler emits a hardware division instruction (DIV/SDIV) whose time depends on the input. Whether a compiler emits such an instruction depends on the compiler, its options and the target. In ML-DSA signing, which norm check or coefficient caused a rejection is safe to reveal, but branching on the value or sign of a secret-dependent coefficient, or indexing lookup tables with secret data, can leak secrets. Constant-time Barrett or Montgomery multiply-shift reductions, branchless bound masks, and disassembly-level compiler verification are the defenses.',
    foImplicitRejection:
      'FIPS 203 ML-KEM.Decaps relies on the Fujisaki-Okamoto (FO) transform to achieve IND-CCA2 security. After decrypting c to candidate message m′, decapsulation re-encrypts m′ to c′ and compares c against c′ in constant time. On mismatch, ML-KEM.Decaps does not return an error: FIPS 203 keeps the reject result secret and returns a pseudorandom key K̄ = J(z || c) derived from the secret implicit-rejection seed z. Modules should also compare and select in constant time, for example with a conditional move (cmov), as NIST SP 800-227 recommends to resist timing attacks. Any timing delta, early-exit memcmp, or distinct API error turns decapsulation into a chosen-ciphertext oracle.',
    maskingAndFaults:
      'Embedded targets, HSMs, and smart cards exposed to physical power, electromagnetic (EM), or fault-injection (FI) adversaries require countermeasures beyond constant-time software. Linear operations such as the Number Theoretic Transform (NTT) mask cheaply with arithmetic shares, whereas non-linear steps — arithmetic-to-Boolean (A2B/B2A) conversions, centered binomial sampling, rejection checks, and the Keccak/SHAKE (FIPS 202) Chi layer — dominate cycle, RAM, and fresh-randomness budgets. Against clock/voltage glitches and laser faults, verify-after-sign catches only faults that make a signature invalid: it does not protect SLH-DSA (RFC 9814), where signing twice with the same randomness and comparing the results is an effective countermeasure, and ML-DSA also needs nonce checks and redundant computation. Hedged signing, the default, is preferred over deterministic signing. Random operation shuffling targets single-trace side-channel attacks. Published research reports that masked and shuffled implementations may still be attacked, so test the real device.',
    tvlaAndCertification:
      'Test Vector Leakage Assessment (TVLA) applies Welch’s t-test between fixed and random input trace sets; exceeding |t| > 4.5 flags statistically significant side-channel leakage with high confidence, but TVLA is a screening test — a failure indicates leakage without by itself quantifying key-recovery complexity, and a pass on first-order univariate tests does not rule out higher-order, multivariate, or template attacks. For certification, FIPS 140-3 non-invasive attack mitigation references ISO/IEC 19790 and NIST SP 800-140F (which currently lists “No additional requirements at this time”), so a certificate does not by itself show side-channel resistance; claimed mechanisms fall under section 7.12 (Mitigation of other attacks). EUCC (Commission Implementing Regulation (EU) 2024/482) covers AVA_VAN.3 to AVA_VAN.5 at assurance level “high”; hardware that must resist the strongest attackers is evaluated at AVA_VAN.4 or AVA_VAN.5.',
    workshopSummary:
      'Four interactive steps: (1) Timing Leak Inspector comparing vulnerable vs. constant-time ML-KEM and ML-DSA code patterns with verification tooling; (2) FO Implicit Rejection Lab stepping through valid vs. tampered ML-KEM.Decaps traces and broken error-oracle behavior; (3) Masking & Fault Cost Explorer examining illustrative order-of-magnitude cycle, RAM, and randomness trade-offs across masking orders and fault defenses; (4) TVLA & Certification Evidence Scope checklist enforcing Yes/No/Unknown triage where unanswered items never imply low exposure.',
    relatedStandards:
      'FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), FIPS 202 (SHA-3 / SHAKE), FIPS 140-3 (ISO/IEC 19790:2012, NIST SP 800-140F, FIPS 140-3 IG; ISO/IEC 19790:2025 is a newer edition that FIPS 140-3 does not use), EUCC CIR (EU) 2024/482 (level “high”: AVA_VAN.3 to AVA_VAN.5), NIST SP 800-227 (KEM Recommendations), NIST IR 8547.',
  },
}

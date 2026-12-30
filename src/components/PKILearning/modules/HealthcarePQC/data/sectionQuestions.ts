// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'device-safety',
    id: 'crypto-agility-connected-medical-devices-regulators-emphasiz',
    question:
      'What is crypto-agility in connected medical devices, and why do regulators emphasize it?',
    answer: [
      'Crypto-agility in a connected medical device means being able to replace and adapt cryptographic algorithms in its software, firmware, and protocols while preserving security and ongoing operation.',
      'NIST CSWP 39-upd1 defines crypto agility as replacing and adapting algorithms across protocols, applications, software, hardware, firmware, and infrastructures while preserving security and ongoing operations.',
      'Government bodies such as NIST emphasize it because future quantum computers threaten classical public-key cryptography, which makes migration to quantum-resistant algorithms urgent.',
      'IETF constrained-device guidance adds that field-deployed devices require periodic firmware upgrades to patch vulnerabilities and introduce new cryptographic algorithms safely over their service lives.',
    ],
  },
  {
    section: 'device-safety',
    id: 'new-wearable-insulin-pump-hardware-prepare-post',
    question:
      'How can new wearable insulin pump hardware prepare for post-quantum algorithms later?',
    answer: [
      'Designers can prepare new wearable pump hardware by provisioning extra RAM, flash, and processor headroom for larger post-quantum keys and signatures, plus SHA-3 and SHAKE hashing support.',
      'NIST FIPS 204 specifies that ML-DSA relies on the SHAKE128 and SHAKE256 hash functions, while IETF constrained-device guidance warns that PQC demands more RAM, flash, and processing power.',
      'NIST CSWP 39-upd1 notes that separating cryptographic operations from core system logic through an abstraction layer is essential for supporting future algorithm changes.',
      'NIST SP 800-193 describes authenticated firmware updates that may also check version numbers, and IETF RFC 9958 notes that larger post-quantum messages can require fragmentation logic.',
    ],
  },
  {
    section: 'device-safety',
    id: '15-year-medical-device-firmware-signing-use',
    question:
      'Should 15-year medical device firmware signing use ML-DSA, SLH-DSA, or stateful LMS?',
    answer: [
      'IETF RFC 10033 recommends stateless schemes like ML-DSA or SLH-DSA for most applications, reserving stateful LMS for tightly controlled hardware signing environments.',
      'IETF constrained-device guidance notes that lattice-based ML-DSA signs and verifies much faster with smaller signatures than SLH-DSA, fitting a wider range of constrained devices.',
      'Stateless hash-based SLH-DSA avoids state tracking and relies on well-understood hash-function security, but its slow operations and large signatures limit suitability on constrained hardware.',
      'Stateful hash-based LMS offers fast, compact verification for constrained bootloaders, but NIST SP 800-208 requires dedicated hardware modules that never export private keys or reuse one-time keys.',
    ],
  },
  {
    section: 'device-safety',
    id: 'could-future-quantum-computer-forge-software-update',
    question: 'Could a future quantum computer forge a software update for an implanted pacemaker?',
    answer: [
      'Only if the pacemaker relies on quantum-vulnerable classical signatures like RSA or ECDSA and an attacker can physically or wirelessly deliver the forged update.',
      'IETF constrained-device guidance warns that a future cryptographically relevant quantum computer could break traditional RSA or ECDSA firmware signatures and let attackers distribute malicious updates.',
      'The UK National Cyber Security Centre similarly notes that such a quantum computer would let an attacker forge signed information in the future.',
      "However, as CISA medical advisory ICSMA-17-241-01 shows for Abbott radio-frequency pacemakers, exploiting an implant's wireless weaknesses required an attacker to be nearby.",
    ],
  },
  {
    section: 'device-safety',
    id: 'have-side-channel-attacks-been-demonstrated-against',
    question:
      'Have side-channel attacks been demonstrated against ML-KEM and ML-DSA on embedded microcontrollers?',
    answer: [
      'Yes, laboratory power-analysis attacks have recovered ML-KEM (key encapsulation) and ML-DSA (digital signature) secret keys on ARM Cortex-M4 microcontrollers, a common embedded medical processor class.',
      'IACR ePrint 2026/2137 showed that a single power trace from an optimized pqm4 ML-KEM implementation on an ARM Cortex-M4 leaks enough information to break key generation.',
      'For ML-DSA on ARM Cortex-M4, IACR ePrint 2025/582 recovered private keys in under 30 traces, and ePrint 2026/2643 achieved single-trace key recovery in 99% of attacks.',
      'IETF constrained-device guidance and NIST FIPS 204 therefore emphasize side-channel countermeasures, including hedged signing with fresh randomness alongside masked, constant-time implementations.',
    ],
  },
  {
    section: 'device-safety',
    id: 'happens-power-loss-corrupts-lms-xmss-state',
    question: 'What happens if a power loss corrupts an LMS or XMSS state counter?',
    answer: [
      "The device bootloader holds no state counter, but a power loss on the manufacturer's signing system can cause one-time key reuse and allow signature forgery.",
      'IETF RFC 10033 explains that verifiers need no state management, whereas obtaining two signatures for different messages from one reused one-time key makes forgeries computationally feasible.',
      'NIST SP 800-208 warns that if a signing module loses power before writing the state update to non-volatile memory, the same one-time key could be reused after restart.',
      'To prevent this, NIST SP 800-208 requires dedicated hardware modules to update non-volatile memory before exporting each signature, and RFC 10033 mandates state transitions survive power loss.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'quantum-computing-threaten-wrapped-aes-256-keys',
    question:
      'How does quantum computing threaten wrapped AES-256 keys protecting genomic datasets?',
    answer: [
      'AES-256 symmetric encryption resists known quantum brute force, yet quantum-vulnerable public-key algorithms used to wrap or exchange those data keys expose stored files.',
      "IETF RFC 9958 explains that Grover's algorithm poses a smaller risk to symmetric ciphers, whereas Shor's algorithm breaks public-key schemes like RSA and elliptic-curve cryptography.",
      'Amazon Web Services notes that using public-key algorithms to negotiate or protect a shared symmetric key creates a risk of compromising that symmetric key.',
      'NIST IR 8547 warns that adversaries can harvest encrypted long-lived medical data today and decrypt it once a cryptanalytically relevant quantum computer arrives.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'hospitals-re-encrypt-old-ehr-backup-tapes',
    question:
      'Should hospitals re-encrypt old EHR backup tapes now or focus on network traffic first?',
    answer: [
      'Protecting network traffic in transit is the immediate priority, while offline backup archives encrypted with 256-bit symmetric ciphers generally do not need immediate re-encryption.',
      'NIST IR 8547 identifies Transport Layer Security (TLS), the protocol encrypting network traffic, as an early priority because data in transit faces harvest now, decrypt later collection.',
      'Amazon Web Services reports focusing first on encryption in transit rather than data at rest, noting that 256-bit symmetric encryption at rest does not require re-encrypting existing data.',
      'Amazon Web Services adds that symmetric keys become vulnerable when classical public-key algorithms negotiate or protect them, so archives with asymmetrically wrapped keys still need review.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'post-quantum-crypto-agility-clauses-belong-medical',
    question:
      'What post-quantum and crypto-agility clauses belong in medical device procurement RFPs?',
    answer: [
      'Medical device requests for proposals can require embedded cryptographic inventories, dated post-quantum roadmaps, upgradeable cryptography across the service life, and signed firmware updates.',
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography and roadmaps detailing post-quantum testing, integration timelines, and contract commitments for upgrades.',
      'OWASP CycloneDX defines a Cryptography Bill of Materials (CBOM) to discover, manage, and report cryptographic assets alongside a Software Bill of Materials (SBOM).',
      'FDA premarket guidance recommends current NIST cryptographic standards expected to remain strong throughout the device service life and cryptographically authenticated firmware and software updates.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'fda-expect-premarket-cybersecurity-submissions-total-product',
    question:
      'What does the FDA expect in premarket cybersecurity submissions for total product lifecycle planning and post-quantum roadmaps?',
    answer: [
      "The FDA's February 2026 premarket cybersecurity guidance does not require a formal post-quantum roadmap, focusing instead on total product lifecycle security and strong, updateable cryptography.",
      'FDA recommends using a Secure Product Development Framework (SPDF) and submitting system threat modeling, cybersecurity risk assessments, and a Software Bill of Materials (SBOM).',
      'To support ongoing updates across the device lifecycle, FDA recommends an updateability and patchability view detailing end-to-end software update deployment.',
      'FDA also recommends current NIST cryptographic standards expected to remain strong throughout the device service life while avoiding deprecated or disallowed algorithms.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'post-quantum-x-509-certificate-chains-work',
    question:
      'How do post-quantum X.509 certificate chains work in mutual TLS between EHR servers and health information exchanges?',
    answer: [
      'In mutual Transport Layer Security (TLS), both the hospital server and exchange client present X.509 certificate chains, multiplying post-quantum handshake size and requiring upgraded certificate authorities.',
      'IETF RFC 9846 specifies that a TLS 1.3 server can request a client certificate, requiring the client to prove key ownership with its own CertificateVerify signature.',
      'IETF RFC 9881 and RFC 9909 standardize pure ML-DSA and SLH-DSA X.509 certificates, while RFC 10073 defines composite certificates pairing ML-DSA with a classical signature.',
      'IETF RFC 10073 warns that composite certificates provide no backwards compatibility with un-upgraded systems, and Amazon Science notes kilobyte-sized ML-DSA keys and signatures inflate TLS handshakes.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'hospital-network-invest-quantum-key-distribution-fiber',
    question:
      'Should a hospital network invest in Quantum Key Distribution fiber links or use software post-quantum cryptography?',
    answer: [
      'National cybersecurity agencies favor software-based post-quantum cryptography (PQC) over Quantum Key Distribution (QKD), a physics-based fiber key exchange, for practical network deployments.',
      'European cybersecurity agencies including ANSSI and BSI explain that QKD requires specialized single-photon hardware and suffers exponential fiber signal loss that limits transmission distances.',
      'The UK National Cyber Security Centre states that QKD provides no authentication to verify communicating parties, so it must still be paired with other cryptographic services.',
      'The UK agency concludes that PQC is the best mitigation against quantum threats and recommends that non-government sectors not rely solely on QKD.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'realistic-first-steps-post-quantum-readiness-at',
    question:
      'What are realistic first steps for post-quantum readiness at a small rural hospital?',
    answer: [
      'CISA, NSA, and NIST advise starting with a cryptographic inventory of critical systems and sensitive data, then asking technology vendors for their post-quantum migration roadmaps.',
      'The UK National Cyber Security Centre advises organizations that rely on managed service providers to confirm those providers are assessing and planning upgrades for standard services.',
      'For unpatchable medical devices, NIST SP 1800-8 describes isolating clinical equipment with network segmentation and firewalls to manage and control network traffic.',
      'NIST SP 800-66 Revision 2 also points small healthcare organizations to the Health Industry Cybersecurity Practices (HICP) small-organization guide for practical cybersecurity controls.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'encrypting-patient-records-aes-256-make-hospital',
    question:
      'Does encrypting patient records with AES-256 make a hospital completely quantum-safe?',
    answer: [
      'No, encrypting patient records with AES-256 does not make a hospital completely quantum-safe, because AES-256 only covers symmetric encryption using a shared secret key.',
      'NIST IR 8547 explains that NIST-approved symmetric algorithms with at least 128 bits of classical security, including AES-256, are significantly less vulnerable to known quantum attacks.',
      "However, RFC 9958 notes that quantum computers running Shor's algorithm could break widely used public-key algorithms like RSA and Elliptic Curve Cryptography (ECC).",
      'Because RSA and ECC still protect key agreement, key transport, and digital signatures around encrypted records, organizations still need to migrate those public-key systems.',
    ],
  },
  {
    section: 'healthcare-migration',
    id: 'ml-kem-hybrid-key-exchanges-work-tls',
    question:
      'How do ML-KEM hybrid key exchanges work in TLS 1.3 without breaking older SMART on FHIR mobile clients?',
    answer: [
      'For SMART on FHIR apps over Transport Layer Security (TLS) 1.3, hybrid key exchange combines classical and ML-KEM secrets while allowing fallback for older clients.',
      'RFC 10024 defines three TLS 1.3 hybrid mechanisms, including X25519MLKEM768 and SecP256r1MLKEM768, that combine classical elliptic-curve Diffie-Hellman with the post-quantum ML-KEM algorithm.',
      'RFC 9954 explains that each hybrid combination is advertised as a NamedGroup in supported_groups, and the two shared secrets are concatenated into the TLS 1.3 key schedule.',
      'RFC 9954 adds that a hybrid-aware server and a non-hybrid-aware client establish a standard non-hybrid shared secret when fallback is permitted, keeping older mobile apps working.',
    ],
  },
  {
    section: 'pharma-ip',
    id: 'current-encrypted-archives-safe-clinical-trial-records',
    question:
      'Are current encrypted archives safe for clinical trial records that need 25 years of confidentiality?',
    answer: [
      'Encrypted clinical trial archives may stay safe for 25 years only if quantum-resistant symmetric encryption like AES-256 protects both the stored records and their encryption keys.',
      'NIST IR 8547 explains that NIST-approved symmetric algorithms with at least 128 bits of classical security, including AES-256, are significantly less vulnerable to known quantum attacks.',
      "However, RFC 9958 notes that quantum computers running Shor's algorithm could break RSA and Elliptic Curve Cryptography (ECC) used for key transport and key agreement.",
      'CISA, NSA, and NIST also warn that attackers can harvest encrypted data today and decrypt long-lived records once a cryptanalytically relevant quantum computer arrives.',
    ],
  },
]

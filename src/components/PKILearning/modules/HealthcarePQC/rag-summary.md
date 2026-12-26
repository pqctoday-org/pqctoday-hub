# Healthcare PQC — Module Summary

## Overview

Intermediate-level module (60 min, 5 workshop steps) covering post-quantum cryptography migration for the healthcare industry — a sector with the highest density of irreplaceable biometric data, long data retention requirements (PHI, genomic records), life-critical medical device security, and complex regulatory obligations under HIPAA, GDPR Article 9, and FDA cybersecurity guidance.

## Key Topics

- **Biometric data profiles and irreplaceability**: Healthcare holds uniquely irreplaceable biometric data — unlike passwords, biometrics cannot be rotated when compromised. PQC protection priority is driven by replaceability and lifetime sensitivity:
  - Fingerprint (512 B template, irreplaceable — unique ridge patterns, recommend ML-KEM-768 + ML-DSA-65)
  - Iris (256 B template, irreplaceable — stable for life, unique per person, ML-KEM-768 + ML-DSA-65)
  - Facial Geometry (2,048 B template, irreplaceable — the face cannot be reissued, although template protection may make a stored template revocable, ML-KEM-768 + ML-DSA-65)
  - Voiceprint (4,096 B template, irreplaceable — voice patterns change gradually with age but remain matchable for 20+ years; compromised voiceprints enable long-term spoofing of voice-authenticated medical commands, ML-KEM-768 + ML-DSA-44)
  - DNA-SNP profile (5 MB genomic data, truly irreplaceable — single lifetime record, highest risk, ML-KEM-1024 + ML-DSA-87)
  - Retinal scan (384 B template, irreplaceable — vessel patterns are stable and unique, ML-KEM-768 + ML-DSA-65)
- **Pharmaceutical IP and HNDL risk windows**: Drug compound structures (a sample 20-year confidentiality period, not the patent term — data encrypted today with quantum-vulnerable key establishment is HNDL-exposed for that period), clinical trial data (FDA 21 CFR Part 11 governs electronic records and signatures and requires audit trails to be kept at least as long as the records they cover; the retention period itself comes from the applicable predicate rule — for IND investigators, 21 CFR 312.62(c): 2 years after the marketing application is approved, or 2 years after the investigation is discontinued and FDA is notified — plus sponsor, jurisdiction and contract terms, such as the EU Clinical Trials Regulation 536/2014 Art. 58 minimum of 25 years for the trial master file; determine the period before sizing HNDL exposure), genomic research datasets (participant-linked data stays sensitive for the participant's lifetime and affects relatives, among the longest HNDL exposures in healthcare; the Patient Privacy Mapper uses an illustrative 100-year planning lifetime; it is not a universal requirement)
- **Patient privacy regulatory landscape**: HIPAA Security Rule (45 CFR § 164.312 — encryption and decryption of electronic PHI under the access-control standard, and encryption of electronic PHI in transmission, are each an "addressable" implementation specification: implement it if reasonable and appropriate, or document why not and implement an equivalent alternative measure if reasonable and appropriate), the 18 identifiers to remove for HIPAA safe-harbor de-identification (45 CFR § 164.514(b)(2)), GDPR Article 9 special category data (biometric and genetic data may be processed only under an Article 9(2) condition such as explicit consent, health-care provision or research, with appropriate safeguards), GDPR Right to Erasure (Article 17) conflicts with blockchain-based health record immutability, a 6-year retention requirement for HIPAA compliance documentation such as policies, procedures and risk assessments (45 CFR § 164.316(b)(2)); how long the medical records themselves are kept is set by state law and is often longer. HIPAA also keeps a deceased person's health information protected for 50 years after death (45 CFR § 164.502(f)); this limits use and disclosure and is not a retention period
- **Medical device security**: FDA premarket cybersecurity guidance (current edition 3 February 2026, first issued September 2023 — nonbinding recommendations, including cryptography that is expected to stay cryptographically strong throughout the service life of the device; the guidance does not name quantum computers or PQC algorithms). Section 524B of the FD&C Act separately requires sponsors of "cyber devices" — devices that include software, can connect to the internet and could be vulnerable to cybersecurity threats — to submit a plan to monitor, identify and address postmarket vulnerabilities (including coordinated vulnerability disclosure), to design, develop and maintain processes and procedures that give reasonable assurance that the device and related systems are cybersecure, and to provide a software bill of materials (SBOM), in 510(k), PMA, PDP, De Novo and HDE submissions. IEC 62443-4-2 (component-level security for medical OT), connected devices with long service lives, such as implanted pacemakers (sample 12 years) with a very small power budget and insulin pumps (sample 7 years, mostly worn) whose BLE pairing must migrate. Post-market: under section 524B(b)(2)(A) of the FD&C Act, manufacturers of cyber devices must make updates and patches available for known unacceptable vulnerabilities on a reasonably justified regular cycle.
- **Hospital information systems**: EHR/EMR systems (HL7 FHIR R4/R5 API security — OAuth 2.0 + SMART on FHIR, token signing must migrate to ML-DSA), DICOM medical imaging (no DICOM supplement adding PQC digital signature support exists yet — DICOM Supplement 217 is titled "Neurophysiology Waveforms" and is unrelated; DICOM PS3.15's digital signature profiles, including the Structured Report profile used for reports, are RSA profiles, so a post-quantum signature needs a new profile in the standard), telehealth TLS sessions (encryption in transit is an addressable HIPAA specification — TLS 1.3, specified in RFC 9846, with an ML-KEM hybrid key agreement as defined in RFC 10024, for video conferencing APIs), pharmacy dispensing systems (barcode/NFC verification, label authentication with ML-DSA-44). In the US, the ONC health IT certification criteria for certified EHR software that cover end-user device encryption, integrity and trusted connection (§ 170.315(d)(7)–(d)(9)) refer to NIST-approved encryption and SHA-2 or stronger hashing and name no post-quantum algorithm
- **HIPAA compliance and PQC timeline**: The HIPAA Security Rule in force (45 CFR Part 164 Subpart C, eCFR text current to 23 September 2026) names no encryption algorithms and sets no post-quantum date; HHS lists OCR's proposed rewrite of it separately from the rule in effect (HHS page last reviewed 7 August 2026), so plan migration phases against your own risk and treat any specific HIPAA year you see quoted as a guess. The January 2025 proposed rule is not in force: it would remove the split between "addressable" and "required" specifications and require encryption of ePHI, with limited exceptions, and its preamble mentions quantum computing as a new technology. Covered entities and business associates face OCR audits, so a documented migration plan helps show that quantum risk was assessed.
- **Data retention vs. HNDL intersection**: Illustrative planning lifetimes, including a 100-year genomic example, are not universal retention requirements — any asymmetrically encrypted data retained beyond the CRQC horizon is vulnerable to retrospective decryption. Forward secrecy alone does not protect archived records encrypted to long-lived RSA/ECDH public keys; re-encryption of archived data at rest with ML-KEM-derived keys is required. Re-wrapping protects what is stored from now on, not copies an attacker already holds, which is why new data moves first.

## Workshop Steps

1. **BiometricVaultAssessor** — Inventory biometric data types by replaceability tier, template size, and storage system; map each to recommended ML-KEM/ML-DSA variant; calculate vault re-keying scope and harvest-now-decrypt-later exposure from record count, template size and a selectable CRQC year
2. **PharmaIPCalculator** — A fictional sample, not a standard or forecast: one AES-256-GCM record per compound whose content key is protected by RSA-2048, a pre-shared AES-256 key, or X25519 + ML-KEM-768; shows total value and the part tied to the path an assumed future recorded-ciphertext decryption would expose as two separate figures, with no probability and no predicted loss; R&D time saved is the sum of visible, editable fictional steps; patent and exclusivity dates are shown apart from the confidentiality period
3. **PatientPrivacyMapper** — Explore ten patient-record categories, from pediatric EHR to genomic data, with sample planning lifetimes, harvest-now-decrypt-later exposure and stigma factors; count how many selected categories outlast an assumed CRQC year; run one ML-KEM-1024 known-answer check and functional checks of ML-DSA-65 and AES-GCM
4. **DeviceSafetySimulator** — Browse hypothetical connected medical devices, from a pacemaker upward, with quantum attack scenarios rated by patient impact and declared post-quantum algorithm feasibility against each device's RAM and flash; its PQC readiness checklist is module-authored, derived from FDA's service-life cryptography recommendation
5. **HospitalMigrationPlanner** — Score a seven-layer hospital network, from patient portal to research and genomics, group the layers into migration phases, set a posture and endpoint count per layer to get an illustrative budget, and compare with compliance milestones

## Key Data Points

- DNA-SNP genomic data: 5 MB per patient, truly irreplaceable — requires ML-KEM-1024 (strongest PQC KEM) + ML-DSA-87 for any genomic database that may be retained 50+ years
- Retinal scan template: 384 B; irreplaceability = highest protection tier despite small size
- DICOM image study size: 50 MB–500 MB per study; ML-DSA-65 signature (3,309 B) adds negligible overhead (<0.01%) to study payload
- HL7 FHIR API token: JWT signed with RS256 (RSA-2048) — plan the move to ML-DSA-44 (ML-DSA-44, ML-DSA-65 and ML-DSA-87 are registered for JOSE and COSE in RFC 9964, May 2026); an interim change to ES384 (ECDSA P-384) does not reduce quantum exposure
- Implantable device power budget (a planning assumption, not a measurement): a pacemaker-class device has a very small power budget; this module assesses firmware signature checks there, and assesses ML-KEM-512 on the insulin delivery system instead
- PHI re-encryption scope (assuming about 7 years of retained records; state medical-record rules vary): an assumed 10 million records a year for 7 years is 70 million records; about 17 GiB of RSA-2048-wrapped keys today (256 B each) becomes about 74 GiB if each record gets its own ML-KEM-768 encapsulation (1,088 B ciphertext plus a 40 B AES-KW wrapped key); operational planning is required for batch re-wrapping
- GDPR Article 83 fines: up to €20M or 4% of worldwide annual turnover, whichever is higher, for Article 9 (special category data) infringements; up to €10M or 2% for security (Article 32) failures
- Genomic HNDL example: an illustrative 100-year confidentiality lifetime starting in 2026 extends through 2126. Compare the selected lifetime, migration time and threat-horizon assumption; this example does not establish a universal retention requirement or mandate a particular migration decision

## Standards Referenced

- HIPAA Security Rule (45 CFR Part 164) — PHI encryption standards and administrative safeguards
- GDPR Articles 9, 17, 32 — Special category data, Right to Erasure, technical security measures
- FDA Cybersecurity in Medical Devices guidance (current edition 3 February 2026, first issued September 2023) — nonbinding recommendations for premarket submissions, including cybersecurity management plans for vulnerabilities found after release; FD&C Act section 524B for cyber-device submissions
- IEC 62443-4-2 — Security for Industrial Automation and Control Systems: Component Requirements
- HL7 FHIR R4/R5 — Fast Healthcare Interoperability Resources (API security)
- RFC 9846 — The Transport Layer Security (TLS) Protocol Version 1.3 (July 2026)
- RFC 10024 — Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3 (August 2026)
- ONC health IT certification criteria § 170.315(d)(7) end-user device encryption, (d)(8) integrity, (d)(9) trusted connection
- DICOM PS3.15 — Digital signature profiles (RSA only; no PQC signature supplement exists yet)
- NIST SP 800-111 — Guide to Storage Encryption Technologies for End User Devices
- FIPS 203 (ML-KEM) — key encapsulation for PHI archive re-encryption and FHIR API session keys
- FIPS 204 (ML-DSA) — digital signatures for DICOM radiology reports and FHIR audit logs
- FIPS 205 (SLH-DSA) — stateless signing for long-lived genomic data provenance records
- 21 CFR Part 11 — Electronic Records and Electronic Signatures (FDA audit trail integrity)
- NIST SP 800-66 Rev. 2 — Implementing the HIPAA Security Rule

## Cross-References

- `data-asset-sensitivity` — PHI and genomic data sensitivity classification (GDPR/HIPAA mapping)
- `kms-pqc` — hospital KMS for PHI archive re-encryption key management
- `hsm-pqc` — HSM-protected signing keys for DICOM report signing and FHIR token issuance
- `iot-ot-pqc` — connected medical device and implantable device PQC constraints
- `digital-id` — patient identity verification, mDL integration for clinical authentication
- `tls-basics` — telehealth TLS 1.3 migration and FHIR API transport security
- `compliance-strategy` — HIPAA/GDPR compliance framework integration for PQC migration documentation
- Quiz: 15 questions (hpqc-001 through hpqc-015)

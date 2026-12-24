# PQC 101: Introduction to Post-Quantum Cryptography

## Overview

PQC 101 is the introductory learning module for PQC, updated for late 2026. It explains why current public-key algorithms (RSA, Diffie-Hellman (DH), ECDH, ECDSA, and EdDSA) are vulnerable to a sufficiently large, fault-tolerant quantum computer, introduces the NIST PQC standards, summarizes the 2026 policy and advisory shifts, and outlines a practical starting order. The lesson is organized into seven sections: Quantum Threat, The Building Blocks, PQC Algorithms, Why the pace changed in 2026, Global Migration Timeline, Organizational Readiness, and Where to start.

## Key Concepts

- **Shor's algorithm**: A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could solve integer factoring and discrete logarithms efficiently, breaking RSA, DH, ECDH, ECDSA, and EdDSA. No such machine is publicly known to exist.
- **Harvest Now, Decrypt Later (HNDL)**: Adversaries record encrypted traffic today to decrypt it later if a sufficiently large, fault-tolerant quantum computer is built. On 1 October 2026, NSA stated that adversaries are already employing HNDL strategies.
- **Harvest Now, Forge Later (HNFL) / trust now, exploit later**: The signature and authentication side of the quantum threat. NSA calls this "trust now, exploit later" in its 1 October 2026 press release.
- **Symmetric ciphers and hash functions**: NIST IR 8547 (final, October 2026) states that NIST does not expect to transition away from symmetric ciphers and hash functions as part of the PQC transition. CNSA 2.0 uses AES-256 and SHA-384 or SHA-512.
- **NIST PQC standards**: Published in August 2024 from a standardization process opened in 2016: FIPS 203 (ML-KEM for key establishment), FIPS 204 (ML-DSA for digital signatures), and FIPS 205 (SLH-DSA for hash-based signatures). FIPS 206 (FN-DSA, derived from Falcon) is not yet published, and HQC (selected in March 2025 for key establishment) is still in development.
- **Hybrid key agreement**: IETF RFC 10024 (Proposed Standard, August 2026) defines three hybrid TLS 1.3 key agreement groups combining ML-KEM with ECDH: X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024.
- **2026 policy and advisory milestones**: Executive Order 14412 (22 June 2026) and its implementing guidance OMB Memorandum M-26-15 (24 June 2026) require U.S. federal civilian agencies to submit migration plans within 120 days and transition high value assets and high impact systems (excluding NSS) to PQC for key establishment by 31 December 2030 and for digital signatures by 31 December 2031 within a five-phase schedule running through 2035. NIST IR 8547 (October 2026) deprecates vulnerable public-key algorithms after 2030 and disallows them under NIST standards and guidelines after 2035. CNSA 2.0 FAQ version 2.2 (October 2026) sets U.S. National Security Systems (NSS) dates (new acquisitions from 1 January 2027; phase-out by 31 December 2030; mandated by 31 December 2031 unless otherwise noted). On 2 December 2026, the Office of the National Cyber Director (ONCD), NSA, and the Cybersecurity and Infrastructure Security Agency (CISA) issued a joint statement saying that American Super Intelligence (SI) companies had disclosed discoveries affecting some unnamed cryptography, while assessing no immediate and widespread threat and accelerating Executive Order 14412 efforts.
- **International timelines**: UK National Cyber Security Centre (NCSC) indicative targets (2028, 2031, 2035), European Union (EU) NIS Cooperation Group recommendation (2026, 2030, 2035), Canada Treasury Board federal department notice (April 2026, 2031, 2035), and Australia Australian Signals Directorate (ASD) Information Security Manual guidelines (DH, ECDH, ECDSA, and RSA not approved beyond 2030).
- **Six immediate actions**: NSA's December 2026 Cybersecurity Advisory ("Immediate Actions to Push Toward Post-Quantum", PP-26-4956, Ver 1.0) recommends six interim steps, in order: inventory cryptography, move TLS services to approved TLS 1.3 profiles, stand up PQC certificate authorities and roots of trust, replace certificates and code signing, update software and firmware to enable PQC, and triage non-upgradable systems with live detection.

## Workshop / Interactive Activities

The workshop has five interactive steps:

1. **Is my data exposed?** — Explore Mosca's inequality using sliders for data secrecy lifetime, migration duration, and the reader's own quantum timeline assumption.
2. **Which locks break?** — Sort ten common algorithms (RSA-2048, DH, ECDH P-256, ECDSA P-256, Ed25519, AES-256, SHA-384, ML-KEM-768, ML-DSA-65, SLH-DSA) into replace, keep, and adopt groups.
3. **See the replacement work** — Run real ML-KEM-768 key establishment and ML-DSA-65 signing and verification in the browser with sample data, including tampering one byte to see verification fail.
4. **Which deadline applies to me?** — Match a profile to published timelines and scopes (U.S. NSS, U.S. federal civilian, NIST standards, UK, EU, Canada, Australia, or none of these).
5. **Put the first six actions in order** — Practice ordering NSA's six immediate actions using a fictional regional utility scenario.

The module also includes review questions, applied scenario questions, and links to follow-on lessons including PQC algorithms, Quantum threats, Hybrid cryptography, Crypto agility, AI as an attacker of cryptography, Migration program, Cryptographic bill of materials (CBOM), and Vendor risk.

## Related Standards

- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
- FIPS 205 (SLH-DSA)
- IETF RFC 10024 (Hybrid Key Agreement Mechanisms for TLS 1.3)
- NIST IR 8547 (October 2026)
- Executive Order 14412 (22 June 2026) and OMB Memorandum M-26-15 (24 June 2026)
- NSA CNSA 2.0 FAQ version 2.2 (October 2026) and CNSS Policy 15
- NSA Cybersecurity Advisory: Immediate Actions to Push Toward Post-Quantum (December 2026, PP-26-4956, Ver 1.0)

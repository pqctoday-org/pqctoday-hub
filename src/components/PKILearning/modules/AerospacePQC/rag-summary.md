# Aerospace PQC — Module Summary

## Overview

Advanced-level module (80 min, 6 workshop steps) covering post-quantum cryptography migration for the aerospace and space industries — environments with extreme bandwidth constraints, multi-decade asset lifetimes, re-certification requirements, and export-control implications for cryptographic algorithm changes.

## Key Topics

- **Avionics protocols and crypto constraints**: ARINC 429 (12–14.5 kbit/s low speed or 100 kbit/s high speed, late-1970s legacy, 32-bit/4 B data word — PQC signatures not practical on a 32-bit word without fragmentation), ARINC 664/AFDX (100 Mbps Ethernet, ML-DSA overhead manageable with proper framing), MIL-STD-1553 (1 Mbps, strict deterministic latency, real-time command/response), EFB (Electronic Flight Bag) TLS connections, ACARS (very limited bandwidth, 2400 bps on classic VHF — PQC handshake infeasible)
- **Satellite orbit types and link budget impact**: LEO (200–2,000 km, 90-minute orbit, ~20 ms one-way latency, Starlink/OneWeb/Planet Labs constellations, frequent handoffs complicate key freshness), MEO (GPS about 12 hours per orbit, Galileo about 14, ~70 ms latency, high radiation exposure for onboard processors), GEO (35,786 km, about 500–600 ms round-trip latency, 600 ms in the workshop — significant impact on interactive key exchange protocols), HEO (Molniya orbits, 12-hour highly elliptical, ground segment complexity)
- **Certification and airworthiness**: DO-178C (airborne software, Design Assurance Levels DAL A through E — DAL A for flight-critical), DO-254 (complex electronic hardware design assurance), EUROCAE ED-202A / RTCA DO-326A (airworthiness security process specification), ED-203A / DO-356A (airworthiness security methods and considerations) and ED-204 / DO-355 (information security guidance for continuing airworthiness) — all recognized as acceptable means of compliance in EASA AMC 20-42, compliance with which is not mandatory (an applicant may use an alternative means of compliance accepted by EASA), AS9100D (aerospace quality management). In this module's order-of-magnitude estimate (no certification authority publishes a tariff), a cryptographic algorithm change that touches safety-critical software means re-certifying that software at its DAL — for DAL A about 18–36 months and $5–20 million to retrofit (module estimate; lower levels are cheaper and faster). A 2025 CEAS avionics paper argues that partitioning, which allows software on one partition to be replaced without affecting the others, greatly simplifies the certification process.
- **Export control**: ITAR (International Traffic in Arms Regulations) governs military avionics cryptography; EAR (Export Administration Regulations) governs dual-use. Encryption products fall under ECCN 5A002 (hardware) or 5D002 (software), or 5A992/5D992 for mass-market items; License Exception ENC (15 CFR 740.17) may apply. A product that uses ML-KEM or ML-DSA is classified as a product; this module cites no per-algorithm ruling. Wassenaar Arrangement cryptography controls apply to international aircraft programs.
- **Fleet interoperability and mixed-generation aircraft**: Legacy aircraft with ARINC 429 buses alongside modern AFDX-equipped platforms create heterogeneous ground-to-air upgrade paths; this module suggests gateway-mediated hybrid TLS sessions at ACARS/VDL ground stations; the lesson plans on 5–10 years for a fleet-wide rollout, while aircraft stay in service for decades.
- **Aviation data links and satellite guidance**: A 2024 research paper (Dowling and Wimalasiri, IACR ePrint 2024/046) says that at the time of writing all CPDLC communications run over unencrypted and unauthenticated data links; it proposes two hybrid post-quantum key exchange protocols (PQAG-KEM, PQAG-SIG) as a research proposal with an implementation. ACARS message security is specified in ARINC 823 Part 1 but, per the same paper, is rarely adopted by any major airlines; several research proposals secure CPDLC over LDACS, a newer aeronautical data link. GSMA PQ.07 (version 1.0, 4 February 2026) recommends starting the migration of legacy satellite systems with hybrid solutions combining legacy and PQC keys, says IPsec and DTLS tunnels for satellite IoT connections should integrate quantum-resistant key exchange such as ML-KEM, and advises watching CCSDS for PQC-related recommendations. ARINC 835-2 (information report, December 2025) gives guidance on securing loadable software parts with digital signatures and PKI. A 2025 CEAS Aeronautical Journal paper (Varner et al., "Agile, post-quantum secure cryptography in avionics") states that long development times, certification delay and decades of operation make beginning the PQC migration a particularly urgent need for avionics.
- **National Security System (NSS) satellite links**: if a satellite link is part of an NSS, NSA CNSA 2.0 (FAQ version 2.2) applies and specifies ML-KEM-1024 and ML-DSA-87 (not the ML-KEM-768 and ML-DSA-44/65 used in most module examples). CNSA 2.0 algorithms are required in all new NSS acquisitions from 1 January 2027; NSS equipment and services that cannot support them must be phased out by 31 December 2030 unless an exception is granted; their use is mandated by 31 December 2031, unless otherwise noted. The FAQ says quantum-resistant algorithms should be implemented in NSS mission systems as NIAP-validated products, or in accordance with other implementation-specific guidance, typically including requiring CMVP-validated cryptographic modules. For software and firmware signing CNSA 2.0 also allows LMS and XMSS (NIST SP 800-208), but not HSS or XMSS^MT, and it does not approve SLH-DSA.
- **Radiation-hardened processor constraints**: Space-qualified rad-hard processors (e.g., GR712RC LEON3FT, RAD750) have limited crypto acceleration, clock speeds from about 100 to 466 MHz in the module's sample data — software ML-DSA verification at these speeds requires careful profiling; dedicated crypto coprocessors (e.g., RTAX-S FPGA) needed for real-time signing.
- **HNDL risk for satellite telemetry**: Satellite lifetime of 15–20 years (GEO) to 5–7 years (LEO). Where the link uses RSA key transport or ECDH, traffic recorded now is exposed to later decryption (HNDL). RSA or ECDSA command authentication is a later forgery risk: it matters once a quantum computer exists while the satellite still trusts that key, and spoofed commands could cause mission loss. Many missions use pre-loaded symmetric keys on the space link (CCSDS).
- **Algorithm recommendations by constraint tier**: ML-DSA-44 for signature-constrained avionics with adequate compute, ML-KEM-768 for key exchange over AFDX/Ethernet links, FN-DSA-512 (FALCON-512, 666 B signature; FIPS 206 not yet published) where ML-DSA-44's 2,420 B signature is too large for protocol framing. Its signing needs careful floating-point support, so consider it mainly where the device only verifies.

## Workshop Steps

1. **AvionicsProtocolAnalyzer** — Compare ACARS, CPDLC, ADS-B, ARINC 429, ARINC 664/AFDX, MIL-STD-1553, and Link 16 by bandwidth, latency budget, message size limit, and PQC feasibility; visualize where each algorithm fits or fails.
2. **SatelliteLinkBudgetCalculator** — Compute illustrative PQC handshake overhead across LEO/MEO/GEO/HEO/SSO orbits and an SEU-adjusted key refresh upper bound.
3. **CertificationImpactAnalyzer** — Estimate retrofit versus clean-sheet certification cost, timeline and test-case growth by DAL.
4. **FleetInteroperabilityMatrix** — Explore pair-by-pair PQC interoperability across a mixed-generation fleet.
5. **ExportControlClassifier** — Classify sample products under ITAR/EAR for different destinations.
6. **MissionCryptoLifecyclePlanner** — Plan crypto lifecycle events across a mission.

## Key Data Points

- ARINC 429 data word: 32 bits (4 B) — ML-DSA-44 signature (2,420 B) is 605× the word size; PQC infeasible on-wire, must use out-of-band key distribution
- ARINC 664/AFDX is Ethernet-based: the ML-KEM-768 ciphertext is 1,088 B and an ML-DSA-65 signature 3,309 B (FIPS 203, FIPS 204); how many frames each needs depends on the frame size, which this module's protocol table models as several blocks for an ML-DSA-65 signature
- MIL-STD-1553 message: up to 32 data words (64 B) — PQC signature transport requires multi-frame fragmentation protocol
- ML-DSA-44: public key 1,312 B, signature 2,420 B — baseline for signature-capable avionics
- ML-DSA-65: public key 1,952 B, signature 3,309 B — for ground segment and EFB where bandwidth allows
- FN-DSA-512 (FALCON-512): public key 897 B, signature 666 B — small signatures, but FIPS 206 is not yet published and signing needs careful floating-point support
- ML-KEM-768: public key 1,184 B, ciphertext 1,088 B — key exchange for AFDX/Ethernet-connected subsystems
- GEO round-trip latency about 500–600 ms (workshop uses 600) — hybrid IKEv2 with ML-KEM typically adds one IKE_INTERMEDIATE round trip (RFC 9370)
- LEO pass duration: typically 8–12 minutes for a ground station — key session must be established and torn down within pass window
- DO-178C DAL A retrofit: about $5–20M and 18–36 months for cryptographic changes in flight-critical software (module estimate)
- Spacecraft lifetime HNDL exposure: a GEO satellite launched in 2026 that still trusts RSA-2048 telecommand authentication through about 2041–2046 is open to forged commands if a quantum computer exists by then

## Standards Referenced

- RTCA DO-178C — Software Considerations in Airborne Systems and Equipment Certification
- RTCA DO-254 — Design Assurance Guidance for Airborne Electronic Hardware
- RTCA DO-326A — Airworthiness Security Process Specification (the edition EASA AMC 20-42 names)
- EUROCAE ED-202A — Airworthiness Security Process Specification
- EUROCAE ED-203A / RTCA DO-356A — Airworthiness Security Methods and Considerations
- EUROCAE ED-204 / RTCA DO-355 — Information Security Guidance for Continuing Airworthiness
- EASA AMC 20-42 — Airworthiness information security risk assessment (recognizes ED-202A/DO-326A, ED-203A/DO-356A and ED-204/DO-355 as acceptable means of compliance; not mandatory)
- ARINC 835-2 — Guidance for Security of Loadable Software Parts Using Digital Signatures (information report, December 2025)
- ARINC 823 Part 1 — ACARS Message Security
- GSMA PQ.07 — Post Quantum Cryptography for Non-Terrestrial Networks (version 1.0, 4 February 2026)
- NSA CNSA 2.0 FAQ (version 2.2) — NSS algorithm requirements and dates; ML-KEM-1024, ML-DSA-87
- IACR ePrint 2024/046 — Quantum-Secure Hybrid Communication for Aviation Infrastructure (research proposal)
- ARINC 429 — Mark 33 Digital Information Transfer System
- ARINC 664 / AFDX — Aircraft Data Network (Avionics Full-Duplex Switched Ethernet)
- MIL-STD-1553B — Aircraft Internal Time Division Command/Response Multiplex Data Bus
- FIPS 203 (ML-KEM) — key encapsulation for AFDX/Ethernet avionics links
- FIPS 204 (ML-DSA) — digital signatures for software load authentication and command integrity
- FIPS 205 (SLH-DSA) — stateless hash-based signatures for long-lived spacecraft firmware signing (not approved for NSS under CNSA 2.0)
- CCSDS 352.0-B-2 — CCSDS Cryptographic Algorithms (August 2019, before FIPS 203 and 204)
- AS9100D — Quality Management Systems for Aviation, Space, and Defense
- EAR Part 742.15 — Encryption export controls (BIS)
- ITAR Part 121.1 — U.S. Munitions List (USML) Category XV (spacecraft and related)

## Cross-References

- `hsm-pqc` — key storage for ground station signing keys and telecommand authentication HSMs
- `kms-pqc` — mission key management for satellite ground segment
- `code-signing` — firmware signing for spacecraft software loads (DO-178C artifact authentication)
- `migration-program` — multi-year fleet migration governance
- `hybrid-crypto` — hybrid classical+PQC during transition for AFDX-capable platforms
- `stateful-signatures` — LMS/HSS as alternative for spacecraft firmware signing (hardware-friendly; CNSA 2.0 does not allow HSS for NSS)
- Quiz: 15 questions (aero-001 through aero-015)

# Network Security & PQC Migration

Module covering PQC migration for network security infrastructure including NGFWs, IDS/IPS, and zero trust architecture.

## Key Topics

- PQC impact on TLS inspection and DPI (certificate buffer and parsing limits, hardware offload gaps; the module reports sizes and simulates no handshake time)
- NGFW cipher policy migration to ML-KEM/ML-DSA hybrid and pure-PQC modes
- TLS intercept proxy behavior with PQC certificate chains (ML-DSA-65, hybrid ECDSA+ML-DSA)
- IDS/IPS signature updates for PQC traffic detection (hybrid KEM handshakes, cert size anomalies, downgrade attacks); TLS 1.3 encrypts certificates, so certificate rules need decrypted traffic or server logs
- Vendor roadmaps: Cisco (ML-KEM in FTD 10.5 and ASA 9.25, first targeted for late 2026; the 7 December 2026 roadmap says by June 2027), Palo Alto (PAN-OS 12.1), Fortinet (FortiOS 7.6 and 8.0), Juniper (Junos OS 25.4R1), Check Point (R82 and R82.10), Sophos (SFOS 22.0 MR2), SonicWall (hybrid ML-KEM on SonicOS planned for Q3 2027), pfSense/OPNsense
- Zero trust network access (ZTNA) PQC migration priorities: key exchange first wherever data must stay secret; for signature migrations, in this module's suggested order: IdP → Policy Engine → Application Gateway → Device Posture → Micro-Segmentation
- TCP Initial Congestion Window (`initcwnd`) starvation: a PQC TLS handshake (one published estimate says a hybrid TLS 1.3 handshake using X25519+ML-KEM-768 and ECDSA+ML-DSA-65 may exceed 15 KB) can need more than one TCP flight when it exceeds the 10-segment initial window described in RFC 6928, which adds round trips. The Network Telemetry Analyzer uses illustrative payload profiles, not measurements.

## Workshop Steps

1. NGFW Cipher Analyzer — cipher policy comparison (classical/hybrid/pure PQC), hardware tier impact and cert size metrics
2. TLS Inspection Lab — pass-through vs full inspection simulation, PQC cert chain sizes, inspection feasibility matrix
3. IDS Signature Updater — PQC-aware rule categories, false positive rate analysis, detection coverage balancing
4. Vendor Migration Matrix — interactive filtering by ML-KEM/ML-DSA support, TLS inspection, hardware offload, readiness status
5. ZTNA PQC Designer — component-by-component migration approach selection, risk score, architecture diagram
6. Network Telemetry Analyzer — visualization of TCP `initcwnd` limits and the latency penalties associated with massive PQC payloads forcing multi-flight handshakes.

## Key Data Points

- ML-DSA-65 certificate: at least 5,261 B (FIPS 204 Table 2: 1,952 B public key plus 3,309 B signature)
- Two-certificate X.509 chain in TLS 1.3 (sizes given in an IETF draft on C509): ML-DSA-65 11,869 B, RSA 2,656 B, ECDSA 1,651 B
- Middleboxes: the Applied Quantum PQC Migration Framework v2.1 says many have hardcoded buffer sizes or parsing assumptions that break with PQC-sized handshakes and certificates, and advises testing every middlebox on every production network path
- Measured handshake sizes (Hub sample capture, OpenSSL 3.6.3, 9 Nov 2026; seven handshake-layer messages, leaf and intermediate certificates, record and TCP/IP framing excluded): X25519 with RSA-2048 2,233 B; X25519MLKEM768 with RSA-2048 4,499 B; ML-KEM-768 with ML-DSA-65 16,944 B; no handshake time was measured or simulated
- Simulator default values (illustrative, not measurements): NGFW Cipher Analyzer throughput factors; IDS Signature Updater hybrid KEM detection coverage 92% and downgrade attack detection coverage 65% (high false positive risk, requires tuning)

## Standards References

- RFC 9846: The Transport Layer Security (TLS) Protocol Version 1.3 (obsoletes RFC 8446)
- RFC 10024: Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3 (X25519MLKEM768, 0x11EC)
- NIST SP 800-227: Recommendations for Key-Encapsulation Mechanisms (KEMs in general, not specific to TLS)
- NIST SP 800-207A: access-control model for cloud-native, multi-location zero trust (no post-quantum content)
- RFC 9370: Multiple Key Exchanges in IKEv2 (hybrid KEM for IPsec)
- CNSA 2.0 FAQ version 2.2: new NSS acquisitions from 2027, equipment and services that cannot support CNSA 2.0 phased out by the end of 2030, algorithms mandated by 2031 unless otherwise noted. The separate 2035 date is the broader NSM-10 objective. CNSA 2.0 does not generally require hybrid constructions.
- NIST IR 8547 (final, October 2026; systems that follow NIST standards): quantum-vulnerable public-key algorithms at 112-bit security and up deprecated after 2030 and disallowed after 2035

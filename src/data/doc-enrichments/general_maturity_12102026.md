---
generated: 2026-12-10
category: Technical Standards
document_count: 2
requirement_count: 21
---

## CISA-Insight-PQC-Critical-Infrastructure-2022
- **Source**: CISA Insights: Preparing Critical Infrastructure for Post-Quantum Cryptography
- **URL**: https://www.cisa.gov/sites/default/files/publications/cisa_insight_post_quantum_cryptography_508.pdf
- **Requirement count**: 3
- **Assurance / FIPS**:
    - _T2 Risk-Informed · all_: Wait for the official NIST release of the post-quantum cryptographic standard before implementing it in a production environment.
- **Governance**:
    - _T2 Risk-Informed · all_: Begin preparing for post-quantum cryptography migration now by following the Post-Quantum Cryptography Roadmap, rather than waiting until adversaries field quantum computers.
- **Inventory**:
    - _T2 Risk-Informed · all_: Conduct an inventory of critical infrastructure systems vulnerable to quantum-capable attacks as the first step of post-quantum cryptography migration preparation, following the DHS/NIST PQC Roadmap.

## CSA-PQ-Key-Management-Root-2026
- **Source**: Post-Quantum Key Management Starts at the Root
- **URL**: https://cloudsecurityalliance.org/blog/2026/09/28/post-quantum-key-management-starts-at-the-root
- **Requirement count**: 18
- **Assurance / FIPS**:
    - _T3 Repeatable · keys_: Conduct cross-cloud KMS interoperability testing and test key wrapping, certificate validation, backup, recovery, rotation, and failover.
    - _T4 Adaptive · keys_: Treat the hierarchy as quantum resistant only after a quantum-resistant root is achieved and dependent keys, certificates, recovery paths, and policies are validated.
- **Governance**:
    - _T2 Risk-Informed · keys_: Prioritize PQC migration by data confidentiality lifetime, migration lead time, classical key-wrapping/trust-anchor dependencies, and PQC capability availability, treating it as a risk-based program.
    - _T3 Repeatable · keys_: Migrate the root of the key hierarchy (master keys, KEKs, root-of-trust anchors) first and in the correct order; do not apply PQC to lower layers while retaining a classical root.
    - _T3 Repeatable · keys_: Standardize rotation policies for hybrid keys during the classical-to-PQC transition.
    - _T3 Repeatable · keys_: Enforce dual control and separation of duties for key generation and rotation.
    - _T3 Repeatable · keys_: Enforce PQC explicitly at each trust boundary, with fail-closed behavior where quantum resistance is required.
- **Inventory**:
    - _T2 Risk-Informed · all_: Build a comprehensive cryptographic asset inventory cataloging algorithms, protected data, sensitivity levels, applications, databases, communication channels, KMSs, HSMs, certificates, and hardware.
    - _T2 Risk-Informed · keys_: Establish a centralized inventory mapping encryption keys to their associated data and algorithms, and track each key through generation, rotation, archival, and destruction.
    - _T3 Repeatable · software_: Use cryptographic discovery and scanning tools to identify embedded algorithms in source code, binaries, network protocols, and infrastructure configurations.
- **Lifecycle / CLM**:
    - _T3 Repeatable · keys_: Provide crypto-agility APIs allowing applications to switch key types without redesign.
    - _T3 Repeatable · keys_: Support dual-algorithm (hybrid) keys in PKI and TLS where appropriate during the transition.
    - _T3 Repeatable · keys_: Ensure disaster recovery processes support both hybrid and PQC keys throughout the root-of-trust transition; migrate master keys, KEKs, and anchors carefully to avoid outages or stranded data.
    - _T4 Adaptive · keys_: Periodically re-encrypt, re-sign, or re-wrap long-lived assets (backups, archives, immutable logs) as cryptographic guidance changes.
    - _T4 Adaptive · keys_: Transition validated systems to PQC-only modes where feasible and adopt PQC-native key hierarchies in KMS and HSM platforms.
- **Observability**:
    - _T3 Repeatable · keys_: Monitor algorithm usage, handshake negotiation outcomes, and fallback events across the hybrid environment.
    - _T3 Repeatable · keys_: Implement downgrade detection, logging, and algorithm telemetry across clients, edge services, service meshes, KMSs, and HSMs.
    - _T4 Adaptive · keys_: Continuously verify approved algorithms, key sizes, rotation schedules, hybrid configurations, negotiated algorithms, and policy compliance rather than relying on point-in-time validation; feed monitoring into remediation.

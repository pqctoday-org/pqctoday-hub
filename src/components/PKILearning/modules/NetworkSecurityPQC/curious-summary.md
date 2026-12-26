### Network Security & PQC Migration: the core shift

Post-quantum cryptography fundamentally alters network security operations across the entire enterprise stack. Quantum-safe signature certificates (like ML-DSA) are much larger than their classical counterparts: FIPS 204 lists a 1,952 B public key and a 3,309 B signature at ML-DSA-65, and in one IETF draft example a two-certificate ML-DSA-65 TLS chain is 11,869 B against 2,656 B for an RSA chain. Key exchanges also become heavier and more complex.

### Why Network Security & PQC Migration matters now

Because PQC artifacts are so large, they severely stress modern firewalls and Deep Packet Inspection (DPI) appliances. Many middleboxes, including firewalls and other inspection devices, have hardcoded buffer sizes or parsing assumptions that break with PQC-sized handshakes and certificates, so each one needs testing. Furthermore, software-only DPI has a different processing cost with hybrid key exchange, so measure it, and legacy IDS/IPS signatures need updating to recognize hybrid key exchange.

### What to remember from Network Security & PQC Migration

Move key exchange first wherever data must stay secret. Among signature migrations, this module suggests starting with the Zero Trust Network Access (ZTNA) Identity Provider, as a compromised IdP invalidates all access. Network teams should plan to measure added inspection latency on their own devices (this module simulates no handshake time; in the Hub's sample capture the handshake grew from 2,233 B to 16,944 B with ML-KEM-768 and ML-DSA-65) and evaluate vendor PQC roadmaps before deploying hybrid traffic across inline security boundaries.

### How Network Security & PQC Migration is changing in practice

Firewall and DPI appliance vendors are releasing firmware updates to handle larger PQC certificate chains, while network teams are testing hybrid TLS deployments and recalibrating inspection baselines to accommodate the larger handshakes and added processing of quantum-safe traffic.

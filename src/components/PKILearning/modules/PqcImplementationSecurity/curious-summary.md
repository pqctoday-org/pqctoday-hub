### PQC Implementation Security & Side-Channel Resistance: the core shift

Even when post-quantum algorithms like ML-KEM, ML-DSA, and SLH-DSA are mathematically strong, real-world software and hardware implementations can still leak secret keys through execution timing, CPU caches, power draw, electromagnetic emissions, or voltage glitches.

### Why PQC Implementation Security & Side-Channel Resistance matters now

A single variable-time division instruction (like KyberSlash), a branch that follows a secret value during ML-DSA signing, or returning an error message when ML-KEM decapsulation fails can give an attacker enough signal to recover a private key. On smart cards, embedded devices, and HSMs, physical side channels and fault injection require dedicated masking and verification defenses that carry real cycle, memory, and randomness costs.

### What to remember from PQC Implementation Security & Side-Channel Resistance

Passing mathematical correctness tests (ACVP) is only the starting line. Verify constant-time behavior on compiled binaries, enforce FIPS 203 implicit rejection without error oracles, budget masking around non-linear bottlenecks (Keccak and A2B/B2A conversions) plus redundancy checks against faults, and demand concrete TVLA, FIPS 140-3, and EUCC AVA_VAN evidence rather than marketing claims.

### How PQC Implementation Security & Side-Channel Resistance is changing in practice

Following the September 2026 transition of FIPS 140-2 to Historical status, cryptographic module evaluations center on FIPS 140-3 (ISO/IEC 19790 / NIST SP 800-140F / IG PQC) and EUCC (level “high” covers `AVA_VAN.3` to `AVA_VAN.5`), but FIPS 140-3 does not test side-channel resistance yet, so ask for separate evidence.

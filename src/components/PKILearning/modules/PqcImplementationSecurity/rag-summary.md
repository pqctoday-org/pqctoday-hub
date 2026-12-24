---
module_id: pqc-implementation-security
title: PQC Implementation Security & Side-Channel Resistance
track: Hardware Infrastructure
difficulty: advanced
duration: 60 min
workshop_steps: 4
---

# PQC Implementation Security & Side-Channel Resistance

## Topics Covered

- Constant-time pitfalls in FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA): KyberSlash-class variable-latency division (`t / q` with `q = 3329`, which a compiler may turn into a division instruction, vs. Barrett/Montgomery constant-time multiply-shift reductions), ML-DSA norm checks (`||z||_∞`, `||r0||_∞`, `||ct0||_∞`), where which check or coefficient failed is safe to reveal but branching on a coefficient value or sign is not, non-constant-time `memcmp` in FO comparison, and secret-dependent memory/cache indexing
- Compiler and binary verification: per-ISA disassembly checks banning `DIV`/`SDIV`/`UDIV` on secret paths, `dudect` statistical timing tests, and `Timecop`/`ctgrind` taint tracking
- Fujisaki-Okamoto (FO) transform implicit rejection in FIPS 203 (`ML-KEM.Decaps_internal`, Algorithm 18): unconditional computation of `K̄ = J(z || c)`, full-length constant-time comparison of `c` vs. `c'`, branchless `cmov` selection without returning error codes, and immediate zeroization of `m'` and `r'` (FIPS 203 requires implicit rejection, a secret reject flag and destruction of intermediates; NIST SP 800-227 asks for constant-time code)
- Hardware/embedded masking & fault-injection defenses: linear NTT masking vs. non-linear bottlenecks (A2B/B2A conversions, masked rejection sampling, and FIPS 202 Keccak/SHAKE Chi step), quadratic fresh-randomness demand at higher masking orders, operation shuffling against single-trace horizontal attacks, and fault countermeasures against voltage/clock glitches and laser faults: verify-after-sign does not protect SLH-DSA (RFC 9814), so sign twice with the same randomness and compare; ML-DSA also needs nonce checks and redundant computation; hedged signing is preferred over deterministic signing. Masked and shuffled implementations may still be attacked
- Evaluation evidence and certification scoping: TVLA (`Welch's t-test`, `|t| > 4.5` threshold and key caveats — TVLA detects leakage rather than proving exploitability or ruling out higher-order/template attacks), FIPS 140-3 non-invasive attack mitigation (ISO/IEC 19790:2012, NIST SP 800-140F, FIPS 140-3 IG, post-Sept 2026 FIPS 140-2 Historical transition; no non-invasive test requirements are defined yet, so a certificate does not by itself show side-channel resistance), and EUCC CIR (EU) 2024/482 (level “high” covers `AVA_VAN.3` to `AVA_VAN.5`; the certificate is bound to exact TOE firmware and silicon revision)

## Workshop

1. Timing Leak Inspector — Interactive side-by-side code-pattern triage comparing vulnerable vs. constant-time ML-KEM and ML-DSA snippets with production verification tooling
2. FO Implicit Rejection Lab — Interactive 5-stage `ML-KEM.Decaps` walkthrough contrasting valid ciphertext, 1-bit tampered ciphertext (implicit rejection returning `K̄ = J(z || c)`), and a broken explicit-error/early-exit `memcmp` oracle
3. Masking & Fault Cost Explorer — Interactive masking-order (`Unmasked`, `1st-Order`, `2nd-Order`) and fault-countermeasure (`None`, `Redundant Verify`, `Shuffling + Redundancy`) trade-off explorer across ML-KEM-768, ML-DSA-65, NTT, and Keccak/SHAKE (illustrative educational profiles, not vendor benchmarks)
4. TVLA & Certification Evidence Scope — Interactive Yes/No/Unknown evidence-scoping checklist enforcing the rule that unanswered controls never indicate low exposure

## Key Standards

- FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), FIPS 202 (SHA-3 / SHAKE)
- FIPS 140-3 (ISO/IEC 19790:2012, NIST SP 800-140F, FIPS 140-3 IG)
- EUCC CIR (EU) 2024/482 (level “high”: `AVA_VAN.3` to `AVA_VAN.5`)
- NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms)
- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards)

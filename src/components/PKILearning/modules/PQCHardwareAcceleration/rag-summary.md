# PQC Hardware Acceleration

## Overview

This module explains how post-quantum signature algorithms are accelerated and why the same accelerator helps ML-DSA and SLH-DSA very differently. It covers seven acceleration models (scalar CPU, SIMD vector units, dedicated crypto instructions, GPU, FPGA, ASIC/secure element, NPU), the five primitives they target (Montgomery reduction, the NTT, the Keccak permutation, SHA-3, SHAKE), and the practical limits of offloading (area, clock, CPU↔accelerator round trip, sharing one engine between cores, batch vs latency). Its current common CPU/PKCS#11 measurement covers AI X1 Pro, i.MX95 Pro, i.MX95, KV260 CPU, Ventuno Q, M4 Pro and M5 Max; its focused Arm/KV260 FPGA experiments remain visibly separate.

## Key Concepts

- **Where the time goes** — ML-DSA: NTT polynomial arithmetic mod 8,380,417 plus SHAKE sampling inside a rejection loop (~4–5 attempts per signature); SLH-DSA: almost pure hashing (about two million Keccak permutations per SLH-DSA-SHAKE-128s signature); RSA/ECC: Montgomery big-integer arithmetic
- **Montgomery reduction** — modular multiplication without trial division (Montgomery 1985; FIPS 204 Appendix A)
- **NTT** — 256-coefficient polynomial multiplication in ~3,300 instead of 65,536 multiplications; ML-DSA uses a full 8-layer NTT, ML-KEM (q = 3,329) a 7-layer one
- **Keccak / SHA-3 / SHAKE** (FIPS 202) — 24-round bitwise permutation of a 1,600-bit state; SHA3-256 and SHAKE256 use rate 1,088 / capacity 512, SHAKE128 rate 1,344 / capacity 256
- **Instruction sets** — Arm FEAT_SHA256/AES (optional since Armv8.0) and FEAT_SHA512/FEAT_SHA3 (optional from Armv8.1; EOR3, RAX1, XAR, BCAX); Cortex-A53/A55 have AES and SHA-256 but not SHA-512 or SHA-3; Apple M4 has both. x86 has AES-NI and SHA-NI (SHA-1/SHA-256 only), SHA-512 instructions only from Arrow Lake-S/Lunar Lake, and no SHA-3/Keccak instruction
- **Measured: the instruction set picks the variant** — on today's engine SLH-DSA-SHA2-128s signs 9–12× faster than SLH-DSA-SHAKE-128s on every CPU (M4 Pro 124 vs 13.5/s, i.MX 95 10.9 vs 0.94/s), while the KV260's FPGA reverses it (SHAKE-128s 13.0/s = 96% of the whole M4 Pro CPU's 13.49/s, which does not yet use its SHA-3 instructions); SHA-256 runs ~3× faster than SHA-512 on those cores
- **Measured: owning an instruction is not using it** — AES ran in software until a build flag was set (7–10× faster on the two boards after, 11–13× on the M4 Pro); SLH-DSA's Keccak did not use the M4's SHA-3 instructions, and switching them on (A/B on the M4 Pro) gave only 1.17–1.21×; an AWS-LC Montgomery kernel tuned for server cores was 18–38% slower than scalar code on the A55
- **Measured: AWS-LC NEON on vs off (M4 Pro)** — ML-DSA sign/verify about 4×, ML-DSA-65/87 keygen 7.7–8.3×, ML-KEM-768 decapsulation 1.5×
- **Measured: Ventuno Q CPU path** — Qualcomm QCS8275 (4× Cortex-A78C + 4× Cortex-A55) measured ML-DSA-65 signing at 3,996.64 TPS with one active worker and 18,972.13 TPS with eight workers; GPU/NPU is not part of that result
- **Measured: AI X1 Pro AMD64 dispatch** — the VM exposes AVX2, AVX-512F/IFMA, VAES, AES-NI and SHA-NI. AWS-LC IFMA RSA-PSS-2048 signing measured 2.08× faster at one worker and 1.99× whole-platform than its masked control. Extra AVX2 ML-KEM gave no saturated whole-platform gain; correct VAES-256/512 candidates were slower at 16 KiB, a VAES-512 AES-GCM retest at 64 KiB to 1 MiB gave no useful gain, and neither was deployed
- **Measured: hybrid mechanisms** — Scenario 39 measures ML-DSA-65 + ECDSA P-256 signing and ML-KEM-768 + X25519 encapsulation directly through OASIS PKCS#11 v3.3 working-draft hybrid mechanisms (extending ratified PKCS#11 v3.2), with component secrets combined inside the HSM. They are not arithmetic sums of their pure-operation TPS results
- **Measured: KV260 FPGA on vs off, same board** — SLH-DSA-SHAKE-128s signing 0.46 → 13.0/s (28.4×); the KV260's lead over the i.MX 95 on SLH-DSA-SHAKE is entirely the fabric
- **Measured: board engine update (2026-09-27)** — RSA-OAEP decrypt 2×, AES-GCM 16 KiB 6–7.6×, small-AES multi-core scaling 3.2–5×, on both the KV260 and the i.MX 95 Pro
- **Measured: FPGA outcomes** — KV260 ML-DSA-65 with two FPGA signers: 404.45 → 522.50 sign/s (+29.2%), capped by ARM-side work (key decode, ExpandA, copies, cache sync, PKCS#11); SLH-DSA-SHAKE-128s with a 4-lane Keccak engine at 240 MHz: 2.12 s on the board's CPU → 69 ms per signature on the FPGA (the shipped software engine measured 12.3 s before the CPU work)
- **Measured: software can overtake hardware** — after the engine moved ML-DSA onto AWS-LC's NEON assembly, the KV260's A53 alone signed ML-DSA-65 at 2,675/s (2026-09-26), about five times the older engine's FPGA-assisted figure (about three times that of the later FPGA path)
- **FPGA: narrow but powerful** — built for one workload (SLH-DSA-SHAKE signing), the KV260's FPGA is 13–15× faster than the i.MX 95 CPU and reaches 84–97% of a whole Apple M4 Pro CPU; on every other workload it adds nothing
- **FPGA limits** — LUTs, flip-flops, DSP slices and block RAM (KV260: 117,120 LUTs, 144 BRAM tiles); the clock is set by the design's critical path (the 4-lane engine missed 250 MHz by 0.010 ns and ships at 240 MHz); per-call round-trip cost (first Keccak engine: 1,481 µs fixed + 58.7 µs per hash vs ~12 µs on the A53); one engine shared by all cores
- **GPU** — measured batching, not a universal latency verdict: our Metal ML-DSA-65 key generation lost to the CPU at a batch of 256 and won 9.3× at 65,536; NVIDIA cuPQC's published ML-KEM figures (175×/120×/135× vs one CPU core) were measured on an H100 (Hopper), but cuPQC also supports Ampere GPUs including the embedded Jetson Orin (compute capability 8.7)
- **ASIC** — same bus and sharing limits as an FPGA, plus fixed parameter sets at tape-out (Caliptra's Adams Bridge documents ML-DSA-87 and ML-KEM-1024 only; Tessera's accelerator comes from an open hardware design with no silicon or product in the sources read; its hardware repository's parameter package says the core implements every ML-DSA and ML-KEM parameter set, selected at run time (the package uses Adams Bridge's abr naming and the repository does not say how the two relate, so reading them as separate designs is our inference). The Tessera Chip Requirements say Tessera "MUST have a Caliptra 2.2 subsystem root of trust", while the Adams Bridge figures here come from the Caliptra 2.1 documentation; Microsoft's 13 October 2026 post said Caliptra 2.2, "scheduled for release in December", would add "a smaller, fully masked Adams Bridge post-quantum cryptography accelerator"; the CHIPS Alliance released Caliptra RTL v2.2.0 on 15 December 2026, and its release notes list "Update Adams-Bridge submodule to v3.0.0" — see Step 6 of Architect Quantum Impact, /learn/arch-quantum-impact?tab=workshop&step=5); OpenTitan verifies boot images with SLH-DSA-SHA2-128s on its SHA-256 block
- **Cost of side-channel masking in Adams Bridge (documented figures for a named version, not silicon measurements)** — the Adams Bridge v3.0 columns of the Caliptra 2.1 documentation (RTL simulation at 600 MHz) say arithmetic masking adds no cycles to ML-DSA and at most 2 cycles to ML-KEM, with its cost in area, and that the masked Keccak adds latency: ML-DSA-87 one signing round 58 µs unprotected vs 63 µs protected (35,012 vs 38,036 cycles), about 15% for key generation and 9–11% for signing, ML-KEM-1024 decapsulation 11,144 vs 11,986 cycles; area 909,602 vs 1,398,044 gate equivalents. A security presentation for Adams Bridge (version not stated) reports 6× area, 37% more latency for ML-DSA signing and 10% for ML-KEM. The cost depends on the version and the operation, so masking is not free in time.
- **NPU** — the i.MX95 combines CPUs and an eIQ Neutron NPU. PQC offload was desk-assessed, not prototyped or benchmarked. The workshop executes exact base-256 reconstruction and nine byte-pair products for q − 1 = 8,380,416; correctness of representation does not establish an implemented or fast NPU kernel. Missing software operators, inefficient partition/data movement and an impossible single-byte representation are distinct cases. TensorFHE’s historical GPU tensor-core decomposition is not an i.MX95 implementation.

## Workshop / Interactive Activities

The workshop has 5 steps:

1. **Acceleration Models, Explained** — seven models, each with an everyday analogy, an animated mechanism diagram and a fit grid (ML-DSA, SLH-DSA, single op, big batch)
2. **Building Blocks, Explained** — Montgomery (worked decimal example), NTT butterfly network, Keccak round steps, SHA-3 and SHAKE sponges
3. **Our Measurements** — current seven-platform classical, pure-PQC and hybrid CPU/PKCS#11 comparison, followed by the historical M4 Pro/i.MX95/KV260 signature and FPGA experiments
4. **FPGA Limits Lab** — resource budget, clock-vs-critical-path slider, anatomy of the +29% ML-DSA result
5. **Offload, Sharing and Batching** — round-trip break-even calculator, shared-engine concurrency, GPU batch crossover

## Related Standards

- FIPS 202 (SHA-3 / SHAKE)
- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
- FIPS 205 (SLH-DSA)
- CRYSTALS-Dilithium (ePrint version) — AVX2 implementation results
- SPHINCS+ (CCS 2019)

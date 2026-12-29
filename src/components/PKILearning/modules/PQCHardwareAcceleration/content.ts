// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PQCHardwareAcceleration module.
 * Measured figures live in data/measurements.ts (historical focused runs) and
 * data/scenario39.ts (current common CPU/PKCS#11 runs);
 * third-party figures in data/cited.ts. Both are rendered with visible
 * provenance tags so the two are never mixed.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'
import { citedStandards } from '../trustHardwareCitations'

export const content: ModuleContent = {
  moduleId: 'pqc-hw-acceleration',
  lastReviewed: '2026-12-24',
  version: '1.1.2',
  // No lastReviewed yet — this new module's claims have not been independently
  // reviewed via record_module_review.py (moduleReviewHonesty.test.ts).
  lastEdited: '2026-12-27',

  standards: [
    getStandard('FIPS 202'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('PKCS11-V32-OS-OASIS'),
    // CRYSTALS-Dilithium, ePrint version — the reference-vs-AVX2 cycle counts cited in Learn.
    getStandard('IACR-2018-952'),
    // SPHINCS+ (CCS 2019) — parallel-hash (AVX2) implementation strategy.
    getStandard('IACR-2019-1086'),
    // Release 4.202 trust-hardware changes: the Library rows the new statements come from.
    ...citedStandards('pqc-hw-acceleration'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('Benchmarking-NIST-Standardised-ML-KEM-and-ML-DSA-on-ARM-Cort'),
    getStandard('Chiplet-Actuary-A-Quantitative-Cost-Model-and-Multi-Chiplet'),
    getStandard('Differential-Fault-Attacks-on-Deterministic-Lattice-Signatur'),
    getStandard('Energy-Efficiency-Features-of-the-Intel-Skylake-SP-Processor'),
    getStandard('Exploring-Side-Channel-Protections-in-Hardware-Implementatio'),
    getStandard('Faster-Post-Quantum-TLS-1-3-Based-on-ML-KEM-Implementation-a'),
    getStandard('HERO-Sign-Hierarchical-Tuning-and-Efficient-Compiler-Time-GP'),
    getStandard('High-Throughput-GPU-Implementation-of-Dilithium-Post-Quantum'),
    getStandard('Masked-Accelerators-and-Instruction-Set-Extensions-for-Post'),
    getStandard('Migrating-to-post-quantum-cryptography'),
    getStandard('Sapphire-A-Configurable-Crypto-Processor-for-Post-Quantum-La'),
    getStandard('TensorFHE-Achieving-Practical-Computation-on-Encrypted-Data'),
  ],

  algorithms: [
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('SLH-DSA-SHAKE-128s'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // No regulatory deadlines in this module — it is about performance
    // engineering, not compliance timelines.
  ],

  narratives: {
    mldsaModulus: '8,380,417 (full 8-layer NTT)',
    mlkemModulus: '3,329 (7-layer NTT)',
    sha3_256RateCapacity: '1,088 / 512 bits',
    shake128RateCapacity: '1,344 / 256 bits',
    kv260MldsaFpgaGain: '+29.2% (404.45 → 522.50 sign/s, ML-DSA-65)',
    kv260SlhShake128sSign: '2.12 s on the KV260 CPU (new engine) → 69.0 ms on the FPGA',
    kv260Luts: '117,120',
    hashsigClock: '240 MHz (250 MHz missed by 0.010 ns)',
    cupqcHardware:
      'H100 (Hopper) for the published figures; supports compute capability 8.0–12.1 incl. Ampere and Jetson Orin (8.7)',
    imx95Npu:
      'eIQ Neutron N3-1024S on the CPU+NPU i.MX95 SoC — PQC offload assessed on paper, not prototyped or benchmarked',
  },
}

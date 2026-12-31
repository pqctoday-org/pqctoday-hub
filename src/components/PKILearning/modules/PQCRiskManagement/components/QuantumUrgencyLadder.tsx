// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ClaimScopeLadder } from '@/components/grammar'

export const QuantumUrgencyLadder: FC = () => (
  <ClaimScopeLadder
    title="Quantum Vulnerability Weighting vs Classical Key Strength"
    description="Classical bit-strength rankings break under Shor's algorithm. Click each tier to see what classical strength implies versus what quantum risk weighting requires."
    rungs={[
      {
        id: 'rsa-ecc',
        rank: 'Tier 1',
        label: 'RSA-2048 / RSA-4096 & ECC P-256 / P-384',
        badge: 'Shor-vulnerable',
        tone: 'critical',
        proves:
          'Strong against classical factoring and discrete-log attacks today (112–192 classical bits).',
        doesNotProve:
          'Larger classical key sizes do not resist Shor’s polynomial-time quantum algorithm; rank migration urgency by exposure window, operation type, and business impact.',
      },
      {
        id: 'sym-128',
        rank: 'Tier 2',
        label: 'AES-128 & SHA-256 (Symmetric / Hash)',
        badge: 'Grover-bounded (not Shor)',
        tone: 'warn',
        proves:
          'Not broken by Shor’s algorithm; NIST IR 8547 treats 128-bit symmetric primitives as meeting at least Category 1 under realistic circuit-depth limits.',
        doesNotProve:
          'Does not satisfy policies that explicitly mandate 256-bit symmetric keys (such as NSA CNSA 2.0 for National Security Systems).',
      },
      {
        id: 'sym-256',
        rank: 'Tier 3',
        label: 'AES-256 & SHA-384 / SHA-512',
        badge: 'Quantum-resilient symmetric',
        tone: 'info',
        proves:
          'Provides high safety margin against Grover’s algorithm and meets CNSA 2.0 symmetric/hash expectations.',
        doesNotProve:
          'Symmetric encryption alone does not protect a session if the public-key key establishment (RSA/ECDH) wrapping the AES key is quantum-vulnerable.',
      },
      {
        id: 'fips-pqc',
        rank: 'Tier 4',
        label: 'FIPS 203 (ML-KEM) · FIPS 204 (ML-DSA) · FIPS 205 (SLH-DSA)',
        badge: 'Standardized PQC',
        tone: 'ok',
        proves:
          'Replaces quantum-vulnerable public-key key establishment and signatures with standardized post-quantum constructions.',
        doesNotProve:
          'Algorithm selection alone does not guarantee safe deployment without validated implementations, proper key lifecycle, and classical retirement verification.',
      },
    ]}
    source="NIST IR 8547 (final, October 2026), NSA CNSA 2.0 FAQ v2.2"
  />
)

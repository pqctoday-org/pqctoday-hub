// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const Sp80090PipelineMap: FC = () => (
  <TrustBoundaryMap
    title="NIST SP 800-90 (A, B, and C) Random Bit Generator Pipeline"
    description="Raw physical or non-physical noise is health-tested and conditioned under SP 800-90B, stretched by an SP 800-90A DRBG, and composed into RBG1/2/3/C under SP 800-90C. Click any stage to inspect."
    zones={[
      {
        id: 'entropy-stage',
        title: 'Entropy Source Boundary (NIST SP 800-90B)',
        kind: 'untrusted',
        badge: 'Min-entropy & health tests',
        nodes: [
          {
            id: 'noise',
            label: '1. Noise Source (TRNG / QRNG / Ring Osc)',
            sublabel: 'Raw unpredictable samples',
            tone: 'warn',
            detail:
              'Physical or non-physical noise source assessed for worst-case predictability (min-entropy) with continuous startup and runtime health tests.',
          },
          {
            id: 'conditioning',
            label: '2. Conditioning Component (Optional)',
            sublabel: 'Vetted hash / HMAC / CBC-MAC',
            tone: 'info',
            detail:
              'Optional vetted conditioning inside the SP 800-90B boundary reduces bias and concentrates entropy before seeding the DRBG.',
          },
        ],
      },
      {
        id: 'rbg-stage',
        title: 'DRBG & RBG Construction Boundary (SP 800-90A & 90C)',
        kind: 'protected',
        badge: 'Seeded cryptographic output',
        nodes: [
          {
            id: 'drbg',
            label: '3. Approved DRBG (SP 800-90A)',
            sublabel: 'CTR_DRBG · Hash_DRBG · HMAC_DRBG',
            tone: 'ok',
            detail:
              'Stretches validated seed entropy into arbitrary-length cryptographic bitstreams with backtracking resistance and reseeding.',
          },
          {
            id: 'rbgc',
            label: '4. Complete RBG Output (SP 800-90C)',
            sublabel: 'RBG1 · RBG2 · RBG3 · RBGC (final Sep 2025)',
            tone: 'ok',
            detail:
              'Feeds fresh randomness into FIPS 203 (ML-KEM keygen/encaps), FIPS 204 (ML-DSA keygen/hedging), and FIPS 205 (SLH-DSA keygen/hedging).',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'seed-flow',
        from: 'SP 800-90B Entropy Source',
        to: 'SP 800-90A DRBG → SP 800-90C RBG',
        label: 'Validated min-entropy seed → PQC keygen & hedged signing randomness',
        tone: 'ok',
      },
    ]}
    source="NIST SP 800-90A Rev. 1, SP 800-90B, SP 800-90C (final, September 2025)"
  />
)

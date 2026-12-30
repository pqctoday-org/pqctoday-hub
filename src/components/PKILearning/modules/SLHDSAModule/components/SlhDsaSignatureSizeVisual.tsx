// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProportionalByteBar } from '@/components/grammar'

export const SlhDsaSignatureSizeVisual: FC = () => (
  <ProportionalByteBar
    title="Inside an SLH-DSA Signature: -s (Small, Slow) vs -f (Fast, Large)"
    description="Every FIPS 205 signature stacks three components: randomizer R, the FORS few-time signature (k trees of height a), and the d-layer XMSS Hypertree (WOTS+ signatures + auth paths). Click any segment to see why -f trades size for shallow, fast trees."
    rows={[
      {
        id: 'sha2-128s',
        label: 'SLH-DSA-SHA2-128s (d = 7 layers, h/d = 9)',
        badge: 'Smallest sig (NIST Cat 1)',
        badgeTone: 'ok',
        sublabel:
          'Fewer hypertree layers (d = 7) mean fewer WOTS+ signatures, but taller per-layer trees (512 leaves) are slower to sign.',
        segments: [
          {
            id: 's-r',
            label: 'Randomizer R',
            bytes: 16,
            tone: 'info',
            detail: 'n = 16 B randomizer binding the message digest and tree index.',
          },
          {
            id: 's-fors',
            label: 'FORS (k=14, a=12)',
            bytes: 2912,
            tone: 'medium',
            detail: 'k × (a + 1) × n = 14 × 13 × 16 = 2,912 B.',
          },
          {
            id: 's-ht',
            label: 'Hypertree (7 × WOTS+ & auth)',
            bytes: 4928,
            tone: 'high',
            detail: '(h + d × len) × n = (63 + 7 × 35) × 16 = 4,928 B.',
          },
        ],
      },
      {
        id: 'sha2-128f',
        label: 'SLH-DSA-SHA2-128f (d = 22 layers, h/d = 3)',
        badge: 'Fastest sign (NIST Cat 1)',
        badgeTone: 'warn',
        sublabel:
          'Shallow per-layer trees (8 leaves) sign much faster, but 22 WOTS+ layers more than double the signature size.',
        segments: [
          {
            id: 'f-r',
            label: 'Randomizer R',
            bytes: 16,
            tone: 'info',
            detail: 'n = 16 B randomizer.',
          },
          {
            id: 'f-fors',
            label: 'FORS (k=33, a=6)',
            bytes: 3696,
            tone: 'medium',
            detail: 'k × (a + 1) × n = 33 × 7 × 16 = 3,696 B.',
          },
          {
            id: 'f-ht',
            label: 'Hypertree (22 × WOTS+ & auth)',
            bytes: 13376,
            tone: 'critical',
            detail: '(h + d × len) × n = (66 + 22 × 35) × 16 = 13,376 B.',
          },
        ],
      },
    ]}
    source="FIPS 205 §7.1, §8, and Table 2 (n = 16, len = 35 for lg_w = 4)"
  />
)

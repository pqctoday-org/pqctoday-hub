// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { compareAlgorithmsStandardizedFirst } from './AlgorithmDetailedComparison'
import { formatMarketSizeRange } from './IndustryLandscapeView'
import type { AlgorithmStatusTier } from '@/data/algorithmStatusTier'

describe('compareAlgorithmsStandardizedFirst', () => {
  const row = (name: string, statusTier: AlgorithmStatusTier) => ({ name, statusTier })

  it('orders Standardized / NIST Final algorithms (ML-KEM, ML-DSA, SLH-DSA) ahead of drafts and unverified entries', () => {
    const input = [
      row('Aigis-enc-L1', 'unverified'),
      row('MAYO-1', 'round2-candidate'),
      row('FrodoKEM-640', 'regional'),
      row('FN-DSA-512', 'fips-draft'),
      row('LMS-SHA256', 'final'),
      row('SLH-DSA-SHA2-128s', 'final'),
      row('ML-DSA-65', 'final'),
      row('ML-KEM-1024', 'final'),
      row('ML-KEM-512', 'final'),
      row('ML-KEM-768', 'final'),
      row('ML-DSA-44', 'final'),
    ]

    const sorted = [...input].sort(compareAlgorithmsStandardizedFirst).map((a) => a.name)
    expect(sorted).toEqual([
      'ML-KEM-512',
      'ML-KEM-768',
      'ML-KEM-1024',
      'ML-DSA-44',
      'ML-DSA-65',
      'SLH-DSA-SHA2-128s',
      'LMS-SHA256',
      'FN-DSA-512',
      'FrodoKEM-640',
      'MAYO-1',
      'Aigis-enc-L1',
    ])
  })
})

describe('formatMarketSizeRange', () => {
  it('collapses identical rounded range bounds to a single value', () => {
    expect(formatMarketSizeRange(14e9, 14e9)).toBe('$14B')
    expect(formatMarketSizeRange(13.8e9, 14.2e9)).toBe('$14B')
    expect(formatMarketSizeRange(11e9, 11.4e9)).toBe('$11B')
  })

  it('preserves distinct range bounds with an en-dash', () => {
    expect(formatMarketSizeRange(10e9, 15e9)).toBe('$10B–$15B')
    expect(formatMarketSizeRange(0.13e9, 0.15e9)).toBe('$130M–$150M')
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { DETECTION_USE_CASES, partialCoverageAdvice } from './detectionUseCases'

describe('partialCoverageAdvice', () => {
  it('does not name use cases that are already operational', () => {
    const text = partialCoverageAdvice(DETECTION_USE_CASES, {
      'hybrid-downgrade': 'operational',
      'tnfl-signature-integrity': 'operational',
      'crypto-drift': 'building',
    })
    expect(text).not.toMatch(/Hybrid Downgrade|TNFL/)
    expect(text).toContain('Cryptographic Drift Monitoring')
    expect(text).toContain('Certificate Lifecycle Anomalies')
  })
})

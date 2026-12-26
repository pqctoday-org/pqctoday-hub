// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  BENCHMARK_DATA,
  PASSIVE_OBSERVATIONS,
  SCAN_RESULTS,
  STRATEGY_MATRIX,
} from './data/testingConstants'
import { TESTING_TOOLS } from './data/testingToolData'
import ragSummary from './rag-summary.md?raw'

describe('PQC testing lesson statements', () => {
  it('keeps the classical certificate size in the hybrid profile, which still uses ECDSA', () => {
    for (const net of ['lan', 'wan', 'satellite'] as const) {
      expect(BENCHMARK_DATA.hybrid[net].certSizeKb).toBe(BENCHMARK_DATA.classical[net].certSizeKb)
    }
  })

  it('does not grade the symmetric DNP3 authentication flow as quantum-vulnerable', () => {
    const dnp3 = Object.values(PASSIVE_OBSERVATIONS)
      .flat()
      .find((o) => o.id === 'obs-ot-3')
    expect(dnp3?.quantumSafe).toBe('yes')
  })

  it('puts the ML-KEM key exchange first for the IKEv2 gateway', () => {
    expect(SCAN_RESULTS.t6.recommendation).toMatch(/first add an ML-KEM key exchange/)
  })

  it('does not claim a CAVP certificate for the passive probe', () => {
    const compass = TESTING_TOOLS.find((t) => t.id === 'cryptonext-compass')
    expect(JSON.stringify(compass)).not.toMatch(/CAVP certified|CAVP certifications/)
  })

  it('does not say cosign already covers container signing with ML-DSA', () => {
    expect(JSON.stringify(STRATEGY_MATRIX)).not.toContain('Container signing migrated to ML-DSA')
  })

  it('says resumption still runs the key exchange and that groups must match', () => {
    expect(ragSummary).toContain('the key exchange, ML-KEM included, still runs')
    expect(ragSummary).toContain('Both peers must enable the same key-exchange group')
    expect(ragSummary).not.toContain('skip the expensive PQC key exchange')
  })
})

// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ALGORITHM_USES, CAPACITY_LIMIT } from './agility'
import { ARM_WORK } from './armWork'
import { X1_ISA_RESULTS } from './scenario39'
import ragSummary from '../rag-summary.md?raw'

describe('claims checked against their sources', () => {
  it('marks NTT and Keccak equally for ML-DSA', () => {
    const mlDsa = ALGORITHM_USES.find((a) => a.algorithm.startsWith('ML-DSA'))
    expect(mlDsa?.hotspots).toEqual(['ntt', 'keccak'])
  })

  it('counts the monitor once in the two-profile LUT total', () => {
    const [a, b] = CAPACITY_LIMIT.profiles
    const monitorLuts = 5_167
    expect(CAPACITY_LIMIT.combinedLuts).toBe(a.luts + b.luts - monitorLuts)
    expect(CAPACITY_LIMIT.plain).toContain('roughly 154k LUTs')
  })

  it('shows the Cortex-A5x RSA kernel change as shipped', () => {
    const row = ARM_WORK.find((w) => w.what.includes('Cortex-A5x'))
    expect(row?.status).toBe('shipped')
    expect(row?.ref).toBe('hsm PR 303')
  })

  it('limits the VAES result to the message sizes tested', () => {
    const vaes = X1_ISA_RESULTS.find((r) => r.feature === 'VAES-256 and VAES-512')
    expect(vaes?.result).toContain('at 16 KiB')
    expect(vaes?.result).toContain('no useful gain')
  })

  it('quotes the Caliptra RTL release notes and the slowdown the right way round', () => {
    expect(ragSummary).toContain('"Update Adams-Bridge submodule to v3.0.0"')
    expect(ragSummary).toContain('18–38% slower than scalar code')
  })
})

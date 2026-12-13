// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { baseAlgoName, resolveAlgoXrefs } from './algoProductXrefData'

describe('algoProductXrefData resolveAlgoXrefs', () => {
  it('resolves LMS-SHA256 (H20/W8) to its 6 recorded open-source implementations', () => {
    const xrefs = resolveAlgoXrefs('LMS-SHA256 (H20/W8)')
    expect(xrefs).toHaveLength(6)
    expect(xrefs.map((x) => x.implementationName)).toEqual(
      expect.arrayContaining([
        'Bouncy Castle (Java/C#)',
        'hash-sigs (Cisco reference)',
        'liboqs (Open Quantum Safe)',
      ])
    )
  })

  it('normalises parenthetical suffixes consistently', () => {
    expect(baseAlgoName('LMS-SHA256 (H20/W8)')).toBe('LMS-SHA256')
    expect(resolveAlgoXrefs('LMS-SHA256')).toHaveLength(6)
    expect(resolveAlgoXrefs('ML-KEM-768').length).toBeGreaterThan(0)
  })
})
